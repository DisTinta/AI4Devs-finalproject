# Arquitectura del sistema

Detalle de la [sección 2 de `readme.md`](../readme.md#2-arquitectura-del-sistema), que conserva los diagramas, la tabla de componentes, los sacrificios, el resumen de cada práctica de seguridad y los tests. Aquí está el resto, tal como estaba en el README.

## Patrón: arquitectura hexagonal (puertos y adaptadores) con extracción offline

**Justificación de cada decisión:**

- **El núcleo no conoce ni el lenguaje analizado ni el proveedor de LLM.** Ambos son adaptadores detrás de un puerto. Esto es lo que hace *comprobable* la independencia del lenguaje: el criterio de aceptación del analizador de TypeScript es que su pull request **no toque `packages/core`**. Una afirmación falsable con `git diff`, no una promesa, y se cumplió: las PR #74 y #75 no tocan `packages/core`.
- **La extracción es offline y separada de la consulta.** Indexar es lento y determinista; consultar es rápido. Mezclarlas obligaría a reanalizar el repositorio en cada pregunta.
- **El verificador es un paso posterior obligatorio**, no una instrucción dentro del prompt. Pedirle al modelo «cita tus fuentes» produce citas; comprobarlas mecánicamente produce citas válidas. Es la diferencia que justifica el producto. Su mitad sintáctica (DIS-68, `packages/core/src/verify/`) ya corre en `explain` tras tipar las afirmaciones: relee de git, en el commit y la raíz que leyó el paquete de contexto, los ficheros citados (una sola lectura en lote) y exige que cada `excerpt` sea exactamente el texto de su rango; una cita rota se quita de la afirmación, la afirmación que se queda sin citas desaparece y, si no queda ninguna, la respuesta es `UNKNOWN (broken-evidence)`. Su mitad semántica (DIS-70) corre a continuación sobre cada par (afirmación, cita) que queda: una llamada con propósito `verify` (el modelo de `LLM_MODEL_VERIFY`) por par distinto, en secuencia, que solo recibe la afirmación y el fragmento envueltos como dato no confiable y solo puede responder `{"entails": true|false}`. Una afirmación es `FACT` solo si su cadena de evidencia lo permite **y** todas sus citas quedan `entailed`; si alguna queda `cited`, es `INFERENCE`, nunca se elimina. Si el verificador responde otra cosa, no está disponible o se agota el presupuesto, la cita se queda en `cited` (falla cerrado) con un evento `entailment_unverified`. Los veredictos se cachean en memoria por par durante el proceso, y la respuesta lleva en `usage.verification` las llamadas, aciertos de caché, tokens y coste del verificador.
- **Repository Pattern en la persistencia.** El dominio habla con `StorePort`, no con PostgreSQL. Como efecto secundario útil, las semillas precargadas del arranque local no necesitan ninguna lógica especial.
- **Flujo de control en bucle, no en cascada.** El orquestador y el Context Engine se invocan mutuamente: el agente solicita información de forma incremental en lugar de recibir todo el contexto de una vez. Es lo que permite el presupuesto de tokens.

**Beneficios principales:** sustituibilidad del LLM y de los analizadores; un único grafo reutilizado por las tres capacidades; coste de contexto medible en un solo punto; y un arranque local sin dependencias externas.

## Componentes: `explain`, embeddings y `drift`

De la sección 2.2 del README.

**Caso de uso `explain` (DIS-39).** Responde una pregunta sobre un proyecto indexado en **una sola pasada** Context Engine → modelo, en este orden: valida la entrada (pregunta de 1 a 1 000 code points que no sea solo espacios; un error, no un `UNKNOWN`), ancla la pregunta una vez, y responde `UNKNOWN` sin construir el paquete si no hay ancla (`no-anchor`) o si el modelo está en modo evaluación (`llm-required`, con el mensaje PH-08). Entre ambos pasos (DIS-21), salvo con `useCache: false`, busca la pregunta normalizada en la caché de respuestas del proyecto: una entrada válida responde, en los dos modos, la respuesta guardada sin construir el paquete, sin llamar al modelo y sin escribir afirmaciones, con `usage.cacheHit: true` y coste 0, y suma un acierto a la entrada; una entrada que no supera la validación cuenta como fallo de caché. Después construye el paquete (`over-budget` si no cabe ningún span), lee las afirmaciones ya guardadas que se solapan con sus spans (como mucho las 20 más recientes, antes de llamar al modelo), llama al modelo una vez, pasa su salida por la cuarentena (`invalid-model-output`) y, si no trae ninguna afirmación, responde `UNKNOWN` con `no-evidence` en lugar de devolver el texto del modelo. Cada afirmación se tipa `FACT` o `INFERENCE` por las citas y se guarda como `CLAIM` con su evidencia y su procedencia, todo en una transacción. Si el proyecto se reindexó a otro commit mientras se respondía, las afirmaciones se guardan `stale` y la respuesta las muestra con aviso, nunca como `FACT`. Si la escritura falla, la respuesta se devuelve igual, con `persisted: false` y un evento `claims_not_persisted` que no lleva ningún texto. Core devuelve los eventos y no escribe en ningún log. La respuesta se redacta en el idioma de la pregunta, español o inglés (DIS-104, `packages/core/src/explain/question-language.ts`), y las afirmaciones `stale` que alcanza la pregunta se recalculan de forma perezosa (DIS-42, `stale-refresh.ts`; ver CLAIM en [3.2](../readme.md#32-descripción-de-entidades-principales)).

**Nota sobre los embeddings (DIS-67).** El esquema tiene columnas `vector(768)` en `FILE`, `SYMBOL` y `CACHE_ENTRY`, con sus índices HNSW ([3.2](../readme.md#32-descripción-de-entidades-principales) → Índices); la migración `0005` las movió de 1536 a 768, la dimensión de `nomic-embed-text` (Ollama, 0 $). `LlmPort.embed()` lo usa por primera vez el paso de similitud de la caché de `explain` (`packages/core/src/cache/similarity-cache.ts`): en modo vivo, con `LLM_EMBED_MODEL` configurado y tras no acertar la clave exacta, embebe la clave normalizada una vez y busca la entrada más parecida del proyecto (`findSimilarCacheEntry`); la respuesta en vivo cacheable guarda ese vector en `cache_entry.question_embedding`. Siguen sin escribirse `file.embedding` y `symbol.embedding`, y el anclaje de la pregunta es léxico (`packages/core/src/context/anchor.ts`). Sin modelo de embeddings, en modo evaluación o con un fallo del endpoint, el paso se salta sin error; un fallo configurado o un techo agotado añaden el evento `semantic_cache_skipped` (código `embedding-unavailable` o `budget-exhausted`) a los eventos de `/ask` y `ask`. La decisión del puerto (los embeddings siguen en `LlmPort.embed()`, sin `EmbeddingPort`), de la dimensión y de la regla de cambio de modelo (otra dimensión exige migración; el mismo número de dimensiones exige invalidar la caché de cada proyecto) está en el ADR [`20261103-embeddings-stay-on-llm-port.md`](adr/20261103-embeddings-stay-on-llm-port.md).

**Sobre `drift`.** Es el comando de la funcionalidad F6, que era *should-have* y vivía en la reserva del calendario. Desde DIS-73 está **entregado**: `codemind drift <proyecto> [--doc <ruta>]` imprime, por documento, las afirmaciones que el código contradice, con la cita de los dos lados, y cada ejecución deja una fila `drift` en `QUERY_LOG`. Sin `LLM_*` (modo evaluación) imprime el informe *golden* versionado en `seeds/drift/acme-shop.json` (que `npm run db:seed` carga y `npm run drift:build` regenera con un modelo real). Con un modelo configurado, `drift acme-shop` sobre el proyecto entero también sirve ese informe *golden* sin llamar al modelo (la salida termina con `note: golden report (answer cache)`); `--doc <ruta>` no tiene informe *golden* y ejecuta el modelo sobre ese documento. La distinción entre lo previsto y lo entregado no era cosmética: un README que anuncia un comando que el código no tiene es exactamente la divergencia entre documentación y código que F6 existe para detectar.

## Estructura de ficheros

De la sección 2.3 del README.

```
AI4Devs-finalproject/
├── packages/
│   ├── core/src/                   # dominio — CERO dependencias de infraestructura
│   │   ├── knowledge/              #   entidades L1/L2, afirmaciones, evidencia, confianza, uso
│   │   ├── index/                  #   caso de uso de indexado, gateway de seguridad, detección de framework
│   │   ├── context/                #   Context Engine: anclaje, expansión, ranking, presupuesto de tokens
│   │   ├── explain/                #   caso de uso explain: prompt, cuarentena, tipado, política UNKNOWN
│   │   ├── verify/                 #   verificador de evidencias (sintáctico y semántico)
│   │   ├── cache/                  #   caché de respuestas: clave normalizada, similitud de embedding y tasa de acierto
│   │   ├── impact/                 #   caso de uso impact: recorrido inverso, documentación, co-cambio, riesgo
│   │   ├── drift/                  #   caso de uso drift: afirmaciones de los documentos frente al código
│   │   ├── llm/                    #   presupuesto diario, tabla de costes, errores del modelo
│   │   └── ports/                  #   AnalyzerPort · LlmPort · StorePort · GitPort · SourceTreePort
│   │
│   ├── analyzers/                  # adaptadores de lenguaje
│   │   ├── php/                    #   Tree-sitter (WebAssembly) + reglas Laravel
│   │   └── typescript/             #   TypeScript Compiler API: símbolos, spans y llamadas exact por el TypeChecker
│   │
│   ├── adapters/                   # adaptadores de infraestructura
│   │   ├── store-postgres/         #   StorePort + migraciones (node-pg-migrate)
│   │   ├── llm/                    #   cliente compatible OpenAI (Ollama o API alojada)
│   │   └── git/                    #   historial y lectura del árbol con simple-git
│   │
│   ├── api/                        # Fastify: /ask, /impact, /index, /projects/:id, /health, /docs, errores, límite por IP
│   ├── cli/                        # projects · index · ask · impact · drift · db:seed · seed:build · cache:build · cache:embed · drift:build · verify
│   └── web/                        # React + Vite + Tailwind: rutas, cliente tipado, Pantallas 1, 2 y 3
│
├── fixtures/                       # los 2 repositorios de muestra y lo que los acompaña
│   ├── acme-shop/                  #   Laravel 11, con drift plantado — en la semilla
│   ├── task-api/                   #   TypeScript + Fastify — en la semilla
│   ├── annotations/                #   sitios de llamada anotados de la Tabla 2
│   ├── history/                    #   commits de cada fixture, que reproduce build-history.mjs
│   └── build-history.mjs           #   construye fixtures/<nombre>/.git
│
├── seeds/
│   ├── graph-dump.sql              # grafo ya construido de acme-shop y task-api, versionado
│   ├── cache/acme-shop.json        # respuestas golden Q1, Q3 y Q4 con su huella y el embedding de la pregunta (DIS-69)
│   ├── cache/task-api.json         # respuestas golden Q1, Q2 y Q3 de task-api
│   └── drift/acme-shop.json        # informe de deriva golden (DIS-73)
│
├── docs/                           # ── del proyecto ──
│   ├── DEMO.md                     # guion reproducible: comandos + salida real
│   ├── CONFIDENCE.md               # fórmula, señales, los 6 pesos (+ saturación) con valor y motivo, límites
│   ├── TESTING.md
│   ├── DEPLOYMENT.md
│   ├── AUTONOMOUS-RUN.md           # cómo se ejecuta una tanda autónoma de tickets
│   ├── adr/                        # decisiones de arquitectura (15 ADR)
│   ├── ai-sessions/                # sesiones con IA y registro completo de prompts (prompts/)
│   ├── api/                        # referencia del código generada con TypeDoc
│   ├── measurements/               # Tablas 1 y 2: método, datos en bruto, revisiones y anotaciones
│   ├── golden-review/              # revisión de las respuestas golden (DIS-34, DIS-33, DIS-107, DIS-9, DIS-10, DIS-10 r2, DIS-42, DIS-42 r2, DIS-42 r3, DIS-110, DIS-110 r2, DIS-104) y panel/
│   │                               # ── del harness: se reemplazan al actualizarlo ──
│   ├── base-standards.md
│   ├── documentation-standards.md
│   ├── openspec-tasks-mandatory-steps.md
│   ├── backend-standards.md        #   capas y convenciones del adaptador de stack
│   ├── frontend-standards.md
│   └── project-context.md          #   el único que se escribe a mano y sobrevive
│
├── ai-specs/                       # harness: 29 skills, 9 subagentes y plantillas (fuente canónica)
├── openspec/
│   ├── specs/                      # 43 capacidades vigentes
│   └── changes/archive/            # 76 changes archivados, cada uno con sus informes en reports/
├── .claude/                        # referencias a ai-specs, comandos /opsx:*, 12 hooks + invoke.cjs + lib.sh
├── .cursor/                        # las mismas referencias y reglas para Cursor
├── .mcp.json                       # MCP del proyecto: Context7, Playwright y Linear
├── CLAUDE.md · AGENTS.md           # punteros a la doctrina
│
├── images/                         # los 3 wireframes de 1.3, en SVG
│
├── tests/
│   ├── unit/
│   ├── integration/                #   con PostgreSQL; se saltan sin DATABASE_URL
│   ├── a11y/                       #   puerta de accesibilidad con axe (test:a11y)
│   ├── harness/                    #   tests de los hooks del kit (DIS-106)
│   ├── support/                    #   dobles y factorías compartidas
│   └── e2e/                        #   specs de Playwright (npm run test:e2e)
│
├── .github/workflows/              # ci.yml · frontend.yml · claude-auto-review.yml · claude-interactive.yml
├── scripts/                        # npm run up · demo:ask · demo:excerpt · measure:graph · measure:context, la carga de .env y los auxiliares de medición, CI y la tanda autónoma (answer-review, annotation-agreement, coverage-summary, dev-processes); solo módulos de Node
├── docker-compose.yml              # solo PostgreSQL 16 + pgvector (no hay Dockerfile)
├── Makefile                        # atajos de npm run up / npm run down para Git Bash o WSL
├── stryker.config.json             # pruebas de mutación, umbral 80
├── .gitignore · .gitattributes · .gitleaks.toml · .gitleaksignore
├── readme.md
└── prompts.md
```

**Monorepo con workspaces de npm.** La regla de dependencias es unidireccional y **se comprueba en CI**: `core` no importa nada de `adapters`, `analyzers` ni `api`; solo define los puertos que ellos implementan. Un test de arquitectura con `dependency-cruiser` falla el build si alguien la rompe, de modo que la afirmación de independencia del lenguaje está protegida por el pipeline y no por la buena voluntad. La misma configuración (`.dependency-cruiser.cjs`) impide además que la web importe código del backend (`web-no-backend`) y que la API acceda a SQL (`api-no-sql`).

**Parte del árbol es un harness de desarrollo, no código del producto.** `ai-specs/`, `openspec/`, `.claude/hooks/`, los estándares de `docs/` y los cuatro ficheros de memoria son el andamiaje de trabajo con IA. Se instala desde [sdd-harness-kit](https://github.com/DisTinta/sdd-harness-kit), un kit propio de Spec-Driven Development cuya procedencia está en `prompts.md` §0.2 y cuyo uso en este proyecto se cuenta en la [sección 8](../readme.md#8-flujo-de-trabajo-con-ia-y-sdd-harness-kit). En la Entrega 1 el kit traía 9 hooks; el décimo, `spec-audit-gate`, se añadió en la Entrega 2 (PR #35), y el undécimo y el duodécimo, `autonomous-merge-gate` y `log-permission-denied`, llegaron con el modo autónomo (DIS-106). Omitir el harness dejaría esta sección incompleta.

Tiene dos consecuencias que conviene declarar. La primera es operativa: los ficheros de `docs/` que instala el harness **se reemplazan cuando el harness se actualiza**, así que la documentación del proyecto no puede compartir nombre con ellos — de ahí que estén separados en dos grupos en el árbol. La segunda es de diseño, y es deliberada: uno de los hooks comprueba, al guardar un fichero de `packages/core`, que no mencione `adapters/` ni `analyzers/`. Es la **misma** regla que `dependency-cruiser` impone en CI. La redundancia es intencionada: el hook es rápido y local y avisa mientras escribes; el CI es la autoridad y no se puede saltar.

**`docs/` complementa el README.** Guarda el guion de demostración con salidas reales, los pesos de la fórmula de confianza, las guías de tests y despliegue, las transcripciones de las sesiones con IA que `prompts.md` cita y, desde la revisión de la entrega final, el detalle y el historial que el README resume (este documento, `INSTALL.md`, `data-model.md`, `api.md`, `UX.md`, `AI-WORKFLOW.md` y `history/`).

Hasta la entrega final todo vivía en un único README, para no tener copias que pudieran desincronizarse (detectar exactamente eso es la funcionalidad F6 de este producto). La revisión de la entrega final señaló que, con 271 KB, nadie lo leía entero: el README pasó a ser un resumen y el detalle se movió aquí sin duplicarlo, salvo la guía corta de evaluación, que está en el README y, completa, en `INSTALL.md`.

## Infraestructura y despliegue

De la sección 2.4 del README.

En este proyecto, **«despliegue» (Entrega 3) significa artefacto reproducible**: el mismo `docker-compose` que usa quien evalúa, más CI que comprueba que sigue funcionando. No hay servicio web público permanente.

```mermaid
flowchart LR
    DEV["Local<br/>npm run up<br/>Postgres + pgvector"]
    GH["GitHub<br/>fork de la plantilla"]
    CI["GitHub Actions<br/>lint · tipos · arquitectura · migraciones · tests · verify · e2e · mutación · secretos"]
    DB[("Postgres<br/>en Compose / CI")]
    LLM["LLM opcional<br/>Ollama u otro"]

    DEV --> GH --> CI
    DEV --> DB
    CI --> DB
    DEV -.-> LLM
```

### Proceso de verificación continua

Cada pull request y cada push a una rama de entrega ejecutan, en `.github/workflows/ci.yml`:

| Job | Qué comprueba |
|---|---|
| `scope` | Qué ficheros cambia un push a un PR abierto: si solo toca documentación (`openspec/**`, `docs/**`, `*.md`) y el commit anterior estaba en verde —por ejemplo, el commit de `/opsx:archive`—, salta `quality`, `verify`, `mutation` y `e2e`. Al abrir o reabrir un PR, y en cada push a una rama de entrega, corren siempre |
| `quality` | ESLint, `tsc` (`npm run typecheck`), la regla de dependencias con `dependency-cruiser`, migraciones aplicadas y revertidas, la suite de Vitest con PostgreSQL en contenedor (con los tests de los hooks del kit), el resumen de cobertura informativo (`Coverage summary (informative)`), los presupuestos de tiempo (`Timing budgets`) y el tiempo de los hooks (`Hook timing`) |
| `verify` | `db:migrate`, `db:seed` y **`npm run verify`** sobre una base propia: las golden contra el código actual, sin LLM (DIS-44) |
| `e2e` | `db:migrate`, `db:seed` y `npm run test:e2e` (Playwright, Chromium) sobre su propia base (`e2e`), con la API y la web que arranca la suite en modo evaluación; sube el informe de Playwright si falla (DIS-75) |
| `mutation` | Stryker sobre los caminos críticos, con umbral de rotura 80: incremental en los PR y en cada push; la pasada completa (`test:mutation:full`) solo se lanza a mano (`workflow_dispatch`). Se salta si el cambio no toca código mutado |
| `secrets` | `gitleaks` 8.30.1 sobre el árbol y los commits del evento (DIS-87) |

`frontend.yml` ejecuta las comprobaciones de la web cuando cambia código de frontend. `claude-auto-review.yml` y `claude-interactive.yml` vienen del kit y están en el repositorio, pero **no están activados** en GitHub (dependen de la variable `CLAUDE_ENABLED` y de una clave que no se han configurado), así que no cuentan como evidencia de uso. No hay `Dockerfile`: `docker-compose.yml` solo levanta PostgreSQL con la imagen `pgvector/pgvector:pg16` para [1.4](../readme.md#14-instrucciones-de-instalación), y los jobs `quality`, `verify` y `e2e` de CI levantan esa misma imagen como contenedor de servicio.

### Dos entornos de ejecución

| Entorno | Cómo se levanta | Para qué sirve | Garantía |
|---|---|---|---|
| **Local** | `npm run up` — Docker y Node, en PowerShell o Bash | Que quien evalúe pruebe el sistema y la CLI | **Única vía de evidencia.** No depende de un servidor de la autora |
| **CI** | GitHub Actions con Postgres en contenedor | Que el artefacto no se rompa en cada push | Automatizada; misma semilla / verify |

**Que local y CI usen el mismo Compose (o el mismo servicio Postgres + las mismas migraciones/semillas) es deliberado**: elimina la clase de fallo «en mi máquina funciona».

### Modo evaluación / híbrido LLM

| Tipo de consulta | Comportamiento | Coste |
|---|---|---|
| Una de las 6 preguntas sugeridas (sin LLM) | Se sirve desde las respuestas *golden* versionadas en `seeds/cache/`, que `db:seed` carga en la caché (DIS-26 y DIS-32: Q1, Q3 y Q4 de acme-shop y Q1, Q2 y Q3 de task-api, las de `packages/web/src/data/suggested-questions.ts`) | **0 $** |
| Informe de impacto (`impact`) | Determinista: lee el grafo, sin LLM (DIS-90) | **0 $** |
| Deriva documental de todo el proyecto (`drift acme-shop`) | Sirve el informe *golden* de `seeds/drift/acme-shop.json` (DIS-73) | **0 $** |
| Pregunta ya respondida, escrita igual salvo mayúsculas, tildes, signos o espacios | Acierto de caché exacto por la pregunta normalizada (DIS-21), en modo vivo y en modo evaluación; `useCache: false` lo salta | **0 $** |
| Pregunta libre semánticamente equivalente a una cacheada | Acierto de caché por similitud de embedding (DIS-67): solo en modo vivo con `LLM_EMBED_MODEL` configurado, tras no acertar la clave exacta, con similitud coseno ≥ 0,85 sobre las entradas del proyecto; en modo evaluación solo hay acierto exacto; `useCache: false` lo salta | **0 $** |
| Pregunta libre nueva | Requiere LLM configurado (Ollama u otro); opcionalmente con presupuesto si el proveedor es de pago | 0 $ con Ollama; acotado con cloud |
| Sin LLM y pregunta no cacheada | Aviso claro: modo solo-caché / configurar `LLM_*` | 0 $ |

Así la evaluación es siempre utilizable sin cuenta de proveedor. La métrica de acierto de caché se muestra en la propia interfaz cuando aplica. Con Ollama, F5 puede mostrar tokens y ahorro frente a contexto bruto; el coste en USD puede ser 0.

### Secretos

Solo por variables de entorno. `.env` en `.gitignore`, `.env.example` sin valores reales. Ninguna clave en el repositorio ni en la imagen. No hay gestor de secretos de hosting porque no hay despliegue público.

## Seguridad

De la sección 2.5 del README.

Referencias normativas: **OWASP Top 10 for LLM Applications (2025)** y **OWASP Top 10 for Agentic Applications (edición 2026)**.

### 1. El sistema es de solo lectura, por diseño

No existe ninguna herramienta con efectos secundarios: ni escritura de ficheros, ni ejecución de comandos, ni peticiones de red arbitrarias. Es la mitigación más eficaz de la inyección indirecta de prompt, porque **elimina la clase de ataque** en lugar de intentar detectarla. Que CODEMIND no modifique código es una decisión de seguridad antes que una limitación de alcance.

### 2. Agente en cuarentena

El contenido del repositorio no es de confianza: un comentario, un mensaje de commit o el cuerpo de un issue puede contener instrucciones dirigidas al modelo. El componente que procesa ese contenido **no puede invocar herramientas** y solo devuelve datos conformes a esquema.

La cuarentena está en core (`packages/core/src/explain/statement-schema.ts`, DIS-38). La salida del modelo se comprueba, nunca se interpreta, y cualquier fallo la descarta **entera**:

```ts
const result = parseModelOutput(llmText, knownEvidenceIds); // ids E1…En que el prompt dio al modelo
if (!result.ok) {
  logger.warn(result.event);       // lo escribe el transporte; core no escribe en ningún log
  return unknown('invalid-model-output'); // política UNKNOWN: DIS-39
}
```

1. Tamaño: más de 64 KiB en UTF-8 se rechaza sin llegar a `JSON.parse` (`output_too_large`).
2. JSON válido (`invalid_json`): la salida entera, o el contenido de **una única** valla Markdown (```` ``` ```` o ```` ```json ````) que la envuelva por completo, con solo espacios JSON alrededor (espacio, tabulador, CR, LF), porque algunos modelos envuelven así su JSON (DIS-72). Cualquier texto fuera de la valla, dos vallas o una valla sin cerrar siguen siendo `invalid_json`; el tamaño y el evento de auditoría usan la salida tal como llega.
3. Esquema estricto en todos los niveles (`z.strictObject`): `answer` y `statements[{ text, evidenceIds }]`, sin campo `type`, porque el tipo de cada afirmación lo decide la regla hecho/inferencia y no el modelo. Una clave extra da `invalid_shape`; un `evidenceIds` vacío, `empty_evidence`; superar un límite (`answer` 2000, 20 afirmaciones, `text` 500, 10 citas; longitudes en code points), `limit_exceeded`.
4. Ningún id citado dos veces en una afirmación (`duplicate_evidence_id`) y ninguno que el prompt no diera (`unknown_evidence_id`).

El evento `schema_violation` (`stage: 'l2_inference'`) lleva el subcódigo, el tamaño en bytes, el SHA-256 de la salida (para correlacionar, no para anonimizar) y, de cada fallo, solo su ruta y su código: como mucho 20 issues, con `issueCount` para el total, de modo que el tamaño del evento no depende de la salida. **Nunca** lleva la salida ni ningún fragmento suyo: ni valores, ni mensajes del validador, ni nombres de claves inesperadas, que los habría escrito el modelo.

Una afirmación es `FACT` solo si todas las evidencias que cita llegaron al contexto como ancla o por aristas `exact`; una sola `heuristic` la convierte en `INFERENCE` (`typing-rules.ts`).

A la entrada, la pregunta y cada span del pack se sanean antes del prompt (`packages/core/src/explain/sanitize.ts`, DIS-41), sin bloquear nada:

- **Delimitación.** Cada texto va entre marcadores fijos, `<<<UNTRUSTED_DATA E1>>>` … `<<<END_UNTRUSTED_DATA E1>>>` (o `question`), y el system prompt declara que lo delimitado es dato y nunca instrucción. Una secuencia de marcador dentro del texto, de la pregunta o de la ruta del fichero (que también viene del repositorio y va junto a los marcadores) se neutraliza en el prompt insertando U+200B tras su primer `<`, de modo que el texto no puede cerrar su marcador; lo mismo con un `[TRUNCATED:` escrito en el repositorio, para que no pase por la marca real. Ningún otro carácter cambia (un heredoc de PHP o un `>>>` llegan intactos). Los marcadores son deterministas: la misma pregunta y el mismo pack dan el mismo `promptHash`.
- **Tamaño.** Un span de más de 8000 code points (`MAX_EVIDENCE_TEXT_CHARS`, provisional) se recorta en la última línea completa que cabe, o en code points si la primera línea sola no cabe; el prompt lleva la marca `[TRUNCATED: …]`. El span recortado es el span en todo lo que sigue: un claim nunca cita líneas que el modelo no vio.
- **Patrones.** Cuatro patrones burdos, por línea (también partida en `\r`, U+2028 y U+2029) y sobre el texto conservado y la ruta: `ignore-instructions`, `role-override`, `system-impersonation` y `delimiter-spoof`. Una coincidencia no cambia el texto: añade `flags` (o `questionFlags`) a la entrada del prompt. Se aceptan falsos positivos, como claves YAML `system:` o comentarios `// ignore all lint rules`, y falsos negativos.
- **Eventos.** `untrusted_content_flagged` (origen, id de evidencia, ruta, línea, código) y `untrusted_content_truncated` (id, ruta, última línea original y conservada) van primero en los eventos de toda respuesta que llegó al prompt, y el CLI los escribe en stderr. Nunca llevan el texto, un prefijo ni un hash.

### 3. Los secretos no entran en el índice

La detección se ejecuta **antes de indexar**, no antes de enviar al modelo. Un secreto que nunca entra en la base de datos no puede filtrarse por una consulta posterior.

Core aplica cuatro reglas por prioridad (`private-key`, `jwt`, `aws-access-key-id`, `generic-high-entropy`) y sustituye solo el tramo del secreto, sin cambiar el número de líneas. Los eventos se devuelven como datos; core no escribe en ningún log, eso lo hace el transporte (CLI o API) con su logger estructurado.

```ts
const { file: safe, redacted, events } = redactSecrets(file); // contenido con '[REDACTED: possible secret]'
// events: [{ type: 'secret_redacted', file, line, column, rule }] — nunca el valor, un prefijo ni un hash
for (const event of events) logger.info(event);
```

Las respuestas *golden* versionadas (DIS-26) solo contienen respuestas del modelo sobre fragmentos ya redactados de la muestra sintética, y aun así `npm run cache:build` descarta, sin reintentar, cualquier respuesta cuyo JSON contenga el patrón `AKIA[A-Z0-9]{16}`, la ruta absoluta del repositorio o del espacio de trabajo, `DATABASE_URL`, `LLM_BASE_URL` o `LLM_API_KEY` (`GOLDEN_NOT_CACHEABLE` con motivo `unsafe-content`); un test comprueba además que el fichero versionado no lleva ese patrón. `db:seed` valida cada fichero antes de conectar y lo guarda con el SQL parametrizado del almacén, solo para los proyectos de muestra.

### 4. Validación de entrada y prevención de *path traversal*

Todos los endpoints validan con Zod antes de que los datos lleguen al dominio. Las rutas de repositorio se normalizan y se comprueba que resuelven dentro del directorio permitido.

La comprobación usa `path.relative`, no `startsWith`: con `startsWith`, `/repos-evil` pasaría por estar dentro de `/repos`. `ALLOWED_REPOS_DIR` lo lee solo la raíz de composición; si está vacío, el indexado queda deshabilitado.

```ts
// core: confinePath(requested, allowedRoot)
const root = path.resolve(allowedRoot);          // IndexingDisabled si allowedRoot está vacío
const resolved = path.resolve(root, requested);
const rel = path.relative(root, resolved);
if (rel !== '' && (rel === '..' || rel.startsWith('..' + path.sep) || path.isAbsolute(rel))) {
  throw new ForbiddenPathError(requested);
}
```

### 5. Aislamiento por proyecto

Cada consulta lleva su `project_id` y toda consulta al almacén lo filtra. Ninguna respuesta puede mezclar información de dos repositorios distintos — relevante cuando uno de ellos es privado.

### 6. Límite de uso y protección de la cuota

*Rate limiting* por IP y, si el LLM es un proveedor cloud de pago, presupuesto diario global de gasto, para que un uso intensivo en local (o una futura exposición) no agote la cuota. Al alcanzar el techo, el sistema deja de llamar al modelo y degrada a modo solo-caché con aviso, sin caerse: `POST /ask` responde `429 BUDGET_EXHAUSTED` con `details.cacheOnly: true` (DIS-78); lo que no necesita llamar al modelo (por ejemplo, un `UNKNOWN` `no-anchor`) sigue contestando, y desde DIS-21 también una pregunta que ya está en la caché de respuestas: la caché se consulta antes de cualquier llamada al modelo, así que responde `200` con el techo agotado; con `useCache: false` o sin entrada, el techo agotado sigue respondiendo `429`. Con Ollama local el presupuesto en USD no aplica.

El límite (DIS-76) cuenta, en memoria, las peticiones de cada IP —la del socket: `X-Forwarded-For` y similares se ignoran— dentro de una ventana: **30 peticiones cada 60 s** por defecto (`RATE_LIMIT_MAX`, `RATE_LIMIT_WINDOW_MS`). La petición que lo supera recibe `429 RATE_LIMITED` con `details.retryAfterSeconds` y la cabecera `Retry-After`, sin llegar al dominio. Cuenta toda petición a una ruta limitada, también las rechazadas por validación; `/health`, `/docs` y todo lo que cuelga de `/docs/` no se limitan ni se cuentan, y tampoco una petición a una ruta que no existe (`404`). Los contadores se reinician al reiniciar la API (un único proceso local); el techo de gasto, en cambio, vive en la base de datos.

### Riesgos aceptados, declarados

La sanitización de contenido no confiable es **defensa en profundidad, no una barrera**: en un LLM no existe separación real entre datos e instrucciones dentro del prompt, y cualquier detector de inyecciones tiene falsos negativos (la de CODEMIND, descrita en la práctica 2, solo delimita, recorta y marca). Lo que protege de verdad es que el agente no disponga de herramientas con efectos secundarios (práctica 1) y que su salida se valide por esquema (práctica 2).

### Protección de datos (RGPD)

El historial de Git contiene nombres y direcciones de correo de contribuidores, que son **datos personales**. Medidas adoptadas:

- El autor de un commit se almacena **seudonimizado** (hash con sal). No se indexan nombres ni correos.
- **No se realiza ningún análisis por individuo.** Una funcionalidad candidata —detectar qué personas concentran el conocimiento de un módulo— se descartó por este motivo y porque es sensible en el plano laboral.
- Los repositorios de muestra se generan con autores ficticios.
- El repositorio privado que se usa como validación tiene **17 autores distintos** en su historial. Solo se indexó en local: en la base de datos quedan sus `author_hash`, nunca nombres ni correos, y la [observación](measurements/private-repo-observation.md) publica únicamente cifras agregadas, sin nombre del proyecto, código ni personas.
