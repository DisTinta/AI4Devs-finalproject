# Guion de la demo

Los seis pasos del recorrido de `readme.md` §1.3 y un séptimo, `drift` (F6), ejecutados desde una
terminal contra los proyectos de muestra `acme-shop` y `task-api` (el paso 6), más un recorrido por la
web. La guía describe el sistema de la entrega final (Entrega 3, 12-11-2026, rama
`final-project-CRN`). Cada paso da el comando exacto y, debajo, la salida de una ejecución real pegada
tal como se capturó. Donde lo que describe §1.3 necesita un modelo real (el acierto por similitud del
paso 5, las preguntas libres), el paso lo dice y muestra lo que hace el sistema en modo evaluación.

**Los comandos son los mismos en PowerShell y en Bash** (Windows, macOS o Linux): se escriben tal cual,
sin exportar variables ni definir funciones. Los comandos que lee `.env` lo cargan solos, y una
variable ya definida en la terminal gana sobre `.env`. Una excepción en PowerShell (5.1 y 7): se come
el `--` suelto de `npm run cli -- …`, así que un comando con opciones (`index … --name … --language …`)
se escribe con `'--'` entre comillas o con `npm.cmd`; los de esta guía sin opciones funcionan tal cual
(DIS-42).

## Cómo se capturó

| Dato | Valor |
|---|---|
| Salida de `npm run up` del paso 0 (DIS-105) | 2026-10-27, commit `4b1435a` (rama `feature/dis-105-npm-audit-debt`), clon nuevo de GitHub, Git Bash, Node v24.11.1 / npm 11.19.0, sin `.env` y con `POSTGRES_PORT=5433`, su `DATABASE_URL` y `PORT=3001` en el entorno del comando porque la máquina tenía otra API en el puerto 3000; el clon cambió además el proxy de `packages/web/vite.config.ts` a 3001 (solo en el clon). Los nombres de Docker llevan el prefijo `dis105-pwsh` (carpeta del clon, que se capturó en Git Bash). En el bloque del paso 0, la salida es literal salvo la ruta del clon (a), el nombre de la máquina (d) y el puerto de la API, que se deja en 3000 como en el resto de la guía. No se capturó en PowerShell 7 (el clasificador de permisos denegó el comando). El resto de la guía es de la captura de abajo |
| Fecha | 2026-10-20 |
| Commit | `da94264` (rama `feature/DIS-103-real-model-clean-clone`), clonado de GitHub en una carpeta nueva para cada terminal |
| Máquina | Windows 11 Pro, Docker Desktop (Docker Engine 29.8.1, Compose v5.5.1), Git 2.45.1 |
| Terminales | PowerShell 7.6.6 y Git Bash (GNU bash 5.2.26): la guía entera salvo `Probar con un modelo real` en cada una, con salidas idénticas salvo los campos que cambian en cada ejecución |
| Node / npm | v24.11.1 / 11.19.0 (el proyecto necesita Node 22.12 o posterior, una línea LTS; la CI usa Node 22) |
| LLM | ninguno: **modo evaluación**, todas las variables `LLM_*` vacías |
| Base de datos | una base de datos nueva y vacía (ver el paso 0) |
| Respuestas golden (pasos 1, 2 y 5; web, puntos 8 y 9) | recapturadas el 2026-10-27 en la rama `feature/dis-104-answer-language` (Git Bash, modo evaluación, base de datos local recién sembrada con `npm run db:seed`), porque DIS-104 regeneró las respuestas golden: la salida de `ask` del paso 1, los recuentos y latencias de `demo:ask` de los pasos 1 y 5 y el valor de confianza de la web. El resto de la guía es de la captura de 2026-10-20. El 2026-10-28 DIS-107 volvió a regenerar las respuestas golden (corrección del analizador de TypeScript) después de esa captura de DIS-104: la salida de `ask` de los pasos 1 y 6 se recapturó ese día en Git Bash, pero los recuentos y latencias de `demo:ask` de los pasos 1 y 5, el valor de confianza de la web y las capturas de pantalla siguen siendo los de DIS-104 y no se han vuelto a tomar |
| Paso 4 (`impact`, DIS-90) | 2026-10-30, commit `66411f6` (`final-project-CRN`), copia de trabajo del repositorio con la base de datos local sembrada, modo evaluación. Ejecutado por el agente en PowerShell 7.6.9 y en Windows PowerShell 5.1 (`powershell.exe -NoProfile`): las dos salidas son idénticas entre sí y a la pegada, que es la de Git Bash, y el comando termina con código `0`. Las comillas de la pregunta funcionan igual en las dos versiones de PowerShell. DIS-94 añadió las secciones `DOCUMENTACIÓN` e `HISTORIAL`: recapturado el 2026-11-02 sobre el commit `a7fb8d8` (rama `feature/dis-94-impact-history-docs`) en Git Bash, PowerShell 7.6.9 y Windows PowerShell 5.1, con las tres salidas idénticas y código `0` |
| Paso 7 (`drift`, DIS-73) | 2026-11-03, rama `feature/dis-73-cli-drift-golden`, copia de trabajo con la base de datos local sembrada con `npm run db:seed`. Ejecutado por el agente en PowerShell 7.6.9 (`pwsh -NoProfile`) y en Windows PowerShell 5.1.26100 (`powershell.exe -NoProfile`) con la forma `--env-file` del paso, porque el `.env` de la máquina configura Ollama: las dos salidas son idénticas entre sí y a la pegada, y el comando termina con código `0`; con el mismo fichero, `drift acme-shop --doc docs/pricing.md` imprimió `UNKNOWN (llm-required)`, lo que prueba que las variables `LLM_*` llegaron vacías. En Git Bash se ejecutó además `LLM_BASE_URL= LLM_API_KEY= npm run cli -- drift acme-shop`, con la misma salida |
| `Probar con un modelo real` | 2026-10-20, rama `feature/DIS-103-real-model-clean-clone` clonada en una carpeta nueva, Git Bash: Ollama 0.40.5 **solo en CPU**, `qwen2.5-coder`, `OLLAMA_CONTEXT_LENGTH=16384`, `LLM_TIMEOUT_MS=1200000`. Duraciones medidas: CLI 8 min 28 s; API 300,9 s (pregunta repetida con la caché desactivada); web en Chromium 597,7 s (otra pregunta, «¿Qué hace ShippingService?»). La salida de la CLI pegada en esa sección es de otra captura, la de DIS-104 (2026-10-26, rama `feature/dis-104-answer-language`, Git Bash, Ollama 0.40.11 solo en CPU con `OLLAMA_CONTEXT_LENGTH=16384`, `qwen2.5-coder`, `LLM_TIMEOUT_MS=1200000`, primera llamada tras `npm run db:seed`, así que no salió de la caché): 598 s, con la salida de error mezclada como en las anteriores |

Los únicos cambios hechos a la salida pegada:

- **(a)** `npm run up` se queda en primer plano (`npm run dev`); su salida se corta tras las líneas de
  arranque, marcadas con `[… sigue en marcha; se para con Ctrl+C]`.
