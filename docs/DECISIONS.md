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

## 2026-11-30 · Dibujos de las tarjetas del Módulo 0 con emojis del sistema

**Decisión:** los pictogramas de las tarjetas (acciones, comida, clima…) son emojis del sistema; Cubi, la isla,
los bloques, gemas y cofres siguen siendo SVG propios.
**Motivo:** son decenas de dibujos y el emoji los da reconocibles sin descargar nada (los dibuja el
dispositivo). No son personajes de terceros. Si más adelante se quiere un estilo 100% uniforme, se pueden
reemplazar uno a uno en `src/content/module0/pictures.ts` sin tocar las actividades.

## 2026-11-30 · Tocar en vez de arrastrar en el Módulo 0

**Decisión:** las actividades se juegan tocando (tocar tarjeta → va al siguiente espacio; tocar algo puesto →
vuelve). Para elegir, se toca (y se escucha) y se confirma con "¡Listo!".
**Motivo:** a los 5 años tocar es más confiable que arrastrar en tablet, y separar "escuchar" de "decidir"
permite explorar las opciones sin equivocarse. El arrastre con dnd-kit queda para el editor de íconos (2B).

## 2026-11-30 · Revelado tras 2 intentos = modo pista

**Decisión:** después de 2 errores, la actividad se reinicia con la siguiente acción correcta iluminada, y el
niño la repite tocándola.
**Motivo:** cumple "la respuesta se muestra y el niño la repite" sin animaciones distintas por tipo, y el niño
sigue haciendo la acción él mismo.

## 2026-11-30 · Progreso del Módulo 0 guardado desde ya

**Decisión:** un store Zustand mínimo con `persist` (`cubocodigo:module0`) guarda estaciones completadas y
etapas ya animadas; otro guarda el silencio.
**Motivo:** sin esto, recargar la página borraría la isla y frustraría al niño. La Fase 3 lo integrará al
`SaveData` versionado con perfiles.

## 2026-11-30 · Estaciones abiertas, con la siguiente recomendada

**Decisión:** todas las estaciones se pueden tocar; la siguiente recomendada brilla. El gran final también
abre, pero Cubi avisa que conviene terminar antes las otras. El portal, una vez abierto, solo anuncia que
"muy pronto" lleva al Mundo 1 (Fase 2B).
**Motivo:** el currículo recomienda el orden pero dice que no es bloqueante.

## 2026-11-30 · Sin librería de animación por ahora

**Decisión:** las animaciones de la isla y de Cubi son CSS (`@keyframes`) y respetan `prefers-reduced-motion`.
Motion se agregará en la Fase 2B para el mundo en cuadrícula.
**Motivo:** no sumar una dependencia que todavía no se necesita.

## 2026-11-30 · Fichas: arrastrar **y** tocar

**Decisión:** en el editor de íconos una ficha se puede arrastrar (dnd-kit) o simplemente tocar para agregarla
al final. Reordenar y borrar (papelera) se hacen arrastrando; hay además un botón 🧹 "borrar todo".
**Motivo:** arrastrar es lo pedido y enseña a "construir" el programa, pero a los 5 años no siempre sale; tocar
evita la frustración. La activación del arrastre exige mover 6 px, así un toque nunca se confunde con arrastre.

## 2026-11-30 · Animación del mundo con CSS (sin Motion)

**Decisión:** Cubi se desliza entre casillas con transiciones CSS cuya duración sigue la velocidad elegida;
las reacciones (choque, mareo, agua, celebración) son `@keyframes`.
**Motivo:** alcanza para movimientos en cuadrícula y evita una dependencia más. Se reevaluará si los mundos
siguientes necesitan animaciones más complejas.

## 2026-11-30 · Dirección de Cubi visible

**Decisión:** una flecha amarilla junto a Cubi indica hacia dónde mira y gira con él.
**Motivo:** Cubi se ve de frente; sin la flecha, "girar a la izquierda/derecha" no se entiende.

## 2026-11-30 · Reglas de la pantalla de juego

**Decisión:**
- Máximo de fichas por nivel = `stars.two + 4` (mínimo 6).
- Todos los niveles se pueden abrir; el siguiente sin completar brilla (igual que en el Módulo 0).
- La pista 3 pone la primera ficha correcta solo si el programa está vacío; si no, resalta la ficha útil.
- Editar el programa después de ejecutar devuelve el mundo a su estado inicial.
- Resultados por nivel en un store local (`cubocodigo:levels`) hasta la Fase 3.
**Motivo:** las opciones más simples que respetan "el niño nunca pierde" y no adelantan la Fase 3.

## 2026-11-30 · Mundo 2 adelantado

**Decisión:** el dueño pidió más contenido y eligió el Mundo 2 "El Bosque" (bucles) antes que la Fase 3.
Se implementa la parte de bucles de la Fase 4; el Mundo 3, los minijuegos y el modo creativo siguen pendientes.

## 2026-11-30 · Cómo se arma un "repetir" en modo Íconos

**Decisión:** el bloque repetir es un contenedor. Al tocar una ficha, esta entra al contenedor destacado
(el programa principal o el último repetir agregado); ✓ cierra el bloque y vuelve al contenedor de afuera.
También se puede arrastrar a cualquier bloque. El número se cambia tocándolo (2→3→4→5→2). Anidamiento
máximo: un repetir dentro de otro.
**Motivo:** tocar sigue siendo la vía principal para un niño de 5–6 años; el bloque destacado deja claro
"dónde va lo que toco".
