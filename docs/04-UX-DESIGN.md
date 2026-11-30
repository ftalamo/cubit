# 04 — UX y diseño

## Principios para un niño de 5 años

- **Sin depender de leer.** Cada botón: ícono grande + narración al tocarlo (o al mantener). Texto solo de apoyo.
- **Objetivos táctiles ≥ 64 px**, separados ≥ 12 px. Arrastrar con tolerancia generosa (snap al soltar cerca).
- **Pocas opciones por pantalla** (máx. 5–6 fichas en la toolbox).
- **Orientación horizontal** en tablet; layout responsivo para desktop. Mostrar "gira la tablet" en vertical.
- **Sin menús anidados.** Navegación: Inicio → Mapa → Mundo → Nivel. Botón "casa" siempre visible.
- **Retroalimentación inmediata**: cada acción hace un sonido suave y una micro-animación.
- **Nada de texto de error rojo.** Errores = Cubi hace una animación graciosa + voz amable + pista.

## Módulo 0 "Terraformación"

- La isla flotante ocupa la pantalla; las 8 estaciones son puntos brillantes sobre ella. Al completar una,
  animación de 3–4 s: brotan bloques (tierra, árboles, agua…) con sonido mágico y Cubi celebrando.
- Actividades a pantalla completa, máximo 4 elementos manipulables a la vez, tarjetas grandes con dibujos.
- Al terminar cada estación, Cubi dice su **frase-concepto** y la "pega" en el Libro de Cubi.
- En el Mundo 1 en adelante, cuando aparece un concepto ya visto, Cubi repite su frase-concepto
  ("¿Te acuerdas? Primero esto, después esto otro") como puente entre la idea y el código.

**Actividades desenchufadas** (en la guía de padres, una por estación):
0.1 jugar a "papá robot" (el niño da órdenes exactas) · 0.2 ordenar fotos de la rutina de la mañana ·
0.3 hacer patrones con legos o palmas · 0.4 "si está rojo, nos detenemos" en la calle ·
0.5 interruptores de la casa: ¿qué enciende cada uno? · 0.6 seguir una receta "con error" y encontrarlo ·
0.7 construir una torre de legos por partes · 0.8 cajas con etiqueta para ordenar juguetes y contar.

## Pantalla de juego (layout tablet horizontal)

```
┌──────────────────────────────────────────────────────────────┐
│ 🏠   Mundo 1 · Nivel 3        ⭐⭐☆        💡 Pista    🔊     │
├───────────────────────────────┬──────────────────────────────┤
│                               │  PROGRAMA DE CUBI            │
│      MUNDO (cuadrícula)       │  [→][→][↻][→]  ← fichas      │
│      Cubi + metas + ítems     │                              │
│                               │  ▶ Ejecutar  ⏭ Paso  ↺ Reiniciar│
├───────────────────────────────┴──────────────────────────────┤
│ TOOLBOX:   [ → avanzar ]  [ ↺ izq ]  [ ↻ der ]  [ ✋ recoger ] │
└──────────────────────────────────────────────────────────────┘
```

- En modo Puente, el panel de programa se divide: bloques arriba / Java abajo, con la línea activa resaltada.
- Durante la ejecución, la ficha/bloque/línea activa se ilumina y Cubi se mueve en sincronía.

## Dirección de arte (100% original)

- Estética **voxel / pixel-art de bloques genérica**: cubos con caras planas, paleta cálida y saturada,
  bordes oscuros suaves. Vista **cenital con leve perspectiva** (tiles cuadrados con "cara frontal" visible).
- **Cubi**: robot-cubo pequeño, color turquesa, pantalla-cara con ojos expresivos (feliz, pensando, mareado,
  celebrando), antena con luz. Diseño propio; nada que recuerde a personajes existentes.
- Bloques: pasto, tierra, piedra, madera, tablón, agua (animada), arena, gema, manzana, bandera-meta, casa.
- Sprites como **componentes SVG** (rects en rejilla 16×16) generados en código → sin assets externos.
- Tipografía: una sans redondeada legible y gratuita (p.ej. Nunito vía `next/font`, autohospedada).
- Prohibido: nombre, logo, fuentes, texturas, sonidos o criaturas de Minecraft u otros juegos.

## Íconos de comandos (modo Íconos)

| Comando | Ícono | Color de ficha | Narración |
|---|---|---|---|
| avanzar | flecha recta ↑ | verde | "Avanzar" |
| girar izquierda | flecha curva ↺ | azul | "Girar a la izquierda" |
| girar derecha | flecha curva ↻ | azul | "Girar a la derecha" |
| recoger | mano | amarillo | "Recoger" |
| picar | pico | naranja | "Picar" |
| poner bloque | cubo + | café | "Poner bloque" |
| repetir ×N | flechas circulares + número grande (toque para cambiar 2–5 con puntos ●●●) | morado | "Repetir tres veces" |
| si… | signo de pregunta + ícono de condición | rosado | "Si hay agua…" |

Izquierda/derecha: las flechas giran desde la perspectiva de Cubi (el niño aún confunde izquierda/derecha;
la animación de giro previo al soltar la ficha ayuda).

## Audio

- **Narración**: `speechSynthesis` con voz española (preferir `es-CL` → `es-419`/`es-MX` → `es-ES`),
  velocidad 0.9. Cola única: una narración nueva cancela la anterior.
- Toda cadena narrable vive en `src/content` con un `id`; Fase 3 agrega un script que pregenera MP3
  (en el equipo del desarrollador, fuera de la app) y la app prefiere el MP3 si existe.
- **Efectos**: sintetizados con Web Audio (pop al soltar ficha, paso, recoger, éxito, "boing" al chocar).
- Botón global de silencio. Los efectos nunca se superponen a la narración a volumen alto.

## Recompensas y motivación

- Estrellas por nivel (1–3). Celebración corta (confeti de cubitos + Cubi bailando + voz).
- **Colección**: cada mundo desbloquea un bloque/ítem para el modo creativo y un "sombrero" para Cubi.
- Mapa de mundos que se "construye" visualmente a medida que avanza.
- Sin puntajes comparativos, sin rachas que generen ansiedad, sin notificaciones push.

## Puerta de padres y área de padres

- **Puerta**: botón discreto (candado pequeño en la esquina de Inicio) → mantener presionado 2 s →
  pregunta aritmética aleatoria de adulto (p.ej. "¿Cuánto es 7 × 8?") escrita, sin narración.
- **Área de padres**:
  - Progreso por mundo y nivel (estrellas, bloques usados, fecha), conceptos dominados.
  - Elegir/forzar modo de representación (Íconos, Bloques, Puente, Java).
  - Límite de sesión (10/15/20/30 min/sin límite) → al cumplirse: pantalla "¡Cubi necesita recargar
    batería! 🔋" con cierre amable; reabrir requiere la puerta de padres.
  - Voz (selección y velocidad), sonidos, perfiles (hasta 3), reiniciar progreso, exportar/importar respaldo.
  - Breve guía "Cómo acompañar": qué preguntar en cada mundo ("¿Qué crees que va a hacer Cubi?").

## Accesibilidad

- Contraste AA, foco visible, `aria-label` en todos los botones de ícono.
- No depender solo del color: cada tipo de ficha tiene ícono distinto.
- Respetar `prefers-reduced-motion` (animaciones simplificadas).
