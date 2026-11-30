# Decisiones

Registro de decisiones no cubiertas por los docs. Formato: fecha · decisión · motivo.

## 2026-11-30 · Nunito autohospedada desde `@fontsource-variable/nunito` con `next/font/local`

**Decisión:** en vez de `next/font/google`, se carga el archivo `woff2` del paquete npm `@fontsource-variable/nunito`
mediante `next/font/local`.
**Motivo:** el resultado es el mismo (fuente autohospedada, sin requests en runtime), pero además el build no
depende de descargar desde Google Fonts, así funciona en CI/entornos sin acceso a esos dominios.

## 2026-11-30 · CSP estática con `'unsafe-inline'` en `script-src` y `style-src`

**Decisión:** la CSP se define en `next.config.ts` (sin nonces). Todo se restringe a `'self'`; solo se permite
`'unsafe-inline'` para scripts y estilos.
**Motivo:** Next.js inyecta scripts inline de arranque; usar nonces obliga a render dinámico en cada request y
desactiva el prerender estático (más lento y sin caché CDN). Como la app no carga contenido de terceros ni
usuarios externos, el riesgo práctico es bajo y lo importante del no negociable —cero orígenes externos— se
cumple. Revisable más adelante con SRI experimental de Next.js.

## 2026-11-30 · Narración mínima en la Fase 0

**Decisión:** se agrega `src/lib/audio/speak.ts` (una sola función, cancela la narración anterior) y
`voice.ts` (elige voz es-CL → es-419/MX/US → es-ES).
**Motivo:** la definición de "terminado" exige audio para todo texto del niño, y la portada ya tiene texto.
El módulo de audio completo (cola, efectos, MP3) sigue en la Fase 2A.

## 2026-11-30 · `@types/node` 22

**Decisión:** se usa `@types/node@^22` en vez del `^20` que genera `create-next-app`.
**Motivo:** Vitest 5 exige `@types/node` ≥ 22 como peer; además coincide con Node 22 en CI.

## 2026-11-30 · Leyenda de tiles del mundo

**Decisión:** una letra por casilla: `G` pasto, `D` tierra, `A` arena, `P` tablón (puente), `H` casa (piso que
cuenta como "en casa"), `S` piedra, `T` árbol, `O` tronco (sólidos), `W` agua. La bandera no es un tile: se
dibuja desde la meta `reach`.
**Motivo:** el esquema de nivel pide `tiles` como strings con leyenda en `world.ts`; esta es la más corta que
cubre los bloques de `04-UX-DESIGN.md`.

## 2026-11-30 · Reglas del intérprete no especificadas

**Decisión:**
- `recoger` toma el ítem de la casilla donde está Cubi (no la de adelante).
- `picar` convierte el bloque sólido de adelante en pasto; `poner` actúa sobre la casilla de adelante
  (piso o agua; tablón sobre agua = puente; gema/manzana se ponen como ítem).
- El borde del mapa cuenta como "hay bloque" en la condición `isBlockAhead`.
- Cada instrucción, incluidas las de control (`repetir`, `si`, `mientras`, llamadas), produce un paso
  observable; todas cuentan para el límite de 500 pasos, así un `mientras` vacío infinito también se corta.
- Al fallar, el intérprete emite un último paso con el error; al caer al agua, ese paso muestra a Cubi en el agua.
**Motivo:** son las reglas más simples que permiten animar cada paso y que el niño nunca vea un cuelgue.

## 2026-11-30 · Variables y funciones en el Java generado

**Decisión:** una variable usada solo en `main` se declara en línea (`int gemas = 0;`) si su primer uso es una
asignación de primer nivel; si no, se declara al inicio de `main`. Si una función la usa, pasa a ser campo
`static int`. Las funciones son `static void nombre()` y los nombres se convierten a lowerCamelCase sin tildes.
**Motivo:** que el Java generado sea siempre válido y lo más parecido a como lo escribiría una persona.

## 2026-11-30 · `tsx` para scripts

**Decisión:** `scripts/validate-content.ts` corre con `tsx` (dependencia de desarrollo).
**Motivo:** respeta los alias `@/` de `tsconfig` sin configuración extra.

## 2026-11-30 · Diseño de los niveles 1-7 a 1-★

**Decisión:** las cuadrículas se diseñaron para que el óptimo del currículo sea el mínimo real; un test con
búsqueda en anchura (BFS) lo verifica para cada nivel.
**Motivo:** que 3 estrellas signifique de verdad "solución óptima".
