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

## 2026-11-30 · Ficha "poner" = tablón

**Decisión:** en modo Íconos la ficha café siempre pone un tablón (sirve de puente sobre el agua y de piso).
El AST ya soporta cualquier bloque (`place` con `block`); elegir el bloque llegará con el modo Bloques.
**Motivo:** una ficha con un solo efecto es más clara a los 5–6 años, y el Mundo 3 solo necesita puentes.

## 2026-11-30 · Modo creativo v1

**Decisión:** una sola creación, guardada automáticamente en el dispositivo; cuadrícula fija de 8×8;
pintar tocando o arrastrando el dedo; Cubi e ítems solo sobre piso; los comandos se desbloquean al haber
jugado al menos un nivel del mundo que los enseña. Guardar varias creaciones con miniatura queda para después.
**Motivo:** lo mínimo útil para jugar libre sin agregar gestión de archivos.

## 2026-11-30 · Minijuego *Receta* adelantado

**Decisión:** el minijuego *Receta* (Mundo 1, listado en la Fase 3) se hizo junto con *Patrones* y *¿Qué falló?*.
**Motivo:** los tres usan el mismo motor de actividades del Módulo 0; hacerlos juntos fue más simple.

## 2026-11-30 · Un solo store guardado, con perfiles

**Decisión:** todo lo que se guarda vive en una sola clave `cubocodigo:save` (`SaveData` versión 1): perfiles
(hasta 3, avatar = Cubi de un color), progreso por perfil (niveles, minijuegos `mg-*` y estaciones `m0-*`),
estado de la isla, creación del modo creativo, ajustes y sesión. Al abrir por primera vez se migra el progreso
de las claves anteriores (`levels`, `module0`, `creative`, `audio`) a "Jugador 1" y se borran. Todo dato que
entra (guardado viejo o respaldo importado) pasa por `parseSave`, que descarta lo inválido.
Los perfiles se crean desde el área de padres; en Inicio el niño solo elige "¿Quién juega?".
**Motivo:** respaldo/importación de un solo archivo, migraciones en un lugar, y el niño no puede crear
perfiles por accidente.

## 2026-11-30 · Desbloqueo de mundos

**Decisión:** el Mundo 1 se abre al terminar la estación final del Módulo 0 (o si un adulto marca "omitir
Módulo 0"); cada mundo siguiente se abre cuando todos los niveles no-desafío del anterior tienen al menos una
estrella. Un mundo donde ya hay progreso nunca se vuelve a cerrar. El bloqueo es del mapa (las URL directas
siguen funcionando: un niño no las escribe). "Jugar" lleva a la isla mientras el Módulo 0 no esté hecho y
al mapa después.
**Motivo:** desbloqueo secuencial sin trabas: el desafío es opcional y nunca se pierde progreso.

## 2026-11-30 · Puerta y área de padres

**Decisión:** candado discreto (esquina de Inicio y pantalla de batería) → mantener 2 s → multiplicación de
6–9 × 6–9 escrita, sin narración. La puerta abierta dura 15 min solo en memoria (recargar la pide otra vez).
Área en tres páginas: Progreso, Ajustes, Cómo acompañar. Los modos Bloques/Puente/Java aparecen como
"próximamente". Las confirmaciones (borrar, reiniciar, importar) son en la misma página, sin `confirm()`.
**Motivo:** lo pedido en `04-UX-DESIGN.md`; no trivial para un niño de 5–6 años que aún no multiplica.

## 2026-11-30 · Límite de sesión

**Decisión:** se cuenta solo el tiempo con la pantalla visible (pulso cada 15 s, máx. 1 min por pulso);
una pausa de más de 30 min empieza una sesión nueva. Al cumplirse el límite, la pantalla "¡Cubi necesita
recargar batería!" queda guardada (recargar no la quita) hasta que un adulto pasa la puerta. El área de
padres nunca se bloquea.
**Motivo:** que cerrar y abrir la app no sirva para saltarse el límite, y que una tablet olvidada no cuente.

## 2026-11-30 · Offline con service worker propio (no Serwist)

**Decisión:** en vez de Serwist se usa un service worker propio pequeño (`scripts/sw-template.js`), que
`scripts/build-sw.ts` genera en `public/sw.js` antes de `next build` con la lista de todas las páginas
(`src/content/routes.ts`) y una versión por deploy. Al instalarse precarga cada página y los archivos
`/_next/static` que esas páginas usan (y las fuentes del CSS). Páginas: red primero con respaldo en caché;
estáticos: caché primero; payloads RSC: solo red (si fallan, Next carga la página completa desde la caché).
Solo en producción. Manifest en `src/app/manifest.ts`, íconos originales en `public/icons`.
**Motivo:** `@serwist/turbopack` depende de opciones de ruta (`dynamic`, `revalidate`) incompatibles con
`cacheComponents`, y `@serwist/next` requiere webpack. El SW propio no agrega dependencias, no hace llamadas
externas y se prueba en e2e (modo sin conexión).

## 2026-11-30 · Narración MP3 pregenerada pasa a la Fase 5

> Reemplazada el 2026-12-01 (ver "Voz grabada de Cubi"): el dueño pidió voces menos robóticas.

## 2026-12-01 · Llegar a la meta gana, aunque sobren fichas

**Decisión:** el programa se detiene con éxito en cuanto se cumplen todas las metas del nivel
(`RunOptions.stopWhen`); las fichas que sobran no se ejecutan y solo restan estrellas. El nivel 2-9
("arregla el número") ahora empieza con *repetir ×3* (le falta un paso) en vez de ×5 (sobraban).
**Motivo:** en la prueba con el niño, en el nivel 3-3 Cubi llegaba a la bandera pero una ficha "avanzar" de
más chocaba con la piedra y el nivel no se daba por ganado. A los 5–6 años llegar a la meta tiene que contar.

## 2026-12-01 · Voz grabada de Cubi (Piper, local)

**Decisión:** `npm run audio` (se corre en el computador de desarrollo, no en el juego) graba todas las frases
(`src/content/narration.ts`) con **Piper**, un motor de voz neuronal de código abierto que corre local, y una
voz en español (por defecto `es_MX-claude-high`, configurable con `PIPER_VOICE`). Sube el tono ~18 % para que
Cubi suene más infantil y amigable, y guarda MP3 pequeños en `public/audio/<clave>.mp3` + `manifest.json`
(clave = hash FNV-1a del texto). El juego reproduce el MP3 si existe y si no usa `speechSynthesis` (con tono
más alto). El service worker los guarda para jugar sin conexión. En el área de padres se puede volver a la
voz del dispositivo.
**Motivo:** las voces del sistema suenan robóticas; un servicio de voz en línea rompería la regla de cero
llamadas externas. Generar una vez y servir archivos propios mantiene la privacidad y funciona offline.
El script descarga Piper (GitHub, rhasspy/piper) y la voz (Hugging Face) solo en el computador de desarrollo.