- **(b)** la ruta absoluta del clon se sustituye por `<repo>`; el separador que la sigue es el del
  sistema (`\` en Windows, en las dos terminales; `/` en Linux y macOS).
- **(c)** se quitan los códigos de color de la terminal.
- **(d)** el nombre de la máquina en la línea de arranque de la API se sustituye por `<host>`.
- **(e)** en la salida de `npm run db:migrate` del paso 0 se añadieron a mano las dos líneas de la
  migración `0005_embedding-768` (DIS-67, posterior a la captura), con el formato de las otras cuatro;
  ese bloque no se ha vuelto a capturar.

Lo que no sale de la ejecución literal de la guía: no se creó `.env` (quien capturó la guía no podía
escribir ficheros `.env`); `POSTGRES_PORT` y su `DATABASE_URL`, con un puerto libre distinto en cada
clon, y en `Probar con un modelo real` las variables `LLM_*`, se dieron en el entorno de cada comando.
Una variable ya definida gana sobre `.env`, y sin `.env` las variables `LLM_*` quedan sin definir,
como vacías las deja `.env.example` (modo evaluación); todas las salidas coincidieron con las de la
captura anterior, hecha con `.env`. La salida de `docker compose` con el puerto ocupado de `Antes de empezar` es de la captura
anterior de la guía (2026-10-19), cuando la captura siguió esa rama. La parada con Ctrl+C no se
capturó: `Parar el sistema` la describe en el texto. El par de Ollama de `Probar con un modelo real` se ejecutó
una vez en PowerShell y otra en Git Bash con las variables que obligan a esta máquina a usar solo la
CPU (su GPU no funciona con Ollama). `npm` muestra en su línea `> node
scripts/demo-ask.mjs …` el id del proyecto como `***` (oculta lo que parece un token); el id llega
entero a la API.

**Campos que cambian en cada ejecución**, que hay que ignorar al comparar: el número de paquetes, el
tiempo y las líneas de auditoría de `npm install`; el prefijo `(node:<pid>)` y el `ready in … ms` de
Vite; `time` y `pid` en la línea de log de la API; `latencyMs` en las respuestas de la API; y el
prefijo de los nombres de Docker (`dis103-bash-postgres-1`, `dis103-pwsh_pgdata`…), que es el nombre de la
carpeta del clon (`ai4devs-finalproject` con el `git clone` de `readme.md` §1.4). El id del proyecto lo
fija la semilla.

## Antes de empezar

Comprueba que Docker está en marcha, que Node es la versión 22.12 o posterior (una línea LTS, 22 o 24) y que Git está instalado:

```shell
docker info
node -v
git --version
```

`docker info` debe terminar sin error (si dice que no puede conectar con el daemon, arranca Docker
Desktop); `node -v` debe mostrar `v22.12.0` o posterior.

Desde la raíz de un clon del repositorio (`readme.md` §1.4), copia la configuración de ejemplo, que
deja todas las variables `LLM_*` vacías (modo evaluación, sin cuenta ni API key):

```shell
cp .env.example .env
```

**Si el puerto 5432 ya está ocupado.** El contenedor de PostgreSQL publica el puerto `POSTGRES_PORT`
de `.env` (`5432` por defecto). Si otro contenedor ya lo usa, el paso 0 se para en su primer paso y
`docker compose` dice `port is already allocated`; si lo usa otro programa, dice
`Ports are not available`. Con un PostgreSQL local ya escuchando en 5432, el arranque puede llegar más
lejos y fallar en `npm run db:migrate` con `password authentication failed for user "codemind"`. En
cualquiera de los tres casos, abre `.env` con un editor de texto (no con una redirección de la
terminal) y cambia a un puerto libre las dos líneas, con el mismo número. Así terminó el primer
`npm run up` de la captura, con el 5432 ocupado por otro contenedor:

```text
[up] docker compose up -d --wait
…
 Container e2e-bash-postgres-1 Starting 
Error response from daemon: failed to set up container networking: driver failed programming external connectivity on endpoint e2e-bash-postgres-1 (…): Bind for 0.0.0.0:5432 failed: port is already allocated
[up] "docker compose up -d --wait" failed with exit code 1
```

Las dos líneas de `.env`, con `5433` como ejemplo de puerto libre:

```text
POSTGRES_PORT=5433
DATABASE_URL=postgresql://codemind:codemind@localhost:5433/codemind
```

Después vuelve a ejecutar el paso 0.

## Paso 0 — Arrancar el sistema

Terminal 1, desde la raíz del clon:

```shell
npm run up
```

```text
> codemind@0.0.1 up
> node scripts/up.mjs

[up] docker compose up -d --wait
 Network dis103-bash_default Creating 
 Volume dis103-bash_pgdata Creating 
 Network dis103-bash_default Creating 
 Volume dis103-bash_pgdata Creating 
 Volume dis103-bash_pgdata Created 
 Volume dis103-bash_pgdata Created 
 Network dis103-bash_default Created 
 Network dis103-bash_default Created 
 Container dis103-bash-postgres-1 Creating 
 Container dis103-bash-postgres-1 Created 
 Container dis103-bash-postgres-1 Starting 
 Container dis103-bash-postgres-1 Started 
 Container dis103-bash-postgres-1 Waiting 
 Container dis103-bash-postgres-1 Healthy 
[up] npm install
npm warn deprecated whatwg-encoding@3.1.1: Use @exodus/bytes instead for a more spec-conformant and faster implementation
npm warn deprecated eslint@9.39.5: This version is no longer supported. Please see https://eslint.org/version-support for other options.

added 583 packages, and audited 593 packages in 1m

159 packages are looking for funding
  run `npm fund` for details

found 0 vulnerabilities
npm warn install-scripts 2 packages have install scripts not yet covered by allowScripts:
npm warn install-scripts   esbuild@0.28.2 (postinstall: node install.js)
npm warn install-scripts   tree-sitter-php@0.24.2 (install: node-gyp-build)
npm warn install-scripts
npm warn install-scripts Run `npm install-scripts ls` to review, or `npm install-scripts approve <pkg>` to allow.
[up] npm run db:migrate

> codemind@0.0.1 db:migrate
> tsx --import=./scripts/load-env.mjs packages/adapters/store-postgres/src/migrate.ts up

> Migrating files:
> - 0001_graph-l1
> - 0002_history-claims
> - 0003_indexes-stale
> - 0004_query-log-verification
> - 0005_embedding-768
### MIGRATION 0001_graph-l1 (UP) ###
### MIGRATION 0002_history-claims (UP) ###
### MIGRATION 0003_indexes-stale (UP) ###
### MIGRATION 0004_query-log-verification (UP) ###
### MIGRATION 0005_embedding-768 (UP) ###
[up] npm run db:seed

> codemind@0.0.1 db:seed
> tsx --import=./scripts/load-env.mjs --tsconfig packages/cli/tsconfig.run.json packages/cli/src/seed-load.ts

2 projects loaded
  acme-shop  php/laravel  174 nodes · 170 edges
  task-api  typescript/fastify  102 nodes · 100 edges
[up] node fixtures/build-history.mjs acme-shop
acme-shop: 32 commits, 3 authors -> <repo>\fixtures\acme-shop\.git
[up] node fixtures/build-history.mjs task-api
task-api: 28 commits, 3 authors -> <repo>\fixtures\task-api\.git
[up] npm run dev

> codemind@0.0.1 dev
> concurrently --kill-others-on-fail "npm -w packages/api run dev" "npm -w packages/web run dev"

(node:37328) [DEP0060] DeprecationWarning: The `util._extend` API is deprecated. Please use Object.assign() instead.
(Use `node --trace-deprecation ...` to show where the warning was created)
[0] 
[0] > @codemind/api@0.0.1 dev
[0] > node --watch --import ../../scripts/load-env.mjs --import ./dev-register.mjs src/server.ts
[0] 
[1] 
[1] > @codemind/web@0.0.1 dev
[1] > vite
[1] 
[1] 
[1]   VITE v8.3.4  ready in 1098 ms
[1] 
[1]   ➜  Local:   http://localhost:5173/
[1]   ➜  Network: use --host to expose
[0] {"level":30,"time":1792487313238,"pid":30948,"hostname":"<host>","msg":"Server listening at http://127.0.0.1:3000"}
[… sigue en marcha; se para con Ctrl+C]
```

`npm run up` escribe una línea `[up] <comando>` antes de cada paso: arranca PostgreSQL y espera a que
acepte conexiones, instala las dependencias, migra la base de datos, carga la semilla, construye el
historial de Git de `acme-shop` y de `task-api` (`fixtures/<nombre>/.git`, unos 11 s cada uno; solo lo
leen las respuestas en vivo, ver [Probar con un modelo real](#probar-con-un-modelo-real)) y arranca la API
(`http://127.0.0.1:3000`) y la web (`http://localhost:5173/`). Se queda en primer plano: el resto de la
demo va en una **segunda terminal**, abierta en la misma carpeta.

> La semilla carga **dos** proyectos de muestra, `2 projects loaded`: `acme-shop` (PHP/Laravel) y
> `task-api` (TypeScript/Fastify). `readme.md` §1.4 cita un extracto de esta salida.

Terminal 2. `npm run cli` lee `DATABASE_URL` de `.env`, así que basta con:

```shell
npm run cli -- projects
```

```text

> codemind@0.0.1 cli
> tsx --import=./scripts/load-env.mjs --tsconfig packages/cli/tsconfig.run.json packages/cli/src/index.ts projects

acme-shop  a794456d-6d1b-5b55-a360-13fec83dc7bc  php/laravel  174 nodes · 170 edges  2024-05-06T09:31:00.000Z  cache 0/0 sample
task-api  fba8e26b-1fb4-5b74-8352-d5d71ded7fe8  typescript/fastify  102 nodes · 100 edges  2024-09-02T13:07:00.000Z  cache 0/0 sample
```

El campo `cache <aciertos>/<consultas> (<tasa>%)` (DIS-69) cuenta las consultas `explain` del proyecto y las
que salieron de la caché; con la base recién sembrada es `cache 0/0`. Tras tres veces la pregunta del paso 1
y una pregunta con ancla que no está en la caché (`UNKNOWN (llm-required)`), la línea de acme-shop acaba en
`cache 3/4 (75%) sample` (captura de Git Bash sobre una base de prueba, también con `pwsh` 7.6.9 y Windows
PowerShell 5.1.26100.9818; `impact` no cuenta).

## Paso 1 — Preguntar cómo se calcula el precio final

La CLI imprime la respuesta, cada afirmación tipada con su evidencia `ruta:inicio-fin`, y los
fragmentos citados (cinco líneas como máximo cada uno):

```shell
npm run cli -- ask acme-shop "¿Cómo se calcula el precio final de un pedido?"
```

```text

> codemind@0.0.1 cli
> tsx --import=./scripts/load-env.mjs --tsconfig packages/cli/tsconfig.run.json packages/cli/src/index.ts ask acme-shop ¿Cómo se calcula el precio final de un pedido?

El precio final de un pedido se calcula considerando el subtotal, los descuentos aplicados, impuestos, y gastos de envío.

statements:
1. [FACT] El precio final se calcula en la clase `PriceCalculator::compute()`. (E4)
   evidence: app/Services/PriceCalculator.php:16-44
2. [FACT] El subtotal se obtiene desde el pedido, y a partir de él se calculan el descuento y los impuestos. (E4)
   evidence: app/Services/PriceCalculator.php:16-44
3. [FACT] Los descuentos se calculan utilizando el servicio `DiscountService::discount()`. (E4, E5)
   evidence: app/Services/PriceCalculator.php:16-44, app/Services/DiscountService.php:21-66
4. [INFERENCE] Los impuestos se calculan sobre el subtotal descontado utilizando el servicio `TaxService::taxFor()`. (E4, E7)
   evidence: app/Services/PriceCalculator.php:16-44, app/Services/TaxService.php:18-28
5. [INFERENCE] Los gastos de envío se calculan utilizando el servicio `ShippingService::shippingFor()`. (E4, E6)
   evidence: app/Services/PriceCalculator.php:16-44, app/Services/ShippingService.php:16-35
6. [FACT] El precio final se obtiene sumando el subtotal descontado, los impuestos y los gastos de envío. (E4)
   evidence: app/Services/PriceCalculator.php:16-44

evidence:
app/Services/PriceCalculator.php:16-44
    class PriceCalculator
    {
        public function __construct(
            private readonly DiscountService $discounts,
            private readonly TaxService $taxes,
    … (+24 lines)
app/Services/DiscountService.php:21-66
    class DiscountService
    {
        private const LOYALTY_SILVER_PERCENT = 5.0;
        private const LOYALTY_GOLD_PERCENT = 10.0;

    … (+41 lines)
app/Services/TaxService.php:18-28
    class TaxService
    {
        public function taxFor(Order $order, Money $base): Money
        {
            $rates = config('shop.tax_rates', []);
    … (+6 lines)
app/Services/ShippingService.php:16-35
    class ShippingService
    {
        public function __construct(private readonly CarrierGateway $carrier)
        {
        }
    … (+15 lines)
```

Es una respuesta *golden*, generada por un modelo de 7B: las afirmaciones `INFERENCE` son las que el
sistema no pudo comprobar del todo, y el sistema no las oculta: las marca como inferencia. Esta
salida se recapturó el 2026-10-28 en Git Bash con la golden que sirve hoy la semilla para esta
pregunta (acme-shop `Q1`, regenerada en DIS-107; las marcas como «(E4)» son texto del modelo). La
revisó en DIS-107 un panel de agentes independientes (su informe es
`docs/golden-review/2026-10-golden-review-dis-107.md`) y la juzgó `correct`: el método se llama
`discountFor`, no `discount`, un desliz de nombre que el criterio no cuenta como error. Quedó firmada
con las dos firmas del panel y no hay ningún pendiente. La ronda anterior (DIS-33) había juzgado
`incorrect` la golden de DIS-32; DIS-108 queda resuelto por la ronda de DIS-107 y lo cierra la autora.
El 2026-10-29, DIS-9, DIS-10 y después DIS-42 volvieron a regenerar las golden (nueva huella de la
semilla), así que el texto de esta salida es el de la golden de DIS-107 y no se ha vuelto a capturar.
La golden de acme-shop `Q1` de DIS-10 la revisaron las rondas DIS-10 y DIS-10 r2
(`docs/golden-review/2026-10-golden-review-dis-10-r2.md`). La golden regenerada en DIS-42 la juzgó
`incorrect` la ronda DIS-42 (`docs/golden-review/2026-10-golden-review-dis-42.md`); se volvió a
regenerar sola y la ronda DIS-42 r2 (`docs/golden-review/2026-10-golden-review-dis-42-r2.md`)
también la juzgó `incorrect`. Se regeneró sola una vez más y la ronda DIS-42 r3
(`docs/golden-review/2026-10-golden-review-dis-42-r3.md`), la última de DIS-42, la juzgó `partial`.
DIS-110 cambió el adaptador del store y con él la huella del seed, así que las seis golden se
regeneraron y la ronda DIS-110 (`docs/golden-review/2026-10-golden-review-dis-110.md`) la juzgó
`partial`; esa ronda juzgó `incorrect` la golden de task-api `Q1`, que se regeneró sola para la
ronda DIS-110 r2 (`docs/golden-review/2026-10-golden-review-dis-110-r2.md`), la ronda actual. Esa
ronda volvió a revisar las siete golden; la de acme-shop `Q1` no cambió y la juzgó `partial`:
queda firmada con las dos firmas del panel. Esa ronda no juzgó `incorrect` ninguna golden (task-api
`Q1` quedó `partial`), así que no hay ningún pendiente.

La CLI no imprime el uso de tokens; la API sí. `npm run demo:ask` envía la pregunta a
`POST /api/projects/{projectId}/ask` (el id es el que imprimió `projects`) y muestra el estado HTTP,
cuántas afirmaciones y evidencias volvieron y el bloque `usage`, o el cuerpo del error cuando el estado
no es 2xx. Termina con código `0` para un estado 2xx y `1` para cualquier otro:

```shell
npm run demo:ask -- a794456d-6d1b-5b55-a360-13fec83dc7bc "¿Cómo se calcula el precio final de un pedido?"
```

```text

> codemind@0.0.1 demo:ask
> node scripts/demo-ask.mjs *** ¿Cómo se calcula el precio final de un pedido?

HTTP 200
{
  "statements": 7,
  "evidence": 9,
  "usage": {
    "inputTokens": 0,
    "outputTokens": 0,
    "baselineTokens": 7123,
    "baselineEstimator": "chars-div-4",
    "savingsPct": 100,
    "costUsd": 0,
    "latencyMs": 52,
    "cacheHit": true,
    "generation": {
      "inputTokens": 0,
      "outputTokens": 0,
      "costUsd": 0
    },
    "verification": {
      "calls": 0,
      "cacheHits": 0,
      "inputTokens": 0,
      "outputTokens": 0,
      "costUsd": 0,
      "latencyMs": 0
    }
  }
}
```

> **Modo evaluación.** En modo evaluación cada pregunta contestada sale de las respuestas golden que cargó
> `db:seed`, así que esta primera llamada ya es un acierto de caché: `cacheHit: true`, `costUsd: 0`,
> `inputTokens: 0`. `savingsPct` es el ahorro de la respuesta original guardada frente a su línea base de
> contexto en bruto (`baselineTokens`, estimada como caracteres / 4), no el de esta llamada: con 0 tokens
> de entrada siempre daría 100 % y atribuiría a la selección de contexto un ahorro que no hizo. En estos
> repos pequeños es negativo (CODEMIND envió más tokens que el código crudo); el ahorro de una generación
> en vivo está medido en `readme.md` §2.6 (Tabla 1). Esta salida es anterior a DIS-69:
> hoy la respuesta lleva además `usage.projectCache` (ver el paso 5).

## Paso 2 — Abrir una evidencia

Cinco de las siete afirmaciones de arriba citan `app/Services/PriceCalculator.php:16-44`. La cita es relativa a
la raíz del proyecto de muestra, `fixtures/acme-shop`; `npm run demo:excerpt` imprime esas líneas del
fichero:

```shell
npm run demo:excerpt -- acme-shop app/Services/PriceCalculator.php:16-44
```

```text

> codemind@0.0.1 demo:excerpt
> node scripts/demo-excerpt.mjs acme-shop app/Services/PriceCalculator.php:16-44

class PriceCalculator
{
    public function __construct(
        private readonly DiscountService $discounts,
        private readonly TaxService $taxes,
        private readonly ShippingService $shipping,
    ) {
    }

    public function compute(Order $order): Money
    {
        $subtotal = $order->subtotal;                       // magic accessor
        $discount = $this->discounts->discountFor($order, $subtotal);
        $taxable = $subtotal->subtract($discount);

        $tax = $this->taxes->taxFor($order, $taxable);
        $shipping = $this->shipping->shippingFor($order, $taxable);

        return $taxable->add($tax)->add($shipping);
    }

    /** Returns the discounted amount before tax and shipping. */
    public function taxableBase(Order $order): Money
    {
        $subtotal = $order->subtotal;

        return $subtotal->subtract($this->discounts->discountFor($order, $subtotal));
    }
}
```

Son las líneas del fragmento que imprimió la CLI (las cinco primeras) y que devolvió la API (todas).
`demo:excerpt` solo lee ficheros de `fixtures/<proyecto>`: una ruta que sale de él se rechaza.

## Paso 3 — Preguntar algo que el repositorio no puede responder

Los reembolsos no están implementados en `acme-shop`:

```shell
npm run cli -- ask acme-shop "¿Cómo se gestionan los reembolsos de un pedido?"
```

```text

> codemind@0.0.1 cli
> tsx --import=./scripts/load-env.mjs --tsconfig packages/cli/tsconfig.run.json packages/cli/src/index.ts ask acme-shop ¿Cómo se gestionan los reembolsos de un pedido?

UNKNOWN (no-anchor)
```

`UNKNOWN (no-anchor)`: ningún símbolo del grafo ancla la pregunta, así que el sistema dice que no lo
sabe en lugar de inventar una respuesta. Lo decide antes de consultar ningún modelo ni la caché, y
termina con código `0` porque `UNKNOWN` es una respuesta.

## Paso 4 — Preguntar por el impacto de cambiar los descuentos

```shell
npm run cli -- impact acme-shop "cambiar los descuentos de DiscountService"
```

```text

> codemind@0.0.1 cli
> tsx --import=./scripts/load-env.mjs --tsconfig packages/cli/tsconfig.run.json packages/cli/src/index.ts impact acme-shop cambiar los descuentos de DiscountService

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

> **Texto del agente (DIS-94).** La salida de arriba es la del agente en Git Bash (2026-11-02, rama `feature/dis-94-impact-history-docs`, base de datos local sembrada). El agente la repitió en PowerShell 7.6.9 y en Windows PowerShell 5.1 (`-NoProfile`, sin definir variables de entorno) sobre el commit `a7fb8d8`: las dos salidas son idénticas a la pegada y terminan con código `0`.

Termina con código `0`. Sin `--max-hops` recorre 2 saltos; acepta de 1 a 3. Cada informe devuelto escribe una
fila `impact` en `query_log`.

> **Por qué `HIGH`.** La regla (PH-15): `HIGH` si algún componente directo no tiene test (`tested_by`) o solo
> se alcanza por cadenas heurísticas; `LOW` si todos tienen test y son `exact`; `MEDIUM` en otro caso. Aquí
> cuatro de los seis directos no tienen test: el evento `DiscountApplied`, su listener `RecordDiscountAudit`
> y los dos ficheros de service providers. La frase de la rationale lo cuenta.
>
> **Sobre el texto.** El literal «cambiar el cálculo de descuentos» no ancla `DiscountService`: el ancla es
> léxico y `descu` no es `disco` (límite de la spec `impact`). Por eso este paso usa «cambiar los descuentos
> de DiscountService».
>
> **`DOCUMENTACIÓN` e `HISTORIAL` (DIS-94).** `README.md` sale `al día` porque es el único documento con una
> arista `describes` hacia el código de este informe y su último commit (2024-05-06) es posterior a todos los
> del código que describe; `docs/pricing.md` no tiene ninguna arista `describes` (su desfase es la pregunta Q5,
> DIS-71), así que no aparece. Si el código descrito cambia después, la línea pasa a
> `README.md  desactualizado desde <sha>`, la rationale termina en `, 1 documento desalineado.` y un riesgo
> que sería `LOW` pasa a `MEDIUM`. `[git]` marca lo que viene del historial de Git (el co-cambio con
> `ShippingService`, en las PR #24, #33 y #55); `[grafo]`, lo que viene del análisis determinista: las dos
> señales no se mezclan en una lista.
>
> **En la web.** La ruta `POST /impact` (DIS-95) devuelve este mismo informe y la Pantalla 3 de la web (DIS-14, `/p/<id>/impact`) lo muestra por secciones con el mismo contenido: ver [Recorrido por la web](#recorrido-por-la-web). Este paso por la CLI no cambia.

## Paso 5 — Repetir el paso 1

La misma pregunta del paso 1, literalmente:

```shell
npm run demo:ask -- a794456d-6d1b-5b55-a360-13fec83dc7bc "¿Cómo se calcula el precio final de un pedido?"
```

```text

> codemind@0.0.1 demo:ask
> node scripts/demo-ask.mjs *** ¿Cómo se calcula el precio final de un pedido?

HTTP 200
{
  "statements": 7,
  "evidence": 9,
  "usage": {
    "inputTokens": 0,
    "outputTokens": 0,
    "baselineTokens": 7123,
    "baselineEstimator": "chars-div-4",
    "savingsPct": 100,
    "costUsd": 0,
    "latencyMs": 28,
    "cacheHit": true,
    "generation": {
      "inputTokens": 0,
      "outputTokens": 0,
      "costUsd": 0
    },
    "verification": {
      "calls": 0,
      "cacheHits": 0,
      "inputTokens": 0,
      "outputTokens": 0,
      "costUsd": 0,
      "latencyMs": 0
    },
    "projectCache": {
      "queries": 2,
      "cacheHits": 2,
      "hitRatePct": 100
    }
  }
}
```

`usage.projectCache` (DIS-69) es la tasa de aciertos de caché del proyecto, leída después de la llamada:
aquí, la segunda consulta de un proyecto recién sembrado. En la web, es la línea «Caché del proyecto: 100 %
de aciertos (2 de 2 consultas)» bajo la línea de base del panel de uso. Las demás respuestas de esta guía
se capturaron antes de DIS-69 y no muestran `projectCache`; hoy lo llevan todas las respuestas con
afirmaciones.

Una variante que solo cambia mayúsculas, tildes y puntuación. **No** es una reformulación: tiene la
misma clave normalizada, así que es la misma entrada de la caché (DIS-21):

```shell
npm run demo:ask -- a794456d-6d1b-5b55-a360-13fec83dc7bc "como se calcula el precio final de un pedido"
```

```text

> codemind@0.0.1 demo:ask
> node scripts/demo-ask.mjs *** como se calcula el precio final de un pedido

HTTP 200
{
  "statements": 7,
  "evidence": 9,
  "usage": {
    "inputTokens": 0,
    "outputTokens": 0,
    "baselineTokens": 7123,
    "baselineEstimator": "chars-div-4",
    "savingsPct": 100,
    "costUsd": 0,
    "latencyMs": 28,
    "cacheHit": true,
    "generation": {
      "inputTokens": 0,
      "outputTokens": 0,
      "costUsd": 0
    },
    "verification": {
      "calls": 0,
      "cacheHits": 0,
      "inputTokens": 0,
      "outputTokens": 0,
      "costUsd": 0,
      "latencyMs": 0
    }
  }
}
```

> **Acierto por similitud (DIS-67, PH-05; vectores sembrados, DIS-69).** `readme.md` §1.3 pide *reformular*
> la pregunta y obtener un acierto de caché por similitud. Existe solo en modo vivo con
> `LLM_EMBED_MODEL=nomic-embed-text` (Ollama, 768 dimensiones, 0 $). Desde DIS-69 las respuestas *golden*
> sembradas llevan ya el vector de su pregunta, así que no hace falta responder antes en vivo: con la semilla
> cargada, la reformulación «¿Cómo se calcula el precio total de un pedido?» se sirve desde la entrada de
> `Q1` (`npm run cli -- ask acme-shop "¿Cómo se calcula el precio total de un pedido?"` con
> `LLM_BASE_URL=http://localhost:11434/v1 LLM_MODEL=qwen2.5-coder LLM_EMBED_MODEL=nomic-embed-text`: en
> `query_log`, `cache_hit` verdadero y 0 tokens; capturado en Git Bash, `pwsh` 7.6.9 y Windows PowerShell
> 5.1.26100.9818). Sin la semilla, se responde la pregunta original en vivo (se guarda con el vector de
> su clave) y después una reformulación cercana, como la anterior
> (similitud medida 0,926 con `nomic-embed-text`), sale con `cacheHit: true` y `costUsd: 0`, sin llamada
> al modelo de respuesta. El umbral es 0,85: «Explícame el cálculo del precio final» (0,832) no lo
> alcanza, y una pregunta con la misma estructura y otro sustantivo («…el envío de un pedido», 0,875)
> sí lo supera (informe `…-11-manual-interface-testing.md` de `semantic-cache`). Sin `LLM_EMBED_MODEL`, o en modo evaluación (esta
> captura), un acierto de caché necesita la misma pregunta normalizada, como arriba: como el paso 1 ya
> se sirvió desde la caché, este paso muestra que la pregunta repetida resuelve a la misma entrada, con
> `cacheHit: true` y `costUsd: 0`. Si el modelo de embeddings falla, la respuesta sigue llegando con el
> evento `semantic_cache_skipped` en stderr.

