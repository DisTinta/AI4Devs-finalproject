# Flujo de trabajo con IA y `sdd-harness-kit`

Detalle de la [sección 8 de `readme.md`](../readme.md#8-flujo-de-trabajo-con-ia-y-sdd-harness-kit), secciones 8.1 a 8.5, tal como estaba en el README. Las secciones 8.6 y 8.7 están en [`ai-sessions/05-workflow-autonomo-entregas-2-y-3.md`](ai-sessions/05-workflow-autonomo-entregas-2-y-3.md).

Esta sección no la pide la plantilla. Recoge lo que pidió la revisión de la Entrega 1 —ver la IA en todas las fases del ciclo, no solo en la documentación— y cómo se ha construido CODEMIND en las Entregas 2 y 3: con qué kit, con qué flujo y con qué cifras. El registro de prompts sigue en [`prompts.md`](../prompts.md); aquí está el proceso.

## 8.1. El kit: `sdd-harness-kit`

[DisTinta/sdd-harness-kit](https://github.com/DisTinta/sdd-harness-kit) es un kit propio de Spec-Driven Development, público, que nace de lo aprendido en el máster y toma como punto de partida [LIDR-academy/lidr-specboot](https://github.com/LIDR-academy/lidr-specboot) (la procedencia está en `prompts.md` §0.2). En este repositorio instala la doctrina (`docs/base-standards.md` y los estándares por capa), 29 skills y 9 subagentes en `ai-specs/`, las referencias para Claude Code (`.claude/`) y Cursor (`.cursor/`), los hooks y, desde la Entrega 3, el workflow guardado `.claude/workflows/autonomous-sdd.js` (PR #73) con el que se lanzan las ejecuciones autónomas ([8.7](../readme.md#87-ejecuciones-autónomas-de-la-entrega-3)).

**Instalación y diagnóstico.** Se instala desde el kit con `./install.sh --dest <proyecto>` (o `.\install.ps1 -Dest <proyecto>` en Windows), con `--dry-run` para ver antes qué haría. Detecta el stack del proyecto destino y copia su adaptador, que vive en `.claude/sdd-harness.env` y `docs/backend-standards.md`; para CODEMIND hubo que escribir el adaptador `fastify`. `doctor.sh` / `doctor.ps1` (o la skill `/kit-health`) diagnostica una instalación: doctrina, memoria de los copilotos, hooks y dependencias. En Windows, donde no siempre hay *symlinks*, el kit usa copias más un script de sincronización (`.claude/sync-artifacts.ps1`), y los hooks se lanzan con `invoke.cjs`, que localiza Git Bash.

**Hooks: garantías deterministas, no instrucciones.** Hay 12 cableados en `.claude/settings.json`: los 10 del periodo medido abajo, más `autonomous-merge-gate` y `log-permission-denied`, que añadió DIS-106 (ver [8.6](../readme.md#86-experimento-workflow-autónomo-en-las-últimas-tareas-de-la-entrega-2)). Todos pasan por `invoke.cjs` y comparten `lib.sh`. Un hook no le pide al modelo que se porte bien: actúa sobre la herramienta, sea cual sea el razonamiento que la llamó. Los disparos se han contado con un script sobre las transcripciones de Claude Code del proyecto (132 sesiones con sus subagentes, del 28-09 al 16-10-2026, la fase con la autora en el bucle), buscando el mensaje característico de cada hook en los eventos de hook y deduplicando cada evento:

| Hook | Cuándo actúa | Qué impide | Disparos reales (28-09 → 16-10) |
|---|---|---|---|
| `protect-specs-and-tests` | Antes de `Edit` / `Write` | Modificar un test existente o reescribir un artefacto de spec sin que un humano lo confirme; editar ficheros de entorno; rutas con `..` | **370** confirmaciones al modificar un test existente y **285** al reescribir un artefacto de spec; 1 edición de un fichero de entorno denegada |
| `block-dangerous-bash` | Antes de `Bash` | `rm -rf` y otros comandos destructivos, `push --force`, `chmod 777`, operaciones contra producción, instalar una dependencia sin verificarla (*slopsquatting*), comandos destructivos del stack, escribir la configuración del kit desde la shell | **38** comandos destructivos bloqueados (por ejemplo `rm -rf packages/*/dist`; los ficheros se movieron al scratchpad), 6 instalaciones que pidieron confirmación, 11 comandos destructivos del stack que pidieron confirmación y 25 accesos de shell a la configuración del kit denegados |
| `verify-tests` | Al cerrar el turno (`Stop`) | Dar el turno por terminado con la suite en rojo | **11** cierres bloqueados; 140 avisos de «suite en verde: marca las tareas y mira si hace falta un ADR» |
| `post-edit-quality` | Después de `Edit` / `Write` | Que `packages/core` conozca HTTP o la infraestructura, y errores de análisis estático | 4 bloqueos: 2 violaciones de capa (`packages/core/src/knowledge/project.ts` conocía HTTP) y 2 del `tsc` por fichero, que se desactivó por lento en el commit `1c12e98` |
| `block-secrets` | Al enviar un prompt | Prompts con tokens, claves privadas o contraseñas | 3 prompts bloqueados antes de llegar al modelo |
| `block-secret-reads` | Antes de `Read` | Cargar `.env`, claves privadas o credenciales en el contexto | 2 lecturas bloqueadas (`.npmrc` del fixture `acme-shop` y de la raíz) |
| `session-context` | Al abrir o retomar una sesión | — (inyecta la rama, los changes abiertos y el estado del repo) | 67 inyecciones |
| `spec-audit-gate` | Antes de `Edit` / `Write` | Escribir código o tests de un change sin informe del `spec-auditor` (añadido en la Entrega 2, PR #35) | 0 |
| `validate-tasks` | Después de `Edit` / `Write` | Un `tasks.md` sin los pasos obligatorios | 0 |
| `docs-gate` | Antes de `git commit` | Commitear sin revisar qué documentación ha quedado desfasada | 0 |

Los tres últimos no dispararon nunca. Se presentan como garantías preventivas, no como bloqueos: el flujo siempre llegó al apply con el informe del auditor hecho y con un `tasks.md` válido, y la documentación se revisó antes de cada commit con `/update-docs`.

**Lecciones honestas del kit.**

- **El kit mejoró gracias a CODEMIND.** Los primeros días, `invoke.cjs` no encontraba los hooks cuando la sesión trabajaba desde una subcarpeta, y una ruta con barras de Windows fallaba. Se corrigió en el commit `457b61a` (02-10-2026), que ancla las rutas de los hooks al directorio del proyecto.
- **La coincidencia por subcadena da falsos positivos.** Hasta DIS-106, `block-dangerous-bash` miraba el texto del comando, no lo que hacía. La regla que protege la configuración del kit saltaba también con una lectura que lleva una redirección como `2>/dev/null`, y en la propia redacción de esta sección bloqueó un `grep` cuyo patrón contenía `rm -rf` y un script de recuento que contenía el texto de `push --force`. El remedio era reescribir el comando, no desactivar el hook. DIS-106 cambió el guardián para que lea los comandos como la shell: un mensaje de commit o un patrón de `grep` ya no son comandos.
- **Mantener al humano en el bucle tiene un coste visible:** 655 confirmaciones de `protect-specs-and-tests` en tres semanas. Es lo que cuesta que los tests y las specs sigan siendo la especificación firmada.
- **No todo el kit se usó.** El subagente `backend-planner` está instalado pero no aparece invocado en las transcripciones de los dos perfiles de Claude Code (28-09 → 04-11-2026), y `explorer` solo en una sesión de la ejecución autónoma (30-10-2026); tampoco aparecen los comandos `/code-review` y `/security-review` de Claude Code, que no son del kit. El `security-reviewer` tampoco se lanzó como subagente: su lista de comprobación la aplicó en línea el agente de revisión del experimento ([8.6](../readme.md#86-experimento-workflow-autónomo-en-las-últimas-tareas-de-la-entrega-2)), en 3 informes `*-security-review.md` (DIS-21, DIS-26 y DIS-44) y en la sección de seguridad de las revisiones adversariales de DIS-76 y DIS-78. La privacidad se comprobó con `/privacy-ethics-check`.

**El ciclo SDD que impone.** Cada `tasks.md` lleva los pasos obligatorios de `docs/openspec-tasks-mandatory-steps.md`; el `spec-auditor` revisa la propuesta entre propose y apply, y el hook `spec-audit-gate` no deja escribir código sin su informe; en una ejecución autónoma, una auditoría `CHANGES REQUIRED` abre rondas de corrección en lugar de parar el ticket: un subagente responde las preguntas como ingeniero jefe, corrige los artefactos y un `spec-auditor` nuevo audita el change entero, hasta 5 rondas, cada una bajo `## Run <n>` en el mismo informe (PR #67, ADR [`20261026-autonomous-audit-correction-rounds`](adr/20261026-autonomous-audit-correction-rounds.md), [`docs/AUTONOMOUS-RUN.md`](AUTONOMOUS-RUN.md) §6); el apply va en TDD por escenario con los roles `tdd-test-writer` → `tdd-implementer` → `tdd-refactorer`; antes de archivar pasan tres revisiones; y cada hallazgo que no se corrige en el change sale con un destino A/B/C/D ([8.2](#82-el-flujo-completo)).

Es la misma idea que sostiene el producto: **no se le pide al modelo que cumpla, se monta un mecanismo que lo comprueba.** CODEMIND verifica sus citas en lugar de pedírselas bien al modelo; el kit bloquea un `rm -rf` en lugar de pedirle al agente que no lo haga.

## 8.2. El flujo completo

```mermaid
flowchart LR
    L["Linear (MCP)<br/>sub-issue + padre"] --> E["/enrich-us<br/>[original] · [reality-map] · Enhanced"]
    E --> P["/opsx:propose<br/>proposal · design · specs · tasks"]
    P --> SA["spec-auditor<br/>reports/*-spec-audit.md"]
    SA -- cambios --> U["/opsx:update"]
    U --> SA
    SA -- aprobado --> A["/opsx:apply<br/>TDD por escenario"]
    A --> PR["/pr-describe<br/>PR abierta · CI"]
    PR --> R["/show-spec-working<br/>/verify-against-spec<br/>/adversarial-review"]
    R -- hallazgo A --> F["correcciones<br/>en la misma PR"]
    F --> R
    R --> AR["/opsx:archive<br/>sync de specs"]
    AR -- flujo normal --> M["merge"]
    AR -- modo autónomo --> G["autonomous-merge-gate"]
    G --> M
    M --> D["Linear → Done"]
```

El orden es el de la revisión previa al merge de [`docs/openspec-tasks-mandatory-steps.md`](openspec-tasks-mandatory-steps.md) y del contrato de [`docs/AUTONOMOUS-RUN.md`](AUTONOMOUS-RUN.md) §6: la PR se abre tras el apply, las tres revisiones se hacen sobre ella y sus correcciones van a la misma PR antes del archivo. Una corrección que cambia la spec vuelve a pasar por `/opsx:update`.

| Fase | Skill, agente o hook | Evidencia en el repositorio |
|---|---|---|
| **Linear vía MCP** | Servidor MCP de Linear (`.mcp.json`) | Antes de proponer, el agente lee la sub-issue y su padre; cambia el estado (In Progress → In Review → Done) y comenta en español. Más de 2 200 llamadas al MCP de Linear en las transcripciones de los dos perfiles de Claude Code, el normal y el autónomo (28-09 → 04-11-2026) |
| **Enriquecimiento** | `/enrich-us` | La descripción de cada ticket en Linear: bloque `[original]` inmutable, `[reality-map]` (qué existe y qué hay que crear, comprobado contra el código) y Enhanced con criterios Dado/Cuando/Entonces y las decisiones de la autora (D1…Dn) |
| **Propuesta** | `/opsx:propose`, `spec-auditor`, `spec-audit-gate`, `/opsx:update` | `openspec/changes/archive/*/proposal.md`, `design.md`, `specs/`, `tasks.md`; 48 informes `*-spec-audit.md` desde que el auditor es obligatorio (PR #35), 40 de ellos con rondas de corrección (104 secciones `## Run <n>`) |
| **Implementación** | `/opsx:apply` en TDD: `tdd-test-writer` → `tdd-implementer` → `tdd-refactorer`; hooks `protect-specs-and-tests`, `post-edit-quality`, `verify-tests` | Commits `test(...)` → `feat(...)` → `refactor(...)` por escenario; cada escenario de la spec tiene un test con su mismo nombre |
| **Tres revisiones antes de archivar** | `/verify-against-spec`, `/adversarial-review`, `/show-spec-working` | 64 + 58 + 74 informes en `reports/`, más 73 de pruebas manuales de la interfaz real y 76 de verificación de tests y estado |
| **Destino de cada hallazgo** | Regla *Tracking deferred findings* de `docs/project-context.md` | **A** se corrige en el change (`/opsx:update`); **B** pasa a un ticket sucesor con comentario en Linear; **C** queda como deuda explícita; **D** se acepta para siempre. Sin destino no se archiva. El ritual de archivo revisa las notas entrantes, las salientes y deja la tabla de pendientes en el comentario de In Review |
| **Documentación** | `docs-gate`, `/update-docs`, `/adr-new`, `/pr-describe` | `docs/adr/` (15 ADR), descripciones de PR (`openspec/changes/archive/*/reports/pr-description.md`, 37 ficheros), `readme.md` y `docs/` actualizados en el mismo PR |
| **Registro de IA** | Norma *prompts.md — synchronous AI log* de `docs/project-context.md` | `prompts.md` (herramientas, contexto, flujo y los prompts más significativos) y su registro completo en [`docs/ai-sessions/prompts/`](ai-sessions/prompts/): una sección por ticket, con el prompt literal y el ajuste humano, escrita en la misma sesión (con un hueco: DIS-111, un flujo ligero, no tiene sección; la de DIS-73, que el bloque autónomo de la deriva no dejó escrita, se añadió en los ajustes finales, [§90](ai-sessions/prompts/90-comando-drift-en-la-cli-e-informe-golden-de-deriva-dis-73.md)); `docs/ai-sessions/` |
| **Calidad en CI** | Stryker, `dependency-cruiser`, TypeDoc, `gitleaks`, Playwright, cobertura de Vitest | Jobs de [2.4](../readme.md#24-infraestructura-y-despliegue): mutación con umbral 80 (incremental en cada PR y en los push a la base, con la pasada completa a mano desde la PR #93), `lint:architecture`, `docs:coverage`, escaneo de secretos, E2E con Playwright (DIS-75) y cobertura informativa por paquete (DIS-77) |
| **Otras herramientas usadas de verdad** | `/privacy-ethics-check`, lista de comprobación del `security-reviewer`, `browser-automation`, Context7 MCP, Playwright MCP, paneles de agentes | Comprobación de privacidad en los pasos de verificación de cada change; 3 informes de seguridad (DIS-21, DIS-26 y DIS-44) con la lista del `security-reviewer` aplicada en línea; capturas de la web en `reports/` de DIS-58; documentación de librerías por Context7; paneles de dos revisores independientes y un resolutor en DIS-80, DIS-33 y DIS-82 |

`claude-auto-review.yml` y `claude-interactive.yml` vienen del kit, están en `.github/workflows/` y **no están activados** ([2.4](../readme.md#24-infraestructura-y-despliegue)): no forman parte de este flujo.

Herramientas y modelos: **Claude Code con Opus** para implementar, revisar y orquestar subagentes; **Claude Code con Sonnet** en los subagentes de pasos mecánicos (PR, archivo, cierre); en la Entrega 3, un **perfil autónomo de Claude Code** aparte (`CLAUDE_CONFIG_DIR`, [`docs/AUTONOMOUS-RUN.md`](AUTONOMOUS-RUN.md) §3) para las ejecuciones autónomas, y **paneles de agentes** en las revisiones que necesitan independencia (DIS-80, DIS-33 y DIS-82: revisor 1 `claude-opus-5-5`, revisor 2 `claude-sonnet-5-5` y un resolutor); **Playwright** para la suite E2E y las capturas de la web; **Cursor** en sesiones de criterio y de redacción; **Claude (Cowork / chat)** para planificar historias, propuestas y documentos largos (`prompts.md` §0.1).

## 8.3. IA en las seis fases del ciclo

| Fase | Qué hace la IA | Qué decide o comprueba la persona |
|---|---|---|
| Requisitos | `/enrich-us` lee la sub-issue y su padre en Linear, contrasta cada ejemplo del ticket con el código y propone criterios Dado/Cuando/Entonces | La autora responde las preguntas abiertas y fija las decisiones D1…Dn; en una ejecución autónoma las responde un subagente «ingeniero jefe», que las marca como suyas ([`docs/AUTONOMOUS-RUN.md`](AUTONOMOUS-RUN.md) §2 y §6) |
| Diseño | `/opsx:propose` escribe propuesta, diseño, specs y tareas; el `spec-auditor` busca huecos, contradicciones y decisiones sin tomar; `/adr-new` registra las decisiones de arquitectura | La autora aprueba el plan y contesta las preguntas del auditor; en una ejecución autónoma lo hace el ingeniero jefe, en rondas de corrección hasta que un `spec-auditor` nuevo da `APPROVED` |
| Implementación | El agente implementa escenario a escenario, con la capa de dominio aislada (`post-edit-quality`, `dependency-cruiser`) | Revisión de cada PR |
| **Pruebas** | **`tdd-test-writer` escribe los tests en RED a partir de los escenarios de la spec y de los criterios de aceptación**, antes del código; `/show-spec-working` ejercita la interfaz real (CLI, API, navegador) y guarda la salida; Stryker mide si los tests detectan cambios; la suite E2E con Playwright recorre las tres pantallas (DIS-75) y la cobertura por paquete se publica como dato informativo (DIS-77) | `protect-specs-and-tests` pide confirmación humana para modificar un test existente: un test no se cambia para que la suite pase |
| Despliegue | El agente diseñó y mantiene los jobs de CI (`scope`, `quality`, `verify`, `e2e`, `mutation`, `secrets`) y escribió `docs/DEPLOYMENT.md` con la salida real de `make up` (DIS-45) | En el flujo normal, el merge lo firma una persona. En las ejecuciones autónomas lo hace el agente, solo si la puerta `autonomous-merge-gate` lo permite (archivo, CI en verde, base protegida); las PR que tocan `.claude/` o `.cursor/` las fusiona siempre la autora ([8.7](../readme.md#87-ejecuciones-autónomas-de-la-entrega-3)) |
| Mantenimiento | `/opsx:archive` y `/opsx:sync` llevan las specs al estado vigente; cada hallazgo sale con destino A/B/C/D; `/update-docs` y `docs-gate` antes de cada commit; tickets de deuda nacidos de hallazgos (DIS-96, DIS-100 en la Entrega 2; DIS-105, DIS-107, DIS-110 y DIS-111 en la Entrega 3) | Qué se acepta como deuda (C) o como riesgo permanente (D) |

## 8.4. Ejemplo trazado de punta a punta: DIS-72

DIS-72 (CM-HU-11.1) convirtió la confianza de la respuesta en un valor calculado. Cada paso deja un artefacto:

1. **Issue en Linear:** [DIS-72](https://linear.app/distinta-ai4devs/issue/DIS-72/cm-hu-111-confidencets-con-seis-pesos-docsconfidencemd-real), sub-issue de la historia CM-HU-11, enriquecida con `/enrich-us`.
2. **Propuesta:** [`proposal.md`](../openspec/changes/archive/2026-10-15-confidence-score/proposal.md), [`design.md`](../openspec/changes/archive/2026-10-15-confidence-score/design.md) y las specs `confidence-score`, `claims-and-typing` y `explain`. Las decisiones D1–D4 de la autora y sus respuestas Q1–Q3 al auditor fijaron las seis señales y la fórmula sin término independiente.
3. **Auditoría:** [`2026-10-15-spec-audit.md`](../openspec/changes/archive/2026-10-15-confidence-score/reports/2026-10-15-spec-audit.md). El auditor marcó como bloqueante cómo contar una cita repetida (Q1) y otras dos preguntas que solo podía decidir la autora.
4. **Apply en TDD:** 64 escenarios en las tres specs del change, cada uno con un test del mismo nombre; un test falla si los pesos de `docs/CONFIDENCE.md` y los del código difieren; Stryker 97,06 %.
5. **Sesión de pesos con el modelo real:** [`2026-10-15-9-weights-session.md`](../openspec/changes/archive/2026-10-15-confidence-score/reports/2026-10-15-9-weights-session.md). Ahí salieron los dos hallazgos de la sesión: Ollama recortaba el prompt a unos 2 000 tokens (se resolvió sirviéndolo con `OLLAMA_CONTEXT_LENGTH=16384`, sin código) y el modelo envolvía el JSON en una valla. La autora pidió resolver la valla en el mismo change («no quiero dejar flecos»): `/opsx:update` añadió la decisión C9 y el grupo de tareas 8b. Con cinco respuestas reales, la autora mantuvo los pesos iniciales con los motivos que recomendó el agente.
6. **Tres revisiones:** [`verify-against-spec`](../openspec/changes/archive/2026-10-15-confidence-score/reports/2026-10-15-verify-against-spec.md) (el código hace lo que piden las specs), [`adversarial-review`](../openspec/changes/archive/2026-10-15-confidence-score/reports/2026-10-15-adversarial-review.md) (hallazgos menores con su destino) y [`show-spec-working`](../openspec/changes/archive/2026-10-15-confidence-score/reports/2026-10-15-show-spec-working.md).
7. **PR:** [#43](https://github.com/DisTinta/AI4Devs-finalproject/pull/43), con la descripción de [`pr-description.md`](../openspec/changes/archive/2026-10-15-confidence-score/reports/pr-description.md).
8. **Archivo y specs sincronizadas:** el change está en `openspec/changes/archive/2026-10-15-confidence-score/` y las specs vigentes en `openspec/specs/confidence-score/`, `claims-and-typing/` y `explain/`.
9. **Registro:** [§45 del registro de prompts](ai-sessions/prompts/45-confianza-calculada-pesos-publicados-y-salida-del-modelo-con-valla.md), con los tres prompts literales de la autora (dos de ellos están entre los más significativos de `prompts.md`), y [`docs/CONFIDENCE.md`](CONFIDENCE.md) con los pesos y sus motivos.

## 8.5. Cifras de evidencia

Calculadas del repositorio el 04-11-2026, sobre `final-project-CRN` tras el merge de la #108, no estimadas:

| Cifra | Valor | Cómo se calcula |
|---|---|---|
| Changes de OpenSpec archivados | **76** | Carpetas en `openspec/changes/archive/` (`ls -d openspec/changes/archive/*/ \| wc -l`) |
| Capacidades con spec vigente | 43 | Carpetas en `openspec/specs/` |
| Informes de revisión y verificación | **567** | Ficheros en `openspec/changes/archive/*/reports/` (`find openspec/changes/archive -path '*/reports/*' -type f \| wc -l`) |
| Informes de auditoría de la spec | 48, con 104 rondas de corrección | Ficheros `*spec-audit*.md` en los `reports/` archivados, y sus secciones `## Run <n>` |
| Tests | **2 796** en 267 ficheros, todos en verde con la base de datos de pruebas; sin ella, 2 443 pasan y 301 se saltan | `npx vitest run` en local (todos los proyectos de Vitest), con `DATABASE_URL` apuntando a `codemind_test` y sin ella |
| Mutation score | **93,76 %** | Último job `mutation` de CI en `final-project-CRN` (push del merge de la #108). Desde la PR #93 ese job es incremental también en los push a la base; la última pasada completa, en local durante DIS-69, dio 92,76 % |
| ADR | 15 | `docs/adr/` sin `README.md` ni `_template.md` |
| Sesiones de IA registradas | 8 | Ficheros en `docs/ai-sessions/` |
| PR fusionadas | **106** | 59 en la Entrega 2 y 47 en la Entrega 3 (`gh pr list --base <rama de entrega> --state merged`), más la #62 de la prueba en seco, en una rama temporal |
| Commits | 1 362 | `git rev-list --count --no-merges HEAD`, sin los de merge |
