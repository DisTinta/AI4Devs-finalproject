# CODEMIND

**Comprensión de repositorios de código con evidencia verificable**

Proyecto Final del Máster AI4Devs · Cristina Rodríguez Núñez

---

> **Cambios tras la revisión de la entrega final (diciembre 2026)**
>
> - `npm test` es portable: ejecuta solo la suite del producto en Windows, macOS o Linux; los tests de los hooks del kit van aparte, en `npm run test:harness`, y `confineRepository` acepta las raíces guardadas bajo una raíz permitida que es un enlace simbólico (el `/var` → `/private/var` de macOS).
> - Las respuestas *golden* que ve quien evalúa las ha revisado una persona: [`docs/golden-review/2026-12-golden-review-human.json`](docs/golden-review/2026-12-golden-review-human.json).
> - `GET /api/projects/{projectId}`: la web muestra «Página no encontrada» para un id de proyecto desconocido y el nombre real de un proyecto propio. La web tiene además favicon.
> - Un acierto de caché muestra en el panel de uso el ahorro de la respuesta guardada, en lugar de «ahorro 100 %».
> - Este README es ahora un resumen. El historial de las entregas, las notas de decisión fechadas y el detalle de cada sección se han movido, sin cambios, a `docs/`, enlazados desde cada sección.
>
> Este documento corresponde a la **entrega final**, en la rama `final-project-CRN`. El estado de cada entrega, las recomendaciones de la revisión de la Entrega 1 y las decisiones fechadas están en el [registro de la entrega](docs/history/delivery-log.md).

---

## Índice

