# Instalación y uso local

Detalle de la sección [1.4 de `readme.md`](../readme.md#14-instrucciones-de-instalación), que resume lo esencial: la guía de evaluación paso a paso, los cuatro comandos del arranque, la verificación, los tests y cómo parar. Aquí está todo, tal como estaba en el README.

Al ser el arranque local **la única evidencia de que el sistema funciona ante quien evalúa**, esta sección se trata como crítica. El camino corto no requiere nada más que **Docker y Node 22.12 o posterior**: ni PHP instalado, ni clonar repositorios ajenos, ni esperar un indexado, **ni una API key de LLM**. Para indexar un repositorio hace falta además **Git 2.45.1 o posterior** (o las versiones de mantenimiento de mayo de 2024 2.43.4 y 2.44.1): las anteriores ignoran `GIT_NO_LAZY_FETCH`, que impide que un *partial clone* ejecute el programa de su remoto al leer un objeto que falta, o no leen `attr.tree`, que hace que los atributos salgan siempre del `.gitattributes` de `HEAD`.

## Guía de evaluación paso a paso

El recorrido completo, en orden. Cada paso remite a su detalle más abajo o en [`docs/DEMO.md`](DEMO.md), que trae la salida real de cada comando. Del 1 al 6 no hace falta ninguna cuenta ni ningún modelo.

| Paso | Qué hacer | Qué se espera |
|---|---|---|
| 1 | **Arrancar** ([Camino corto](#camino-corto--sistema-operativo-en-cuatro-comandos)): clonar la rama `final-project-CRN`, copiar `.env.example` a `.env` y `npm run up` | La línea `Server listening at http://127.0.0.1:3000` y la web en http://localhost:5173. **Esa terminal queda ocupada** con la API y la web: lo demás va en una segunda terminal, en la carpeta del clon |
| 2 | **Comprobar la instalación** ([Verificación](#verificación-de-la-instalación)): `npm run verify` | Sale con código `0`: las seis preguntas *golden* coinciden con lo esperado |
| 3 | **Web**: abrir http://localhost:5173 y seguir los pasos 1 a 4 y 6 del [recorrido de demostración](../readme.md#recorrido-de-demostración) | Pantalla 1, pregunta con evidencia y panel de uso (pantalla 2), un `UNKNOWN` y el informe de impacto (pantalla 3). El paso 5 necesita un modelo de embeddings |
| 4 | **CLI** ([El mismo flujo por CLI](#el-mismo-flujo-por-cli)): `projects`, `ask`, `impact` y `drift` | Las mismas respuestas que en la web, más el informe de deriva (con un falso positivo conocido) |
| 5 | **API**: abrir http://localhost:3000/docs | La documentación OpenAPI de la API, con «Try it out» |
| 6 | **Tests** ([Pasar los tests](#pasar-los-tests)): `npm test`, con o sin base de datos de pruebas | Todo en verde; sin base de datos, los de integración se saltan con un aviso |
| 7 | *Opcional.* **Indexar un repositorio propio** ([Camino completo](#camino-completo--indexar-tu-propio-repositorio-o-pregunta-libre)) | Su informe de indexado, y `impact` sobre él. **Solo por CLI y API**: la web muestra únicamente los dos proyectos de muestra |
| 8 | *Opcional.* **Preguntar libremente con un modelo real** ([Probar con un modelo real](#probar-con-un-modelo-real)) | Respuestas nuevas, de varios minutos en CPU |
| 9 | **Parar** ([Parar el sistema](#parar-el-sistema)): Ctrl+C en la primera terminal y `npm run down` | El contenedor se para; los datos se conservan para el siguiente arranque |

## Camino corto — sistema operativo en cuatro comandos

```shell
git clone -b final-project-CRN https://github.com/DisTinta/AI4Devs-finalproject
cd AI4Devs-finalproject
cp .env.example .env
npm run up
```

Los cuatro comandos son los mismos en PowerShell y en Bash. El `-b final-project-CRN` es necesario: `main` solo tiene la plantilla del máster (ver [0.5](../readme.md#05-url-o-archivo-comprimido-del-repositorio)). En PowerShell, `cp` es un alias de `Copy-Item` y funciona igual. `.env.example` trae el `DATABASE_URL` del contenedor local y deja vacías las variables `LLM_*` (modo evaluación; ver las variables abajo). Si el puerto 5432 ya está ocupado, `docs/DEMO.md` → [Antes de empezar](DEMO.md#antes-de-empezar) explica cómo cambiarlo (`POSTGRES_PORT`).

`npm run up` (`scripts/up.mjs`) carga `.env` y encapsula la secuencia completa, escribiendo una línea `[up] <comando>` antes de cada paso; `make up` hace lo mismo desde Git Bash o WSL:

```bash
docker compose up -d --wait        # PostgreSQL 16 + pgvector, esperando a que acepte conexiones
npm install
npm run db:migrate                 # esquema
npm run db:seed                    # ← los dos repositorios de muestra YA indexados + respuestas golden + informe golden de deriva
node fixtures/build-history.mjs acme-shop   # historial de Git del fixture (~11 s), lo leen las respuestas en vivo
node fixtures/build-history.mjs task-api    # ídem para task-api (`npm run up` hace los dos)
npm run dev                        # API en :3000 · web en :5173
```

`npm run dev` arranca la API desde `packages/api/src/server.ts` y necesita `DATABASE_URL`, que `npm run dev` lee de `.env` (una variable ya definida en la terminal gana sobre `.env`); sin ella la API imprime una sola línea `INVALID_CONFIG` en stderr y no arranca, mientras la web sigue en marcha. La API escucha en `127.0.0.1:3000` (no en todas las interfaces: no tiene autenticación); su documentación OpenAPI se abre en `http://localhost:3000/docs` (el documento en `/docs/json`). Conviene abrirla en `localhost` y no en `127.0.0.1`: el servidor declarado en el documento es `http://localhost:3000` y, desde otro origen, «Try it out» fallaría (no hay CORS). Si `localhost` resuelve a `::1` y no conecta, `HOST=::1` o `HOST=0.0.0.0` lo exponen de otra forma, como decisión explícita.

Lo que imprime al terminar (extracto de la ejecución real del 20-10-2026, en PowerShell y en Bash, con la línea de la migración `0005_embedding-768`, que llegó después con DIS-67; la salida completa está en el paso 0 de [`docs/DEMO.md`](DEMO.md)):

```text
[up] docker compose up -d --wait
…
[up] npm install
…
[up] npm run db:migrate
…
### MIGRATION 0001_graph-l1 (UP) ###
### MIGRATION 0002_history-claims (UP) ###
### MIGRATION 0003_indexes-stale (UP) ###
### MIGRATION 0004_query-log-verification (UP) ###
### MIGRATION 0005_embedding-768 (UP) ###
[up] npm run db:seed
…
2 projects loaded
  acme-shop  php/laravel  174 nodes · 170 edges
  task-api  typescript/fastify  102 nodes · 100 edges
[up] node fixtures/build-history.mjs acme-shop
acme-shop: 32 commits, 3 authors -> <repo>\fixtures\acme-shop\.git
[up] node fixtures/build-history.mjs task-api
task-api: 28 commits, 3 authors -> <repo>\fixtures\task-api\.git
[up] npm run dev
…
[1]   ➜  Local:   http://localhost:5173/
[0] {"level":30,…,"msg":"Server listening at http://127.0.0.1:3000"}
```

`docker-compose.yml` solo levanta PostgreSQL 16 con pgvector; la API y la web corren en la máquina con `npm run dev`. No hay `Dockerfile`.

**`npm run up` no devuelve la terminal**: termina dejando la API y la web en marcha en primer plano. Los comandos de los apartados siguientes se escriben en **una segunda terminal**, en la misma carpeta.

## Verificación de la instalación

```bash
npm run verify
```

Hace cada pregunta golden de los repositorios de muestra (versionadas en `seeds/cache/`) y compara la estructura de la respuesta servida con la esperada: tipos de afirmación, verificación y citas, nunca el texto (**determinista: no llama al LLM**). Antes comprueba que la semilla y las golden corresponden al código actual (huellas). Necesita `DATABASE_URL` de una base cargada con `npm run db:seed` y sale con `0` solo si todas coinciden. Sirve como prueba de humo para quien evalúa y como test de integración en CI (job `verify`, con su propia base). El job `e2e` también siembra su propia base (`e2e`) y recorre la web con Playwright.

## El mismo flujo por CLI

Sin necesidad de abrir la web, en la segunda terminal. La CLI va directa a la base de datos, así que **no necesita la API arrancada**; basta con que el contenedor de PostgreSQL esté en marcha (`projects`, `ask`, `impact` y `drift` leen `DATABASE_URL` de `.env`):

```shell
npm run cli -- projects
npm run cli -- ask acme-shop "¿Cómo se calcula el precio final de un pedido?"
npm run cli -- impact acme-shop "cambiar los descuentos de DiscountService"
npm run cli -- drift acme-shop
npm run cli -- ask task-api "¿Cómo valida taskRoutes las peticiones entrantes?"
```

Como se dice en el [recorrido](../readme.md#recorrido-de-demostración), de las dos contradicciones del informe de `drift acme-shop` la del `README.md` del fixture es un falso positivo del modelo; la de `docs/pricing.md` es la deriva plantada.

Cada línea de `projects` termina con el campo `cache <aciertos>/<consultas> (<tasa>%)` (DIS-69): las consultas `explain` del proyecto y las que se sirvieron desde la caché de respuestas, por clave exacta o por similitud (`cache 0/0` si el proyecto aún no tiene consultas; `impact` y `drift` no cuentan), por ejemplo `acme-shop  a794456d-6d1b-5b55-a360-13fec83dc7bc  php/laravel  174 nodes · 170 edges  2024-05-06T09:31:00.000Z  cache 3/4 (75%) sample`.

**Estado en la Entrega 3:** desde DIS-21, sin `LLM_*` (modo evaluación) `ask` responde desde la caché de respuestas del proyecto cualquier pregunta que ya tenga entrada (misma pregunta normalizada: sin distinguir mayúsculas, tildes, signos ni espacios), sin llamar al modelo y a coste 0. Desde DIS-26, `npm run db:seed` (y con él `npm run up`) carga además las respuestas *golden* versionadas en `seeds/cache/acme-shop.json` para tres preguntas de muestra de acme-shop: Q1 «¿Cómo se calcula el precio final de un pedido?», Q3 «¿Cómo se validan los cupones?» y Q4 «¿Qué hace OrderObserver al crear un pedido?», y desde DIS-32 también las de `seeds/cache/task-api.json` para tres preguntas de task-api. Esas seis responden al instante, sin modelo y a coste 0 (también escritas con otras mayúsculas, tildes o signos). Una pregunta sin entrada responde:

```text
UNKNOWN (llm-required)
evaluation mode (cache-only): set LLM_* to enable free-form asks
```

`impact` (DIS-90) no llama al modelo: lee el grafo y escribe una fila `impact` en `query_log` por cada informe que devuelve. Sobre la semilla imprime esto (`--max-hops` de 1 a 3, 2 por omisión):

```text
DIRECTO
  DiscountApplied  app/Events/DiscountApplied.php  0 saltos  exact  [grafo]
  DiscountService  app/Services/DiscountService.php  0 saltos  exact  [grafo]
  RecordDiscountAudit  app/Listeners/RecordDiscountAudit.php  0 saltos  exact  [grafo]
  PriceCalculator  app/Services/PriceCalculator.php  1 salto  exact  [grafo]
  app/Providers/AppServiceProvider.php  1 salto  exact  [grafo]
  app/Providers/EventServiceProvider.php  1 salto  exact  [grafo]

INDIRECTO
  CheckoutController  app/Http/Controllers/CheckoutController.php  2 saltos  heuristic  [grafo]
  OrderController  app/Http/Controllers/OrderController.php  2 saltos  heuristic  [grafo]
  RecalculateTotals  app/Jobs/RecalculateTotals.php  2 saltos  heuristic  [grafo]
  SendOrderConfirmation  app/Listeners/SendOrderConfirmation.php  2 saltos  heuristic  [grafo]

TESTS
  DiscountServiceTest  tests/Unit/DiscountServiceTest.php  [grafo]
  OrderPricingTest  tests/Feature/OrderPricingTest.php  [grafo]
  PriceCalculatorTest  tests/Unit/PriceCalculatorTest.php  [grafo]

DOCUMENTACIÓN
  README.md  al día

HISTORIAL
  app/Services/ShippingService.php  co-cambia 100 %  PR #24, #33, #55  [git]

RIESGO HIGH
10 ficheros afectados, 3 tests que cubren el cambio, 4 elementos directos sin test, 0 elementos directos con cadena solo heurística.
```

`DOCUMENTACIÓN` (DIS-94) lista los documentos con una arista `describes` hacia el código del informe y dice si están `al día` o `desactualizado desde <sha>` (un commit del código descrito posterior al último que tocó el documento; se compara por fecha de commit). `HISTORIAL` (DIS-94) lista los ficheros que co-cambian con los del ancla en el historial de Git, con el porcentaje de co-cambio y las PR; es la señal `[git]`, separada de la del grafo.

El nivel es `HIGH` porque cuatro de los seis componentes directos no tienen un test (`tested_by`): la clase de evento, su listener y los dos ficheros de service providers. La regla es la de PH-15: `HIGH` si algún directo no tiene test o solo se alcanza por cadenas heurísticas, `LOW` si todos tienen test y son `exact`, `MEDIUM` en otro caso. Desde DIS-94, un documento desactualizado convierte un `LOW` en `MEDIUM` (nunca cambia un `HIGH` ni un `MEDIUM`), y la rationale añade `, <n> documento(s) desalineado(s)` solo cuando hay alguno. Nota sobre el texto: el literal «cambiar el cálculo de descuentos» no ancla `DiscountService` (el ancla es léxico: `descu` no es `disco`), por eso la demo usa «cambiar los descuentos de DiscountService». `task-api` está en la semilla con tres preguntas golden (la de arriba es la primera; las otras dos son «¿Qué hace buildPage con los resultados paginados?» y «¿Qué transiciones de estado son válidas?»), así que en modo evaluación `ask task-api …` las responde desde la caché; una pregunta sin ancla, como «¿Cómo se autentican los usuarios?», responde `UNKNOWN (no-anchor)`.

## Camino completo — indexar tu propio repositorio o pregunta libre

**Indexar no necesita LLM ni PHP**: el analizador PHP usa Tree-sitter (WebAssembly) y solo lee los objetos de Git del repositorio, sin ejecutar nada de él. Se indexa PHP (`--language php`) y TypeScript (`--language typescript`), cada uno con su analizador; el de TypeScript usa la API del compilador de TypeScript.

Antes de indexar, **edita `.env`**, que en `.env.example` trae vacías las dos variables que hacen falta:

1. `ALLOWED_REPOS_DIR`: la carpeta que **contiene** el repositorio, en ruta absoluta (por ejemplo `C:/repos` o `/home/yo/repos`). El repositorio tiene que estar dentro; en el comando, su ruta puede ser absoluta o relativa a esa carpeta.
2. `AUTHOR_HASH_SALT`: cualquier cadena larga y aleatoria. Es la clave con la que se seudonimiza el autor de cada commit; no se versiona.

El repositorio tiene que ser un clon de Git, no una carpeta descomprimida de un ZIP. Qué se puede hacer después:

- **`impact` funciona sin modelo** sobre el proyecto nuevo: no llama nunca al LLM.
- **`ask` y `drift` necesitan un LLM configurado** (recomendado: **Ollama** local; ver [Probar con un modelo real](#probar-con-un-modelo-real)); sin él responden `UNKNOWN (llm-required)`, porque solo los proyectos de muestra tienen respuestas e informe *golden*. Sobre un repositorio real el prompt es mayor que sobre los de muestra: en CPU, sube `LLM_TIMEOUT_MS` (con el valor por defecto, 120 s, una pregunta sobre un repositorio Laravel de 2 690 ficheros agotó el tiempo; con 600 s respondió en 107 s, ver la [observación](measurements/private-repo-observation.md)).
- **El proyecto solo se ve por la CLI y la API**: la web muestra únicamente los dos proyectos de muestra, que lee de una constante generada con la semilla ([4](../readme.md#4-especificación-de-la-api)).
- La CLI `index` solo crea proyectos nuevos y falla con un nombre repetido; un proyecto ya indexado se reindexa con `POST /api/projects/{id}/index` (incremental por omisión, completo con `{"incremental": false}`; DIS-9, DIS-10).

```shell
npm run cli '--' index mi-repo --name mi-proyecto --language php
npm run cli '--' index mi-repo --name otro --language php --framework none --json
npm run cli -- impact mi-proyecto "cambiar el cálculo de los pagos"
npm run cli -- ask mi-proyecto "¿Cómo funciona el módulo de pagos?"
```

El primero imprime el informe en texto, el segundo en JSON, y el último necesita un LLM en `.env`.

**Por qué `'--'` entre comillas.** En PowerShell (5.1 y 7), `npm` es el script `npm.ps1` y PowerShell se come el `--` suelto, así que las opciones (`--name`, `--language`, `--json`, `--max-hops`…) le llegan a npm y no a la CLI (`required option '--name <name>' not specified`). Con comillas funciona igual en PowerShell y en Bash, que las quita. Los comandos sin opciones, como `ask` o `impact` con su texto, funcionan con el `--` sin comillas (DIS-42).

`index` escribe el progreso por fase y los eventos de redacción de secretos (JSON por línea) en stderr, y solo el informe en stdout. Sale con `0` si todo va bien, `1` ante un error de dominio, configuración o ejecución (por ejemplo, ruta fuera de `ALLOWED_REPOS_DIR` o nombre de proyecto repetido) y `2` ante un uso incorrecto; el error es una línea `{"error":{"code","message","details"}}` en stderr.

`ask <proyecto> "<pregunta>"` busca el proyecto por su **nombre exacto** (sin recortar espacios ni ignorar mayúsculas) y escribe en stdout solo la respuesta: el texto del modelo, cada afirmación numerada y tipada (`[FACT]` o `[INFERENCE]`, más `[stale]` si está desactualizada) con sus evidencias `ruta:inicio-fin`, los extractos citados (como mucho 5 líneas cada uno), las afirmaciones previas sobre el mismo código si las hay y, al final, `note: claims not saved` si no pudieron guardarse. Por ejemplo:

```text
El precio final lo calcula PriceCalculator::compute.

statements:
1. [FACT] PriceCalculator::compute calcula el precio final.
   evidence: app/Services/PriceCalculator.php:16-44

evidence:
app/Services/PriceCalculator.php:16-44
    class PriceCalculator
    {
        public function __construct(
            private readonly DiscountService $discounts,
            private readonly TaxService $taxes,
    … (+24 lines)
```

Sin respuesta posible imprime `UNKNOWN (<reason>)` (`no-anchor`, `llm-required`, `over-budget`, `invalid-model-output`, `no-evidence` o `broken-evidence`). Los eventos (JSON por línea) y los errores van a stderr y nunca contienen la pregunta. Sale con `0` ante una respuesta o un `UNKNOWN`, `1` ante un error de configuración, conexión o dominio (por ejemplo `PROJECT_NOT_FOUND`, `LLM_UNAVAILABLE`, `BUDGET_EXHAUSTED`) y `2` ante un uso incorrecto o una pregunta inválida.

## Probar con un modelo real

Sin `LLM_*` (modo evaluación) no hace falta ningún modelo: las tres preguntas *golden* de cada repositorio de muestra (Q1, Q3 y Q4 de `acme-shop`; Q1, Q2 y Q3 de `task-api`) se sirven al instante desde la caché, con `cacheHit: true` y `costUsd: 0`, y cualquier otra pregunta responde `UNKNOWN (llm-required)` (ver [`docs/DEMO.md`](DEMO.md), pasos 1 y 5). Con la semilla cargada y `LLM_EMBED_MODEL=nomic-embed-text` (los vectores de las respuestas *golden* versionadas son de ese modelo, DIS-69), «¿Cómo se calcula el precio total de un pedido?» se responde desde la entrada golden de Q1 por similitud; el modo evaluación sigue siendo solo de clave exacta. Para preguntar libremente hace falta un endpoint compatible con OpenAI, y conviene saber de antemano cuánto tarda:

| Modo | Tiempo por pregunta | Fuente |
|---|---|---|
| Modo evaluación, pregunta *golden* | Instantáneo (milisegundos) | `docs/DEMO.md` |
| Ollama en CPU, `qwen2.5-coder` (7B) | **≈ 3,5–9 min, medido** | Una pregunta completa: 211,8 s, de los que 68,1 s fueron el `verify` con 4 llamadas (`openspec/changes/archive/2026-10-16-query-usage-log/reports/2026-10-16-13-manual-interface-testing.md`). `npm run cache:build`: las 3 *golden* en 22 min 24 s, entre 4 y 9 min por intento (`openspec/changes/archive/2026-10-17-golden-cache-build/reports/`) |
| Ollama con GPU, modelo de 7B | ≈ 10–30 s | **Estimado, no medido en este proyecto** |
| API alojada compatible con OpenAI | ≈ 5–20 s | **Estimado, no medido en este proyecto** |

Los 2–3 min que cita la propuesta de DIS-74 no son el tiempo de una pregunta: son la cota del `verify` en CPU, limitada por el tope de 20 llamadas de verificación por respuesta (`MAX_VERIFY_CALLS_PER_ANSWER`).

La receta paso a paso, igual en PowerShell y en Bash, está en [`docs/DEMO.md` → Probar con un modelo real](DEMO.md#probar-con-un-modelo-real): Ollama con GPU o en CPU, una API alojada compatible con OpenAI y Claude por el endpoint compatible con OpenAI de Anthropic (estos dos, no verificados). Lo esencial para Ollama:

- **El historial de `acme-shop` y de `task-api`.** Las respuestas en vivo leen el código del fixture desde `fixtures/<nombre>/.git`, que no viaja con el clon; `npm run up` construye los dos en cada arranque (`node fixtures/build-history.mjs acme-shop` y `… task-api` para quien no use `up`). Sin él, la pregunta termina con `SOURCE_UNAVAILABLE` (`not-a-repository`).
- **`OLLAMA_CONTEXT_LENGTH=16384`.** El prompt de `explain` ocupa entre 5 000 y 7 000 tokens. Con el contexto por defecto, Ollama lo recorta (`truncating input prompt` en su log), se pierde el *system prompt* y toda respuesta sale `UNKNOWN (invalid-model-output)`.
- **`LLM_TIMEOUT_MS=1200000` en CPU.** `LLM_TIMEOUT_MS` admite de 1 a 3 600 000 ms (una hora); el cliente envía con `node:http`, así que no hay otro límite por debajo (el `fetch` de Node cortaba a los 300 s). Con GPU o una API alojada basta el valor por defecto, 120 000 ms.
- **Reiniciar tras editar `.env`.** La API lee `.env` al arrancar: Ctrl+C en la terminal de `npm run up` y otra vez `npm run up`. `npm run cli` lo lee en cada ejecución.
- **Modelo:** `qwen2.5-coder` (7B). `llama3.2` (3B) no produce el JSON estricto que exige la cuarentena y responde `invalid-model-output`.
- **Salida con valla:** desde DIS-72 se acepta una única valla ```` ```json ```` que envuelva toda la salida, porque algunos modelos responden así ([2.5](../readme.md#25-seguridad), práctica 2).

## Pasar los tests

`npm test` ejecuta la suite del producto (unitarios, componentes web e integración) en Windows, macOS o Linux. Los tests de los hooks del kit (`tests/harness`) prueban la herramienta de trabajo, no CODEMIND, y necesitan Bash 5, GNU `timeout` y `jq`: van aparte, en `npm run test:harness` (y en CI). Sin base de datos de pruebas, los tests de integración se saltan con un aviso y el resto pasa: **2 176 pasan y 303 se saltan** ([2.6](../readme.md#26-tests)). Para pasarlos todos (**2 531**), crea una base de datos propia para los tests, **nunca la que sembró `npm run up`**, y pásala en el propio comando: la suite no lee `.env`.

```shell
docker compose exec postgres createdb -U codemind codemind_test
```

```bash
DATABASE_URL=postgresql://codemind:codemind@localhost:5432/codemind_test npm test
```

```powershell
$env:DATABASE_URL='postgresql://codemind:codemind@localhost:5432/codemind_test'; npm test
```

En PowerShell la variable sigue definida en esa terminal y gana sobre `.env`: después, `Remove-Item Env:DATABASE_URL` o abre otra terminal. El resto de suites (`npm run test:e2e` con Playwright, `npm run test:a11y`, `npm run test:mutation`) y sus requisitos están en [`docs/TESTING.md`](TESTING.md); `test:e2e` necesita parar antes `npm run up`, porque arranca su propia API y su propia web en los mismos puertos.

## Parar el sistema

Ctrl+C en la terminal de `npm run up`: termina con `[up] stopped (Ctrl+C)` y el código `130`, que es el final esperado (npm puede añadir sus propias líneas de error con `code 130`). Después, en cualquier terminal:

```shell
npm run down
```

`npm run down` para y elimina el contenedor; los datos se quedan en el volumen `pgdata`, así que el siguiente `npm run up` no recrea la base de datos desde cero.

## Variables de entorno

| Variable | Obligatoria | Descripción |
|---|---|---|
| `LLM_API_KEY` | no | Credencial del endpoint LLM; si está, se envía como `Authorization: Bearer …`. Opcional en modo vivo: con Ollama se deja **vacía**. Con clave pero sin `LLM_BASE_URL`, el arranque falla |
| `LLM_BASE_URL` | no | Base URL compatible OpenAI (`http`/`https`); **decide el modo**: con URL → modo vivo; sin URL ni clave → **modo evaluación** (solo caché / verify). En desarrollo: Ollama (`http://localhost:11434/v1`) |
| `LLM_MODEL` | sí en modo vivo | Modelo para generación; con `LLM_BASE_URL` y sin `LLM_MODEL`, el arranque falla |
| `LLM_MODEL_VERIFY` | no | Modelo económico para la verificación de evidencias en vivo; sin él se usa `LLM_MODEL` |
| `LLM_EMBED_MODEL` | no | Modelo de embeddings; sin él, los embeddings no están disponibles (sin usar `LLM_MODEL`). Sus vectores deben tener 768 dimensiones, las de `vector(768)` del esquema (DIS-67): `nomic-embed-text` funciona; un modelo de 1536 falla con `dimension-mismatch`, lo que solo salta el paso de similitud de la caché. Tras cambiar de modelo hay que invalidar la caché de cada proyecto: `POST /api/projects/{id}/index` con `{"incremental": false}` (la respuesta trae `cacheEntriesInvalidated`); la regla de cambio de modelo con la misma dimensión está en el [ADR de los embeddings](adr/20261103-embeddings-stay-on-llm-port.md) |
| `LLM_TIMEOUT_MS` | no | Tiempo máximo por petición al LLM, en ms (entero de 1 a 3600000). Por defecto `120000`, para el arranque en frío de Ollama; en CPU, `1200000` (ver [Probar con un modelo real](#probar-con-un-modelo-real)) |
| `DATABASE_URL` | **sí** (scripts `db:*`, `index` y la API) | Cadena de conexión de PostgreSQL. La API no arranca sin ella (`INVALID_CONFIG`). `.env.example` trae la del contenedor local. Los comandos `npm run` de la guía (`up`, `dev`, `db:*`, `cli` —con `ask`, `impact`, `drift` y `projects`—, `verify`, `cache:build`, `cache:embed`, `drift:build`, `seed:build` y `demo:ask`) la leen de `.env`, y una variable ya definida en la terminal gana sobre `.env`; sin ella en ninguno de los dos sitios, `db:migrate` / `db:rollback` salen con error |
| `POSTGRES_PORT` | no | Puerto del host en el que `docker compose` publica PostgreSQL. Por defecto `5432`. Si lo cambias (otro programa ya usa el 5432), cambia también el puerto de `DATABASE_URL`: los dos van juntos |
| `PORT` | no | Puerto de la API: solo dígitos, de 1 a 65535. Por defecto `3000` |
| `HOST` | no | Dirección en la que escucha la API. Por defecto `127.0.0.1` (solo local); `0.0.0.0` la expone a la red, y la API no tiene autenticación |
| `RATE_LIMIT_MAX` | no | Peticiones por IP dentro de la ventana: solo dígitos, de 1 a 1000000. Por defecto `30` |
| `RATE_LIMIT_WINDOW_MS` | no | Longitud de la ventana del límite, en ms: solo dígitos, de 1 a 86400000. Por defecto `60000` |
| `ALLOWED_REPOS_DIR` | no (sí para indexar) | Directorio raíz permitido para indexar (ver [2.5](../readme.md#25-seguridad)); vacío = indexado deshabilitado. La API también la lee para `POST /api/projects/{id}/index`: sin ella, o sin `AUTHOR_HASH_SALT`, responde `403 INDEXING_DISABLED`. Solo debe poder escribir en él el usuario que ejecuta Codemind, y solo debe contener repositorios de confianza (ver `docs/DEPLOYMENT.md`) |
| `AUTHOR_HASH_SALT` | **sí** (para indexar) | Clave del seudónimo de los autores de commits (`author_hash`). No se versiona; cambiarla cambia todos los `author_hash`. La API también la necesita para el reindexado (`POST /api/projects/{id}/index`; sin ella, `403 INDEXING_DISABLED`) |
| `DAILY_BUDGET_USD` | no | Techo de gasto diario en USD si se usa un proveedor cloud de pago: decimal positivo (`2.5`), solo en modo vivo; vacía = sin techo (lo normal con Ollama local). El gasto del día es la suma de `query_log.cost_usd` desde las 00:00 UTC; al alcanzarlo, el LLM deja de llamarse hasta el día UTC siguiente. Con techo, `LLM_MODEL`, `LLM_MODEL_VERIFY` y `LLM_EMBED_MODEL` deben tener precio en `COST_TABLE` (`packages/core/src/llm/cost-table.ts`); si no, la configuración del LLM es inválida. *Estado:* `ask` envuelve el modelo con el techo cuando hay `DAILY_BUDGET_USD`, y desde DIS-74 cada `explain` escribe su `cost_usd` en `query_log`, verificación incluida. El gasto de un `ask` en curso solo se ve al escribir su fila, así que cada `ask` en curso puede pasarse del techo como mucho en una llamada `answer` y `MAX_VERIFY_CALLS_PER_ANSWER` (20) llamadas `verify` (N ejecuciones simultáneas, N veces eso) |
| `CACHE_BUILD_TIMEOUT_MS` | no | Solo para `npm run cache:build` (desarrollo): tiempo máximo de cada petición al modelo al generar las respuestas *golden*, en ms (entero de 1 a 3600000). Por defecto `1200000` (20 min), porque en CPU una respuesta tarda varios minutos. `LLM_TIMEOUT_MS` no se aplica a ese comando |

Las semillas se regeneran con `npm run seed:build`, que indexa los dos repositorios de muestra y volca el grafo a `seeds/graph-dump.sql`, versionado en el repositorio. Así la instalación es determinista y no depende de que el indexado se comporte igual en otra máquina. Las respuestas *golden* de evaluación (DIS-26) se regeneran en desarrollo con `npm run cache:build`, **después** de `seed:build`: el comando comprueba que la semilla está al día con el código, trabaja por proyecto (`npm run cache:build [-- --project <name> [<id>...]]`), pregunta cada pregunta *golden* a un LLM vivo (la referencia es Ollama local con `qwen2.5-coder`, servido con `OLLAMA_CONTEXT_LENGTH=16384`; en CPU tarda unos 30 minutos por proyecto) sobre la semilla cargada en una transacción que siempre deshace, y escribe `seeds/cache/<proyecto>.json` de una vez, solo si todas las de ese proyecto salieron bien. El fichero viaja versionado con las huellas de la semilla y una huella de las respuestas (prompts, reglas de tipado y verificación, pesos de confianza y formato guardado), para que `verify` sepa cuándo se han quedado viejas sin necesitar modelo. `npm run cache:build -- --project acme-shop Q3` regenera solo esa pregunta si las huellas no han cambiado (los ids exigen `--project`). El informe *golden* de deriva se regenera con `npm run drift:build`, que reescribe `seeds/drift/acme-shop.json`; la receta completa tras cambiar el código es `seed:build` → `cache:build` → `drift:build` ([ADR](adr/20261103-drift-golden-freshness-in-unit-suite.md)). Desde DIS-69 cada entrada del fichero lleva además `questionEmbedding`, el vector de su pregunta normalizada: `cache:build` escribe `null` en lo que regenera y `npm run cache:embed [-- --project <name>]` lo rellena con el modelo de `LLM_EMBED_MODEL` (la referencia es `nomic-embed-text`, 768 dimensiones) sin volver a preguntar nada ni tocar la base de datos, así que no cambia ninguna respuesta ni ninguna revisión; `db:seed` guarda el vector con la entrada y una pregunta reformulada puede acertar por similitud nada más sembrar.
