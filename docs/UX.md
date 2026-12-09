# Diseño y experiencia de usuario

Detalle de la sección [1.3 de `readme.md`](../readme.md#13-diseño-y-experiencia-de-usuario), que conserva las tres pantallas en SVG y el recorrido de demostración. Aquí están el estado de la web y los wireframes en texto, tal como estaban en el README.

## Estado de la web en la Entrega 3

**Estado de la web en la Entrega 3.** Los wireframes se mantienen como referencia visual y de textos de la web. La web ya cubre las tres pantallas:

| Pieza | Estado |
|---|---|
| Andamiaje web: Tailwind con los colores de los wireframes, rutas, cliente tipado de la API, puerta de accesibilidad `test:a11y` | Fusionado (DIS-58, PR #53) |
| Pantalla 1 — tarjetas de los proyectos de muestra desde `data/sample-projects.ts`, aviso de API caída y pantalla de error | Fusionado (DIS-60, PR #54) |
| Pantalla 2 — pregunta, preguntas sugeridas (las *golden*), afirmaciones tipadas con distintivos de tipo y de verificación, evidencia desplegable, panel de uso (confianza, tokens, coste, latencia, ahorro y caché), estados `UNKNOWN` y avisos de `429` y de error | Fusionado (DIS-65, PR #56; DIS-66, PR #57) |
| Pantalla 3 — impacto: campo «Cambio», «Saltos del grafo», informe por secciones con la etiqueta de origen `[grafo]`/`[git]` de cada elemento, riesgo con su justificación, estado `unknown` y avisos de error (sin panel de tokens y coste: `/impact` no llama al modelo) | Fusionado (DIS-14, PR #98); la CLI `impact` (DIS-90) y la ruta `POST /impact` (DIS-95) ya existían |

Con `npm run up` (web en http://localhost:5173), los pasos 1 a 4 y el 6 del recorrido de abajo se hacen en el navegador (el 4, impacto, en la Pantalla 3; el 6, con la tarjeta `task-api`). [`docs/DEMO.md`](DEMO.md) ejecuta los siete pasos por la CLI (del 1 al 5 contra `acme-shop`, el 6 contra `task-api` y el 7 con `drift`), con la salida real de cada uno, y recorre las tres pantallas en [Recorrido por la web](DEMO.md#recorrido-por-la-web).

## Las tres pantallas

El principio de diseño es que **la fiabilidad y el coste sean legibles en la propia respuesta**, no un detalle escondido en un log.

*Los wireframes son de la Entrega 1 y sus cifras son ilustrativas* (número de aristas, tokens, riesgo, PR citadas): no coinciden con la semilla real. Lo que imprime de verdad cada paso está en [`docs/DEMO.md`](DEMO.md).

**Pantalla 1 — Selección de proyecto**

![Pantalla 1 — Selección de proyecto](../images/pantalla-1-seleccion.svg)

```text
┌──────────────────────────────────────────────────────────────────┐
│  CODEMIND                                                        │
├──────────────────────────────────────────────────────────────────┤
│  Elige un proyecto para explorar:                                │
│                                                                  │
│  ┌────────────────────────────┐  ┌────────────────────────────┐  │
│  │ acme-shop                  │  │ task-api                   │  │
│  │ PHP 8.2 / Laravel 11       │  │ TypeScript / Fastify       │  │
│  │ 47 ficheros · 312 símb.    │  │ 38 ficheros · 264 símb.    │  │
│  │ 1 840 aristas · 62 commits │  │ 2 110 aristas · 51 commits │  │
│  │ [ok] indexado · listo      │  │ [ok] indexado · listo      │  │
│  └────────────────────────────┘  └────────────────────────────┘  │
│                                                                  │
│  + Indexar mi propio repositorio                                 │
└──────────────────────────────────────────────────────────────────┘
```

**Pantalla 2 — Consulta**

![Pantalla 2 — Consulta con evidencia verificada](../images/pantalla-2-consulta.svg)

```text
┌───────────────────────────────────────────────────────────────────┐
│  <- acme-shop    PHP/Laravel  ·  1 840 aristas  ·  (recargar)     │
├───────────────────────────────────────────────────────────────────┤
│  ¿Cómo se calcula el precio final de un pedido?          [->]     │
│                                                                   │
│  Prueba:  · ¿Cómo se validan los cupones?                         │
│           · ¿Qué hace OrderObserver?                              │
│           · ¿Por qué existe el campo legacy_ref?                  │
├───────────────────────────────────────────────────────────────────┤
│  RESPUESTA                                                        │
│                                                                   │
│  El precio final se calcula en PriceCalculator::compute().        │
│                                                                   │
│  1. Se obtiene el precio base del artículo.         [verificado]  │
│  2. Se aplica el descuento del cliente.             [verificado]  │
│  3. Se calculan los impuestos sobre el subtotal.    [verificado]  │
│                                                                   │
│  (!) El orden descuento-antes-de-impuestos no está documentado.   │
│      Se deduce del test y del PR #381.                [INFERIDO]  │
│                                                                   │
│  EVIDENCIA                                                        │
│  > app/Services/PriceCalculator.php:42-58    entailed             │
│  > tests/Unit/PricingTest.php:91-104         entailed             │
│  > PR #381                                   entailed             │
│                                                                   │
│  Confianza 0.71                                                   │
│  4 812 tokens · $0.014 · 2.1 s · ahorro 88 % vs contexto          │
│  bruto (41 200 tokens)                              [caché: sí]  │
└───────────────────────────────────────────────────────────────────┘
```

El valor de confianza que aparece al pie de la respuesta **no lo autoinforma el modelo**: se calcula a partir de señales del grafo y del verificador, y se presenta como indicador ordinal, no como probabilidad. El cálculo está en [3.2](../readme.md#32-descripción-de-entidades-principales).

**Pantalla 3 — Impacto**

![Pantalla 3 — Análisis de impacto](../images/pantalla-3-impacto.svg)

```text
┌───────────────────────────────────────────────────────────────┐
│  IMPACTO DE: "cambiar el cálculo de descuentos"               │
├───────────────────────────────────────────────────────────────┤
│  DIRECTO       PriceCalculator · DiscountService     [grafo]  │
│  INDIRECTO     OrderService · OrdersController       [grafo]  │
│  TESTS         PricingTest · OrderPricingTest        [grafo]  │
│  DOCUMENTACIÓN docs/pricing.md   (!) desactualizada           │
│  HISTORIAL     PR #381 · PR #402 (co-cambian 80 %)   [git]    │
│                                                               │
│  RIESGO  MEDIO                                                │
│  4 ficheros afectados, 2 tests que cubren el cambio,          │
│  1 documento desalineado desde el commit a3f9c21.             │
│                                                               │
│  3 140 tokens · $0.009                                        │
└───────────────────────────────────────────────────────────────┘
```

Cada elemento del informe de impacto indica su **origen**: `[grafo]` para lo derivado del análisis determinista, `[git]` para la señal histórica de co-cambio. Mezclarlos sin distinguir haría el informe imposible de calibrar — quien lo lee no sabría cuánto confiar en cada línea y acabaría desconfiando de todas.
