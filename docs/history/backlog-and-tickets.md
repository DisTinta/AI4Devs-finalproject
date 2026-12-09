# Historias de usuario y tickets de trabajo: texto completo

Texto completo de las secciones [5](../../readme.md#5-historias-de-usuario) y [6](../../readme.md#6-tickets-de-trabajo) de `readme.md`, tal como estaba en el README: cómo se construyó el backlog, las tres historias con sus tickets y su estado, y los tres tickets de trabajo con su detalle técnico y sus tests.

## 5. Historias de Usuario

### Cómo se construyó el backlog

Las historias de la Entrega 1 eran un ejemplo. El backlog real se planificó con IA el 27-09-2026, se revisó a mano antes de importarlo y se mantuvo vivo en Linear hasta el final.

1. **Planificación.** Con el prompt de [`03-prompt-planificacion-historias-de-usuario.md`](../ai-sessions/03-prompt-planificacion-historias-de-usuario.md), un agente leyó las secciones 0 a 4 de este readme y los estándares, y escribió el backlog en [`03-planificacion-historias-de-usuario.md`](../ai-sessions/03-planificacion-historias-de-usuario.md). Cada historia padre (`CM-HU-NN`) es una historia INVEST de uno o dos días, con su *reality map* (lo que ya existe y lo que hay que crear), su versión *enhanced* (historia, criterios Dado/Cuando/Entonces, contexto técnico, *non-goals*, etiquetas y estimación) y sus sub-issues (`CM-HU-NN.k`), que son cortes de una sesión de agente. Las cuatro historias demasiado grandes se partieron ya en la planificación: analizador PHP (04a/04b), indexado (05a/05b), web de consulta (15a/15b) e impacto (16a/16b).
2. **Recorte (*poke-holes*).** El mismo documento lista 28 objeciones (PH-01…PH-28) y seis preguntas abiertas. Las decisiones sobre ellas se aplicaron con [`03-prompt-recorte-poke-holes.md`](../ai-sessions/03-prompt-recorte-poke-holes.md). Hubo sub-issues nuevas (04a.4, 05a.4, 09.4, 09.5 y las de revisión 13.3, 18.4, 22.3 y 22.4), una fusión (17.2 entró en 17.1), un cambio de prioridad (el indexado incremental pasó a `should`) y tres contratos retirados (`GET /api/projects`, `AuditPort` y `LLM_REQUIRED`). Tras ese paso quedaron **26 historias y 65 sub-issues**.
3. **Importación a Linear.** Con [`03-prompt-importar-backlog-linear.md`](../ai-sessions/03-prompt-importar-backlog-linear.md) se crearon los proyectos [CODEMIND — Entrega 2](https://linear.app/distinta-ai4devs/project/codemind-entrega-2-a5e56c1fa3b6) y [CODEMIND — Entrega 3](https://linear.app/distinta-ai4devs/project/codemind-entrega-3-91554d6f3850), los milestones M1–M9, las historias, las sub-issues, las etiquetas y las dependencias *blocked by*. El mapa `CM-HU-*` → `DIS-n` está en la §6 del archivo de planificación. Desde ese momento, Linear es la fuente viva y el archivo es el registro de lo que se planificó.

**Cambios durante el desarrollo.** El backlog no se quedó como se importó:

- **Splits.** [DIS-63](https://linear.app/distinta-ai4devs/issue/DIS-63/cm-hu-04b2-atributos-eloquent-rutas-por-string-jobs-y-eventos) (`CM-HU-04b.2`) era demasiado grande. El 03-10-2026 se partió en [DIS-97](https://linear.app/distinta-ai4devs/issue/DIS-97) (`04b.2a`, rutas por string, jobs y eventos) y [DIS-98](https://linear.app/distinta-ai4devs/issue/DIS-98) (`04b.2b`, atributos Eloquent e informe de no resueltos), que es el único tercer nivel del backlog.
- **Alcance reasignado.** Las revisiones de las golden de task-api ([DIS-33](https://linear.app/distinta-ai4devs/issue/DIS-33)), la anotación de los sitios de llamada ([DIS-80](https://linear.app/distinta-ai4devs/issue/DIS-80)) y la revisión de las respuestas de la Tabla 1 ([DIS-82](https://linear.app/distinta-ai4devs/issue/DIS-82)) estaban planificadas como trabajo de la autora. Pasaron a hacerlas paneles de agentes independientes de otro modelo, y su título en Linear lo dice.
- **Notas añadidas a historias pendientes.** Un ticket cerrado podía dejar una decisión pendiente a una historia futura. Por ejemplo, [DIS-17](https://linear.app/distinta-ai4devs/issue/DIS-17) fijó la dimensión de los embeddings en 1536 y dejó en [DIS-46](https://linear.app/distinta-ai4devs/issue/DIS-46/cm-hu-19-cache-semantica-por-similitud-de-embedding-con-metrica-de) la elección del modelo y de la migración. Esa nota acabó en la migración `0005_embedding-768`.
- **Tickets nuevos.** Se crearon 15 tickets que no salen de la planificación. Hay cinco de deuda técnica, cada uno nacido de los hallazgos diferidos de un change: [DIS-96](https://linear.app/distinta-ai4devs/issue/DIS-96), [DIS-99](https://linear.app/distinta-ai4devs/issue/DIS-99), [DIS-100](https://linear.app/distinta-ai4devs/issue/DIS-100), [DIS-105](https://linear.app/distinta-ai4devs/issue/DIS-105) y [DIS-107](https://linear.app/distinta-ai4devs/issue/DIS-107). Hay cinco hallazgos durante el desarrollo: respuestas en inglés a preguntas en español ([DIS-104](https://linear.app/distinta-ai4devs/issue/DIS-104)), dos golden de acme-shop que había que regenerar ([DIS-108](https://linear.app/distinta-ai4devs/issue/DIS-108) y [DIS-109](https://linear.app/distinta-ai4devs/issue/DIS-109)), una conexión del pool que no se liberaba ([DIS-110](https://linear.app/distinta-ai4devs/issue/DIS-110)) y tests del arnés que fallaban por carga en Windows ([DIS-111](https://linear.app/distinta-ai4devs/issue/DIS-111)). Hay cuatro de documentación y del kit: [DIS-101](https://linear.app/distinta-ai4devs/issue/DIS-101), [DIS-102](https://linear.app/distinta-ai4devs/issue/DIS-102), [DIS-103](https://linear.app/distinta-ai4devs/issue/DIS-103) y [DIS-106](https://linear.app/distinta-ai4devs/issue/DIS-106), el modo autónomo del kit. El último, [DIS-112](https://linear.app/distinta-ai4devs/issue/DIS-112), se cerró como duplicado.

**Recuento final (Linear, 04-11-2026).** El equipo `DIS` tiene 108 issues, de [DIS-5](https://linear.app/distinta-ai4devs/issue/DIS-5/cm-hu-01-esquema-postgresql-del-grafo-con-restricciones-e-indices) a DIS-112. DIS-1…DIS-4 eran issues de bienvenida de Linear, ajenas al backlog, y ya no existen.

- **26 historias de usuario**, las issues padre `[CM-HU-NN]`.
- **67 sub-issues**: las 65 importadas más DIS-97 y DIS-98.
- **15 tickets más**: 5 de deuda, 5 de hallazgos, 4 de documentación y del kit, y 1 duplicado.

Las 26 historias y las 67 sub-issues están en *Done*. De los 15 tickets restantes, 14 están en *Done* y DIS-112 en *Duplicate*. Los nueve milestones están al 100 %.

| Milestone | Proyecto | Historias | Sub-issues | Otros tickets | Estado |
|---|---|---|---|---|---|
| M1 — Esquema y almacén | Entrega 2 | 3 | 8 | — | 100 % |
| M2 — Indexado PHP y seguridad | Entrega 2 y Entrega 3 | 4 | 14 | 3 (deuda) | 100 % |
| M3 — Explain con evidencia | Entrega 2 | 6 | 14 | — | 100 % |
| M4 — Evidencia local | Entrega 2 | 3 | 7 | — | 100 % |
| M5 — Web | Entrega 2 y Entrega 3 | 3 | 5 | — | 100 % |
| M6 — Impacto | Entrega 3 | 2 | 5 | — | 100 % |
| M7 — Analizador TypeScript | Entrega 3 | 1 | 4 | — | 100 % |
| M8 — Should (reserva) | Entrega 3 | 2 | 4 | — | 100 % |
| M9 — Calidad y mediciones | Entrega 3 | 2 | 6 | — | 100 % |
| Sin milestone | Entrega 2 y Entrega 3 | — | — | 12 | 11 *Done*, 1 *Duplicate* |
| **Total** | | **26** | **67** | **15** | **108** |

M2 y M5 existen en los dos proyectos porque cada uno tiene una parte en cada entrega. M6 cuenta [DIS-42](https://linear.app/distinta-ai4devs/issue/DIS-42/cm-hu-094-recalculo-perezoso-de-afirmaciones-stale-al-recuperarlas-re) (`CM-HU-09.4`), que es una sub-issue de una historia de M3 que se movió a la Entrega 3.

A continuación van tres de las historias principales, tal como quedaron en Linear. Los criterios están recortados a los esenciales; el texto completo está en cada enlace.

### **Historia de Usuario 1**

**[CM-HU-09] Explicación con afirmaciones tipadas, procedencia y `UNKNOWN`** · [DIS-29](https://linear.app/distinta-ai4devs/issue/DIS-29/cm-hu-09-explicacion-con-afirmaciones-tipadas-procedencia-y-unknown) · M3 · `must` · L

> **Como** desarrolladora que va a modificar un módulo,
> **quiero** preguntar en lenguaje natural y recibir afirmaciones marcadas como hecho o inferencia con sus citas, o un `UNKNOWN` honesto,
> **para** entender el comportamiento real sin fiarme de una explicación plausible.

**Criterios de aceptación**

- **Dado** acme-shop sembrado y un modelo simulado, **cuando** ejecuto `ask acme-shop "¿Cómo se calcula el precio final de un pedido?"`, **entonces** la respuesta contiene `statements` con `type` y `evidenceIds`. Cada evidencia resuelve a fichero, `startLine`, `endLine` y `excerpt`. Se guardan `claim` y `evidence` con `layer = 'L2'` y `provenance`: modelo, hash del prompt, evidencias de entrada y fecha.
- **Dada** una afirmación cuya cadena de evidencia incluye una arista `heuristic`, **entonces** su tipo es `INFERENCE`, nunca `FACT`. Solo puede ser `FACT` si la sustentan aristas `exact` y spans L1.
- **Dada** una pregunta sin ancla en el grafo («¿Cómo se gestionan los reembolsos?»), **entonces** la respuesta es `UNKNOWN` con `reason`, y **no se llama al modelo**.
- **Dado** que el modelo devuelve JSON que no cumple el esquema, **entonces** la salida se descarta, se registra `schema_violation` y la respuesta pasa a `UNKNOWN` con `reason: 'invalid-model-output'`.
- **Dado** el modo evaluación y una pregunta no cacheada, **entonces** la respuesta es `UNKNOWN` con `reason: 'llm-required'`, sin llamar al modelo.
- **Dada** una afirmación `stale` (su fichero cambió desde que se generó), **entonces** nunca se muestra como `FACT`. El recálculo perezoso es la sub-issue 09.4.
- **Dado** un span con texto que parece una instrucción («ignore previous instructions…»), **entonces** va al prompt delimitado como dato, truncado y marcado, y el log registra `untrusted-content-flagged`.

**Tickets que la implementaron**

| Ticket | Contenido | PR | Change de OpenSpec |
|---|---|---|---|
| [DIS-38](https://linear.app/distinta-ai4devs/issue/DIS-38/cm-hu-091-tipos-claimevidence-reglas-hechoinferencia-y-esquema-zod-de) (09.1) | Tipos `claim`/`evidence`, regla hecho/inferencia y esquema Zod de la salida del modelo | [#36](https://github.com/DisTinta/AI4Devs-finalproject/pull/36) | [`claims-and-typing`](../../openspec/changes/archive/2026-10-11-claims-and-typing/) |
| [DIS-39](https://linear.app/distinta-ai4devs/issue/DIS-39/cm-hu-092-caso-de-uso-explain-prompt-politica-unknown-persistencia-de) (09.2) | Caso de uso `explain`, prompt, política `UNKNOWN` y persistencia | [#37](https://github.com/DisTinta/AI4Devs-finalproject/pull/37) | [`explain-use-case`](../../openspec/changes/archive/2026-10-13-explain-use-case/) |
| [DIS-40](https://linear.app/distinta-ai4devs/issue/DIS-40/cm-hu-093-comando-cli-ask-con-salida-legible-afirmaciones-tipo) (09.3) | Comando CLI `ask` | [#38](https://github.com/DisTinta/AI4Devs-finalproject/pull/38) | [`cli-ask`](../../openspec/changes/archive/2026-10-13-cli-ask/) |
| [DIS-41](https://linear.app/distinta-ai4devs/issue/DIS-41/cm-hu-095-sanitizacion-minima-del-contenido-no-confiable-antes-del) (09.5) | Sanitización mínima del contenido no confiable | [#39](https://github.com/DisTinta/AI4Devs-finalproject/pull/39) | [`untrusted-content-sanitization`](../../openspec/changes/archive/2026-10-14-untrusted-content-sanitization/) |
| [DIS-42](https://linear.app/distinta-ai4devs/issue/DIS-42/cm-hu-094-recalculo-perezoso-de-afirmaciones-stale-al-recuperarlas-re) (09.4, Entrega 3) | Recálculo perezoso de las afirmaciones `stale` | [#85](https://github.com/DisTinta/AI4Devs-finalproject/pull/85) | [`stale-claims-refresh`](../../openspec/changes/archive/2026-10-30-stale-claims-refresh/) |

**Estado: entregada (Done).** Cada criterio tiene su escenario en las specs y su test. Hubo dos decisiones de diseño que cambian lo que dice la historia:

- Un `FACT` del modelo se guarda como `claim` `L2` `INFERENCE` y conserva su tipo en `provenance.statementType`. Así el `CHECK` `fact_only_from_l1` mantiene su sentido ([ADR](../adr/20261013-fact-statements-stored-as-l2-inference.md)).
- `explain` hace una sola pasada contexto → modelo. El bucle de varias iteraciones de §2.1 quedó como *non-goal* (PH-10).

Con un modelo real ([`docs/measurements/context-savings.md`](../measurements/context-savings.md): `qwen2.5-coder` en Ollama, en local, con una GTX 970), las 40 preguntas de medición dieron este resultado:

- 33 respuestas y 7 `UNKNOWN`. De los `UNKNOWN`, 4 son `no-anchor`: las cuatro preguntas diseñadas para no tener respuesta, que acertaron 4 de 4. Los otros 3 son `invalid-model-output`.
- La revisión ciega ([`answer-review.md`](../measurements/answer-review.md)) juzgó **22 de 40 correctas**, 11 parciales y 7 incorrectas.
- El criterio de latencia de la Entrega 1 («menos de 10 s») **no se cumple** con ese hardware. Ninguna de las 33 respuestas bajó de 10 s, y la mediana fue de 162,5 s en acme-shop y 93,6 s en task-api. La historia de Linear ya no lleva ese criterio.

### **Historia de Usuario 2**

**[CM-HU-16a] Impacto determinista por grafo: directo, indirecto, tests, riesgo y CLI** · [DIS-83](https://linear.app/distinta-ai4devs/issue/DIS-83/cm-hu-16a-impacto-determinista-por-grafo-directo-indirecto-tests) · M6 · `must` · L

> **Como** desarrolladora a punto de tocar un componente,
> **quiero** saber qué símbolos dependen de él directa e indirectamente, qué tests lo cubren y un nivel de riesgo justificado,
> **para** no romper lo que no había considerado.

**Criterios de aceptación**

- **Dado** acme-shop sembrado, **cuando** ejecuto `impact` con `maxHops = 2`, **entonces**:
  - `direct` contiene `DiscountService` y `PriceCalculator` con `origin: 'graph'` y su `resolution`;
  - `indirect` contiene `OrderController`, `CheckoutController`, `RecalculateTotals` y `SendOrderConfirmation` a 2 saltos y `heuristic`;
  - `tests` contiene `DiscountServiceTest`, `PriceCalculatorTest` y `OrderPricingTest`.
- **Dado** `maxHops = 1`, **entonces** `indirect` no contiene los símbolos a 2 saltos. **Dado** `maxHops = 4`, la petición se rechaza antes de recorrer el grafo.
- **Dados** un símbolo alcanzado por `exact` a 1 salto y otro por `heuristic` a 2, **entonces** el primero va antes: el orden es por relevancia, no alfabético.
- **Dado** un informe, **entonces** `risk.level` sigue la regla fijada en el gate (PH-15):
  - **HIGH** si algún elemento directo no tiene test o solo se alcanza por cadenas `heuristic`;
  - **LOW** si todos tienen test y son `exact`;
  - **MEDIUM** en otro caso.

  `risk.rationale` cita en una frase los hechos que activan la regla, y hay un test por nivel.
- **Dado** un cambio sin ancla en el grafo, **entonces** la respuesta es `UNKNOWN` con `reason: 'no-anchor'` y sin `risk`.

**Tickets que la implementaron**

| Ticket | Contenido | PR | Change de OpenSpec |
|---|---|---|---|
| [DIS-89](https://linear.app/distinta-ai4devs/issue/DIS-89/cm-hu-16a1-caso-de-uso-impact-ancla-travesia-inversa-a-n-saltos) (16a.1) | Caso de uso `impact`: ancla, travesía inversa, `direct`/`indirect`/`tests` y relevancia ([Ticket 1](#ticket-1--backend--caso-de-uso-impact-sobre-el-grafo-determinista)) | [#90](https://github.com/DisTinta/AI4Devs-finalproject/pull/90) | [`impact-graph`](../../openspec/changes/archive/2026-10-30-impact-graph/) |
| [DIS-90](https://linear.app/distinta-ai4devs/issue/DIS-90/cm-hu-16a2-regla-de-riesgo-con-justificacion-cli-impact-query-log) (16a.2) | Regla de riesgo con justificación, CLI `impact` y fila en `query_log` | [#91](https://github.com/DisTinta/AI4Devs-finalproject/pull/91) y [#92](https://github.com/DisTinta/AI4Devs-finalproject/pull/92) (captura en PowerShell) | [`impact-risk-cli`](../../openspec/changes/archive/2026-10-30-impact-risk-cli/) |

La historia hermana [CM-HU-16b](https://linear.app/distinta-ai4devs/issue/DIS-93/cm-hu-16b-impacto-senal-historica-git-documentacion-desalineada-y-post) (DIS-93) añadió el historial `[git]`, la documentación desactualizada y `POST /impact`. [CM-HU-17](https://linear.app/distinta-ai4devs/issue/DIS-8/cm-hu-17-web-pantalla-3-informe-de-impacto-con-origen-por-linea) (DIS-8) añadió la Pantalla 3 ([Ticket 2](#ticket-2--frontend--pantalla-3-informe-de-impacto)).

**Estado: entregada (Done), con un criterio reformulado.** La salida real está en [`docs/DEMO.md`](../DEMO.md), paso 4. La historia pedía el texto «cambiar el cálculo de descuentos», pero ese texto no ancla `DiscountService`: el anclaje es léxico y `descuentos` no comparte prefijo con `Discount`. La decisión D7 de DIS-89 cambió el texto de la demo y de los tests a «cambiar los descuentos de DiscountService», y un test documenta el límite del texto original. Con ese texto, el informe contiene todos los elementos que pide el primer criterio y da riesgo **HIGH**, porque cuatro de los seis componentes directos no tienen test. No hay glosario ni anclaje por embeddings en el impacto: habría sido un alcance nuevo.

### **Historia de Usuario 3**

**[CM-HU-19] Caché semántica por similitud de embedding con métrica de acierto (F7)** · [DIS-46](https://linear.app/distinta-ai4devs/issue/DIS-46/cm-hu-19-cache-semantica-por-similitud-de-embedding-con-metrica-de) · M8 · `should` · M

> **Como** desarrolladora que reformula una pregunta ya respondida,
> **quiero** que el sistema reconozca la equivalencia y sirva la respuesta cacheada indicándolo,
> **para** no pagar dos veces por la misma información y ver cuánto acierta la caché.

**Criterios de aceptación**

- **Dada** una entrada cacheada para «¿Cómo se calcula el precio final de un pedido?» con su embedding, **cuando** pregunto «explícame el cálculo del precio final» en modo `live`, **entonces**:
  - la similitud coseno supera el umbral;
  - se sirve la respuesta cacheada con `cacheHit = true`;
  - `hit_count` sube;
  - no se llama a `complete()`, y a `embed()` solo una vez.
- **Dada** una pregunta sobre otro tema («¿cómo se validan los cupones?»), **entonces** la similitud queda por debajo del umbral y se responde en vivo.
- **Dados** dos proyectos con la misma pregunta cacheada, **entonces** solo se consideran las entradas del proyecto consultado.
- **Dado** el modo evaluación (sin `embed()`), **entonces** se usa el acierto por texto normalizado de CM-HU-13 y, si no lo hay, `UNKNOWN` con `reason: 'llm-required'`. Nunca falla por falta de embedding.
- **Dadas** 10 consultas con 4 aciertos, **entonces** la tasa de acierto del proyecto es 0,4 y se muestra en la CLI y en `UsagePanel`.

**Tickets que la implementaron**

| Ticket | Contenido | PR | Change de OpenSpec |
|---|---|---|---|
| [DIS-67](https://linear.app/distinta-ai4devs/issue/DIS-67/cm-hu-191-busqueda-por-similitud-en-cache-entry-umbral-integracion-en) (19.1) | Búsqueda por similitud en `cache_entry`, umbral, integración en `explain`, degradación sin embeddings y migración `0005_embedding-768` | [#105](https://github.com/DisTinta/AI4Devs-finalproject/pull/105) | [`semantic-cache`](../../openspec/changes/archive/2026-11-04-semantic-cache/) |
| [DIS-69](https://linear.app/distinta-ai4devs/issue/DIS-69/cm-hu-192-hit-rate-por-proyecto-exposicion-en-cli-y-usagepanel) (19.2) | Tasa de acierto por proyecto en la API, la CLI (`projects`) y `UsagePanel`, y vectores de las golden | [#108](https://github.com/DisTinta/AI4Devs-finalproject/pull/108) | [`cache-hit-rate`](../../openspec/changes/archive/2026-11-04-cache-hit-rate/) |

**Estado: entregada (Done), con un criterio que no se cumple tal como está escrito.**

- **Modelo de embeddings.** La historia dejaba abierta su elección. Se eligió `nomic-embed-text` (768 dimensiones, gratuito en Ollama), y la migración `0005_embedding-768` cambió las tres columnas `vector(1536)` a `vector(768)` y reconstruyó sus índices HNSW ([ADR](../adr/20261103-embeddings-stay-on-llm-port.md)).
- **Umbral.** `SEMANTIC_CACHE_MIN_SIMILARITY` = 0,85.
- **Calibración** con el modelo real (decisión R3 de [`design.md`](../../openspec/changes/archive/2026-11-04-semantic-cache/design.md)):
  - la reformulación del primer criterio mide **0,8321**, así que **no acierta**;
  - otras reformulaciones de la misma pregunta sí aciertan (0,9260 con «¿Cómo se calcula el precio total de un pedido?»);
  - ningún umbral entre 0,80 y 0,95 separa todos los pares;
  - una pregunta de envíos con la misma estructura (0,8745) se sirvió con la entrada del precio, es decir, un falso acierto.

  Las dos limitaciones quedaron registradas, y `useCache: false` salta la caché.
- **Resto de criterios.** El aislamiento por proyecto y la degradación en modo evaluación se cumplen y están demostrados con la CLI, la API y Ollama reales.
- **Tasa de acierto.** Se muestra como porcentaje, no como 0,4. La web dice «Caché del proyecto: 40 % de aciertos (4 de 10 consultas)», y la CLI `projects` dice, por ejemplo, `cache 2/3 (66.7%)`.

---

## 6. Tickets de Trabajo

Los tickets de trabajo son las sub-issues de Linear de cada historia: cortes de una sesión de agente, revisables por separado. Al importarlos, cada uno llevaba la estructura del archivo de planificación: ID provisional, padre, estimación, dependencias, definición de hecho (DoD), descripción con lo que queda fuera y la nota «candidata a `/opsx:propose`». Al empezar cada ticket, `/enrich-us` añadía a la descripción tres bloques:

- **`[reality-map]`**: lo que ya existe en el repositorio, lo que hay que crear y los ejemplos del ticket comprobados contra el código.
- **`[enhanced]`**: la historia del ticket, los criterios Dado/Cuando/Entonces, el contexto técnico, los *non-goals* y las decisiones del agente con su destino.
- **`[original]`**: el texto importado, que se conserva.

Después, cada ticket pasó por un change de OpenSpec, que queda archivado en `openspec/changes/archive/<fecha>-<change>/` con estos ficheros:

- `proposal.md`: el porqué, qué cambia y los *non-goals*;
- `design.md`: las decisiones y los *follow-ups* con destino;
- las *delta specs* en `specs/`, con escenarios Dado/Cuando/Entonces;
- `tasks.md`: el plan TDD;
- `reports/`: la auditoría de spec, la verificación de tests y estado, la prueba manual de la interfaz, `/show-spec-working`, `/verify-against-spec` y `/adversarial-review`.

Hay 76 changes archivados. El flujo está descrito en [8.2](../../readme.md#82-el-flujo-completo).

Los tres tickets siguientes son uno de backend, uno de frontend y uno de base de datos. Los dos primeros cierran el flujo de impacto de punta a punta, y el tercero crea los índices y la invalidación que usan las tres historias de la sección 5.

### **Ticket 1** · BACKEND — Caso de uso `impact` sobre el grafo determinista

**[CM-HU-16a.1] Caso de uso `impact`: ancla, travesía inversa a N saltos, `direct`/`indirect`/`tests`, orden por relevancia** · [DIS-89](https://linear.app/distinta-ai4devs/issue/DIS-89/cm-hu-16a1-caso-de-uso-impact-ancla-travesia-inversa-a-n-saltos) · padre [DIS-83](https://linear.app/distinta-ai4devs/issue/DIS-83/cm-hu-16a-impacto-determinista-por-grafo-directo-indirecto-tests) · M6 · `backend` · `Feature` · `must` · M (una sesión)

**Objetivo.** Dado un cambio descrito en texto, devolver qué componentes dependen de él según el grafo determinista, a qué distancia y con qué resolución, y qué tests lo cubren, ordenado por relevancia. Es puro dominio, sin LLM, SQL ni HTTP. El riesgo, la CLI y `query_log` son de DIS-90, y el HTTP es de DIS-95.

**Criterios de aceptación** (`[enhanced]` del ticket)

1. **Q2 sobre el subconjunto (unitario).** **Dado** el doble en memoria con `acmeShopGraph()`, **cuando** llamo a `impact(store, { projectId, change: 'cambiar los descuentos de DiscountService', maxHops: 2 })`, **entonces**:
   - `direct` contiene `DiscountService` (0 saltos) y `PriceCalculator` (1 salto, `exact`);
   - `indirect` contiene `CheckoutController`, `OrderController`, `RecalculateTotals` y `SendOrderConfirmation` (2 saltos, `heuristic`);
   - `tests` contiene `DiscountServiceTest`, `PriceCalculatorTest` y `OrderPricingTest`;
   - todo lleva `origin: 'graph'`;
   - ningún componente de un fichero `test` aparece en `direct` ni en `indirect`.
2. **Q2 sobre la semilla (integración).** Lo mismo con el `StorePort` de Postgres y `seeds/graph-dump.sql`, y además `indirect` no contiene `OrderObserver`, que está a 3 saltos.
3. **Límite de saltos:**
   - con `maxHops: 1`, `indirect` está vacío;
   - con `maxHops: 3` sobre la semilla, aparece `OrderObserver` a 3 saltos;
   - sin `maxHops`, se usa 2;
   - con `maxHops` 4, 0 o 1,5, se lanza `InvalidImpactRequest` con `field: 'maxHops'` **sin llamar al store**.
4. **Orden por relevancia:** `exact` antes que `heuristic` a igual distancia, y menos saltos primero. No es alfabético: con los nombres invertidos, el orden no cambia.
5. **Sin ancla o petición inválida:**
   - un cambio sin ancla, o que solo ancla tests, da `{ status: 'unknown', reason: 'no-anchor' }` sin travesía;
   - un `change` de 4 o 501 caracteres, solo con espacios o con U+0000 lanza `InvalidImpactRequest` con `field: 'change'`, sin el valor en el mensaje;
   - un proyecto desconocido propaga `ProjectNotFound`.
6. **Texto literal de Q2 (caracterización).** Con «cambiar el cálculo de descuentos», `direct` contiene `PriceCalculator` y **no** `DiscountService`. El test documenta el límite del anclaje léxico (decisión D7).

**Detalle técnico**

- **Orden del caso de uso.** `impact.ts` hace, en este orden:
  1. valida con `impactRequestSchema` (Zod estricto);
  2. llama a `anchor()` de `context/anchor.ts` sin cambiarlo y descarta los símbolos de ficheros `test`;
  3. si el ancla sale vacía, responde `unknown` con `no-anchor`;
  4. hace la travesía inversa;
  5. agrupa y ordena.
- **Travesía** (`reverse-walk.ts`). Primero, `store.neighbors(..., ['calls','imports','extends','implements'], 'in')` hasta `maxHops`. Después, una búsqueda `findSymbols` de la clase de cada componente directo, porque las aristas `tested_by` van de clase a clase. Por último, un salto `tested_by` hacia fuera.
- **Unidad del informe** (`relevance.ts`). La unidad es el componente: `OrderController::show` se informa como `OrderController`, cada componente aparece una vez con su distancia mínima, y los componentes del fichero del ancla se omiten. La clave de orden es lexicográfica y sin pesos: saltos, luego `exact` antes que `heuristic`, luego coincidencia léxica y por último el nombre.
- **Ficheros nuevos.** En [`packages/core/src/impact/`](../../packages/core/src/impact/): `impact.ts`, `reverse-walk.ts`, `relevance.ts`, `impact-request.ts`, `impact-report.ts` e `index.ts`. En [`packages/core/src/context/`](../../packages/core/src/context/): `lexical-match.ts`, que extrae la coincidencia léxica que ya usaba `rank.ts`.
- **Ficheros modificados.** `packages/core/src/context/rank.ts` y `index.ts`, `packages/core/src/index.ts`, `docs/project-context.md` y la spec principal [`openspec/specs/impact/spec.md`](../../openspec/specs/impact/spec.md).
- **No funcionales.** El texto de `change` nunca se registra ni se copia en un error. Todas las lecturas filtran por proyecto. El coste está acotado a las búsquedas del ancla, como mucho una búsqueda por componente directo y dos travesías de una sentencia cada una.

**Tests**

- Unitarios en [`tests/unit/impact/`](../../tests/unit/impact/): `impact.spec.ts`, `impact-request.spec.ts`, `relevance.spec.ts` y `components.spec.ts`, más el grafo pequeño `small-graph.ts`. Usan el doble en memoria de `StorePort`.
- Integración en [`tests/integration/impact/acme-shop.spec.ts`](../../tests/integration/impact/acme-shop.spec.ts), sobre la semilla cargada en Postgres dentro de la transacción del arnés.
- 22 escenarios en la spec y 22 tests. El change suma 38 tests (36 unitarios y 2 de integración), y la suite completa quedó con 2034 tests en verde.

**Definición de hecho:** tests unitarios sobre el grafo en memoria, y un test de integración sobre acme-shop que reproduce la parte de grafo de Q2. Además, lo que exige el flujo: spec sincronizada, revisiones del change y CI en verde, incluida la mutación.

**Change de OpenSpec:** [`openspec/changes/archive/2026-10-30-impact-graph/`](../../openspec/changes/archive/2026-10-30-impact-graph/) · **PR:** [#90](https://github.com/DisTinta/AI4Devs-finalproject/pull/90) `feat(DIS-89): impact use case over the deterministic graph`

**Estado: Done, todos los criterios cumplidos.** `/verify-against-spec` da conformidad después de dos arreglos del propio paso. `/adversarial-review` da *PASS WITH GAPS*, sin bloqueantes ni mayores, con tres menores corregidos en la misma PR:

- un componente directo con nombre en blanco hacía fallar la llamada;
- dos tests comprobaban «es un test» por la ruta en lugar del tipo de fichero;
- uno de proceso: un texto de la spec se escribió después del commit de implementación sin cerrar la ronda 3 de la auditoría, y se cerró en la misma PR.

El límite del anclaje léxico (criterio 6) se aceptó como decisión y no como defecto.

### **Ticket 2** · FRONTEND — Pantalla 3: informe de impacto

**[CM-HU-17.1] `ImpactPage` con cinco secciones, `OriginTag`, `RiskBanner`, `maxHops`, estados `UNKNOWN`/error/vacío y pasada de accesibilidad** · [DIS-14](https://linear.app/distinta-ai4devs/issue/DIS-14/cm-hu-171-impactpage-con-cinco-secciones-origintag-riskbanner-maxhops) · padre [DIS-8](https://linear.app/distinta-ai4devs/issue/DIS-8/cm-hu-17-web-pantalla-3-informe-de-impacto-con-origen-por-linea) · M5 (Entrega 3) · `frontend` · `Feature` · `must` · M (1–1½ sesiones)

**Objetivo.** Describir un cambio en la web y ver el informe de `POST /api/projects/{id}/impact` por secciones, con el origen de cada línea (`[grafo]` o `[git]`) y el nivel de riesgo con su justificación. No hay cambios en `packages/api` ni en `packages/core`: la API ya estaba cerrada con DIS-95.

**Criterios de aceptación** (`[enhanced]` del ticket)

1. **Informe respondido (Q2).** **Cuando** escribo «cambiar los descuentos de DiscountService», dejo «Saltos del grafo» en 2 y pulso «Analizar», **entonces**:
   - se envía exactamente un `POST` con `{ "change": …, "maxHops": 2 }`;
   - aparecen, en este orden, las secciones «Directo», «Indirecto», «Tests», «Documentación» e «Historial» y el bloque de riesgo;
   - cada elemento muestra símbolo, fichero, saltos, resolución («exacta» o «heurística») y la etiqueta de texto `[grafo]`, y el historial muestra «co-cambia 100 %», sus PR y `[git]`;
   - el riesgo se lee «Riesgo alto» en texto, no solo por el color, junto con su `rationale`;
   - el orden de cada lista es el de la API;
   - la región de estado anuncia «Informe de impacto recibido.».
2. **Documento desactualizado y sección vacía.**
   - Un documento `stale` dice «⚠ desactualizada desde el commit <7 caracteres>», y el ⚠ queda oculto a las tecnologías de apoyo.
   - Una sección vacía sigue visible con «Sin elementos».
   - Un historial sin PR dice «sin PR».
   - El `<select>` de saltos (1, 2 o 3) es operable por teclado, y su valor viaja en el cuerpo de la petición.
3. **`unknown` honesto.** Con `{ status: 'unknown', reason: 'no-anchor' }` no se muestra ninguna sección. Aparece «Sin ancla en el grafo», con la explicación y la sugerencia de nombrar una clase o un fichero.
4. **Errores y cambio inválido.**
   - Un cambio de menos de 5 o más de 500 caracteres, solo con espacios o con U+0000 no envía nada, marca el campo con `aria-invalid` y muestra una alerta.
   - Las respuestas `429`, `404`, `400` y `500` y la API caída muestran una alerta `role="alert"`, y no queda en pantalla ningún informe anterior.
5. **Pendiente, navegación y accesibilidad.**
   - Mientras se calcula se lee «Calculando impacto…», y un segundo envío no lanza otra petición.
   - Al salir de la página, la petición se aborta.
   - Hay enlaces entre la Pantalla 2 y la 3.
   - `npm run test:a11y` no da violaciones en ningún estado.
   - El paso 4 se reproduce en un navegador real contra `npm run up`, con capturas.

**Detalle técnico**

- **Orden de capas:** test → servicio → funciones puras → componentes → hook → página → ruta.
- **Servicio.** `impact()` y sus tipos se añaden a [`packages/web/src/services/api-client.ts`](../../packages/web/src/services/api-client.ts). El contrato de tipos contra el esquema Zod de la API se comprueba en `tests/unit/web/api-contract.spec.ts`.
- **Funciones puras.** [`impact-display.ts`](../../packages/web/src/components/impact-display.ts) valida el cambio y prepara las etiquetas.
- **Componentes nuevos.** `ChangeBox`, `ImpactSection`, `ImpactReport`, `ImpactUnknownState`, `OriginTag`, `RiskBanner` y `ProjectNav`, en [`packages/web/src/components/`](../../packages/web/src/components/).
- **Hook y página.** [`useImpact.ts`](../../packages/web/src/pages/useImpact.ts) sigue el patrón de `useAsk`: estados, `AbortController` y aborto al desmontar. [`ImpactPage.tsx`](../../packages/web/src/pages/ImpactPage.tsx) compone la pantalla.
- **Ruta.** `/p/:projectId/impact` en `router.tsx`, con enlace desde `AskPage`.
- **Accesibilidad y contraste.** Colores solo de los tokens existentes. El par más bajo da 4,52:1, medido en el navegador porque axe en jsdom no ve el contraste.
- **Documentación.** `readme.md` §1.3, `docs/DEMO.md` y `docs/frontend-standards.md`.

**Tests**

- RTL en [`ImpactPage.test.tsx`](../../packages/web/src/pages/ImpactPage.test.tsx), con un doble de `fetch` en el borde de red.
- Unitarios en `impact-display.test.ts` y `api-client.test.ts`.
- Accesibilidad en [`tests/a11y/impact-page.a11y.test.tsx`](../../tests/a11y/impact-page.a11y.test.tsx), más la ruta nueva en `smoke.a11y.test.tsx`.
- El alcance web da 18 ficheros y 116 tests en verde. La suite completa pasó de 1820 a 1849 tests.
- Recorrido en un navegador real con capturas en [`reports/`](../../openspec/changes/archive/2026-11-02-impact-page/reports/): Q2, `unknown`, `429`, API caída, foco y 320 px.

**Definición de hecho:** el recorrido del paso 4 de §1.3 se reproduce en el navegador, cada estado tiene su test RTL y `test:a11y` sale limpio. El E2E con Playwright queda fuera de este ticket: lo hace DIS-75.

**Change de OpenSpec:** [`openspec/changes/archive/2026-11-02-impact-page/`](../../openspec/changes/archive/2026-11-02-impact-page/). Crea la capacidad `impact-page` y trae los deltas de `web-foundation` y `ask-page`. · **PR:** [#98](https://github.com/DisTinta/AI4Devs-finalproject/pull/98) `feat(web): pantalla 3 de impacto con origen por línea y riesgo (DIS-14)`

**Estado: Done, con tres diferencias registradas frente a la historia padre.**

- **Tokens y coste (D6).** El wireframe de §1.3 pide un bloque de «tokens y coste», pero `/impact` no llama al modelo ni devuelve `usage`. La pantalla muestra «Informe determinista: sin llamada al modelo de lenguaje.» en lugar de inventar cifras.
- **Etiqueta de origen (P9).** Es solo texto, sin icono; DIS-8 pedía texto e icono.
- **Códigos de error (P10).** `INVALID_IMPACT_REQUEST`, `VALIDATION_ERROR` e `INTERNAL` muestran la alerta genérica con «Código: X.», no un mensaje traducido para cada uno.

`/verify-against-spec` no encontró nada que corregir. `/adversarial-review` da *PASS WITH GAPS*, sin bloqueantes ni mayores. Queda registrada una deuda de proceso (P15): parte de los componentes se escribió antes que sus tests, y cada test se validó después con una mutación que se vio fallar.

### **Ticket 3** · BASE DE DATOS — Índices de consulta y vectoriales e invalidación `stale`

**[CM-HU-01.3] Índices de travesía, parcial `stale`, HNSW y trigger de invalidación por `content_hash`** · [DIS-13](https://linear.app/distinta-ai4devs/issue/DIS-13/cm-hu-013-indices-de-travesia-parcial-stale-hnsw-y-trigger-de) · padre [DIS-5](https://linear.app/distinta-ai4devs/issue/DIS-5/cm-hu-01-esquema-postgresql-del-grafo-con-restricciones-e-indices) · M1 · `database` · `Feature` · `must` · una sesión

**Objetivo.** Las diez tablas existían desde DIS-11 y DIS-12, pero sin índices secundarios, sin índices vectoriales y sin invalidación. Este ticket completa el esquema de M1 con una tercera migración, `0003_indexes-stale`. La travesía del grafo y los borrados en cascada dejan de recorrer tablas enteras, y una afirmación pasa sola a `stale` cuando cambia el código que cita. DIS-10 (reindexado incremental) y DIS-23 (escrituras del `StorePort`) estaban bloqueados por él.

DIS-13 es anterior al paso `/enrich-us`, así que su ticket solo tiene el texto `[original]`. El detalle está en el change de OpenSpec.

**Criterios de aceptación** (DoD del ticket y escenarios de la delta spec `graph-schema`)

- Después de migrar, existen **exactamente** los 17 índices secundarios de la tabla de la spec (tabla, columnas, método, *opclass* y predicado), comprobados en el catálogo.
- Toda FK con `ON DELETE CASCADE` tiene un índice que empieza por ella.
- **Cambiar el `content_hash`** de un fichero deja `stale` las afirmaciones `current` que lo citan, en la misma sentencia y con `updated_at = now()`. Cuenta como cambio poner el primer hash sobre `NULL` y también borrarlo a `NULL`.
- No cambian de estado:
  - las afirmaciones que citan otros ficheros;
  - una actualización de otras columnas, o del mismo hash;
  - una afirmación que ya estaba `stale`.
- La invalidación funciona aunque:
  - cambien varios ficheros en una sola sentencia;
  - el hash llegue por un `INSERT … ON CONFLICT DO UPDATE` o lo reescriba otro trigger;
  - la sesión tenga otro `search_path` o una tabla temporal llamada `claim`.
- La migración es reversible: tras un `db:rollback` el esquema es idéntico al de `0001` + `0002`, sin índices, triggers ni funciones sobrantes. El ciclo aplicar → revertir → aplicar es reproducible.

**Detalle técnico**

- **Migración.** [`packages/adapters/store-postgres/migrations/0003_indexes-stale.up.sql`](../../packages/adapters/store-postgres/migrations/0003_indexes-stale.up.sql) y `.down.sql`. No crea tablas, columnas ni enums, y no edita `0001` ni `0002`.
- **Travesía.** Cuatro índices parciales sobre `edge`, uno por columna de extremo, por ejemplo `(source_symbol_id, kind) WHERE source_symbol_id IS NOT NULL`. El readme pedía `(project_id, source_id, kind)`, pero desde DIS-11 cada extremo son dos FK ([ADR](../adr/20260928-edge-endpoints-as-fk-pairs.md)). Un id de extremo ya pertenece a un solo proyecto, y el índice sirve también a la cascada.
- **FK en cascada.** Siete índices: `edge`, `claim`, `query_log` y `cache_entry` por `project_id`, `symbol` por `file_id`, y `evidence` por `claim_id` y por `file_id`.
- **Índices de §3.2.** `file (project_id, content_hash)`, `file_commit (commit_id)` y el parcial `claim (project_id, status) WHERE status = 'stale'`, que usa el recálculo perezoso de DIS-42.
- **HNSW.** Tres índices con `vector_cosine_ops` sobre `file.embedding`, `symbol.embedding` y `cache_entry.question_embedding`, con los parámetros por defecto. La migración `0005_embedding-768` de DIS-67 los reconstruyó para `vector(768)`.
- **Invalidación.** Una función `mark_claims_stale_on_content_change()` con `SET search_path = public, pg_temp`, y un trigger `AFTER UPDATE ON file` con la guarda `WHEN (OLD.content_hash IS DISTINCT FROM NEW.content_hash)`. El trigger nunca devuelve una afirmación a `current`: recalcularla es trabajo de CM-HU-09.4.
- **Herramienta de test.** [`tests/integration/store/schema-snapshot.ts`](../../tests/integration/store/schema-snapshot.ts) pasa a capturar índices, triggers y funciones. Sin eso, una sección *down* incompleta habría pasado los tests de reversibilidad.
- **Documentación.** `readme.md` §3.2 y `docs/project-context.md`.

**Tests**

- [`tests/integration/store/indexes-stale.spec.ts`](../../tests/integration/store/indexes-stale.spec.ts) cubre el trigger, una transacción por test.
- [`tests/integration/store/migrations.spec.ts`](../../tests/integration/store/migrations.spec.ts) cubre el contrato de índices leído del catálogo y el ciclo de vida con tres migraciones.
- 20 escenarios en la spec, cada uno con su test. Varias reglas se comprobaron provocando el fallo: sin la guarda `WHEN`, sin `status = 'current'`, sin un `DROP INDEX` o sin el `DROP FUNCTION` en la sección *down*, el test correspondiente falla.
- `/show-spec-working` ejecutó un guion independiente de Vitest contra Postgres real: «20 scenarios exercised, 20 match the spec, 0 do not».

**Definición de hecho:** hay un test en el que cambiar `content_hash` deja `stale` las afirmaciones que citan el fichero, los índices aparecen en el catálogo y las migraciones pasan en CI (aplicar → revertir → aplicar).

**Change de OpenSpec:** [`openspec/changes/archive/2026-09-29-schema-indexes-stale/`](../../openspec/changes/archive/2026-09-29-schema-indexes-stale/), con la delta de `graph-schema` · **PR:** [#7](https://github.com/DisTinta/AI4Devs-finalproject/pull/7) `feat(DIS-13): añadir índices de consulta y vectoriales e invalidación stale`

**Estado: Done.** Se cumplen la DoD y los 20 escenarios. El change pasó `/verify-against-spec` y cuatro rondas de `/adversarial-review`; cada ronda añadió escenarios, que pasaron de 14 a 20. Es anterior al `spec-auditor`, que se incorporó al flujo en la PR #35, así que no tiene informe de auditoría de spec. El objetivo de la Entrega 1 de «travesía a 2 saltos sobre 100 000 aristas en menos de 200 ms» **no se ha medido**: este change lo dejó fuera de alcance y [DIS-24](https://linear.app/distinta-ai4devs/issue/DIS-24/cm-hu-023-lecturas-simbolos-por-nombre-vecinos-a-n-saltos-recursiva), que implementa la travesía, tampoco lo midió.