## Paso 6 — Cambiar a `task-api` y repetir el paso 1

`task-api`, la muestra en TypeScript, está en la semilla con tres preguntas golden: Q1
«¿Cómo valida taskRoutes las peticiones entrantes?», Q2 «¿Qué hace buildPage con los resultados
paginados?» y Q3 «¿Qué transiciones de estado son válidas?». Las dos primeras nombran un símbolo del
grafo (`taskRoutes`, `buildPage`) porque toda pregunta golden tiene que anclar un símbolo de su
proyecto. En modo evaluación se responden desde la caché:

```shell
npm run cli -- ask task-api "¿Qué hace buildPage con los resultados paginados?"
```

```text

> codemind@0.0.1 cli
> tsx --import=./scripts/load-env.mjs --tsconfig packages/cli/tsconfig.run.json packages/cli/src/index.ts ask task-api ¿Qué hace buildPage con los resultados paginados?

Los resultados paginados son procesados por la función buildPage, que toma los elementos, el total, la página actual y el tamaño de la página como argumentos, y devuelve un objeto de página con la información correspondiente.

statements:
1. [INFERENCE] buildPage toma como argumento los elementos, el total, la página actual y el tamaño de la página.
   evidence: src/domain/pagination.ts:13-21

evidence:
src/domain/pagination.ts:13-21
    export function buildPage<T>(items: T[], total: number, page: number, pageSize: number): Page<T> {
      return {
        items,
        total,
        page,
    … (+4 lines)
```

