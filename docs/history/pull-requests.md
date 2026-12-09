# Pull requests por entrega

Detalle de la [sección 7 de `readme.md`](../../readme.md#7-pull-requests), que destaca tres PR, una por área. Aquí están la introducción original, la cuarta PR destacada y la lista completa de cada entrega, tal como estaban en el README.

Las pull requests se abren contra la rama de cada entrega —`feature/entrega-2-CRN` en la Entrega 2 y `final-project-CRN` en la Entrega 3— y se fusionan con *merge commit*, con CI en verde y solo después del commit de `/opsx:archive` del change. A 04-11-2026 hay **106 fusionadas**: **59** en la Entrega 2 (`gh pr list --base feature/entrega-2-CRN --state merged`: de la #1 a la #60, sin la #27, cerrada sin fusionar) y **47** en la Entrega 3 (`gh pr list --base final-project-CRN --state merged`: la #61 y de la #63 a la #108). La #62 es la prueba en seco del merge autónomo, fusionada en una rama temporal (`tmp-autonomous-dry-run`) que ya no existe. Las de producto llevan su ticket `DIS-n` en el título y en la rama y, si cambian comportamiento, su change de OpenSpec archivado en `openspec/changes/archive/` con los informes de revisión en `reports/`; las del kit, la CI y la doctrina no tienen ticket (#1–#3, #28, #35, #40, #63–#67, #70, #72, #73, #76, #80, #93, #96 y #97). Las descripciones las genera `/pr-describe` ([8.2](../../readme.md#82-el-flujo-completo)) y están en español, salvo varias del kit y de la CI de la Entrega 3, que están en inglés (#67, #70, #71, #72, #73, #76, #93 y #101).

La Entrega 1 anunció tres candidatas: esquema y analizador PHP, el flujo `explain` completo con web mínima, y el analizador TypeScript. El trabajo se partió en PR mucho más pequeñas, así que aquí se destacan **tres PR concretas, una por área**, y una cuarta de la Entrega 3: la del analizador TypeScript, que llegó en la Entrega 3 (#74, DIS-30, y #75, DIS-31) y cumplió su promesa: la descripción de la #74 dice que `git diff --stat final-project-CRN -- packages/core` está vacío.

## PR 4 · Analizador TypeScript (Entrega 3) — [#74](https://github.com/DisTinta/AI4Devs-finalproject/pull/74) `feat(analyzers): analizador TypeScript con símbolos, spans y aristas (DIS-30)`

La candidata que la Entrega 1 dejó para la Entrega 3. Añade `createTypeScriptAnalyzer()` en `packages/analyzers/typescript`: analiza los `.ts` de la entrada como un único programa del compilador sobre un host en memoria, sin biblioteca estándar ni acceso a disco, y emite símbolos (`class`, `interface`, `function`, `method`) con spans y firma, y aristas `exact` de `imports`, `extends` / `implements` y `tested_by`, con el mismo contrato `AnalyzerPort` que el analizador PHP. La descripción lleva la prueba prometida: `git diff --stat final-project-CRN -- packages/core` está vacío. Le siguió la #75 (DIS-31), con las llamadas `exact` resueltas con el `TypeChecker`. Las dos las hizo, de principio a fin, el primer bloque de ejecución autónoma con el workflow guardado ([8.7](../../readme.md#87-ejecuciones-autónomas-de-la-entrega-3)).

## Todas las PR de la Entrega 2

<details>
<summary>59 PR fusionadas (desplegar)</summary>

| PR | Ticket | Change de OpenSpec | Contenido |
|---|---|---|---|
| [#1](https://github.com/DisTinta/AI4Devs-finalproject/pull/1), [#2](https://github.com/DisTinta/AI4Devs-finalproject/pull/2) | — | — (harness) | Instalación del kit, OpenSpec, TypeDoc |
| [#3](https://github.com/DisTinta/AI4Devs-finalproject/pull/3) | — | — (planificación) | Backlog de producto e importación a Linear |
| [#4](https://github.com/DisTinta/AI4Devs-finalproject/pull/4), [#5](https://github.com/DisTinta/AI4Devs-finalproject/pull/5) | DIS-11 | `schema-graph-l1` | Esquema del grafo L1 y runner de migraciones |
| [#6](https://github.com/DisTinta/AI4Devs-finalproject/pull/6) | DIS-12 | `schema-history-claims` | Historial, afirmaciones, uso y caché |
| [#7](https://github.com/DisTinta/AI4Devs-finalproject/pull/7) | DIS-13 | `schema-indexes-stale` | Índices, HNSW e invalidación `stale` |
| [#8](https://github.com/DisTinta/AI4Devs-finalproject/pull/8) | DIS-22 | `test-db-isolation` | Transacción por test y factorías |
| [#9](https://github.com/DisTinta/AI4Devs-finalproject/pull/9) | DIS-23 | `store-graph-write` | Escritura transaccional del grafo |
| [#10](https://github.com/DisTinta/AI4Devs-finalproject/pull/10) | DIS-24 | `store-graph-read` | Lecturas del grafo por proyecto |
| [#11](https://github.com/DisTinta/AI4Devs-finalproject/pull/11) | DIS-35 | `git-history-extraction` | `GitPort` y autores seudonimizados |
| [#12](https://github.com/DisTinta/AI4Devs-finalproject/pull/12) | DIS-36 | `co-change-edges` | Aristas `co_changed` ponderadas |
| [#13](https://github.com/DisTinta/AI4Devs-finalproject/pull/13) | DIS-47 | `analyzer-port-and-php-structure` | `AnalyzerPort` y analizador PHP |
| [#14](https://github.com/DisTinta/AI4Devs-finalproject/pull/14) | DIS-49 | `php-declarative-edges` | Aristas declarativas de PHP |
| [#15](https://github.com/DisTinta/AI4Devs-finalproject/pull/15) | DIS-52 | `php-declared-type-calls` | Llamadas `exact` por tipo declarado |
| [#16](https://github.com/DisTinta/AI4Devs-finalproject/pull/16), [#17](https://github.com/DisTinta/AI4Devs-finalproject/pull/17) | DIS-61 | `php-laravel-heuristics-1` | Facades, bindings y `__call` |
| [#18](https://github.com/DisTinta/AI4Devs-finalproject/pull/18) | DIS-97 | `php-laravel-heuristics-2a` | Rutas por string, jobs y eventos |
| [#19](https://github.com/DisTinta/AI4Devs-finalproject/pull/19) | DIS-98 | `php-laravel-heuristics-2b` | Atributos Eloquent y no resueltos |
| [#20](https://github.com/DisTinta/AI4Devs-finalproject/pull/20) | DIS-96 | `analyzer-php-debt` | Deuda del analizador PHP |
| [#21](https://github.com/DisTinta/AI4Devs-finalproject/pull/21) | DIS-99 | `analyzer-port-edges-tsdoc` | TSDoc de las aristas |
| [#22](https://github.com/DisTinta/AI4Devs-finalproject/pull/22) | DIS-84 | `security-gateway` | Redacción de secretos y confinamiento de rutas |
| [#23](https://github.com/DisTinta/AI4Devs-finalproject/pull/23) | DIS-85 | `index-repository` | Caso de uso de indexado |
| [#24](https://github.com/DisTinta/AI4Devs-finalproject/pull/24) | DIS-86 | `cli-index-command` | Comando `index` |
| [#25](https://github.com/DisTinta/AI4Devs-finalproject/pull/25) | DIS-100 | `index-repository-debt` | Deuda del indexado |
| [#26](https://github.com/DisTinta/AI4Devs-finalproject/pull/26) | DIS-87 | `ci-secret-scan` | `gitleaks` en CI |
| [#28](https://github.com/DisTinta/AI4Devs-finalproject/pull/28) | — | — (doctrina) | Revisión previa al merge en cada `tasks.md` |
| [#29](https://github.com/DisTinta/AI4Devs-finalproject/pull/29) | DIS-91 | `seed-build` | Semilla reproducible |
| [#30](https://github.com/DisTinta/AI4Devs-finalproject/pull/30) | DIS-92 | `seed-load-and-projects` | `db:seed` y `cli projects` |
| [#31](https://github.com/DisTinta/AI4Devs-finalproject/pull/31) | DIS-17 | `llm-adapter` | `LlmPort` y adaptador compatible OpenAI |
| [#32](https://github.com/DisTinta/AI4Devs-finalproject/pull/32) | DIS-18 | `llm-evaluation-budget` | Modo evaluación y techo de gasto |
| [#33](https://github.com/DisTinta/AI4Devs-finalproject/pull/33) | DIS-27 | `context-engine-anchor-expand` | Anclaje y expansión |
| [#34](https://github.com/DisTinta/AI4Devs-finalproject/pull/34) | DIS-28 | `context-engine-rank-budget` | Ranking y presupuesto de tokens |
| [#35](https://github.com/DisTinta/AI4Devs-finalproject/pull/35) | — | — (harness) | `spec-auditor` obligatorio entre propose y apply |
| [#36](https://github.com/DisTinta/AI4Devs-finalproject/pull/36) | DIS-38 | `claims-and-typing` | Afirmaciones tipadas y cuarentena |
| [#37](https://github.com/DisTinta/AI4Devs-finalproject/pull/37) | DIS-39 | `explain-use-case` | Caso de uso `explain` |
| [#38](https://github.com/DisTinta/AI4Devs-finalproject/pull/38) | DIS-40 | `cli-ask` | Comando `ask` |
| [#39](https://github.com/DisTinta/AI4Devs-finalproject/pull/39) | DIS-41 | `untrusted-content-sanitization` | Sanitización del contenido no confiable |
| [#40](https://github.com/DisTinta/AI4Devs-finalproject/pull/40) | — | — (CI) | Stryker incremental en un job propio |
| [#41](https://github.com/DisTinta/AI4Devs-finalproject/pull/41) | DIS-68 | `evidence-verifier-syntactic` | Verificación sintáctica de citas |
| [#42](https://github.com/DisTinta/AI4Devs-finalproject/pull/42) | DIS-70 | `evidence-verifier-semantic` | Verificación semántica de citas |
| [#43](https://github.com/DisTinta/AI4Devs-finalproject/pull/43) | DIS-72 | `confidence-score` | Confianza calculada |
| [#44](https://github.com/DisTinta/AI4Devs-finalproject/pull/44) | DIS-74 | `query-usage-log` | Uso por consulta en `query_log` |
| [#45](https://github.com/DisTinta/AI4Devs-finalproject/pull/45) | DIS-76 | `api-foundation` | Base HTTP de la API |
| [#46](https://github.com/DisTinta/AI4Devs-finalproject/pull/46) | DIS-78 | `ask-endpoint` | `POST /ask` |
| [#47](https://github.com/DisTinta/AI4Devs-finalproject/pull/47) | DIS-21 | `evaluation-cache` | Caché por pregunta normalizada |
| [#48](https://github.com/DisTinta/AI4Devs-finalproject/pull/48) | DIS-26 | `golden-cache-build` | Respuestas *golden* con Ollama |
| [#49](https://github.com/DisTinta/AI4Devs-finalproject/pull/49), [#50](https://github.com/DisTinta/AI4Devs-finalproject/pull/50) | DIS-34 | flujo ligero | Revisión de las golden y firma de la autora |
| [#51](https://github.com/DisTinta/AI4Devs-finalproject/pull/51) | DIS-44 | `verify-smoke` | `npm run verify` real |
| [#52](https://github.com/DisTinta/AI4Devs-finalproject/pull/52) | DIS-45 | flujo ligero | `DEMO.md`, `DEPLOYMENT.md` y `TESTING.md` con salida real |
| [#53](https://github.com/DisTinta/AI4Devs-finalproject/pull/53) | DIS-58 | `web-foundation` | Andamiaje web |
| [#54](https://github.com/DisTinta/AI4Devs-finalproject/pull/54) | DIS-60 | `project-picker` | Pantalla 1 |
| [#56](https://github.com/DisTinta/AI4Devs-finalproject/pull/56) | DIS-65 | `ask-page` | Pantalla 2: pregunta, sugeridas, afirmaciones tipadas y evidencia |
| [#57](https://github.com/DisTinta/AI4Devs-finalproject/pull/57) | DIS-66 | `ask-page-states` | Pantalla 2: panel de uso y estados `UNKNOWN`, `429` y error |
| [#55](https://github.com/DisTinta/AI4Devs-finalproject/pull/55) | DIS-101 | flujo ligero | El readme de la Entrega 2 y el experimento del workflow |
| [#58](https://github.com/DisTinta/AI4Devs-finalproject/pull/58) | DIS-102 | `cross-shell-demo-spanish-docs` | Arranque y guion de demo iguales en PowerShell y Bash, guías en español |
| [#59](https://github.com/DisTinta/AI4Devs-finalproject/pull/59) | DIS-103 | `real-model-clean-clone` | Probar con un modelo real desde un clon limpio |
| [#60](https://github.com/DisTinta/AI4Devs-finalproject/pull/60) | DIS-101 | flujo ligero | Cierre del experimento: tanda 4, prueba manual de la autora y su conclusión |

</details>

## Todas las PR de la Entrega 3

<details>
<summary>47 PR fusionadas en <code>final-project-CRN</code>, más la #62 de la prueba en seco (desplegar)</summary>

| PR | Ticket | Change de OpenSpec | Contenido |
|---|---|---|---|
| [#61](https://github.com/DisTinta/AI4Devs-finalproject/pull/61) | DIS-106 | `autonomous-run-switch` | Modo autónomo del kit: interruptor manual, puerta de merge y paridad con Cursor |
| [#62](https://github.com/DisTinta/AI4Devs-finalproject/pull/62) | — | — (prueba en seco) | Merge autónomo de prueba, fusionado en la rama temporal `tmp-autonomous-dry-run` |
| [#63](https://github.com/DisTinta/AI4Devs-finalproject/pull/63) | — | — (kit) | Configuración propia de `gh` para la ejecución autónoma |
| [#64](https://github.com/DisTinta/AI4Devs-finalproject/pull/64) | — | — (tests) | Fotos de `seed-load` limitadas a los proyectos del seed y del test |
| [#65](https://github.com/DisTinta/AI4Devs-finalproject/pull/65) | — | — (kit) | Guía paso a paso de la ejecución autónoma |
| [#66](https://github.com/DisTinta/AI4Devs-finalproject/pull/66) | — | — (kit) | Avisos de inicio de sesión visibles en la terminal |
| [#67](https://github.com/DisTinta/AI4Devs-finalproject/pull/67) | — | — (kit) | Rondas de corrección de la auditoría en modo autónomo |
| [#68](https://github.com/DisTinta/AI4Devs-finalproject/pull/68) | DIS-104 | `answer-language` | Respuestas en el idioma de la pregunta |
| [#69](https://github.com/DisTinta/AI4Devs-finalproject/pull/69) | DIS-105 | `dis-105-npm-audit-debt` | Deuda de `npm audit`: Vitest 4.1, Vite 8, Stryker 10 y Node 22.12 |
| [#70](https://github.com/DisTinta/AI4Devs-finalproject/pull/70) | — | — (kit) | Contrato autónomo endurecido tras el piloto DIS-104/DIS-105 |
| [#71](https://github.com/DisTinta/AI4Devs-finalproject/pull/71) | DIS-104 | flujo ligero | Firma de la autora de las golden regeneradas |
| [#72](https://github.com/DisTinta/AI4Devs-finalproject/pull/72) | — | — (kit) | `scripts/dev-processes.mjs` para parar procesos huérfanos |
| [#73](https://github.com/DisTinta/AI4Devs-finalproject/pull/73) | — | — (kit) | Workflow guardado `.claude/workflows/autonomous-sdd.js` |
| [#74](https://github.com/DisTinta/AI4Devs-finalproject/pull/74) | DIS-30 | `ts-analyzer-structure` | Analizador TypeScript: símbolos, spans y aristas |
| [#75](https://github.com/DisTinta/AI4Devs-finalproject/pull/75) | DIS-31 | `ts-calls-exact` | Llamadas `exact` de TypeScript con el `TypeChecker` |
| [#76](https://github.com/DisTinta/AI4Devs-finalproject/pull/76) | — | — (kit) | El workflow espera la CI en primer plano |
| [#77](https://github.com/DisTinta/AI4Devs-finalproject/pull/77) | DIS-32 | `task-api-seed-golden` | Semilla y golden de task-api: dos proyectos de muestra |
| [#78](https://github.com/DisTinta/AI4Devs-finalproject/pull/78) | DIS-80 | `callsite-annotations` | Anotación de sitios de llamada por un panel de agentes |
| [#79](https://github.com/DisTinta/AI4Devs-finalproject/pull/79) | DIS-33 | `golden-independent-review` | Revisión independiente de las golden por un panel de agentes |
| [#80](https://github.com/DisTinta/AI4Devs-finalproject/pull/80) | — | — (docs) | Ollama vuelve a usar la GPU |
| [#81](https://github.com/DisTinta/AI4Devs-finalproject/pull/81) | DIS-107 | `ts-await-using-golden-regen` | `using` / `await using` fuera de los símbolos y golden regeneradas |
| [#82](https://github.com/DisTinta/AI4Devs-finalproject/pull/82) | DIS-9 | `index-endpoint` | `POST /api/projects/{id}/index` |
| [#83](https://github.com/DisTinta/AI4Devs-finalproject/pull/83) | DIS-111 | flujo ligero | `tests/harness` en su propio proyecto de Vitest |
| [#84](https://github.com/DisTinta/AI4Devs-finalproject/pull/84) | DIS-10 | `incremental-indexing` | Reindexado incremental por `content_hash` |
| [#85](https://github.com/DisTinta/AI4Devs-finalproject/pull/85) | DIS-42 | `stale-claims-refresh` | Recálculo perezoso de afirmaciones `stale` |
| [#86](https://github.com/DisTinta/AI4Devs-finalproject/pull/86) | DIS-110 | `pool-transaction-release` | Conexión del pool destruida tras un fallo de `BEGIN` o `ROLLBACK` |
| [#87](https://github.com/DisTinta/AI4Devs-finalproject/pull/87) | DIS-110 | `golden-review-dis-110-r2` | Segunda ronda golden y `Purpose` de `explain` |
| [#88](https://github.com/DisTinta/AI4Devs-finalproject/pull/88) | DIS-110 | `open-store-test-flake` | Carrera del test de liberación de conexiones |
| [#89](https://github.com/DisTinta/AI4Devs-finalproject/pull/89) | DIS-110 | `integration-test-races` | Carreras de la suite de integración en paralelo |
| [#90](https://github.com/DisTinta/AI4Devs-finalproject/pull/90) | DIS-89 | `impact-graph` | Caso de uso `impact` sobre el grafo determinista |
| [#91](https://github.com/DisTinta/AI4Devs-finalproject/pull/91) | DIS-90 | `impact-risk-cli` | Riesgo, fila de `query_log` y comando `impact` |
| [#92](https://github.com/DisTinta/AI4Devs-finalproject/pull/92) | DIS-90 | flujo ligero | Captura en PowerShell del paso 4 de la demo |
| [#93](https://github.com/DisTinta/AI4Devs-finalproject/pull/93) | — | — (CI) | Mutación incremental en los push a la base, pasada completa a mano |
| [#94](https://github.com/DisTinta/AI4Devs-finalproject/pull/94) | DIS-94 | `impact-history-docs` | Historial y documentación en el informe de impacto |
| [#95](https://github.com/DisTinta/AI4Devs-finalproject/pull/95) | DIS-95 | `http-impact` | `POST /impact` |
| [#96](https://github.com/DisTinta/AI4Devs-finalproject/pull/96) | — | — (kit) | Sin traspaso de PowerShell a la autora; specs principales antes del archivo |
| [#97](https://github.com/DisTinta/AI4Devs-finalproject/pull/97) | — | — (kit) | `CMD_TEST` con los proyectos `dom`, `seed-build` y `node` |
| [#98](https://github.com/DisTinta/AI4Devs-finalproject/pull/98) | DIS-14 | `impact-page` | Pantalla 3 de impacto |
| [#99](https://github.com/DisTinta/AI4Devs-finalproject/pull/99) | DIS-75 | `e2e-playwright-suite` | Suite E2E con Playwright y job `e2e` |
| [#100](https://github.com/DisTinta/AI4Devs-finalproject/pull/100) | DIS-77 | `informative-coverage` | Cobertura informativa por paquete |
| [#101](https://github.com/DisTinta/AI4Devs-finalproject/pull/101) | DIS-77 | flujo ligero | Comentarios `// Spec:` apuntando al change archivado |
| [#102](https://github.com/DisTinta/AI4Devs-finalproject/pull/102) | DIS-79 | `graph-quality-measurement` | Medición de la calidad del grafo (Tabla 2) |
| [#103](https://github.com/DisTinta/AI4Devs-finalproject/pull/103) | DIS-81 | `context-measurement` | Medición del ahorro de contexto y del verificador (Tabla 1) |
| [#104](https://github.com/DisTinta/AI4Devs-finalproject/pull/104) | DIS-82 | `answer-review` | Revisión de las respuestas de la Tabla 1 por un panel ciego |
| [#105](https://github.com/DisTinta/AI4Devs-finalproject/pull/105) | DIS-67 | `semantic-cache` | Búsqueda por similitud en la caché de respuestas |
| [#106](https://github.com/DisTinta/AI4Devs-finalproject/pull/106) | DIS-71 | `add-drift-detection` | Detección de deriva entre documentos y código |
| [#107](https://github.com/DisTinta/AI4Devs-finalproject/pull/107) | DIS-73 | `add-cli-drift` | Comando `drift` e informe golden de deriva |
| [#108](https://github.com/DisTinta/AI4Devs-finalproject/pull/108) | DIS-69 | `cache-hit-rate` | Tasa de aciertos de caché y vectores de las golden |

</details>

**La Entrega 1 se sometió desde la rama `feature/entrega-1-CRN`**, en una pull request que solo contenía los dos documentos y los wireframes. Queda anotada aquí por trazabilidad, pero no cuenta como una de las tres: no muestra nada del proceso de desarrollo. Las ramas de entrega, con las iniciales que exige la mecánica del máster, son `feature/entrega-1-CRN`, `feature/entrega-2-CRN` y `final-project-CRN`.