0. [Ficha del proyecto](#0-ficha-del-proyecto)
1. [Descripción general del producto](#1-descripción-general-del-producto)
2. [Arquitectura del sistema](#2-arquitectura-del-sistema)
3. [Modelo de datos](#3-modelo-de-datos)
4. [Especificación de la API](#4-especificación-de-la-api)
5. [Historias de usuario](#5-historias-de-usuario)
6. [Tickets de trabajo](#6-tickets-de-trabajo)
7. [Pull requests](#7-pull-requests)
8. [Flujo de trabajo con IA y `sdd-harness-kit`](#8-flujo-de-trabajo-con-ia-y-sdd-harness-kit)

---

## 0. Ficha del proyecto

### **0.1. Tu nombre completo:**

Cristina Rodríguez Núñez

### **0.2. Nombre del proyecto:**

CODEMIND

### **0.3. Descripción breve del proyecto:**

CODEMIND indexa un repositorio de código —PHP/Laravel o TypeScript— y construye un grafo de conocimiento a partir de cuatro fuentes que normalmente nadie mantiene relacionadas: el código, el historial de Git, los tests y la documentación. Sobre ese grafo responde dos preguntas: **cómo funciona una parte del proyecto** y **qué se rompería al cambiarla**.

Se diferencia de un asistente de código convencional en tres comportamientos verificables: **verifica que cada cita sustenta realmente lo que afirma** en lugar de limitarse a adjuntarla; **distingue explícitamente lo observado de lo inferido**; y **responde que no lo sabe** cuando no hay evidencia suficiente, en lugar de generar una explicación plausible. Además envía al modelo solo los fragmentos necesarios en lugar del repositorio completo, más las instrucciones y la verificación que hacen posible lo anterior. Lo que eso supone en tokens se mide en la [Tabla 1](#26-tests): en los dos repositorios de muestra, que son muy pequeños, ese coste fijo pesa más que lo que se ahorra, y CODEMIND envía más tokens que el código citado sin procesar.

### **0.4. URL del proyecto:**

La evidencia ejecutable es el propio repositorio público, levantado en local:

https://github.com/DisTinta/AI4Devs-finalproject/tree/final-project-CRN — clonar esa rama (`final-project-CRN`) y seguir la [guía de evaluación](#guía-de-evaluación-paso-a-paso) de 1.4 (`npm run up`).

No hay URL de servicio web alojado: quien evalúa prueba en su máquina con Docker y Node.

### 0.5. URL o archivo comprimido del repositorio

https://github.com/DisTinta/AI4Devs-finalproject/tree/final-project-CRN — **público**, rama de la entrega. Fork de `LIDR-academy/AI4Devs-finalproject`.

**Rama de la entrega: `final-project-CRN`.** `main` conserva la plantilla del máster tal como llegó con el fork (este readme y `prompts.md` sin rellenar), así que clonar sin indicar la rama deja una carpeta sin el proyecto. Cada entrega tiene su rama, y cada una contiene a la anterior: `feature/entrega-1-CRN` (Entrega 1, documentación técnica), `feature/entrega-2-CRN` (Entrega 2, hasta la PR #60) y **`final-project-CRN`, la entrega final**, que parte de la Entrega 2 y contiene todo el proyecto. Las dos primeras se conservan como estaban al entregarse. Las ramas `feature/…` de cada ticket se fusionan por pull request en la rama de su entrega ([sección 7](#7-pull-requests)). Para clonarla directamente:

```shell
git clone -b final-project-CRN https://github.com/DisTinta/AI4Devs-finalproject
```

En el proyecto intervienen **tres repositorios distintos**, y conviene no confundirlos:

| | Repositorio | Visibilidad | Papel |
|---|---|---|---|
| **1** | Este — `AI4Devs-finalproject` | Público | **Es la entrega:** CODEMIND, la herramienta que se evalúa |
| **2** | Un proyecto Laravel real, ya existente | Privado | Sirve para comprobar que el analizador aguanta código real ([observación](docs/measurements/private-repo-observation.md)). Es **material de entrada** —como el fichero que se le pasa a un programa— y no forma parte de la entrega |
| **3** | `acme-shop` y `task-api` | Públicos, **incluidos dentro del 1** | Repositorios de muestra pequeños, con su grafo ya construido, en `fixtures/`. Son lo que permite reproducir la demo sin credenciales de nadie |

Que el número 2 sea privado **no obliga a que CODEMIND sea público o privado**: el repositorio analizado es dato de entrada, no el producto entregado. Pero tiene una consecuencia de diseño, y es la que explica el número 3: nadie ajeno puede abrir el número 2, así que no sirve para demostrar nada. Los repositorios de muestra existen para que la evaluación sea reproducible por cualquiera, y por eso viajan dentro de la entrega en lugar de enlazarse desde fuera.

**Kit de trabajo con IA:** el proyecto se construye con [DisTinta/sdd-harness-kit](https://github.com/DisTinta/sdd-harness-kit), un kit propio de Spec-Driven Development con hooks, skills y subagentes. Cómo se ha usado está en la [sección 8](#8-flujo-de-trabajo-con-ia-y-sdd-harness-kit).

---

## 1. Descripción general del producto

### **1.1. Objetivo:**

#### El problema

Cuando alguien se incorpora a un proyecto que no escribió —o vuelve a uno que no toca desde hace meses— la información que necesita existe, pero está repartida en cuatro sitios que nadie mantiene sincronizados:

- el **código** dice *qué* hace el sistema;
- los **tests** dicen *qué comportamiento se garantiza*;
- el **historial de Git** dice *por qué* se cambió algo;
- la **documentación** dice lo que alguien creyó cierto en su momento.

Los asistentes de código actuales recuperan fragmentos por similitud semántica. Eso funciona bien para «escríbeme una función parecida a esta» y falla para «explícame por qué este descuento se aplica antes de los impuestos», porque la respuesta no está en ningún fragmento: está en la **relación** entre un método, un test y un pull request de hace dos años.

Y falla de una forma concreta y difícil de detectar: cuando no encuentra la respuesta, la genera. Con una cita que parece válida.

#### Qué aporta CODEMIND

Cuatro comportamientos que un asistente convencional no tiene:

1. **Relaciona las cuatro fuentes** en un grafo consultable, en lugar de tratarlas como texto indiferenciado.
2. **Verifica sus propias citas.** No basta con adjuntar `PriceCalculator.php:42`: el sistema comprueba que ese fragmento sustenta la afirmación, y elimina o degrada lo que no pasa la comprobación.
3. **Sabe callarse.** Si no hay evidencia suficiente, responde `UNKNOWN` en lugar de producir una explicación plausible.
4. **Envía solo lo necesario.** Selecciona fragmentos guiándose por el grafo, no ficheros completos, y muestra el ahorro frente al contexto bruto, que en los dos repositorios de muestra, muy pequeños, sale negativo ([Tabla 1](#26-tests)).

#### Independencia del lenguaje

El núcleo no conoce ningún lenguaje: los analizadores son adaptadores que implementan un puerto. Para **demostrarlo y no solo afirmarlo**, el proyecto incluye dos analizadores completos —PHP/Laravel y TypeScript— y el criterio de aceptación del segundo es que su pull request **no modifique una sola línea del núcleo**. Es una afirmación comprobable con `git diff`, no una promesa de diseño. Comprobado: las PR #74 y #75 del analizador TypeScript no tocan `packages/core`.

#### Para quién

Desarrolladores que trabajan sobre código que no escribieron: incorporaciones a un equipo, mantenimiento de sistemas heredados, revisión de un módulo antes de modificarlo.

### **1.2. Características y funcionalidades principales:**

| # | Funcionalidad | Prioridad |
|---|---|---|
| **F1** | Indexar un repositorio **PHP/Laravel o TypeScript** y construir su grafo de conocimiento | must |
| **F2** | Explicar cómo funciona una parte del proyecto, con evidencia verificada por afirmación | must |
| **F3** | Analizar qué se vería afectado por un cambio, separando grafo determinista de señal histórica | must |
| **F4** | **Probar el sistema sin configurar nada**: dos repositorios de muestra ya indexados | must |
| **F5** | Mostrar tokens consumidos, coste y ahorro frente a enviar contexto bruto | must |
| **F6** | Detectar contradicciones entre la documentación y el código | should |
| **F7** | Caché semántica de consultas con métrica de acierto | should |

**F4 merece una nota**. Los wireframes de [1.3](#13-diseño-y-experiencia-de-usuario) muestran el diseño; F4 es la evidencia de que el sistema **funciona realmente**. Se concreta en un único camino garantizado:

- **Local, en cuatro comandos.** Se clona el repositorio, se copia `.env.example` a `.env` (sin obligar a una API key) y se levanta con `npm run up`, el mismo comando en PowerShell y en Bash (`make up` es su atajo en Git Bash o WSL). Los dos proyectos de muestra quedan consultables. **Sin PHP instalado, sin clonar repositorios ajenos, sin esperar ningún indexado**, porque los grafos y las respuestas de evaluación van versionados como semillas SQL / caché.

*Estado en la Entrega 3:* la semilla carga `acme-shop` (174 nodos y 170 aristas) y `task-api` (102 nodos y 100 aristas, analizador TypeScript, CM-HU-18), cada uno con tres respuestas *golden*. F1 funciona por la CLI `index` y, para un proyecto ya creado, por el reindexado `POST /api/projects/{id}/index` (DIS-9, incremental desde DIS-10); F2, F4 y F5 funcionan por CLI, por `POST /ask` y en la web; F3 (impacto) funciona por la CLI `impact`, por `POST /impact` (DIS-95) y en la Pantalla 3 (DIS-14); F6 (deriva documental) está entregada en la CLI `drift` (DIS-71, DIS-73), con un informe *golden* en `seeds/drift/acme-shop.json` que carga `db:seed`; y F7 tiene el acierto exacto por pregunta normalizada, el acierto por similitud de embedding con `LLM_EMBED_MODEL` configurado (DIS-67) y su métrica de acierto (DIS-69: CLI `projects`, `usage.projectCache` en la respuesta de `POST /ask` y la línea «Caché del proyecto» del panel de uso).

**Modo híbrido LLM (parte de F4):**

| Situación | Qué puede hacer quien evalúa |
|---|---|
| Sin endpoint LLM (`LLM_BASE_URL` y `LLM_API_KEY` vacías) | Preguntas sugeridas y `npm run verify` desde caché/golden, `impact`, `drift` (informe *golden*) e indexado de un repositorio propio con `ALLOWED_REPOS_DIR` y `AUTHOR_HASH_SALT` (**0 $**, sin cuenta de proveedor): indexar no necesita LLM |
| Con LLM (p. ej. Ollama local o API cloud) | Pregunta libre (y `drift --doc`) |

#### Lo que el producto no hace

Declarado desde el principio: **no modifica código, no genera pull requests, no ejecuta comandos y no sustituye al IDE.** Es un sistema de solo lectura, y eso es una decisión de seguridad antes que una limitación de alcance — ver [2.5](#25-seguridad).

### **1.3. Diseño y experiencia de usuario:**

#### Evidencia de esta sección

Los wireframes de las tres pantallas muestran el flujo completo del producto. La evidencia ejecutable complementa las imágenes:

1. **El repositorio levantable en local** en cuatro comandos (ver [1.4](#14-instrucciones-de-instalación)).
2. **`docs/DEMO.md`**: guion de demostración con los comandos exactos y **la salida real de terminal** que producen. Se puede copiar, ejecutar y comparar con lo que uno obtiene.
3. **`npm run verify`**: prueba de humo ejecutable que consulta cada repositorio de muestra y compara con la salida esperada (**sin llamar al LLM**: golden/caché versionada).
4. **`npm run test:e2e`**: la suite de Playwright que recorre la web (pantallas 2 y 3 y el caso `UNKNOWN`) sobre la semilla (DIS-75); en CI es el job `e2e`.

La web cubre las tres pantallas (DIS-58, DIS-60, DIS-65, DIS-66 y DIS-14). El estado de cada pantalla y los wireframes en texto están en [`docs/UX.md`](docs/UX.md); [`docs/DEMO.md`](docs/DEMO.md) recorre las tres en [Recorrido por la web](docs/DEMO.md#recorrido-por-la-web).

#### Las tres pantallas

El principio de diseño es que **la fiabilidad y el coste sean legibles en la propia respuesta**, no un detalle escondido en un log.

*Los wireframes son de la Entrega 1 y sus cifras son ilustrativas* (número de aristas, tokens, riesgo, PR citadas): no coinciden con la semilla real. Lo que imprime de verdad cada paso está en [`docs/DEMO.md`](docs/DEMO.md).

![Pantalla 1 — Selección de proyecto](images/pantalla-1-seleccion.svg)

![Pantalla 2 — Consulta con evidencia verificada](images/pantalla-2-consulta.svg)

El valor de confianza que aparece al pie de la respuesta **no lo autoinforma el modelo**: se calcula a partir de señales del grafo y del verificador, y se presenta como indicador ordinal, no como probabilidad. El cálculo está en [3.2](#32-descripción-de-entidades-principales).

![Pantalla 3 — Análisis de impacto](images/pantalla-3-impacto.svg)

Cada elemento del informe de impacto indica su **origen**: `[grafo]` para lo derivado del análisis determinista, `[git]` para la señal histórica de co-cambio. Mezclarlos sin distinguir haría el informe imposible de calibrar — quien lo lee no sabría cuánto confiar en cada línea y acabaría desconfiando de todas.

#### Recorrido de demostración

`docs/DEMO.md` lleva en unos cinco minutos a los momentos que definen el producto:

| Paso | Acción | Qué demuestra |
|---|---|---|
| 1 | Elegir `acme-shop` y preguntar por el cálculo del precio | Respuesta con evidencia verificada y ahorro de tokens visible |
| 2 | Pulsar una evidencia | La cita resuelve a un fragmento real del código |
| 3 | Preguntar algo que el repositorio no puede responder | **El sistema responde `UNKNOWN` en lugar de inventar** |
| 4 | Pedir el impacto de cambiar los descuentos | Separación entre grafo determinista y señal histórica |
| 5 | *Solo con un modelo de embeddings configurado.* Repetir el paso 1 reformulando la pregunta («¿Cómo se calcula el precio total de un pedido?») | Acierto de caché por similitud sobre la respuesta *golden* sembrada, coste 0 (solo con `LLM_EMBED_MODEL=nomic-embed-text` configurado; sin él, o en modo evaluación, solo hay acierto exacto), y la línea «Caché del proyecto» del panel de uso con la tasa de aciertos del proyecto |
| 6 | Cambiar a `task-api` y repetir el paso 1 | **El mismo núcleo sobre TypeScript**, con un grafo de más cobertura y sin aristas heurísticas (Tabla 2 de [2.6](#26-tests): cobertura 100 % frente al 77,4 % de PHP, precisión 100 % en ambos) |
| 7 | Comprobar si la documentación contradice el código (`drift acme-shop`) | Deriva entre documentación y código, con la cita de los dos lados (F6) |

El paso 3 es el más característico: un sistema que sabe callarse.

Con el `.env` de `.env.example` (modo evaluación, sin modelo), **el paso 5 responde `UNKNOWN (llm-required)`**: la reformulación solo acierta por similitud con `LLM_EMBED_MODEL=nomic-embed-text` configurado; sin modelo solo hay acierto exacto. En el paso 7, el informe *golden* trae dos contradicciones y **una es un falso positivo del modelo** que lo generó: la del `README.md` del fixture, que dice algo cierto. La real es la de `docs/pricing.md` (envío gratis desde 50 € frente a los 75 € del código). El informe no está revisado y se publica tal cual ([`docs/DEMO.md`, paso 7](docs/DEMO.md#paso-7--comprobar-si-la-documentación-contradice-el-código-drift)).

### **1.4. Instrucciones de instalación:**

Al ser el arranque local **la única evidencia de que el sistema funciona ante quien evalúa**, esta sección se trata como crítica. El camino corto no requiere nada más que **Docker y Node 22.12 o posterior**: ni PHP instalado, ni clonar repositorios ajenos, ni esperar un indexado, **ni una API key de LLM**. Para indexar un repositorio hace falta además **Git 2.45.1 o posterior** (o las versiones de mantenimiento de mayo de 2024 2.43.4 y 2.44.1): las anteriores ignoran `GIT_NO_LAZY_FETCH`, que impide que un *partial clone* ejecute el programa de su remoto al leer un objeto que falta, o no leen `attr.tree`, que hace que los atributos salgan siempre del `.gitattributes` de `HEAD`.

Esta es la versión corta. La salida completa de `npm run up`, la CLI paso a paso, la indexación de un repositorio propio, el modelo real, la tabla de variables de entorno y la regeneración de las semillas están en [`docs/INSTALL.md`](docs/INSTALL.md).

#### Guía de evaluación paso a paso

El recorrido completo, en orden. Cada paso remite a su detalle más abajo o en [`docs/DEMO.md`](docs/DEMO.md), que trae la salida real de cada comando. Del 1 al 6 no hace falta ninguna cuenta ni ningún modelo.

| Paso | Qué hacer | Qué se espera |
|---|---|---|
| 1 | **Arrancar** ([Camino corto](#camino-corto--sistema-operativo-en-cuatro-comandos)): clonar la rama `final-project-CRN`, copiar `.env.example` a `.env` y `npm run up` | La línea `Server listening at http://127.0.0.1:3000` y la web en http://localhost:5173. **Esa terminal queda ocupada** con la API y la web: lo demás va en una segunda terminal, en la carpeta del clon |
| 2 | **Comprobar la instalación** ([Verificación](#verificación-de-la-instalación)): `npm run verify` | Sale con código `0`: las seis preguntas *golden* coinciden con lo esperado |
| 3 | **Web**: abrir http://localhost:5173 y seguir los pasos 1 a 4 y 6 del [recorrido de demostración](#recorrido-de-demostración) | Pantalla 1, pregunta con evidencia y panel de uso (pantalla 2), un `UNKNOWN` y el informe de impacto (pantalla 3). El paso 5 necesita un modelo de embeddings |
| 4 | **CLI** ([El mismo flujo por CLI](#el-mismo-flujo-por-cli)): `projects`, `ask`, `impact` y `drift` | Las mismas respuestas que en la web, más el informe de deriva (con un falso positivo conocido) |
| 5 | **API**: abrir http://localhost:3000/docs | La documentación OpenAPI de la API, con «Try it out» |
| 6 | **Tests** ([Pasar los tests](#pasar-los-tests)): `npm test`, con o sin base de datos de pruebas | Todo en verde; sin base de datos, los de integración se saltan con un aviso |
| 7 | *Opcional.* **Indexar un repositorio propio** ([Camino completo](#camino-completo--indexar-tu-propio-repositorio-o-pregunta-libre)) | Su informe de indexado, y `impact` sobre él. **Solo por CLI y API**: la web muestra únicamente los dos proyectos de muestra |
| 8 | *Opcional.* **Preguntar libremente con un modelo real** ([Probar con un modelo real](#probar-con-un-modelo-real)) | Respuestas nuevas, de varios minutos en CPU |
| 9 | **Parar** ([Parar el sistema](#parar-el-sistema)): Ctrl+C en la primera terminal y `npm run down` | El contenedor se para; los datos se conservan para el siguiente arranque |

#### Camino corto — sistema operativo en cuatro comandos

```shell
git clone -b final-project-CRN https://github.com/DisTinta/AI4Devs-finalproject
cd AI4Devs-finalproject
cp .env.example .env
npm run up
```

Los cuatro comandos son los mismos en PowerShell y en Bash. El `-b final-project-CRN` es necesario: `main` solo tiene la plantilla del máster (ver [0.5](#05-url-o-archivo-comprimido-del-repositorio)). En PowerShell, `cp` es un alias de `Copy-Item` y funciona igual. `.env.example` trae el `DATABASE_URL` del contenedor local y deja vacías las variables `LLM_*` (modo evaluación; ver las variables abajo). Si el puerto 5432 ya está ocupado, `docs/DEMO.md` → [Antes de empezar](docs/DEMO.md#antes-de-empezar) explica cómo cambiarlo (`POSTGRES_PORT`).

`npm run up` (`scripts/up.mjs`) encadena `docker compose up -d --wait`, `npm install`, las migraciones, la semilla, el historial de Git de los dos repositorios de muestra y `npm run dev`. La secuencia y la salida real están en [`docs/INSTALL.md`](docs/INSTALL.md#camino-corto--sistema-operativo-en-cuatro-comandos).

**`npm run up` no devuelve la terminal**: termina dejando la API y la web en marcha en primer plano. Los comandos de los apartados siguientes se escriben en **una segunda terminal**, en la misma carpeta.

#### Verificación de la instalación

```bash
npm run verify
```

Hace cada pregunta golden de los repositorios de muestra (versionadas en `seeds/cache/`) y compara la estructura de la respuesta servida con la esperada: tipos de afirmación, verificación y citas, nunca el texto (**determinista: no llama al LLM**). Antes comprueba que la semilla y las golden corresponden al código actual (huellas). Necesita `DATABASE_URL` de una base cargada con `npm run db:seed` y sale con `0` solo si todas coinciden. Sirve como prueba de humo para quien evalúa y como test de integración en CI (job `verify`, con su propia base). El job `e2e` también siembra su propia base (`e2e`) y recorre la web con Playwright.

#### El mismo flujo por CLI

Sin necesidad de abrir la web, en la segunda terminal. La CLI va directa a la base de datos, así que **no necesita la API arrancada**; basta con que el contenedor de PostgreSQL esté en marcha (`projects`, `ask`, `impact` y `drift` leen `DATABASE_URL` de `.env`):

```shell
npm run cli -- projects
npm run cli -- ask acme-shop "¿Cómo se calcula el precio final de un pedido?"
npm run cli -- impact acme-shop "cambiar los descuentos de DiscountService"
npm run cli -- drift acme-shop
npm run cli -- ask task-api "¿Cómo valida taskRoutes las peticiones entrantes?"
```

Como se dice en el [recorrido](#recorrido-de-demostración), de las dos contradicciones del informe de `drift acme-shop` la del `README.md` del fixture es un falso positivo del modelo; la de `docs/pricing.md` es la deriva plantada.

La salida de `impact` sobre la semilla, la regla de riesgo y la referencia de `ask` (códigos de salida y motivos de `UNKNOWN`) están en [`docs/INSTALL.md`](docs/INSTALL.md#el-mismo-flujo-por-cli).

#### Camino completo — indexar tu propio repositorio o pregunta libre

**Indexar no necesita LLM ni PHP**: el analizador PHP usa Tree-sitter (WebAssembly) y solo lee los objetos de Git del repositorio, sin ejecutar nada de él. Se indexa PHP (`--language php`) y TypeScript (`--language typescript`), cada uno con su analizador; el de TypeScript usa la API del compilador de TypeScript.

Antes de indexar, **edita `.env`**, que en `.env.example` trae vacías las dos variables que hacen falta:

1. `ALLOWED_REPOS_DIR`: la carpeta que **contiene** el repositorio, en ruta absoluta (por ejemplo `C:/repos` o `/home/yo/repos`). El repositorio tiene que estar dentro; en el comando, su ruta puede ser absoluta o relativa a esa carpeta.
2. `AUTHOR_HASH_SALT`: cualquier cadena larga y aleatoria. Es la clave con la que se seudonimiza el autor de cada commit; no se versiona.

```shell
npm run cli '--' index mi-repo --name mi-proyecto --language php
npm run cli '--' index mi-repo --name otro --language php --framework none --json
npm run cli -- impact mi-proyecto "cambiar el cálculo de los pagos"
npm run cli -- ask mi-proyecto "¿Cómo funciona el módulo de pagos?"
```

El primero imprime el informe en texto, el segundo en JSON, y el último necesita un LLM en `.env`.

Qué se puede hacer después con el proyecto nuevo (`impact` sin modelo; `ask` y `drift` con un LLM), por qué `'--'` va entre comillas en PowerShell y el formato del informe: [`docs/INSTALL.md`](docs/INSTALL.md#camino-completo--indexar-tu-propio-repositorio-o-pregunta-libre).

#### Probar con un modelo real

Sin `LLM_*` (modo evaluación) las seis preguntas *golden* responden al instante, sin modelo y a coste 0, y cualquier otra pregunta responde `UNKNOWN (llm-required)`. Para preguntar libremente hace falta un endpoint compatible con OpenAI (la referencia es Ollama con `qwen2.5-coder` y `OLLAMA_CONTEXT_LENGTH=16384`), y conviene saber de antemano cuánto tarda:

| Modo | Tiempo por pregunta | Fuente |
|---|---|---|
| Modo evaluación, pregunta *golden* | Instantáneo (milisegundos) | `docs/DEMO.md` |
| Ollama en CPU, `qwen2.5-coder` (7B) | **≈ 3,5–9 min, medido** | Una pregunta completa: 211,8 s, de los que 68,1 s fueron el `verify` con 4 llamadas (`openspec/changes/archive/2026-10-16-query-usage-log/reports/2026-10-16-13-manual-interface-testing.md`). `npm run cache:build`: las 3 *golden* en 22 min 24 s, entre 4 y 9 min por intento (`openspec/changes/archive/2026-10-17-golden-cache-build/reports/`) |
| Ollama con GPU, modelo de 7B | ≈ 10–30 s | **Estimado, no medido en este proyecto** |
| API alojada compatible con OpenAI | ≈ 5–20 s | **Estimado, no medido en este proyecto** |

La receta paso a paso está en [`docs/DEMO.md` → Probar con un modelo real](docs/DEMO.md#probar-con-un-modelo-real), y lo esencial para Ollama (historial de los fixtures, contexto, tiempo máximo y reinicio tras editar `.env`), en [`docs/INSTALL.md`](docs/INSTALL.md#probar-con-un-modelo-real).

#### Pasar los tests

`npm test` ejecuta la suite del producto (unitarios, componentes web e integración) en Windows, macOS o Linux. Los tests de los hooks del kit (`tests/harness`) prueban la herramienta de trabajo, no CODEMIND, y necesitan Bash 5, GNU `timeout` y `jq`: van aparte, en `npm run test:harness` (y en CI). Sin base de datos de pruebas, los tests de integración se saltan con un aviso y el resto pasa: **2 176 pasan y 303 se saltan** ([2.6](#26-tests)). Para pasarlos todos (**2 531**), crea una base de datos propia para los tests, **nunca la que sembró `npm run up`**, y pásala en el propio comando: la suite no lee `.env`.

```shell
docker compose exec postgres createdb -U codemind codemind_test
```

```bash
DATABASE_URL=postgresql://codemind:codemind@localhost:5432/codemind_test npm test
```

```powershell
$env:DATABASE_URL='postgresql://codemind:codemind@localhost:5432/codemind_test'; npm test
```

En PowerShell la variable sigue definida en esa terminal y gana sobre `.env`: después, `Remove-Item Env:DATABASE_URL` o abre otra terminal. El resto de suites (`npm run test:e2e` con Playwright, `npm run test:a11y`, `npm run test:mutation`) y sus requisitos están en [`docs/TESTING.md`](docs/TESTING.md); `test:e2e` necesita parar antes `npm run up`, porque arranca su propia API y su propia web en los mismos puertos.

#### Parar el sistema

Ctrl+C en la terminal de `npm run up`: termina con `[up] stopped (Ctrl+C)` y el código `130`, que es el final esperado (npm puede añadir sus propias líneas de error con `code 130`). Después, en cualquier terminal:

```shell
npm run down
```

`npm run down` para y elimina el contenedor; los datos se quedan en el volumen `pgdata`, así que el siguiente `npm run up` no recrea la base de datos desde cero.

#### Variables de entorno

Con `.env.example` no hay que tocar nada para la evaluación. `DATABASE_URL` es la única obligatoria (y `.env.example` ya trae la del contenedor local); `LLM_BASE_URL` activa el modo vivo, con `LLM_MODEL` obligatoria y `LLM_API_KEY`, `LLM_MODEL_VERIFY`, `LLM_EMBED_MODEL` y `LLM_TIMEOUT_MS` opcionales; `ALLOWED_REPOS_DIR` y `AUTHOR_HASH_SALT` hacen falta para indexar; y `DAILY_BUDGET_USD`, `RATE_LIMIT_MAX`, `RATE_LIMIT_WINDOW_MS`, `PORT`, `HOST` y `POSTGRES_PORT` ajustan límites y puertos. La tabla completa, con valores por defecto y validación, está en [`docs/INSTALL.md`](docs/INSTALL.md#variables-de-entorno).

---

## 2. Arquitectura del Sistema

### **2.1. Diagrama de arquitectura:**

```mermaid
flowchart TB
    subgraph client["Cliente"]
        WEB["Web · React 18 + Vite<br/>3 pantallas"]
        CLI["CLI · commander<br/>index · ask · impact · projects · drift"]
    end

    subgraph api["API · Node 22 + Fastify"]
        REST["REST: POST /ask · POST /impact · POST /index · GET /projects/:id · GET /health<br/>OpenAPI + validación por esquema"]
        RATE["Rate limiting<br/>+ modo demo"]
        ORCH["Orquestador<br/>intención · plan · política"]
    end

    subgraph engine["Motor · packages/core"]
        CTX["Context Engine<br/>anclaje · expansión · ranking · presupuesto"]
        SEC["Security Gateway<br/>secretos · sanitización · aislamiento"]
        VER["Verificador de evidencias<br/>¿la cita sustenta la afirmación?"]
        CACHE["Caché semántica<br/>hit rate + ahorro"]
        IMP["Impacto<br/>recorrido inverso + riesgo"]
        DRIFT["Deriva documental<br/>documento ↔ código"]
    end

    subgraph ports["Puertos · core/ports"]
        AP(["AnalyzerPort"])
        LP(["LlmPort"])
        SP(["StorePort"])
        GP(["GitPort"])
        STP(["SourceTreePort"])
    end

    subgraph adapters["Adaptadores"]
        PHP["analyzers/php<br/>Tree-sitter + reglas Laravel"]
        TSA["analyzers/typescript<br/>TS Compiler API"]
        GIT["adapters/git"]
        LLMA["adapters/llm"]
        PGA["adapters/store-postgres"]
    end

    PG[("PostgreSQL 16 + pgvector<br/>L1 determinista · L2 inferida")]
    LLM["Proveedor de LLM"]

    WEB --> REST
    CLI --> ORCH
    REST --> RATE --> ORCH
    ORCH <--> CTX
    ORCH --> CACHE
    ORCH --> IMP
    ORCH --> DRIFT
    CTX --> SEC
    CTX --> VER
    CTX -.-> AP
    CTX -.-> LP
    CTX -.-> GP
    SEC -.-> SP
    SEC -.-> STP
    IMP -.-> SP
    DRIFT -.-> LP
    AP --- PHP
    AP --- TSA
    LP --- LLMA --> LLM
    SP --- PGA --> PG
    GP --- GIT
    STP --- GIT
```

#### Patrón: arquitectura hexagonal (puertos y adaptadores) con extracción offline

**Justificación de cada decisión:**

- **El núcleo no conoce ni el lenguaje analizado ni el proveedor de LLM.** Ambos son adaptadores detrás de un puerto. Esto es lo que hace *comprobable* la independencia del lenguaje: el criterio de aceptación del analizador de TypeScript es que su pull request **no toque `packages/core`**. Una afirmación falsable con `git diff`, no una promesa, y se cumplió: las PR #74 y #75 no tocan `packages/core`.
- **La extracción es offline y separada de la consulta.** Indexar es lento y determinista; consultar es rápido. Mezclarlas obligaría a reanalizar el repositorio en cada pregunta.
- **El verificador es un paso posterior obligatorio**, no una instrucción dentro del prompt. Pedirle al modelo «cita tus fuentes» produce citas; comprobarlas mecánicamente produce citas válidas. Es la diferencia que justifica el producto. Primero relee de git cada fragmento citado y exige que el extracto coincida (DIS-68); después pregunta a un modelo acotado si el fragmento sustenta la afirmación (DIS-70). Una afirmación solo es `FACT` si todas sus citas quedan `entailed`; el detalle está en [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md#patrón-arquitectura-hexagonal-puertos-y-adaptadores-con-extracción-offline).
- **Repository Pattern en la persistencia.** El dominio habla con `StorePort`, no con PostgreSQL. Como efecto secundario útil, las semillas precargadas del arranque local no necesitan ninguna lógica especial.
- **Flujo de control en bucle, no en cascada.** El orquestador y el Context Engine se invocan mutuamente: el agente solicita información de forma incremental en lugar de recibir todo el contexto de una vez. Es lo que permite el presupuesto de tokens.

**Beneficios principales:** sustituibilidad del LLM y de los analizadores; un único grafo reutilizado por las tres capacidades; coste de contexto medible en un solo punto; y un arranque local sin dependencias externas.

#### Sacrificios y déficits

**1. El grafo de llamadas nunca será completo en PHP/Laravel.** Las facades, el contenedor de servicios, `__call`, los atributos mágicos de Eloquent y las rutas resueltas por *string* hacen que parte del grafo real sea invisible para un analizador estático. En TypeScript, en cambio, el compilador resuelve referencias con precisión, y el mismo núcleo produjo un grafo con más cobertura: 100 % frente a 77,4 % en la Tabla 2, sin aristas heurísticas. **Ese contraste se mide y se publica** ([2.6](#26-tests)) en lugar de disimularse. Consecuencia práctica: en PHP el sistema depende más de la señal histórica de co-cambio, que no requiere análisis estático.

**2. Indexar cuesta tiempo y dinero por adelantado.** Un asistente basado solo en recuperación semántica no tiene ese coste inicial. La apuesta es que se amortiza en consultas repetidas; las mediciones de [2.6](#26-tests) permiten juzgarlo con datos.

**3. La capa inferida depende del LLM** y hereda su falibilidad. Se acota con procedencia obligatoria y con la regla —impuesta en la base de datos, no solo en el código— de que una inferencia nunca se etiquete como hecho.

**4. La extracción offline implica desfase.** El grafo refleja el último indexado, no el estado actual del repositorio. El reindexado incremental (DIS-10, por `POST /api/projects/{id}/index`, DIS-9) y la actualización perezosa de las afirmaciones `stale` (DIS-42, [ADR](docs/adr/20261029-stale-claims-refreshed-in-place.md)) lo reducen; no lo eliminan.

**5. Tres pantallas no son un producto terminado.** La web es evidencia de funcionamiento y superficie para probar, no una interfaz completa.

**6. El repositorio de validación real es privado**, así que las cifras obtenidas sobre él no son reproducibles por terceros. Por eso las mediciones publicables se hacen sobre los dos repositorios de muestra públicos, y las del privado se reportan aparte como [observación](docs/measurements/private-repo-observation.md): el indexado aguanta un repositorio real de 7 390 commits en 78 s sin diagnósticos, y la prueba deja a la vista límites que los repositorios de muestra no enseñan (tests de `Feature` casi sin aristas `tested_by`, ruido de documentos archivados y de recursos de terceros, y un modo vivo que con un modelo local pequeño no escala).

### **2.2. Descripción de componentes principales:**

| Componente | Tecnología | Responsabilidad |
|---|---|---|
| CLI | TypeScript + `commander` | `index`, `ask`, `impact`, `projects`, `drift` (F6, DIS-73) |
| API | Node 22 + **Fastify** 5 + Zod | `POST /api/projects/{projectId}/ask`, `POST /api/projects/{projectId}/impact`, `POST /api/projects/{projectId}/index` (reindexado completo o incremental, DIS-9, DIS-10), `GET /api/projects/{projectId}` (revisión final) y `GET /health`, validación por esquema, OpenAPI generado en `/docs` (DIS-76, DIS-78, DIS-95) |
| Web | React 18 + TypeScript + **Vite** + Tailwind | Andamiaje, rutas y cliente tipado (DIS-58); selección de proyecto (DIS-60), consulta con panel de uso y estados (DIS-65, DIS-66), Pantalla 3 de impacto (DIS-14) y tasa de acierto de caché en el panel de uso (DIS-69) |
| Orquestador | TypeScript | Clasifica intención, coordina el bucle, aplica política de seguridad |
| **Analizador PHP** | **Tree-sitter** (`tree-sitter-php`) + reglas Laravel | Ficheros, clases, métodos, rutas, spans, llamadas |
| **Analizador TypeScript** | **TypeScript Compiler API** (`typescript`, `TypeChecker`) | Lo mismo, con referencias resueltas por el compilador |
| Extractor de Git | `simple-git` | Commits, ficheros modificados, co-cambio, número de PR |
| Context Engine | TypeScript | Anclaje de entidades, expansión por grafo, ranking híbrido, presupuesto de tokens. El texto de los spans se lee de git en el commit indexado (la base de datos no guarda contenido), todos los ficheros del paquete en una sola lectura por lotes con un número fijo de procesos git (DIS-39), y los tokens se estiman en local como `ceil(caracteres / 4)`, declarado como `chars-div-4` |
| Verificador de evidencias | TypeScript + LLM acotado | Validación sintáctica (git en el commit del paquete) y semántica (*entailment* con `LLM_MODEL_VERIFY`, salida `{"entails": boolean}`, caché en memoria por par) de cada cita |
| Caché de respuestas | TypeScript (+ pgvector) | Reutiliza la respuesta de una pregunta ya respondida, por su forma normalizada (DIS-21) o, con `LLM_EMBED_MODEL` configurado, por similitud de embedding (DIS-67); sostiene el modo demo. Tasa de acierto por proyecto en la CLI, la API y el panel de uso, y vectores de pregunta versionados en las *golden* (DIS-69, script `cache:embed`) |
| Security Gateway | Reglas propias en proceso + `gitleaks` en CI | Secretos antes de indexar, sanitización, aislamiento por proyecto; escaneo de secretos del repositorio en cada PR y cada push a `main` |
| Persistencia | **PostgreSQL 16 + pgvector** | Nodos, aristas, embeddings, afirmaciones, evidencias, uso |

El caso de uso `explain` paso a paso, la nota sobre los embeddings (DIS-67) y el estado de `drift` están en [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md#componentes-explain-embeddings-y-drift).

**Por qué Fastify y no NestJS.** Con cinco endpoints (`ask`, `impact`, `index`, `GET /api/projects/{projectId}` y `health`, más `/docs`) y el dominio ya aislado en `packages/core`, la estructura de módulos y la inyección de dependencias de NestJS resuelven un problema que este proyecto no tiene. Fastify aporta validación por esquema y generación de OpenAPI, que es exactamente lo que se necesita.

**Por qué dos tecnologías de análisis distintas.** Tree-sitter da estructura sintáctica pero no resuelve tipos, lo que en PHP obliga a añadir reglas heurísticas para las convenciones de Laravel. En TypeScript, la API del compilador ya devuelve referencias resueltas, así que usarla es más simple *y* más preciso. Que los dos analizadores tengan perfiles de precisión distintos detrás del mismo puerto es justamente lo que valida la arquitectura.

### **2.3. Descripción de alto nivel del proyecto y estructura de ficheros**

```
AI4Devs-finalproject/
├── packages/
│   ├── core/          # dominio, sin dependencias de infraestructura: indexado, Context Engine,
│   │                  #   explain, verificador, caché, impacto, deriva y los puertos
│   ├── analyzers/     # adaptadores de lenguaje: php (Tree-sitter) y typescript (Compiler API)
│   ├── adapters/      # store-postgres (StorePort + migraciones), llm (compatible OpenAI) y git
│   ├── api/           # Fastify: /ask, /impact, /index, /projects/:id, /health y /docs
│   ├── cli/           # projects · index · ask · impact · drift, semillas y verify
│   └── web/           # React + Vite + Tailwind: las tres pantallas
├── fixtures/          # acme-shop y task-api, sus anotaciones y su historial de Git
├── seeds/             # grafo versionado, respuestas golden e informe golden de deriva
├── docs/              # guías (INSTALL, DEMO, ARCHITECTURE, TESTING, DEPLOYMENT, CONFIDENCE…),
│                      #   ADR, mediciones, revisiones golden, history/ y ai-sessions/
├── ai-specs/ · openspec/ · .claude/ · .cursor/   # harness de trabajo con IA (sección 8)
├── tests/             # unit · integration · a11y · harness · e2e
├── images/            # los 3 wireframes de 1.3, en SVG
├── scripts/ · .github/workflows/ · docker-compose.yml · Makefile · stryker.config.json
├── readme.md
└── prompts.md
```

**Monorepo con workspaces de npm.** La regla de dependencias es unidireccional y **se comprueba en CI**: `core` no importa nada de `adapters`, `analyzers` ni `api`; solo define los puertos que ellos implementan. Un test de arquitectura con `dependency-cruiser` falla el build si alguien la rompe, de modo que la afirmación de independencia del lenguaje está protegida por el pipeline y no por la buena voluntad. La misma configuración (`.dependency-cruiser.cjs`) impide además que la web importe código del backend (`web-no-backend`) y que la API acceda a SQL (`api-no-sql`).

Parte del árbol (`ai-specs/`, `openspec/`, `.claude/`, `.cursor/` y los estándares de `docs/`) es el harness de desarrollo de la [sección 8](#8-flujo-de-trabajo-con-ia-y-sdd-harness-kit), no código del producto. El árbol completo y las dos consecuencias de esa mezcla están en [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md#estructura-de-ficheros).

### **2.4. Infraestructura y despliegue**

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

Cada pull request y cada push a una rama de entrega ejecutan en `.github/workflows/ci.yml` los jobs `scope`, `quality` (ESLint, `tsc`, `dependency-cruiser`, migraciones, Vitest con PostgreSQL y los tests de los hooks del kit), `verify` (las *golden* contra el código, sin LLM), `e2e` (Playwright), `mutation` (Stryker, umbral 80) y `secrets` (`gitleaks`). Local y CI usan la misma imagen `pgvector/pgvector:pg16`, las mismas migraciones y la misma semilla; no hay `Dockerfile` ni servicio público. Los secretos solo van por variables de entorno. La tabla de jobs, los dos entornos, el modo evaluación y los secretos están en [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md#infraestructura-y-despliegue).

### **2.5. Seguridad**

Referencias normativas: **OWASP Top 10 for LLM Applications (2025)** y **OWASP Top 10 for Agentic Applications (edición 2026)**.

Aquí va el resumen de cada práctica; el código, los límites exactos y los eventos de auditoría están en [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md#seguridad).

#### 1. El sistema es de solo lectura, por diseño

No existe ninguna herramienta con efectos secundarios: ni escritura de ficheros, ni ejecución de comandos, ni peticiones de red arbitrarias. Es la mitigación más eficaz de la inyección indirecta de prompt, porque **elimina la clase de ataque** en lugar de intentar detectarla. Que CODEMIND no modifique código es una decisión de seguridad antes que una limitación de alcance.

#### 2. Agente en cuarentena

El contenido del repositorio no es de confianza: un comentario, un mensaje de commit o el cuerpo de un issue puede contener instrucciones dirigidas al modelo. El componente que procesa ese contenido **no puede invocar herramientas** y solo devuelve datos conformes a esquema.

La salida del modelo se comprueba, nunca se interpreta: tiene que ser JSON con un esquema estricto (`packages/core/src/explain/statement-schema.ts`), y cualquier fallo la descarta **entera** y la respuesta pasa a `UNKNOWN (invalid-model-output)`. El tipo de cada afirmación (`FACT` o `INFERENCE`) no lo decide el modelo, sino la regla hecho/inferencia. A la entrada, la pregunta y cada fragmento se delimitan como dato no confiable, se recortan y se marcan (`sanitize.ts`), sin bloquear nada.

#### 3. Los secretos no entran en el índice

La detección se ejecuta **antes de indexar**, no antes de enviar al modelo. Un secreto que nunca entra en la base de datos no puede filtrarse por una consulta posterior.

Core aplica cuatro reglas por prioridad (`private-key`, `jwt`, `aws-access-key-id`, `generic-high-entropy`) y sustituye solo el tramo del secreto, sin cambiar el número de líneas. Los eventos nunca llevan el valor, un prefijo ni un hash.

#### 4. Validación de entrada y prevención de *path traversal*

Todos los endpoints validan con Zod antes de que los datos lleguen al dominio. Las rutas de repositorio se normalizan y se comprueba que resuelven dentro del directorio permitido.

La comprobación usa `path.relative`, no `startsWith`: con `startsWith`, `/repos-evil` pasaría por estar dentro de `/repos`. `ALLOWED_REPOS_DIR` lo lee solo la raíz de composición; si está vacío, el indexado queda deshabilitado.

#### 5. Aislamiento por proyecto

Cada consulta lleva su `project_id` y toda consulta al almacén lo filtra. Ninguna respuesta puede mezclar información de dos repositorios distintos — relevante cuando uno de ellos es privado.

#### 6. Límite de uso y protección de la cuota

*Rate limiting* por IP (**30 peticiones cada 60 s** por defecto, `429 RATE_LIMITED`) y, si el LLM es un proveedor cloud de pago, un techo de gasto diario (`DAILY_BUDGET_USD`): al alcanzarlo, el sistema deja de llamar al modelo y degrada a modo solo-caché con aviso (`429 BUDGET_EXHAUSTED`), sin caerse. Con Ollama local el presupuesto en USD no aplica.

#### Riesgos aceptados, declarados

La sanitización de contenido no confiable es **defensa en profundidad, no una barrera**: en un LLM no existe separación real entre datos e instrucciones dentro del prompt, y cualquier detector de inyecciones tiene falsos negativos (la de CODEMIND, descrita en la práctica 2, solo delimita, recorta y marca). Lo que protege de verdad es que el agente no disponga de herramientas con efectos secundarios (práctica 1) y que su salida se valide por esquema (práctica 2).

#### Protección de datos (RGPD)

El historial de Git contiene nombres y direcciones de correo de contribuidores, que son **datos personales**. Medidas adoptadas:

- El autor de un commit se almacena **seudonimizado** (hash con sal). No se indexan nombres ni correos.
- **No se realiza ningún análisis por individuo.** Una funcionalidad candidata —detectar qué personas concentran el conocimiento de un módulo— se descartó por este motivo y porque es sensible en el plano laboral.
- Los repositorios de muestra se generan con autores ficticios.
- El repositorio privado que se usa como validación tiene **17 autores distintos** en su historial. Solo se indexó en local: en la base de datos quedan sus `author_hash`, nunca nombres ni correos, y la [observación](docs/measurements/private-repo-observation.md) publica únicamente cifras agregadas, sin nombre del proyecto, código ni personas.

### **2.6. Tests**

Los tests forman parte de la **definición de hecho de cada ticket**, no de una fase final.

| Nivel | Herramienta | Qué cubre |
|---|---|---|
| **Arquitectura** | `dependency-cruiser` en CI | Que `core` no importe de `adapters`, `analyzers` ni `api`. **Falla el build si se rompe** |
| Unitarios | **Vitest** | Context Engine (presupuesto respetado, ranking), verificador de evidencias, reglas de tipado hecho/inferencia, confianza, caché, impacto, deriva, reindexado, analizadores PHP y TypeScript, API y componentes web (RTL + jsdom) |
| Integración | Vitest + PostgreSQL en contenedor | Indexado de `acme-shop` y `task-api`, reindexado, travesía del grafo, impacto y deriva, `/ask`, `/impact`, `/index` y `/health`, migraciones reversibles, git real en repositorios temporales |
| Accesibilidad | axe-core + jsdom (`npm run test:a11y`) | Cada ruta de la web sin violaciones de axe: selección de proyecto, consulta e impacto (`project-picker`, `ask-page`, `impact-page`; DIS-58) |
| Hooks del kit | Vitest (`npm run test:harness`) | Los hooks de `.claude/hooks/` y el modo autónomo (DIS-106). Fuera de `npm test`, porque prueban la herramienta y no el producto, y necesitan Bash 5, GNU `timeout` y `jq` (macOS trae Bash 3.2 sin `timeout`); en CI, dentro de `quality` (Ubuntu) |
| Cobertura (informativa) | V8 (`npm run test:coverage`) | Resumen por paquete, sin umbral: la puerta es la mutación ([`docs/TESTING.md`](docs/TESTING.md#cobertura), DIS-77) |
| **Mutación** | **Stryker** | Que los tests detecten cambios en el código de los caminos críticos; umbral de rotura 80 |
| **E2E** | **Playwright** (`npm run test:e2e`) | El flujo elegir proyecto → preguntar → evidencia y coste, el caso `UNKNOWN`, el informe de impacto y axe a 320 y 1280 px sobre la pantalla 2, con la API y la web arrancadas por la suite sobre la semilla (DIS-75) |
| **Prueba de humo** | `npm run verify` | Cada golden de `acme-shop` y de `task-api` comparada por estructura con la respuesta servida, sin LLM (DIS-44) |
| Estáticos | ESLint + `tsc --noEmit` | En CI |

**Estado medido (07-12-2026).** `npm test` (los proyectos de Vitest del producto: `dom`, `seed-build` y `node`) en local con la base de datos de pruebas `codemind_test` (`docs/TESTING.md`): **2 531 tests en 238 ficheros, todos en verde**, sin ninguno saltado. Sin `DATABASE_URL`: 205 ficheros pasan y 33 se saltan; **2 176 tests pasan** y 303 se saltan (los de integración, que necesitan base de datos; en CI corren con PostgreSQL). Aparte, `npm run test:harness` ejecuta los **280 tests de los hooks del kit** (31 ficheros). Mutación: **93,76 %** en el último job `mutation` de CI en `final-project-CRN` (incremental); la última pasada completa, en local con DIS-69, dio 92,76 %.

**`npm run verify` cumple una función doble:** es un test de integración en CI **y** el mecanismo por el que alguien externo comprueba que su instalación local reproduce lo documentado. Los wireframes de [1.3](#13-diseño-y-experiencia-de-usuario) muestran el diseño de las pantallas, no el sistema en marcha, y no se aporta vídeo: **la evidencia de funcionamiento es ejecutable**, y esta es la pieza que la hace comprobable en un solo comando.

**Los dos repositorios de muestra son también el arnés de pruebas.** Uso cuádruple: tests deterministas, arranque local sin dependencias de LLM, caso de la funcionalidad F6, y material de `npm run verify` / `docs/DEMO.md`. `acme-shop` incluye a propósito una divergencia entre documentación y código, y una regla de negocio implementada y cubierta por tests pero sin documentar.

**Objetivo de cobertura:** >80 % en `packages/core`, >70 % en `analyzers`. No se persigue cobertura alta en adaptadores de infraestructura. Desde DIS-77 la cobertura se mide y se publica, pero es informativa y no es una puerta ([`docs/TESTING.md`](docs/TESTING.md#cobertura)). Medición del 02-11-2026, sin base de datos: `core` 99,8 % de líneas, `analyzers/php` 100 %, `analyzers/typescript` 98,2 % y 94,3 % en total (`adapters/store-postgres` se queda en 44,2 % porque sus tests de integración se saltan sin base de datos).

#### Mediciones que se publicarán

Las dos tablas ya están medidas y publicadas. La columna «Correctas» de la Tabla 1 sale de la revisión de las 40 respuestas por dos agentes revisores (DIS-82), congelada por hash y comprobada por `tests/unit/docs/answer-review.spec.ts`. La Tabla 2 la rellena `npm run measure:graph` (DIS-79) a partir de la semilla `seeds/graph-dump.sql` y de las anotaciones congeladas, y `tests/unit/docs/graph-quality.spec.ts` falla si sus cifras dejan de coincidir con la medición. La Tabla 1 la rellena `npm run measure:context` (DIS-81) con 20 preguntas congeladas por repositorio, hechas a la API con un modelo local, y `tests/unit/docs/context-savings.spec.ts` falla si sus cifras dejan de ser la agregación de los datos en bruto versionados.

**Tabla 1 — Ahorro de contexto** (20 preguntas por repositorio)

| Repositorio | Contexto bruto | CODEMIND | Ahorro | Correctas (de 20) |
|---|---|---|---|---|
| `acme-shop` (PHP/Laravel) | 86 355 | 116 025 | -34,4 % | 10 |
| `task-api` (TypeScript) | 52 420 | 85 200 | -62,5 % | 12 |

- `acme-shop`: 17 respondidas y 3 UNKNOWN (invalid-model-output 1, no-anchor 2); verificación 28,1 % de los tokens y 18,2 % del tiempo; coste de verificación n/a (0 USD con Ollama local); latencia mediana 162,5 s (verificación 24,7 s)
- `task-api`: 16 respondidas y 4 UNKNOWN (invalid-model-output 2, no-anchor 2); verificación 36,3 % de los tokens y 24,1 % del tiempo; coste de verificación n/a (0 USD con Ollama local); latencia mediana 93,6 s (verificación 11,5 s)
- Desviación de `baselineTokens` (chars/4) frente al tokenizador de `qwen2.5-coder:latest` en 89 ficheros: +2,4 % en total (mínimo -31,2 %, máximo +43,3 % por fichero)
- `acme-shop`: 10 correctas, 9 parciales, 1 incorrectas (de 20); concordancia entre revisores 95 % (19/20), kappa 0,908
- `task-api`: 12 correctas, 2 parciales, 6 incorrectas (de 20); concordancia entre revisores 90 % (18/20), kappa 0,826

La columna «Correctas» cuenta solo las respuestas que dos agentes revisores independientes de modelos distintos, ciegos entre sí, juzgaron `correct` contra el código del repositorio de ejemplo, con un criterio escrito antes de leer ninguna respuesta y con un tercer agente para los tres desacuerdos. El criterio, las salidas, los veredictos de las 40 respuestas y los hashes están en [`docs/measurements/answer-review.md`](docs/measurements/answer-review.md).

**Qué dice la columna «Correctas».** *(Texto del agente, DIS-82.)* De las 40 respuestas, 22 son correctas, 11 parciales y 7 incorrectas; solo las correctas entran en la tabla. En `acme-shop`, 9 de las 20 son parciales: lo central es cierto y falla una afirmación secundaria, por ejemplo una que el código contradice o que no tiene respaldo en él. En `task-api` hay más fallos de fondo: de las 6 incorrectas, 2 son respuestas `UNKNOWN` a preguntas que el código sí contesta (`invalid-model-output`) y 4 son respuestas con contenido que no contestan la pregunta o afirman algo que el código contradice. Las 4 respuestas `UNKNOWN` a preguntas cuyo `expected` es `unknown` cuentan como correctas, porque el repositorio no implementa lo que se pregunta. Son 40 respuestas de una sola ejecución juzgadas por modelos de una misma familia, con una concordancia alta pero con un kappa inestable a este tamaño: la columna describe estas respuestas, no la calidad del producto en general, y no se ha ajustado ninguna cifra.

**Por qué CODEMIND envía más tokens que el contexto bruto.** *(Texto del agente, DIS-81.)* En estos dos repositorios de muestra, creados a propósito y pequeños (sus ficheros tienen entre decenas y unos pocos cientos de tokens), el contexto bruto de una respuesta son los pocos ficheros que cita, y CODEMIND envía además el prompt de sistema, los fragmentos con sus metadatos y una o varias llamadas de verificación (el 28,1 % y el 36,3 % de los tokens enviados). Con ficheros así de cortos eso pesa más que lo que se ahorra al no mandar el resto del repositorio. El ahorro es una medición, no una promesa: no se ha ajustado ninguna cifra, y con repositorios grandes (donde el contexto bruto crece con el tamaño y el paquete no) el signo puede cambiar, algo que esta medición no comprueba. El método, el entorno y las limitaciones están en [`docs/measurements/context-savings.md`](docs/measurements/context-savings.md); los datos en bruto, el CSV y el JSON, en `docs/measurements/context/`.

**Tabla 2 — Calidad del grafo por analizador** (50 sitios de llamada por lenguaje anotados por dos agentes independientes; [método, concordancia y hashes](docs/measurements/annotation-agreement.md))

| Analizador | Cobertura | Precisión | Aristas `exact` | Aristas `heuristic` |
|---|---|---|---|---|
| PHP/Laravel | 77,4 % (24/31) | 100,0 % (24/24) | 47 | 17 |
| TypeScript | 100,0 % (26/26) | 100,0 % (26/26) | 37 | 0 |

Concordancia entre los dos agentes anotadores (de `docs/measurements/annotation/agreement.json`):

- `acme-shop`: concordancia 100 % (50/50), kappa 1
- `task-api`: concordancia 100 % (50/50), kappa 1

Método, definiciones, desglose por construcción, sitios fallados y limitaciones: [`docs/measurements/graph-quality.md`](docs/measurements/graph-quality.md).

La Tabla 2 es la medición más interesante del proyecto: TypeScript sale mejor (cobertura del 100 % frente al 77,4 % de PHP, las dos con precisión del 100 %) porque el compilador resuelve referencias, mientras PHP depende de heurísticas sobre las convenciones de Laravel. **Medir el límite del propio sistema y explicar por qué existe es mejor material que ocultarlo**, y da contenido concreto al primer sacrificio de [2.1](#21-diagrama-de-arquitectura).

**Limitaciones a declarar junto a las tablas:** una sola ejecución, sin repeticiones; preguntas de la Tabla 1 escritas por un agente y congeladas antes de la ejecución (el hash está en el informe), con un modelo local de 7,6B parámetros; `baselineTokens` es una estimación local (chars/4, PH-16) cuya desviación medida se da bajo la tabla; la relación de verificación se mide por tokens y latencia (PH-27) y una verificación respondida desde la caché en memoria de la API no cuesta ningún token; anotación de los sitios de llamada de la Tabla 2 realizada por dos agentes anotadores independientes de modelos distintos (DIS-80); veredictos de corrección de la Tabla 1 dados por dos agentes revisores independientes de modelos distintos (DIS-82); repositorios de muestra pequeños y creados a propósito. No son resultados de investigación, son mediciones de producto.

---

## 3. Modelo de Datos

### **3.1. Diagrama del modelo de datos:**

```mermaid
erDiagram
    PROJECT ||--o{ FILE : contains
    PROJECT ||--o{ COMMIT : has
    PROJECT ||--o{ CLAIM : has
    PROJECT ||--o{ QUERY_LOG : records
    PROJECT ||--o{ CACHE_ENTRY : caches
    FILE ||--o{ SYMBOL : declares
    FILE ||--o{ FILE_COMMIT : touched_in
    COMMIT ||--o{ FILE_COMMIT : touches
    PROJECT ||--o{ EDGE : scopes
    SYMBOL |o--o{ EDGE : source
    SYMBOL |o--o{ EDGE : target
    FILE |o--o{ EDGE : source
    FILE |o--o{ EDGE : target
    CLAIM ||--|{ EVIDENCE : supported_by
    FILE ||--o{ EVIDENCE : located_in

    PROJECT {
        uuid id PK
        text name "not null, unique"
        text root_path "not null"
        text language "enum: php, typescript — not null"
        text framework "nullable: laravel, fastify, none"
        boolean is_sample "true para los repositorios de muestra"
        text indexed_commit "sha del último indexado"
        int node_count
        int edge_count
        timestamptz indexed_at
        timestamptz created_at
    }

    FILE {
        uuid id PK
        uuid project_id FK "not null, on delete cascade"
        text path "not null, unique(project_id, path)"
        text kind "enum: source, test, doc, config — not null"
        int loc
        text content_hash "sha256 — detecta cambios en reindexado"
        boolean redacted "true si contenía secretos"
        vector embedding "pgvector(768), nullable"
    }

    SYMBOL {
        uuid id PK
        uuid file_id FK "not null, on delete cascade"
        text name "not null"
        text kind "enum: class, interface, method, function, route"
        int start_line "not null, check > 0"
        int end_line "not null, check >= start_line"
        text signature
        vector embedding "pgvector(768), nullable"
    }

    EDGE {
        uuid id PK
        uuid project_id FK "not null, on delete cascade"
        uuid source_symbol_id FK "nullable — exactamente uno de source_symbol_id / source_file_id"
        uuid source_file_id FK "nullable"
        uuid target_symbol_id FK "nullable — exactamente uno de target_symbol_id / target_file_id"
        uuid target_file_id FK "nullable"
        text kind "enum: calls, imports, extends, implements, tested_by, co_changed, describes"
        text resolution "enum: exact, heuristic — not null"
        text extractor "not null, no vacío — qué componente creó la arista"
        float weight "nullable, check 0..1 — co_changed: frecuencia"
    }

    COMMIT {
        uuid id PK
        uuid project_id FK "not null, on delete cascade"
        text sha "not null, unique(project_id, sha)"
        text message
        text author_hash "SEUDONIMIZADO — sin nombre ni correo"
        timestamptz committed_at
        int pr_number "nullable"
    }

    FILE_COMMIT {
        uuid file_id PK, FK "clave primaria compuesta, on delete cascade"
        uuid commit_id PK, FK "clave primaria compuesta, on delete cascade"
        int lines_added
        int lines_removed
    }

    CLAIM {
        uuid id PK
        uuid project_id FK "not null, on delete cascade"
        text subject "not null"
        text predicate "not null"
        text object
        text layer "enum: L1, L2 — not null"
        text type "enum: FACT, INFERENCE, UNKNOWN — not null"
        float confidence "check 0..1 — calculado, no autoinformado"
        text status "enum: current, stale — default current"
        jsonb provenance "obligatorio si layer = L2"
        timestamptz created_at
        timestamptz updated_at
    }

    EVIDENCE {
        uuid id PK
        uuid claim_id FK "not null, on delete cascade"
        uuid file_id FK "not null, on delete cascade"
        int start_line "not null, check > 0"
        int end_line "not null, check >= start_line"
        text verification "enum: none, cited, entailed, broken — not null"
        text excerpt "fragmento exacto citado, congelado"
    }

    QUERY_LOG {
        uuid id PK
        uuid project_id FK "not null, on delete cascade"
        text question "not null"
        text capability "enum: explain, impact, drift — not null, drift (F6, DIS-73)"
        int input_tokens
        int output_tokens
        int baseline_tokens "coste que habría tenido el contexto bruto"
        numeric cost_usd "precision 10,6"
        int latency_ms
        boolean cache_hit "default false"
        timestamptz created_at
        int verify_input_tokens "desglose de verificación (PH-27)"
        int verify_output_tokens
        numeric verify_cost_usd "precision 10,6"
        int verify_calls "llamadas del verificador resueltas"
        int verify_latency_ms "tiempo del chequeo semántico"
    }

    CACHE_ENTRY {
        uuid id PK
        uuid project_id FK "not null, on delete cascade"
        text question_normalized "not null"
        vector question_embedding "pgvector(768) — acierto por similitud"
        jsonb response "respuesta completa serializada"
        int hit_count "default 0"
        timestamptz created_at
        timestamptz last_hit_at
    }
```

### **3.2. Descripción de entidades principales:**

El detalle entidad por entidad —restricciones, borrado en cascada, invalidación `stale`, cálculo de `confidence`, veredictos del verificador, caché e índices— está en [`docs/data-model.md`](docs/data-model.md). En resumen:

| Entidad | Papel |
|---|---|
| `PROJECT` | Un repositorio indexado. `indexed_commit` decide el reindexado, `language` el analizador e `is_sample` marca los repositorios de muestra |
| `FILE` | Fichero con `content_hash` (del contenido ya redactado), `kind` (fuente, test, documentación o configuración) y `redacted` |
| `SYMBOL` | Clase, interfaz, método, función o ruta. Su span (`start_line`–`end_line`) es la unidad de contexto; el texto se lee de git, no se guarda |
| `EDGE` | La tabla central del grafo. `resolution` (`exact` o `heuristic`) decide si una afirmación puede ser `FACT`; cada extremo son dos claves foráneas con un `CHECK` |
| `COMMIT` | Commit con el autor seudonimizado (`author_hash`, HMAC-SHA256 con `AUTHOR_HASH_SALT`) y el número de PR |
| `FILE_COMMIT` | Unión fichero–commit, de la que sale el `weight` de las aristas `co_changed` |
| `CLAIM` | Afirmación. `layer` dice de dónde salió y `type` qué garantía tiene; `status = 'stale'` cuando cambia el código citado |
| `EVIDENCE` | Cita con span exacto y `excerpt` congelado; `verification` guarda el veredicto del verificador |
| `QUERY_LOG` | Una fila por llamada, con tokens, coste, latencia, verificación y `baseline_tokens` |
| `CACHE_ENTRY` | Respuestas cacheadas por pregunta normalizada y, con embeddings, por similitud |

Dos restricciones se imponen **en la base de datos**, no solo en el código, para que un principio de diseño no se erosione con las prisas:

```sql
-- Una afirmación no puede ser un hecho si procede de la capa inferida
ALTER TABLE claim ADD CONSTRAINT fact_only_from_l1
  CHECK (type <> 'FACT' OR layer = 'L1');

-- Toda inferencia debe declarar su procedencia
ALTER TABLE claim ADD CONSTRAINT l2_requires_provenance
  CHECK (layer <> 'L2' OR provenance IS NOT NULL);
```

`confidence` **no la produce el modelo**: es una función pura de señales del grafo y del verificador, un indicador ordinal y no una probabilidad calibrada. La fórmula está en [`docs/data-model.md`](docs/data-model.md#cómo-se-calcula-confidence), y los seis pesos con su motivo, en [`docs/CONFIDENCE.md`](docs/CONFIDENCE.md).

#### QUERY_LOG y el ahorro de tokens

Sostiene la funcionalidad F5 y la Tabla 1 de [2.6](#26-tests). `baseline_tokens` es lo que hace posible mostrar el ahorro en la propia interfaz: se calcula qué habría costado enviar los ficheros completos en lugar de los spans seleccionados, y el dato viaja con la respuesta en lugar de recalcularse en el cliente. Es una estimación local, no el conteo del proveedor: `ceil(caracteres / 4)` sobre el contenido ya redactado, y cada paquete de contexto la declara como `estimator: 'chars-div-4'` (DIS-28, PH-16). La desviación frente al conteo real se midió en la Tabla 1 (DIS-81) sobre 89 ficheros de los dos repositorios de muestra con el tokenizador de `qwen2.5-coder:latest` (Ollama 0.40.13): +2,4 % en total, de -31,2 % a +43,3 % por fichero.

---

## 4. Especificación de la API

La plantilla permite documentar como máximo tres endpoints. El contrato recoge los tres de producto: `POST /api/projects/{projectId}/index`, que volvió en la Entrega 3 (DIS-9, incremental desde DIS-10), `POST /api/projects/{projectId}/ask`, implementado en la Entrega 2 (DIS-78), y `POST /api/projects/{projectId}/impact`, implementado en la Entrega 3 (DIS-95).

La API nunca recibe una ruta del sistema de ficheros: `POST /api/projects/{projectId}/index` reindexa, de forma síncrona, un proyecto creado por la CLI desde su raíz guardada. Fuera del YAML, para no pasar de los tres endpoints de la plantilla, la API expone también `GET /api/projects/{projectId}` (nombre, lenguaje, *framework* y aristas, nunca la ruta del repositorio; `404 PROJECT_NOT_FOUND` si no existe), `GET /health` y la documentación OpenAPI generada desde los esquemas Zod en `/docs`. Cómo se alineó el contrato con el código desde la Entrega 1 está en el [registro de la entrega](docs/history/delivery-log.md#contrato-de-la-api-alineado-con-el-código-4).

```yaml
openapi: 3.0.3
info:
  title: CODEMIND API
  version: 1.0.0
  description: |
    Comprensión de repositorios con evidencia verificable.
    Soporta proyectos PHP/Laravel y TypeScript.

servers:
  - url: http://localhost:3000
    description: Local

paths:
  /api/projects/{projectId}/index:
    post:
      summary: Reindexa un proyecto ya creado (DIS-9)
      description: |
        Reconstruye el grafo del proyecto desde su raíz guardada, con su lenguaje
        y su framework, y vacía su caché de respuestas en la misma transacción.
        No recibe ruta, lenguaje ni framework, y no crea proyectos (eso es de la
        CLI). Se ejecuta de forma síncrona y responde 202 con los contadores.
      parameters:
        - name: projectId
          in: path
          required: true
          schema: {type: string, format: uuid}
      requestBody:
        required: false   # un cuerpo ausente equivale a {}
        content:
          application/json:
            schema:
              type: object
              additionalProperties: false
              properties:
                incremental: {type: boolean}   # por defecto true: reindexado incremental; false: completo
      responses:
        '202':
          description: Reindexado completado
          content:
            application/json:
              example:
                projectId: "7c1d2f3a-5b6e-4f80-9a1b-2c3d4e5f6a7b"
                mode: "incremental"          # "full" o "incremental"
                analyzer: "php-treesitter-laravel"
                indexedCommit: "4f028db4d51a3321031f3a24b3f36240410ed38c"
                filesQueued: 2
                filesSkipped: 29
                cacheEntriesInvalidated: 1
        '400': {description: "VALIDATION_ERROR (id mal formado, clave desconocida como rootPath o language, JSON vacío o mal formado)"}
        '403': {description: "INDEXING_DISABLED o FORBIDDEN_PATH"}
        '404': {description: "PROJECT_NOT_FOUND"}
        '429': {description: "RATE_LIMITED"}
        '500': {description: "INTERNAL"}
        '503': {description: "NOT_A_GIT_REPOSITORY o EMPTY_REPOSITORY"}
      # Implementado en DIS-9 (CM-HU-05b.2) y DIS-10 (CM-HU-05b.1). `incremental` vale `true` por defecto
      # (cambio de comportamiento respecto a DIS-9): se calcula un plan por `content_hash` y los
      # dependientes directos (`imports`, `calls`, `extends`, `implements`, un salto); `filesQueued` son
      # los ficheros que el plan marca (cambiados, nuevos o dependientes directos) y `filesSkipped` los
      # demás. Si el plan no está vacío o `HEAD` cambió, se analiza el repositorio completo y se guarda
      # el grafo entero. Si no cambió ningún fichero y `HEAD` es el `indexed_commit` guardado, no se
      # analiza ni se reescribe el grafo (solo se vacía la caché). `incremental: false` fuerza el reindexado completo (`mode: "full"`, `filesSkipped: 0`);
      # úsalo tras actualizar un analizador, porque un repositorio sin cambios conserva el grafo del
      # analizador anterior. Los mensajes son fijos y los detalles `{}`: ninguna respuesta
      # ni línea de log lleva una ruta. Un cuerpo ausente (sin `Content-Type`) es `{}`; uno declarado
      # `application/json` y vacío responde 400. En PowerShell (5.1 y 7), `Invoke-RestMethod -Method
      # Post` sin `-Body` declara `application/x-www-form-urlencoded` y responde 415; envía
      # `-ContentType 'application/json' -Body '{}'` (incremental) o `-Body '{"incremental":false}'`.

  /api/projects/{projectId}/ask:
    post:
      summary: Explica cómo funciona una parte del proyecto
      description: |
        Devuelve una explicación descompuesta en afirmaciones, cada una con su
        tipo (FACT / INFERENCE) y el resultado de la verificación de su
        evidencia. Si no hay evidencia suficiente devuelve UNKNOWN en lugar de
        generar una explicación sin fundamento. La respuesta se redacta en el
        idioma de la pregunta, español o inglés (DIS-104).
      parameters:
        - name: projectId
          in: path
          required: true
          schema: {type: string, format: uuid}
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [question]
              additionalProperties: false
              properties:
                question:    {type: string, minLength: 5, maxLength: 500}
                tokenBudget: {type: integer, default: 8000, minimum: 1000, maximum: 32000}
                useCache:    {type: boolean, default: true}   # false: no consulta la caché (sí guarda la respuesta nueva)
            example:
              question: "¿Cómo se calcula el precio final de un pedido?"
              tokenBudget: 8000
      responses:
        '200':
          description: Respuesta con evidencia verificada, o UNKNOWN con su motivo
          content:
            application/json:
              examples:
                answered:
                  value:
                    answer: "El precio final se calcula en PriceCalculator::compute()."
                    statements:
                      - text: "Se aplica el descuento del cliente antes de los impuestos."
                        type: "INFERENCE"
                        verification: "cited"
                        evidenceIds: ["ev-1", "ev-2"]
                      - text: "El método devuelve el importe redondeado a 2 decimales."
                        type: "FACT"
                        verification: "entailed"
                        evidenceIds: ["ev-1"]
                    evidence:
                      - id: "ev-1"
                        file: "app/Services/PriceCalculator.php"
                        startLine: 42
                        endLine: 58
                        excerpt: "public function compute(Order $order): Money {"
                      - id: "ev-2"
                        file: "tests/Unit/PricingTest.php"
                        startLine: 91
                        endLine: 104
                        excerpt: "$this->assertEquals(90.75, $result->amount());"
                    confidence: 0.71
                    usage:
                      inputTokens: 4812
                      outputTokens: 380
                      baselineTokens: 41200
                      baselineEstimator: "chars-div-4"
                      savingsPct: 88.3
                      costUsd: 0.014
                      latencyMs: 2100
                      cacheHit: false
                      generation: {inputTokens: 4212, outputTokens: 340, costUsd: 0.0116}
                      verification: {calls: 4, cacheHits: 1, inputTokens: 600, outputTokens: 40, costUsd: 0.0024, latencyMs: 900}
                      projectCache: {queries: 10, cacheHits: 4, hitRatePct: 40}
                unknown:
                  value:
                    answer: "UNKNOWN"
                    reason: "llm-required"
                    message: "evaluation mode (cache-only): set LLM_* to enable free-form asks"
                    statements: []
                    evidence: []
        '400': {description: "VALIDATION_ERROR (petición fuera de esquema) o INVALID_EXPLAIN_REQUEST"}
        '404': {description: "PROJECT_NOT_FOUND"}
        '429': {description: "RATE_LIMITED, o BUDGET_EXHAUSTED con details.cacheOnly: true"}
        '500': {description: "INTERNAL"}
        '503': {description: "LLM_UNAVAILABLE o SOURCE_UNAVAILABLE"}
      # Implementado en DIS-78 (CM-HU-12.2); el documento generado desde los esquemas Zod está en
      # /docs/json. `question` se cuenta en code points, no puede ser solo espacios ni contener
      # U+0000; `projectId` acepta mayúsculas y minúsculas (8-4-4-4-12 hexadecimal); `hops` u otra
      # clave responde 400. Sin `tokenBudget` se aplica el valor por defecto (8000); `useCache` se
      # reenvía al caso de uso solo si llega (DIS-21): sin él se consulta la caché de respuestas, y
      # con `false` se salta la consulta, aunque la respuesta nueva sustituye a la guardada. Con un
      # modelo de embeddings configurado, la caché acierta también por similitud (DIS-67). Una
      # respuesta servida desde la caché lleva `usage.cacheHit: true`, tokens y coste 0, y responde
      # 200 aunque el techo diario esté agotado. Los ids de evidencia son
      # públicos (`ev-1`, `ev-2`… en el orden de `evidence`) y la verificación va en cada
      # afirmación: `entailed` si el chequeo semántico confirma todas sus citas, `cited` si no. La
      # respuesta nunca lleva ids de base de datos, `provenance`, reclamaciones previas ni eventos
      # (estos van al log del servidor). Una respuesta UNKNOWN lleva `reason`, uno de seis valores
      # (DIS-39, DIS-68): no-anchor, llm-required, over-budget, invalid-model-output, no-evidence,
      # broken-evidence; `message` solo con llm-required, y sin `confidence` ni `usage`. Los
      # totales de `usage` incluyen la verificación (DIS-74). `usage.projectCache` (DIS-69) es la tasa
      # de aciertos de caché del proyecto, leída después de la llamada, así que cuenta la llamada
      # actual: `queries` son las consultas `explain` del proyecto, `cacheHits` las servidas desde
      # la caché (exactas o por similitud) y `hitRatePct` su porcentaje con un decimal como mucho,
      # `null` sin consultas. No va en el uso del caso de uso ni en la respuesta guardada, y una
      # respuesta UNKNOWN no la lleva.

  /api/projects/{projectId}/impact:
    post:
      summary: Analiza qué se vería afectado por un cambio
      description: |
        Devuelve el informe de impacto de un cambio descrito en palabras: lo
        derivado del grafo determinista (`direct`, `indirect`, `tests`, cada
        elemento con su origen `graph` y su fiabilidad `exact` o `heuristic`)
        separado de la señal histórica de co-cambio de git (`history`, origen
        `git`), la documentación relacionada (`docs`, al día o desalineada) y el
        riesgo con su justificación. No llama al modelo: coste 0. Si el cambio no
        ancla nada devuelve `unknown` en lugar de inventar un informe.
      parameters:
        - name: projectId
          in: path
          required: true
          schema: {type: string, format: uuid}
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [change]
              additionalProperties: false
              properties:
                change:  {type: string, minLength: 5, maxLength: 500}
                maxHops: {type: integer, default: 2, minimum: 1, maximum: 3}
            example:
              change: "cambiar los descuentos de DiscountService"
              maxHops: 2
      responses:
        '200':
          description: Informe de impacto respondido, o `unknown` si el cambio no ancla nada
          content:
            application/json:
              examples:
                answered:
                  value:   # salida real sobre la semilla de acme-shop (DIS-95), con `direct` e `indirect` abreviados
                    status: "answered"
                    direct:
                      - {symbol: "DiscountService", file: "app/Services/DiscountService.php", origin: "graph", resolution: "exact", hops: 0}
                      - {symbol: "PriceCalculator", file: "app/Services/PriceCalculator.php", origin: "graph", resolution: "exact", hops: 1}
                    indirect:
                      - {symbol: "OrderController", file: "app/Http/Controllers/OrderController.php", origin: "graph", resolution: "heuristic", hops: 2}
                    tests:
                      - {symbol: "DiscountServiceTest", file: "tests/Unit/DiscountServiceTest.php", origin: "graph"}
                    docs:
                      - {path: "README.md", stale: false}   # un documento desalineado lleva además `staleSince`: el sha completo
                    history:
                      - {file: "app/Services/ShippingService.php", coChangeRate: 1, prs: [24, 33, 55], origin: "git"}
                    risk:
                      level: "HIGH"
                      rationale: "10 ficheros afectados, 3 tests que cubren el cambio, 4 elementos directos sin test, 0 elementos directos con cadena solo heurística."
                unknown:
                  value:
                    status: "unknown"
                    reason: "no-anchor"
        '400': {description: "VALIDATION_ERROR (petición fuera de esquema) o INVALID_IMPACT_REQUEST"}
        '404': {description: "PROJECT_NOT_FOUND"}
        '429': {description: "RATE_LIMITED"}
        '500': {description: "INTERNAL"}
      # Implementado en DIS-95 (CM-HU-16b.2); el documento generado desde los esquemas Zod está en
      # /docs/json. `change` se cuenta en code points, no puede ser solo espacios ni contener U+0000;
      # `projectId` acepta mayúsculas y minúsculas (8-4-4-4-12 hexadecimal); `hops`, `projectId` en el
      # cuerpo u otra clave responde 400. Sin `maxHops` se aplica el valor por omisión del caso de uso
      # (2). Los límites son los del caso de uso `impact`. La respuesta `answered` lleva exactamente
      # `status`, `direct`, `indirect`, `tests`, `docs`, `history` y `risk`: cada entrada de `direct` e
      # `indirect` lleva `symbol`, `file`, `origin`, `resolution` y `hops`; `tests`, `symbol`, `file` y
      # `origin`; `docs`, `path`, `stale` y, solo si está desalineado, `staleSince` (el sha completo);
      # `history`, una entrada por fichero co-cambiado con `file`, `coChangeRate`, `prs` (números de PR en
      # orden ascendente, posiblemente vacío) y `origin`; `risk`, `level` (`HIGH`, `MEDIUM`, `LOW`) y
      # `rationale`. No lleva `usage` (el impacto no llama al modelo: no hay coste que medir), ni
      # `events` (van al log del servidor), ni `projectId`, ni el texto del cambio, ni ids de base de
      # datos. Un `projectId` desconocido responde 404 también con un cambio sin términos de búsqueda.

components:
  schemas:
    Error:
      type: object
      properties:
        error:
          type: object
          properties:
            code:    {type: string}
            message: {type: string}
            details: {type: object}
```

Todos los errores usan el formato `Error`. Todos los cuerpos de petición se validan por esquema antes de llegar al dominio.

Las tablas de errores comunes y de dominio de cada endpoint, y los errores de arranque de la API, están en [`docs/api.md`](docs/api.md).

---

## 5. Historias de Usuario

El backlog se planificó con IA el 27-09-2026, se revisó a mano y se importó a Linear: **108 issues**, con 26 historias, 67 sub-issues y 15 tickets más, todas en *Done* salvo un duplicado, en nueve milestones al 100 %. Cómo se construyó, los cambios durante el desarrollo, el recuento por milestone y el texto completo de estas tres historias (tickets que las implementaron y decisiones) están en el [registro del backlog](docs/history/backlog-and-tickets.md).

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

**Estado: entregada (Done).** La implementaron DIS-38, DIS-39, DIS-40, DIS-41 y DIS-42 (PR #36–#39 y #85). Con un modelo real en local, el criterio de latencia de la Entrega 1 («menos de 10 s») **no se cumple**: la mediana fue de 162,5 s en acme-shop y 93,6 s en task-api ([detalle](docs/history/backlog-and-tickets.md#historia-de-usuario-1)).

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

**Estado: entregada (Done), con un criterio reformulado.** La implementaron DIS-89 y DIS-90 (PR #90–#92). «cambiar el cálculo de descuentos» no ancla `DiscountService`, porque el anclaje es léxico, así que la demo y los tests usan «cambiar los descuentos de DiscountService» ([detalle](docs/history/backlog-and-tickets.md#historia-de-usuario-2)).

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

**Estado: entregada (Done), con un criterio que no se cumple tal como está escrito.** La implementaron DIS-67 y DIS-69 (PR #105 y #108). La reformulación del primer criterio mide 0,8321 de similitud y no supera el umbral de 0,85, y una pregunta de envíos con la misma estructura (0,8745) se sirvió con la entrada del precio: un falso acierto ([detalle](docs/history/backlog-and-tickets.md#historia-de-usuario-3)).

---

## 6. Tickets de Trabajo

Los tickets de trabajo son las sub-issues de Linear de cada historia: cortes de una sesión de agente, revisables por separado. Cada uno se enriqueció con `/enrich-us` y pasó por un change de OpenSpec archivado en `openspec/changes/archive/` (76 en total; el flujo está en [8.2](#82-el-flujo-completo)). Aquí van uno de backend, uno de frontend y uno de base de datos, resumidos; el texto completo, con criterios de aceptación, detalle técnico y tests, está en el [registro del backlog](docs/history/backlog-and-tickets.md#6-tickets-de-trabajo).

### **Ticket 1** · BACKEND — Caso de uso `impact` sobre el grafo determinista

**[CM-HU-16a.1] Caso de uso `impact`: ancla, travesía inversa a N saltos, `direct`/`indirect`/`tests`, orden por relevancia** · [DIS-89](https://linear.app/distinta-ai4devs/issue/DIS-89/cm-hu-16a1-caso-de-uso-impact-ancla-travesia-inversa-a-n-saltos) · padre [DIS-83](https://linear.app/distinta-ai4devs/issue/DIS-83/cm-hu-16a-impacto-determinista-por-grafo-directo-indirecto-tests) · M6 · `backend` · `Feature` · `must` · M (una sesión)

**Objetivo.** Dado un cambio descrito en texto, devolver qué componentes dependen de él según el grafo determinista, a qué distancia y con qué resolución, y qué tests lo cubren, ordenado por relevancia. Es puro dominio, sin LLM, SQL ni HTTP. El riesgo, la CLI y `query_log` son de DIS-90, y el HTTP es de DIS-95.

**Definición de hecho:** tests unitarios sobre el grafo en memoria, y un test de integración sobre acme-shop que reproduce la parte de grafo de Q2. Además, lo que exige el flujo: spec sincronizada, revisiones del change y CI en verde, incluida la mutación.

**Change de OpenSpec:** [`openspec/changes/archive/2026-10-30-impact-graph/`](openspec/changes/archive/2026-10-30-impact-graph/) · **PR:** [#90](https://github.com/DisTinta/AI4Devs-finalproject/pull/90) `feat(DIS-89): impact use case over the deterministic graph`

**Estado: Done, todos los criterios cumplidos.** `/adversarial-review` dio *PASS WITH GAPS*, sin bloqueantes ni mayores. El límite del anclaje léxico se aceptó como decisión y no como defecto.

### **Ticket 2** · FRONTEND — Pantalla 3: informe de impacto

**[CM-HU-17.1] `ImpactPage` con cinco secciones, `OriginTag`, `RiskBanner`, `maxHops`, estados `UNKNOWN`/error/vacío y pasada de accesibilidad** · [DIS-14](https://linear.app/distinta-ai4devs/issue/DIS-14/cm-hu-171-impactpage-con-cinco-secciones-origintag-riskbanner-maxhops) · padre [DIS-8](https://linear.app/distinta-ai4devs/issue/DIS-8/cm-hu-17-web-pantalla-3-informe-de-impacto-con-origen-por-linea) · M5 (Entrega 3) · `frontend` · `Feature` · `must` · M (1–1½ sesiones)

**Objetivo.** Describir un cambio en la web y ver el informe de `POST /api/projects/{id}/impact` por secciones, con el origen de cada línea (`[grafo]` o `[git]`) y el nivel de riesgo con su justificación. No hay cambios en `packages/api` ni en `packages/core`: la API ya estaba cerrada con DIS-95.

**Definición de hecho:** el recorrido del paso 4 de §1.3 se reproduce en el navegador, cada estado tiene su test RTL y `test:a11y` sale limpio. El E2E con Playwright queda fuera de este ticket: lo hace DIS-75.

**Change de OpenSpec:** [`openspec/changes/archive/2026-11-02-impact-page/`](openspec/changes/archive/2026-11-02-impact-page/). Crea la capacidad `impact-page` y trae los deltas de `web-foundation` y `ask-page`. · **PR:** [#98](https://github.com/DisTinta/AI4Devs-finalproject/pull/98) `feat(web): pantalla 3 de impacto con origen por línea y riesgo (DIS-14)`

**Estado: Done, con tres diferencias registradas frente a la historia padre**: la pantalla no muestra tokens ni coste porque `/impact` no llama al modelo, la etiqueta de origen es solo texto y tres códigos de error muestran la alerta genérica.

### **Ticket 3** · BASE DE DATOS — Índices de consulta y vectoriales e invalidación `stale`

**[CM-HU-01.3] Índices de travesía, parcial `stale`, HNSW y trigger de invalidación por `content_hash`** · [DIS-13](https://linear.app/distinta-ai4devs/issue/DIS-13/cm-hu-013-indices-de-travesia-parcial-stale-hnsw-y-trigger-de) · padre [DIS-5](https://linear.app/distinta-ai4devs/issue/DIS-5/cm-hu-01-esquema-postgresql-del-grafo-con-restricciones-e-indices) · M1 · `database` · `Feature` · `must` · una sesión

**Objetivo.** Las diez tablas existían desde DIS-11 y DIS-12, pero sin índices secundarios, sin índices vectoriales y sin invalidación. Este ticket completa el esquema de M1 con una tercera migración, `0003_indexes-stale`. La travesía del grafo y los borrados en cascada dejan de recorrer tablas enteras, y una afirmación pasa sola a `stale` cuando cambia el código que cita. DIS-10 (reindexado incremental) y DIS-23 (escrituras del `StorePort`) estaban bloqueados por él.

**Definición de hecho:** hay un test en el que cambiar `content_hash` deja `stale` las afirmaciones que citan el fichero, los índices aparecen en el catálogo y las migraciones pasan en CI (aplicar → revertir → aplicar).

**Change de OpenSpec:** [`openspec/changes/archive/2026-09-29-schema-indexes-stale/`](openspec/changes/archive/2026-09-29-schema-indexes-stale/), con la delta de `graph-schema` · **PR:** [#7](https://github.com/DisTinta/AI4Devs-finalproject/pull/7) `feat(DIS-13): añadir índices de consulta y vectoriales e invalidación stale`

**Estado: Done.** Se cumplen la DoD y los 20 escenarios. El change pasó `/verify-against-spec` y cuatro rondas de `/adversarial-review`; cada ronda añadió escenarios, que pasaron de 14 a 20. Es anterior al `spec-auditor`, que se incorporó al flujo en la PR #35, así que no tiene informe de auditoría de spec. El objetivo de la Entrega 1 de «travesía a 2 saltos sobre 100 000 aristas en menos de 200 ms» **no se ha medido**: este change lo dejó fuera de alcance y [DIS-24](https://linear.app/distinta-ai4devs/issue/DIS-24/cm-hu-023-lecturas-simbolos-por-nombre-vecinos-a-n-saltos-recursiva), que implementa la travesía, tampoco lo midió.

---

## 7. Pull Requests

Las pull requests se abren contra la rama de cada entrega y se fusionan con *merge commit*, con CI en verde y solo después del commit de `/opsx:archive` del change. A 04-11-2026 hay **106 fusionadas**: 59 en la Entrega 2 y 47 en la Entrega 3. Aquí van tres, una por área, como pide la plantilla. La cuarta que se destacaba —la del analizador TypeScript ([#74](https://github.com/DisTinta/AI4Devs-finalproject/pull/74)), cuya descripción prueba que `git diff --stat final-project-CRN -- packages/core` está vacío— y la lista completa de cada entrega están en [`docs/history/pull-requests.md`](docs/history/pull-requests.md).

### PR 1 · Base de datos — [#4](https://github.com/DisTinta/AI4Devs-finalproject/pull/4) `feat(DIS-11): esquema del grafo L1 y runner de node-pg-migrate`

La primera pieza de código del grafo: sustituye los *stubs* de `db:migrate` / `db:rollback` por un runner real de `node-pg-migrate` con SQL plano (`.up.sql` / `.down.sql`) y crea `project`, `file`, `symbol` y `edge` con la integridad garantizada por PostgreSQL. Ahí nace la decisión de las aristas con dos claves foráneas por extremo y un `CHECK (num_nonnulls(...) = 1)` ([ADR](docs/adr/20260928-edge-endpoints-as-fk-pairs.md)), y la secuencia aplicar → revertir → aplicar que CI repite en cada PR. 35 tests de integración cubren los 27 escenarios de la spec `graph-schema` (change `schema-graph-l1`). La siguieron DIS-12 (#6, historial, afirmaciones, uso y caché) y DIS-13 (#7, índices, HNSW y el trigger de invalidación).

### PR 2 · Backend — [#43](https://github.com/DisTinta/AI4Devs-finalproject/pull/43) `feat(DIS-72): confianza calculada por afirmación y por respuesta, pesos publicados y salida del modelo con valla`

La confianza deja de ser un número del modelo y pasa a ser una función pura de señales del grafo y del verificador (`packages/core/src/knowledge/confidence.ts`), con los seis pesos publicados en `docs/CONFIDENCE.md` y un test que falla si el documento y el código no coinciden. En la misma PR se resolvieron dos hallazgos de la sesión con el modelo real: Ollama recortaba el prompt (`OLLAMA_CONTEXT_LENGTH=16384`) y algunos modelos envuelven el JSON en una valla Markdown (la cuarentena acepta ahora una única valla). Es el ejemplo trazado de punta a punta en [8.4](#84-ejemplo-trazado-de-punta-a-punta-dis-72).

### PR 3 · Frontend — [#53](https://github.com/DisTinta/AI4Devs-finalproject/pull/53) `feat(DIS-58): andamiaje del cliente web (Tailwind, router, cliente API tipado y gate de accesibilidad)`

El andamiaje de la web: tema de Tailwind con los colores de los wireframes y un test de contraste, rutas con React Router, un cliente tipado de la API con su modelo de errores y un test que falla si los tipos del cliente se separan de los esquemas de la API, y `test:a11y` como puerta real con axe sobre cada ruta. La hizo el workflow autónomo y la fusionó él mismo ([8.6](#86-experimento-workflow-autónomo-en-las-últimas-tareas-de-la-entrega-2)). Encima se montaron la Pantalla 1 (DIS-60, #54) y la Pantalla 2 (DIS-65, #56, y DIS-66, #57), también del workflow, y, en la Entrega 3, la Pantalla 3 de impacto (DIS-14, [#98](https://github.com/DisTinta/AI4Devs-finalproject/pull/98)).

---

## 8. Flujo de trabajo con IA y `sdd-harness-kit`

Esta sección no la pide la plantilla. Recoge lo que pidió la revisión de la Entrega 1 —ver la IA en todas las fases del ciclo, no solo en la documentación— y cómo se ha construido CODEMIND en las Entregas 2 y 3: con qué kit, con qué flujo y con qué cifras. El registro de prompts sigue en [`prompts.md`](./prompts.md); aquí está el proceso.

### 8.1. El kit: `sdd-harness-kit`

[DisTinta/sdd-harness-kit](https://github.com/DisTinta/sdd-harness-kit) es un kit propio de Spec-Driven Development, público, que nace de lo aprendido en el máster y toma como punto de partida [LIDR-academy/lidr-specboot](https://github.com/LIDR-academy/lidr-specboot) (la procedencia está en `prompts.md` §0.2). En este repositorio instala la doctrina (`docs/base-standards.md` y los estándares por capa), 29 skills y 9 subagentes en `ai-specs/`, las referencias para Claude Code (`.claude/`) y Cursor (`.cursor/`), los hooks y, desde la Entrega 3, el workflow guardado `.claude/workflows/autonomous-sdd.js` (PR #73) con el que se lanzan las ejecuciones autónomas ([8.7](#87-ejecuciones-autónomas-de-la-entrega-3)).

Sus 12 hooks son garantías deterministas, no instrucciones: actúan sobre la herramienta —bloquean un `rm -rf`, impiden cerrar el turno con la suite en rojo o escribir código sin el informe del `spec-auditor`— sea cual sea el razonamiento que la llamó. La instalación, la tabla de hooks con sus disparos reales y las lecciones del kit están en [`docs/AI-WORKFLOW.md`](docs/AI-WORKFLOW.md#81-el-kit-sdd-harness-kit).

Es la misma idea que sostiene el producto: **no se le pide al modelo que cumpla, se monta un mecanismo que lo comprueba.** CODEMIND verifica sus citas en lugar de pedírselas bien al modelo; el kit bloquea un `rm -rf` en lugar de pedirle al agente que no lo haga.

### 8.2. El flujo completo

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

Cada fase deja evidencia en el repositorio: la propuesta, el diseño, las specs y las tareas de cada change en `openspec/changes/archive/`, 48 auditorías de spec con 104 rondas de corrección y los informes de las tres revisiones en `reports/`. La tabla de fases con su evidencia, y las herramientas y modelos usados, están en [`docs/AI-WORKFLOW.md`](docs/AI-WORKFLOW.md#82-el-flujo-completo).

### 8.3. IA en las seis fases del ciclo

La IA está en las seis fases —requisitos, diseño, implementación, pruebas, despliegue y mantenimiento—, y en cada una queda dicho qué decide o comprueba la persona. Por ejemplo, `tdd-test-writer` escribe los tests en RED a partir de los escenarios de la spec, antes del código, y `protect-specs-and-tests` pide confirmación humana para modificar un test existente. La tabla completa está en [`docs/AI-WORKFLOW.md`](docs/AI-WORKFLOW.md#83-ia-en-las-seis-fases-del-ciclo).

### 8.4. Ejemplo trazado de punta a punta: DIS-72

DIS-72, la confianza calculada, recorre el flujo entero: issue en Linear, propuesta, auditoría, apply en TDD (64 escenarios, Stryker 97,06 %), una sesión de pesos con el modelo real, tres revisiones, la PR [#43](https://github.com/DisTinta/AI4Devs-finalproject/pull/43), el archivo y el registro de prompts. Cada paso, con su artefacto enlazado, está en [`docs/AI-WORKFLOW.md`](docs/AI-WORKFLOW.md#84-ejemplo-trazado-de-punta-a-punta-dis-72).

### 8.5. Cifras de evidencia

Calculadas del repositorio el 04-11-2026: **76** changes de OpenSpec archivados, 43 capacidades con spec vigente, **567** informes de revisión y verificación, 15 ADR, **106** PR fusionadas y 1 362 commits; mutación **93,76 %**. La tabla, con cómo se calcula cada cifra, está en [`docs/AI-WORKFLOW.md`](docs/AI-WORKFLOW.md#85-cifras-de-evidencia); los tests vigentes, en [2.6](#26-tests).

### 8.6. Experimento: workflow autónomo en las últimas tareas de la Entrega 2

A seis días de la Entrega 2 quedaban doce tickets, y se hicieron como experimento con un workflow autónomo de Claude Code: un subagente con el contexto limpio por cada paso del flujo de [8.2](#82-el-flujo-completo), con cuatro principios de `docs/base-standards.md` relajados solo para esa ejecución ([ADR](docs/adr/20261016-autonomous-workflow-run-entrega-2.md)). Los doce se cerraron en cuatro días. El cuello de botella no fue el agente, sino los puntos donde el sistema exige a una persona —el merge, la firma de las *golden*, una confirmación de seguridad—, que son justo los que conviene conservar. La tabla por ticket, el coste en tokens, las diez lecciones y lo que DIS-106 llevó al kit están en [`docs/ai-sessions/05-workflow-autonomo-entregas-2-y-3.md`](docs/ai-sessions/05-workflow-autonomo-entregas-2-y-3.md); la sesión que planteó el experimento, en [`docs/ai-sessions/04-experimento-workflow-autonomo-entrega-2.md`](docs/ai-sessions/04-experimento-workflow-autonomo-entrega-2.md).

### 8.7. Ejecuciones autónomas de la Entrega 3

En la Entrega 3 el experimento pasó a ser el modo autónomo del kit (DIS-106): los tickets de producto se hicieron en bloques con el workflow guardado `.claude/workflows/autonomous-sdd.js`, el interruptor `KIT_AUTONOMOUS_RUN` y la puerta `autonomous-merge-gate` ([`docs/AUTONOMOUS-RUN.md`](docs/AUTONOMOUS-RUN.md)). Cada parada terminó en una regla nueva del kit, no en un rodeo. Siguen en manos de la autora el interruptor, que pone y quita a mano, los cambios de `.claude/` y `.cursor/` y lo que los permisos deniegan. Los bloques, sus paradas y lo que llevaron al kit están en [`docs/ai-sessions/05-workflow-autonomo-entregas-2-y-3.md`](docs/ai-sessions/05-workflow-autonomo-entregas-2-y-3.md#87-ejecuciones-autónomas-de-la-entrega-3).

---

## Referencias

Limitadas a las que sostienen decisiones concretas de arquitectura o seguridad.

1. Greshake, K. et al. (2023). *Not What You've Signed Up For: Compromising Real-World LLM-Integrated Applications with Indirect Prompt Injection*. AISec '23. https://arxiv.org/abs/2302.12173
2. Beurer-Kellner, L. et al. (2025). *Design Patterns for Securing LLM Agents against Prompt Injections*. https://arxiv.org/abs/2506.08837
3. Debenedetti, E. et al. (2025). *Defeating Prompt Injections by Design* (CaMeL). https://arxiv.org/abs/2503.18813
4. Tian, K. et al. (2023). *Just Ask for Calibration: Strategies for Eliciting Calibrated Confidence Scores from Language Models Fine-Tuned with Human Feedback*. EMNLP 2023. https://aclanthology.org/2023.emnlp-main.330/
5. OWASP GenAI Security Project. *Top 10 for LLM Applications (2025)*. https://genai.owasp.org/llm-top-10/
6. OWASP GenAI Security Project. *Top 10 for Agentic Applications* (edición 2026). https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/
7. Bohner, S. A., Arnold, R. S. (1996). *Software Change Impact Analysis*. IEEE Computer Society Press.

---

El registro del uso de IA en el proyecto está en [`prompts.md`](./prompts.md).