Una pregunta sobre algo que `task-api` no tiene, como la autenticación, no ancla ningún símbolo y
responde `UNKNOWN (no-anchor)` sin llamar a ningún modelo:

```shell
npm run cli -- ask task-api "¿Cómo se autentican los usuarios?"
```

```text
UNKNOWN (no-anchor)
```

Una pregunta libre en vivo sobre `task-api` necesita su historial de Git: `npm run up` lo construye
(ver [El historial de `acme-shop` y de `task-api`](#el-historial-de-acme-shop-y-de-task-api)).

## Paso 7 — Comprobar si la documentación contradice el código (`drift`)

`drift` (F6, DIS-73) lee los documentos guardados de un proyecto, extrae lo que afirman sobre el
comportamiento del sistema y busca las afirmaciones que el código, los tests o la configuración
contradicen. Imprime un bloque por documento, con la cita del documento y las citas de código de cada
contradicción, y cada ejecución deja una fila `drift` en `query_log`. En modo evaluación imprime el
informe *golden* versionado en `seeds/drift/acme-shop.json` (que `npm run db:seed` carga en la
caché con la clave `drift:`), sin llamar a ningún modelo y a coste 0. Con un `.env` copiado de
`.env.example` (todas las variables `LLM_*` vacías) el comando es este:

```shell
npm run cli -- drift acme-shop
```

Si tu `.env` configura un modelo, el informe *golden* sale igual (la caché se consulta también en
modo live), pero para comprobar que el modo evaluación no llama a ningún modelo hay que vaciar
`LLM_BASE_URL` y `LLM_API_KEY` en ese comando. En PowerShell no sirve `$env:LLM_BASE_URL=''`:
asignar una cadena vacía borra la variable y el precarga de `.env` la vuelve a rellenar. La forma que
funciona en las dos terminales es la opción `--env-file` de Node con un fichero de dos líneas
(`LLM_BASE_URL=` y `LLM_API_KEY=`), que pone las dos variables a cadena vacía antes de que cargue
`.env`, donde una variable ya definida gana:

```shell
npx tsx --env-file=<fichero> --import=./scripts/load-env.mjs --tsconfig packages/cli/tsconfig.run.json packages/cli/src/index.ts drift acme-shop
```

El informe golden de acme-shop se generó con `npm run drift:build` y un modelo local pequeño
(`qwen2.5-coder`), y **no está revisado** (`reviews: []`): una de sus dos contradicciones es un falso
positivo del modelo (ver `fixtures/README.md`). Salida del comando, con el comando terminado en código
`0`:

```text
README.md: 1 claims checked, 0 omitted, 0 dropped, 1 contradictions
1. [INFERENCE] The final price of an order is computed by the `App\Services\PriceCalculator::compute()` method.
   claim: The final price of an order is computed by the `App\Services\PriceCalculator::compute()` method.
   doc: README.md:9-9 (cited)
      The core question the code answers is **"how is the final price of an order
   code: app/Services/PriceCalculator.php:16-44 (cited)
      class PriceCalculator
      {
          public function __construct(
              private readonly DiscountService $discounts,
              private readonly TaxService $taxes,
      … (+24 lines)

docs/pricing.md: 2 claims checked, 0 omitted, 0 dropped, 1 contradictions
1. [INFERENCE] Orders over €50.00 do not ship for free, instead, there is a minimum threshold for free shipping.
   claim: Orders over €50.00 ship for free.
   doc: docs/pricing.md:31-31 (cited)
      A flat per-country fee applies. **Orders over €50.00 ship for free.**
   code: tests/Unit/ShippingServiceTest.php:19-27 (entailed)
          public function test_free_above_threshold(): void
          {
              config(['shop.free_shipping_threshold' => 75.00]);
              $order = new Order(['shipping_country' => 'ES']);

      … (+4 lines)
   code: app/Services/ShippingService.php:16-35 (entailed)
      class ShippingService
      {
          public function __construct(private readonly CarrierGateway $carrier)
          {
          }
      … (+15 lines)
   code: tests/Unit/DiscountServiceTest.php:44-56 (cited)
          public function test_volume_bonus_applies_above_five_lines(): void
          {
              Event::fake();
              $coupons = Mockery::mock(CouponValidator::class);
              $coupons->shouldReceive('percentFor')->andReturn(0.0);
      … (+8 lines)
   code: tests/Unit/DiscountServiceTest.php:70-81 (cited)
          public function test_total_discount_is_capped_at_thirty_percent(): void
          {
              Event::fake();
              $coupons = Mockery::mock(CouponValidator::class);
              $coupons->shouldReceive('percentFor')->andReturn(25.0);
      … (+7 lines)
   code: tests/Unit/PriceCalculatorTest.php:29-56 (cited)
          public function test_discount_is_applied_before_tax(): void
          {
              $subtotal = Money::fromCents(10000);   // €100.00
              $discount = Money::fromCents(1000);    // €10.00
              $discountedBase = Money::fromCents(9000);
      … (+23 lines)

note: golden report (answer cache)
```

Un proyecto sin informe *golden* (`drift task-api`) o un documento concreto (`--doc docs/pricing.md`,
clave `drift:docs/pricing.md`) responde en modo evaluación:

```text
UNKNOWN (llm-required)
evaluation mode (cache-only): set LLM_* to enable drift
```

## Comprobar la instalación

`npm run verify` hace cada pregunta golden de la semilla y compara la estructura de cada respuesta con
la guardada, sin llamar a ningún modelo (`docs/DEPLOYMENT.md` →
[Verificar una instalación](DEPLOYMENT.md#verificar-una-instalación) explica sus fallos). Termina con
código `0`:

```shell
npm run verify
```

```text

> codemind@0.0.1 verify
> tsx --import=./scripts/load-env.mjs --tsconfig packages/cli/tsconfig.run.json packages/cli/src/verify.ts

✓ acme-shop Q1 ¿Cómo se calcula el precio final de un pedido?
✓ acme-shop Q3 ¿Cómo se validan los cupones?
✓ acme-shop Q4 ¿Qué hace OrderObserver al crear un pedido?
✓ task-api Q1 ¿Cómo valida taskRoutes las peticiones entrantes?
✓ task-api Q2 ¿Qué hace buildPage con los resultados paginados?
✓ task-api Q3 ¿Qué transiciones de estado son válidas?
acme-shop: 3/3 golden answers match
task-api: 3/3 golden answers match
```

## Recorrido por la web

Con `npm run up` en marcha, abre `http://localhost:5173/` en el navegador. Las tres pantallas siguen los
wireframes de `readme.md` §1.3 (`images/pantalla-1-seleccion.svg`, `images/pantalla-2-consulta.svg`,
`images/pantalla-3-impacto.svg`).

**Pantalla 1 — Selección de proyecto** (`/`):

1. Arriba, la cabecera «CODEMIND» con «Comprensión de repositorios con evidencia verificable»; debajo,
   el título «Elige un proyecto para explorar» y «Repositorios precargados · sin registro · sin
   instalación».
2. Dos tarjetas, `acme-shop` («PHP / Laravel») y `task-api` («TypeScript / Fastify»), cada una con sus
   cuatro recuentos (ficheros, símbolos, aristas y commits del grafo de la semilla), la insignia
   «✓ indexado» y, en cuanto la API contesta a su comprobación de salud, la insignia «listo»
   (mientras tanto, «comprobando…»).
3. El enlace «Explorar proyecto →» de cada tarjeta abre la pantalla 2 de ese proyecto, con sus tres
   preguntas sugeridas (las golden de ese proyecto).
4. Debajo de la tarjeta, «+ Indexar mi propio repositorio» es una indicación, no un botón: muestra el
   comando de la CLI (`npm run cli '--' index <carpeta> --name <nombre> --language <php|typescript>`) y sus
   requisitos.

**Pantalla 2 — Consulta con evidencia verificada** (`/p/<id del proyecto>`):

5. Arriba, la barra del proyecto: «←» (vuelve a la pantalla 1), «acme-shop» y «PHP / Laravel · 170
   aristas»; debajo, el campo de la pregunta con el botón «→».
6. «Prueba:» y las tres preguntas sugeridas, que son las preguntas golden de la semilla: «¿Cómo se
   calcula el precio final de un pedido?», «¿Cómo se validan los cupones?» y «¿Qué hace OrderObserver
   al crear un pedido?». Pulsar una la envía; en modo evaluación las tres se responden desde la caché.
7. «Respuesta»: el texto de la respuesta y sus afirmaciones numeradas, cada una con la insignia de su
   tipo, «HECHO» o «INFERIDO», la de su verificación, «verificado» o «sin verificar», y la cita que la
   respalda («Evidencia: ev-1»). Las inferidas se destacan con fondo amarillo.
8. «Evidencia»: una entrada por cita, «ev-1 · app/Services/PriceCalculator.php:16-44». Al pulsarla (o
   con Intro o Espacio) se despliega el mismo fragmento que imprimió `npm run demo:excerpt` en el
   paso 2; al pulsarla otra vez se pliega.
9. Debajo, el panel de uso: «Confianza» con su valor (0.71 con las respuestas golden de DIS-104; DIS-107 las regeneró el 2026-10-28 y esta cifra no se ha vuelto a capturar), los tokens («0 tokens»), el
   coste («$0»), la latencia en milisegundos, la insignia de ahorro de la respuesta original («sin ahorro
   vs bruto en la respuesta original»: en estos repos pequeños CODEMIND envió más tokens que el código
   crudo), «caché ✓» y la línea base («7 123 tokens sin selección de contexto; esta consulta se sirvió
   desde la caché, sin llamar al modelo»). En modo evaluación todas las preguntas sugeridas son aciertos de caché.
   Bajo la línea base, la línea de la tasa de aciertos del proyecto (DIS-69), «Caché del proyecto: <tasa> %
   de aciertos (<aciertos> de <consultas> consultas)», o «Caché del proyecto: sin consultas» si el proyecto
   aún no tiene ninguna (ver el paso 5).
10. Una pregunta libre escrita en el campo, como «¿Qué hace ShippingService con los pedidos
    internacionales?», muestra en modo evaluación el aviso «Hace falta un modelo de lenguaje», que
    explica que la API solo responde las preguntas que tiene en caché y que para preguntas libres hay
    que configurar las variables `LLM_*`; añade que las preguntas sugeridas siguen respondiendo desde la
    caché.
11. Una pregunta que no nombra nada del código, como la del paso 3 («¿Cómo se gestionan los reembolsos
    de un pedido?»), muestra «Sin respuesta verificada», la frase que explica el motivo y «Motivo:
    no-anchor»: CODEMIND prefiere no inventar una respuesta.
12. Debajo del resultado, tras la zona principal, el enlace «Analizar el impacto de un cambio» abre la
    pantalla 3 de ese proyecto.

**Pantalla 3 — Impacto de un cambio** (`/p/<id del proyecto>/impact`):

13. La misma barra del proyecto que la pantalla 2; debajo, el campo «Cambio», la lista «Saltos del grafo»
    (1, 2 o 3, con 2 elegido) y el botón «Analizar». Al abrirla no se envía ninguna petición. Abajo, el
    enlace «Volver a las preguntas» vuelve a la pantalla 2.
14. Escribir «cambiar los descuentos de DiscountService» y pulsar «Analizar» (o Intro) muestra el mismo
    informe que el [paso 4](#paso-4--preguntar-por-el-impacto-de-cambiar-los-descuentos) por la CLI: las secciones «Directo» (6 elementos),
    «Indirecto» (4), «Tests» (3), «Documentación» (`README.md` «al día») e «Historial»
    (`app/Services/ShippingService.php`, «co-cambia 100 %», «PR #24, #33, #55»), y el bloque «Riesgo alto»
    con su justificación. Cada elemento termina con su origen: «[grafo]» para el análisis estático
    determinista y «[git]» para el historial; la leyenda de debajo lo explica. Los documentos no llevan
    etiqueta. Una última línea dice «Informe determinista: sin llamada al modelo de lenguaje.».
15. Con «Saltos del grafo» en 1 o en 3 el informe cambia de tamaño. Una sección vacía sigue visible con
    «Sin elementos»; un documento desfasado dice «⚠ desactualizada desde el commit <sha corto>» y una entrada
    de historial sin pull requests, «sin PR».
16. Un cambio que no nombra nada del código, como «mejorar el rendimiento general», muestra «Sin ancla en
    el grafo», la frase que sugiere nombrar una clase o un fichero y «Motivo: no-anchor». Un cambio de
    menos de 5 caracteres muestra «Describe el cambio en 5 a 500 caracteres.» y no se envía.
17. Los errores (`429`, API caída, proyecto desconocido) se muestran con la misma alerta que la pantalla 2.
18. Diferencia con el wireframe: la pantalla 3 no dibuja el panel «Uso de esta consulta» (tokens, coste y
    caché), porque `/impact` no llama al modelo y no devuelve `usage`; no se inventa ninguna cifra.

**La API no disponible.** Para ver este estado, para el sistema (ver
[Parar el sistema](#parar-el-sistema)) y arranca solo la web:

```shell
npm -w packages/web run dev
```

19. En `http://localhost:5173/` las dos tarjetas siguen visibles, sin «listo», y entre el subtítulo
    y las tarjetas aparece la alerta «La API de CODEMIND no está disponible. Puedes ver los proyectos, pero
    no preguntar hasta que vuelva. Arráncala con npm run up y pulsa Reintentar.» con el botón
    «Reintentar». Pulsarlo vuelve a comprobar la API una sola vez; si sigue parada, la alerta se queda.
    Para la web con Ctrl+C.

**Diferencias con los wireframes**, por los datos de la semilla: hay dos tarjetas, `acme-shop` y
`task-api`, los recuentos son los del grafo de la semilla y no los ilustrativos
del wireframe, la pantalla 2 no tiene el botón «⟳» ni evidencias de PR (el historial de Git, con sus
PR, sale en la sección «Historial» de la pantalla 3), las preguntas sugeridas son las golden y no las del wireframe, y el
indexado de un repositorio propio es una indicación del comando de la CLI en lugar de un botón. Los
valores del panel de uso son los de una respuesta servida desde la caché (0 tokens, «$0»), no los del
wireframe, que ilustra una generación en vivo.

## Probar con un modelo real

Hasta aquí todo funciona en modo evaluación, sin ningún modelo: las preguntas golden salen de la caché
y cualquier otra responde `UNKNOWN (llm-required)`. Para hacer preguntas libres hace falta un endpoint
compatible con OpenAI, configurado en `.env`. Hay tres caminos: Ollama en la propia máquina (el único
probado de principio a fin), una API alojada compatible con OpenAI y Claude por el endpoint compatible
con OpenAI de Anthropic (estos dos, **no verificados**).

### El historial de `acme-shop` y de `task-api`

Una respuesta en vivo lee el código de un proyecto de muestra desde su propio historial de Git
(`fixtures/acme-shop/.git`, `fixtures/task-api/.git`), que no viaja con el clon (está en `.gitignore`).
`npm run up` construye los dos en cada arranque: son las líneas
`[up] node fixtures/build-history.mjs acme-shop` y `[up] node fixtures/build-history.mjs task-api` del
paso 0. Si arrancas el sistema sin `npm run up`, constrúyelos una vez desde la raíz del clon:

```shell
node fixtures/build-history.mjs acme-shop
node fixtures/build-history.mjs task-api
```

Sin él, una pregunta en vivo termina con `SOURCE_UNAVAILABLE` (`not-a-repository`). Siempre genera el
mismo historial (su `HEAD` es el commit que indexó la semilla) y no cambia nada del modo evaluación.

### Ollama, con GPU o en CPU

Ollama (`https://ollama.com`) usa la GPU si la encuentra y, si no, la CPU. En una **tercera terminal**,
arranca el servidor con un contexto de 16 384 tokens: el prompt de `explain` ocupa entre 5 000 y 7 000
tokens, y con el contexto por defecto Ollama lo recorta y toda respuesta sale
`UNKNOWN (invalid-model-output)`. Es el único comando de la guía que cambia según la terminal. En
PowerShell:

```powershell
$env:OLLAMA_CONTEXT_LENGTH='16384'; ollama serve
```

En Bash:

```bash
OLLAMA_CONTEXT_LENGTH=16384 ollama serve
```

Si Ollama ya está en marcha como aplicación de escritorio (Windows y macOS) o como servicio del sistema
(el servicio de systemd que crea el instalador en Linux), ya ocupa el puerto 11434 y este
`ollama serve` no arranca: cierra la aplicación (o para el servicio) antes, o da
`OLLAMA_CONTEXT_LENGTH=16384` a esa aplicación o servicio como explica la documentación de Ollama
(`https://docs.ollama.com/faq#how-do-i-configure-ollama-server`). Las dos variantes se comprobaron
solo en Windows, cada una en su terminal (PowerShell 7 y Git Bash).

Con el servidor en marcha, descarga el modelo desde otra terminal:

```shell
ollama pull qwen2.5-coder
```

Abre `.env` con un editor de texto y deja así estas líneas (`LLM_API_KEY` vacía: Ollama no pide clave):

```text
LLM_BASE_URL=http://localhost:11434/v1
LLM_API_KEY=
LLM_MODEL=qwen2.5-coder
LLM_TIMEOUT_MS=1200000
```

`LLM_TIMEOUT_MS=1200000` (20 minutos) es para la **CPU**, donde una pregunta tarda entre 3,5 y 9
minutos (la tabla de tiempos de `readme.md` → «Probar con un modelo real»); admite hasta `3600000` (una
hora). Con GPU puedes dejar `LLM_TIMEOUT_MS` vacía (120 000 ms por defecto). Usa `qwen2.5-coder`:
`llama3.2` no produce el JSON estricto que exige la respuesta y responde `invalid-model-output`.

Para el acierto por similitud del paso 5 (DIS-67), descarga además el modelo de embeddings
(`ollama pull nomic-embed-text`) y añade `LLM_EMBED_MODEL=nomic-embed-text` a esas líneas. Sus vectores
tienen las 768 dimensiones del esquema (migración `0005_embedding-768`); sin `LLM_EMBED_MODEL`, la caché
solo acierta con la misma pregunta normalizada.

**Después de editar `.env`, reinicia el sistema**: en la terminal 1, pulsa Ctrl+C y vuelve a lanzar
`npm run up`. La API lee `.env` solo al arrancar, así que hasta entonces sigue en modo evaluación;
`npm run cli`, en cambio, lee `.env` en cada ejecución.

Una pregunta que no está en la caché, por la CLI (terminal 2):

```shell
npm run cli -- ask acme-shop "¿Qué hace DiscountService?"
```

```text

> codemind@0.0.1 cli
> tsx --import=./scripts/load-env.mjs --tsconfig packages/cli/tsconfig.run.json packages/cli/src/index.ts ask acme-shop ¿Qué hace DiscountService?

DiscountService calculatea discounts for orders considering loyalty tiers, number of items, and coupon codes, ensuring the total discount does not exceed 30%.

statements:
1. [FACT] DiscountService tiene métodos para calcular descuentos basándose en los tiers de lealtad del cliente, el número de ítems del pedido y códigos de cupón (E4).
   evidence: app/Services/DiscountService.php:21-66
2. [INFERENCE] Los descuentos se calculan sumando porcentajes de descuento de lealtad, coupon validator y bono de volumen si se cumple el umbral de 5 ítems (E4).
   evidence: app/Services/DiscountService.php:21-66, app/Services/CouponValidator.php:14-39
3. [FACT] Se aplica un límite máximo del 30% en el descuento total (E4).
   evidence: app/Services/DiscountService.php:21-66
4. [INFERENCE] Se emite un evento 'DiscountApplied' cuando se aplica un descuento mayor a cero (E4).
   evidence: app/Services/DiscountService.php:21-66, app/Events/DiscountApplied.php:15-24
5. [INFERENCE] El precio final del pedido se calcula restando el descuento a la base del pedido (subtotal) y luego aplicando IVA (E8).
   evidence: app/Services/PriceCalculator.php:16-44
6. [FACT] Los descuentos se aplican antes de calcular el IVA (E3).
   evidence: tests/Unit/PriceCalculatorTest.php:29-56

evidence:
app/Services/DiscountService.php:21-66
    class DiscountService
    {
        private const LOYALTY_SILVER_PERCENT = 5.0;
        private const LOYALTY_GOLD_PERCENT = 10.0;

    … (+41 lines)
app/Services/CouponValidator.php:14-39
    class CouponValidator
    {
        public function percentFor(?string $code): float
        {
            if ($code === null || $code === '') {
    … (+21 lines)
app/Events/DiscountApplied.php:15-24
    class DiscountApplied
    {
        use Dispatchable;

        public function __construct(
    … (+5 lines)
app/Services/PriceCalculator.php:16-44
    class PriceCalculator
    {
        public function __construct(
            private readonly DiscountService $discounts,
            private readonly TaxService $taxes,
    … (+24 lines)
tests/Unit/PriceCalculatorTest.php:29-56
        public function test_discount_is_applied_before_tax(): void
        {
            $subtotal = Money::fromCents(10000);   // €100.00
            $discount = Money::fromCents(1000);    // €10.00
            $discountedBase = Money::fromCents(9000);
    … (+23 lines)
{"level":"info","type":"entailment_unverified","statementIndex":1,"evidenceId":"E4","path":"app/Services/DiscountService.php","startLine":21,"endLine":66,"reason":"invalid-output"}
{"level":"info","type":"entailment_unverified","statementIndex":3,"evidenceId":"E4","path":"app/Services/DiscountService.php","startLine":21,"endLine":66,"reason":"invalid-output"}
{"level":"info","type":"answer_language_mismatch","expected":"es"}
```

La pregunta está en español y el prompt pide la respuesta en español, pero el modelo de 7B a veces
contesta en inglés, o mezcla los dos idiomas, como en esta captura (el párrafo de `answer` en inglés y
las afirmaciones en español). Cuando la respuesta del modelo a una pregunta en español está en inglés,
la última línea JSON (`answer_language_mismatch`) lo avisa en el registro; la respuesta se devuelve tal
cual y el aviso no sale en la respuesta pública de la API ni en la web.

En la captura (Ollama en CPU) tardó 598 s (casi 10 minutos). La respuesta generada en vivo cambia de una
ejecución a otra: el texto, las afirmaciones y sus evidencias no tienen por qué coincidir con estas.
Una afirmación que el modelo no pudo comprobar aparece como `INFERENCE` y deja un evento
`entailment_unverified` en stderr. La respuesta queda guardada en la caché de la base de datos.

Y la misma pregunta por la API:

```shell
npm run demo:ask -- a794456d-6d1b-5b55-a360-13fec83dc7bc "¿Qué hace DiscountService?"
```

```text

> codemind@0.0.1 demo:ask
> node scripts/demo-ask.mjs *** ¿Qué hace DiscountService?

HTTP 200
{
  "statements": 2,
  "evidence": 2,
  "usage": {
    "inputTokens": 0,
    "outputTokens": 0,
    "baselineTokens": 6749,
    "baselineEstimator": "chars-div-4",
    "savingsPct": 100,
    "costUsd": 0,
    "latencyMs": 54,
    "cacheHit": true,
    "generation": {
      "inputTokens": 0,
      "outputTokens": 0,
      "costUsd": 0
    },
    "verification": {
      "calls": 0,
      "cacheHits": 0,
      "inputTokens": 0,
      "outputTokens": 0,
      "costUsd": 0,
      "latencyMs": 0
    }
  }
}
```

Como la CLI acaba de guardar esa respuesta, la API la sirve desde la caché al instante
(`"cacheHit": true`, 0 tokens). Esta salida es de la captura anterior (DIS-103, 2026-10-20), cuya
respuesta por la CLI tenía dos afirmaciones; con la respuesta de arriba, los recuentos son los suyos. Una pregunta nueva por la API va al modelo y, como por la CLI, tarda
minutos: en la captura, la misma pregunta con la caché desactivada tardó 300,9 s por la API
(`"cacheHit": false`, 6 591 tokens de generación y 9 llamadas de verificación).

En la web, con el sistema reiniciado, escribe una pregunta libre en el campo de la pantalla 2 (por
ejemplo «¿Qué hace ShippingService?») y espera: ni la web ni la API ponen un límite de tiempo propio.
En la captura, con Ollama en CPU, la respuesta llegó en Chromium a los 597,7 s (casi 10 minutos), con
sus afirmaciones «HECHO» e «INFERIDO», sus evidencias y el panel de uso («sin caché»). La espera de
más de 300 s solo se ha comprobado en Chromium.

### Una API alojada compatible con OpenAI (no verificado)

**No verificado**: no se ha probado con una clave real. Cualquier proveedor con un endpoint
`chat/completions` compatible con OpenAI sirve en principio. En `.env`, con un editor de texto:

- `LLM_BASE_URL`: la URL base que documente el proveedor, sin `?` ni `#` (el cliente le añade
  `/chat/completions`); por ejemplo, `https://api.openai.com/v1` para OpenAI.
- `LLM_API_KEY`: tu clave del proveedor. No la pegues en ningún otro sitio: el sistema nunca la muestra
  en sus mensajes.
- `LLM_MODEL`: el identificador de modelo que dé el proveedor.
- `DAILY_BUDGET_USD`: **vacía**. La tabla de precios del sistema solo tiene los modelos locales de
  Ollama (a 0 USD); con un techo diario, un modelo sin precio deja la configuración inválida. El gasto
  se controla en la consola del proveedor.

Una API alojada responde en segundos, así que `LLM_TIMEOUT_MS` puede quedarse vacía. Después, reinicia
`npm run up` y pregunta como en el apartado de Ollama.

### Claude, por el endpoint compatible con OpenAI de Anthropic (no verificado)

**No verificado: no se ha probado con una clave real.** Anthropic ofrece una capa compatible con OpenAI
(`https://platform.claude.com/docs/en/api/openai-sdk`; los identificadores de modelo, en
`https://platform.claude.com/docs/en/about-claude/models/overview`; las dos páginas consultadas el
2026-10-20). En `.env`, con un editor de texto:

- `LLM_BASE_URL=https://api.anthropic.com/v1`
- `LLM_API_KEY`: tu clave de la consola de Claude.
- `LLM_MODEL`: un identificador de la lista de modelos de Anthropic (por ejemplo, `claude-sonnet-5-5`
  o `claude-haiku-5-5`).
- `DAILY_BUDGET_USD`: **vacía**, por el mismo motivo que con una API alojada.

Lo que dice la documentación de Anthropic y conviene saber antes:

- Anthropic presenta esta capa para probar y comparar modelos, no como una solución para producción.
- El cliente envía la clave como `Authorization: Bearer …`, que la capa admite. Con una clave que da
  acceso a varios *workspaces*, Anthropic pide además la cabecera `anthropic-workspace-id` en cada
  petición, que el cliente no envía: usa una clave de un solo *workspace*.
- El cliente envía solo el modelo y los mensajes: ni `response_format` (la capa lo ignora) ni
  `temperature` ni `top_p` (que dan error en los modelos recientes). Los mensajes `system` se elevan al
  campo `system` de Anthropic, y la respuesta trae `usage.prompt_tokens` y `usage.completion_tokens`.
- El cliente no envía `max_tokens`; no se ha comprobado cómo lo trata la capa cuando falta.
- Anthropic no ofrece un modelo de embeddings propio
  (`https://platform.claude.com/docs/en/build-with-claude/embeddings`, consultada el 2026-10-20);
  `ask` no los necesita.

Después, reinicia `npm run up` y pregunta como en el apartado de Ollama.

## Parar el sistema

En la terminal 1, pulsa Ctrl+C. `npm run up` termina entonces con la línea `[up] stopped (Ctrl+C)` y
el código de salida `130` (el de una interrupción); según la versión de npm, npm puede añadir después
sus propias líneas de error con `code 130`. Es el final esperado, no un fallo. Después, en cualquier
terminal:

```shell
npm run down
```

```text

> codemind@0.0.1 down
> docker compose down

 Container dis103-pwsh-postgres-1 Stopping 
 Container dis103-pwsh-postgres-1 Stopped 
 Container dis103-pwsh-postgres-1 Removing 
 Container dis103-pwsh-postgres-1 Removed 
 Network dis103-pwsh_default Removing 
 Network dis103-pwsh_default Removed 
```

`npm run down` para y elimina el contenedor; los datos se conservan en el volumen `pgdata`, así que el
siguiente `npm run up` no vuelve a crear la base de datos desde cero.
