# Registro de la entrega

Historial de CODEMIND que antes estaba dentro de [`readme.md`](../../readme.md): el estado de cada entrega, las recomendaciones de la revisión de la Entrega 1, las notas de decisión fechadas y las notas de alineación con el código. Se conserva tal como se escribió; el README resume el estado vigente.

## Estado de la entrega (Entrega 3, 12 de noviembre de 2026)

Estaba al principio del README.

> **Estado de la entrega**
>
> Este documento corresponde a la **Entrega 3 — entrega final** (12 de noviembre de 2026). Describe el sistema tal como está en la rama `final-project-CRN`, con todos los tickets de Linear cerrados.
>
> - **Entrega 1** (24 de septiembre): documentación técnica.
> - **Entrega 2** (22 de octubre): flujo principal operativo por CLI y API — indexar un repositorio PHP/Laravel, preguntar con evidencia verificada, confianza calculada, uso y coste por consulta, caché de respuestas y `npm run verify` — y la web con las pantallas 1 (selección de proyecto) y 2 (consulta).
> - **Entrega 3** (12 de noviembre): se entregaron el analizador TypeScript (DIS-30, DIS-31), el reindexado por API e incremental (DIS-9, DIS-10), el impacto por CLI, API y Pantalla 3 (DIS-89, DIS-90, DIS-94, DIS-95, DIS-14), la deriva documental `drift` (DIS-71, DIS-73), la caché semántica de 768 dimensiones con su tasa de acierto (DIS-67, DIS-69), las Tablas 1 y 2 medidas (DIS-79, DIS-81, DIS-82), los tests E2E con Playwright (DIS-75), la cobertura informativa junto a la mutación (DIS-77) y las respuestas en el idioma de la pregunta (DIS-104).
>
> La sección 7 recoge las pull requests reales de las Entregas 2 y 3, y la [sección 8](../../readme.md#8-flujo-de-trabajo-con-ia-y-sdd-harness-kit) el flujo de trabajo con IA con el que se han hecho.
>
> **Sobre la evidencia de funcionamiento:** el repositorio levantable en local (`npm run up`, el mismo comando en PowerShell y en Bash), el guion [`docs/DEMO.md`](../DEMO.md) con la salida real de cada paso y `npm run verify`. Los wireframes de las tres pantallas siguen en [1.3](#13-diseño-y-experiencia-de-usuario) como referencia visual de la web.
>
> **Recomendaciones de la revisión de la Entrega 1**
>
> | Recomendación | Estado | Dónde |
> |---|---|---|
> | Medir la latencia y las llamadas del verificador en cada consulta | Aplicado tras la revisión (14-10-2026) | `query_log.verify_latency_ms` y `verify_calls`, DIS-74 ([3.2](../../readme.md#32-descripción-de-entidades-principales)) |
> | Alinear el contrato OpenAPI con la decisión de indexar solo por CLI | Aplicado tras la revisión | [4](../../readme.md#4-especificación-de-la-api): `/index` sale del contrato y vuelve con DIS-9 solo como reindexado de un proyecto ya creado por la CLI, sin rutas (cuerpo `{incremental?}`) |
> | Decidir qué pasa con los embeddings | Aplicado tras la revisión: se documenta el estado | Nota de [2.2](../../readme.md#22-descripción-de-componentes-principales); la decisión del puerto la tomó DIS-67 ([ADR](../adr/20261103-embeddings-stay-on-llm-port.md)) |
> | Mostrar la IA en las fases de Pruebas, Despliegue y Mantenimiento | Aplicado tras la revisión | [8.3](../../readme.md#83-ia-en-las-seis-fases-del-ciclo) |
> | Medir el verificador | Aplicado (DIS-81) | Tabla 1 de [2.6](../../readme.md#26-tests) e [informe de la medición](../measurements/context-savings.md); la Tabla 2 la midió DIS-79 |
> | Aristas con un extremo polimórfico sin clave foránea | Ya resuelto antes de la revisión | Dos FK por extremo y `CHECK` (ADR `20260928-edge-endpoints-as-fk-pairs`) |
> | Confinamiento de rutas con `startsWith` | Ya resuelto antes de la revisión | `path.relative` en `path-policy.ts` ([2.5](../../readme.md#25-seguridad)) |
> | Acceso a Git detrás de un puerto | Ya resuelto antes de la revisión | `GitPort` (DIS-35) |
> | Harness de trabajo con IA instalado en el repositorio | Ya resuelto antes de la revisión | `ai-specs/`, `.claude/`, `openspec/` ([8.1](../../readme.md#81-el-kit-sdd-harness-kit)) |
> | Que el servidor no acepte rutas de repositorio | Ya resuelto antes de la revisión | La API no recibe rutas: solo reindexa un proyecto creado por la CLI desde su raíz guardada |
> | Acotar el proyecto a un solo analizador | **No aplicado** | La planificación en Linear (hitos M1–M9) ya ordena las entregas: PHP en la Entrega 2 y TypeScript en la 3. Los dos analizadores están entregados (TypeScript en las PR #74 y #75) y medidos en la Tabla 2 de [2.6](../../readme.md#26-tests) (DIS-79) |

## Notas de decisión del 5 de septiembre de 2026

Cada nota estaba en la sección del README que indica su título.

### Cabecera: evidencia de funcionamiento

> **Decisión (5 sep 2026).** Antes: evidencia = demo alojada + local. Ahora: **solo local**. Motivo: sin coste de hosting/dominio y un único entorno fiable el día de la revisión. Detalle en `proposal-codemind/05-propuesta-v4-evidencia-local-hibrido-ollama.md`.

### 0.4. URL del proyecto

> **Decisión (5 sep 2026).** Antes: §0.4 apuntaba a una demo alojada en servidor propio (pendiente Entrega 3). Ahora: la “URL del proyecto” es el **repo + arranque local**. Motivo: eliminar dependencia de un servidor el día de la revisión y evitar coste de hosting/dominio.

### 1.2. Características y funcionalidades principales

> **Decisión (5 sep 2026).** Antes: Camino A (demo alojada) + Camino B (local). Ahora: solo el local, con evaluación sin key. Motivo: fricción cero para el evaluador y sin servidor propio.

### 1.3. Diseño y experiencia de usuario

> **Decisión (5 sep 2026).** Se eliminó la demo alojada de esta lista. La evidencia queda acotada a local + DEMO.md + verify.

### 1.4. Variables de entorno

> **Decisión (5 sep 2026).** Antes: `LLM_API_KEY` obligatoria. Ahora: **opcional**; evaluación sin key; desarrollo libre con Ollama. Motivo: 0 € y 0 fricción para quien evalúa.

### 2.4. Infraestructura y despliegue

> **Decisión (5 sep 2026).** Antes: el diagrama incluía registro de imágenes → servidor propio + proxy TLS + API LLM obligatoria. Ese destino de hosting se **descartó para la evaluación** (coste, dominio, punto único de fallo). El Compose local sigue siendo el artefacto único de ejecución.

## Contrato de la API alineado con el código (§4)

Estaba al principio de la sección 4 del README, antes del contrato OpenAPI.

> **Alineado con el código (DIS-101, DIS-9).** La versión de la Entrega 1 publicaba `POST /api/projects/{projectId}/index` con un `jobId` que nadie podía consultar; DIS-101 lo quitó del contrato y DIS-9 lo devuelve con otra forma: **la API nunca recibe una ruta del sistema de ficheros: reindexa un proyecto creado por la CLI (`npm run cli -- index`, decisión PH-01 de DIS-51) desde su raíz guardada.** Crear proyectos sigue siendo solo de la CLI. El reindexado es **síncrono**: la petición no termina hasta que el grafo nuevo está guardado y la caché de respuestas del proyecto vaciada, y responde `202` con los contadores reales (desviación consciente de la regla de `docs/backend-standards.md` §6, que reserva `202` para trabajo asíncrono: el ticket fija `202`). La web lee los proyectos de muestra de la constante `packages/web/src/data/sample-projects.ts`, que genera `seed:build`; desde la revisión de la entrega final, un id que no está en ella se consulta con `GET /api/projects/{projectId}` (nombre, lenguaje, *framework* y aristas, nunca la ruta del repositorio; `404 PROJECT_NOT_FOUND` si no existe), de modo que la web muestra «Página no encontrada» para un id desconocido y el nombre real de un proyecto propio. La API expone además `GET /health` (estado del proceso, sin límite de peticiones) y la documentación OpenAPI generada desde los esquemas Zod en `/docs` (`/docs/json`); estas tres rutas quedan fuera del YAML para no pasar de los tres endpoints de la plantilla, pero están en `/docs`.
