# 02 — Currículo

## Estructura

```
Módulo 0 "Terraformación" (conceptos sin código, 8 estaciones)  ← primero
   ↓ portal
Mapa de Mundos
 └─ Mundo (1 concepto nuevo)  ×8
     ├─ Niveles de puzzle (8–12)   ← núcleo
     ├─ Nivel desafío (opcional)   ← más difícil, 3 estrellas extra
     ├─ Minijuego del mundo        ← refuerza el concepto sin programar
     └─ Desbloqueo creativo        ← nuevo bloque/ítem para el modo creativo
```

Personaje guía: **Cubi**, un pequeño robot-cubo original (ver `04-UX-DESIGN.md`). El niño "programa a Cubi".

## Módulo 0 — "Terraformación" (conceptos agnósticos, sin código)

**Propósito:** antes de programar, que el niño entienda *las ideas* de la programación con manipulación
directa, sin editor, sin íconos de comandos y sin ninguna sintaxis. Nada de este módulo menciona Java ni
ningún lenguaje: son conceptos universales.

**Historia:** Cubi aterriza en una **isla flotante vacía** (solo un cubo de piedra gris). Cada estación que el
niño completa **terraforma** una parte de la isla: aparece tierra, árboles, un río, una casa… La isla misma es
el mapa y la barra de progreso. Al completarla, se abre el portal al Mundo 1.

**Formato:** 8 estaciones × 3–4 actividades cortas (1–2 min c/u), todo narrado, sin fallar nunca.
Cada estación cierra con una **frase-concepto** que Cubi repite siempre igual (el niño la aprende de memoria y
después se reutiliza en los mundos siguientes como "ancla").

| # | Estación | Concepto (agnóstico) | Frase-concepto de Cubi | Actividades (tipo de actividad) | La isla gana… | Se usa después en |
|---|---|---|---|---|---|---|
| 0.1 | La Orden | **Instrucción**: la máquina hace *exactamente* lo que le dices | "Hago exactamente lo que me dices, ¡ni más ni menos!" | *Simón dice*: el niño toca órdenes y Cubi las cumple al pie de la letra, incluso las graciosas (`tap-command`); elegir la orden correcta para que Cubi llegue a una flor (`choose-one`) | Tierra y pasto | Todos los mundos |
| 0.2 | El Orden | **Secuencia / algoritmo**: el orden importa | "Primero esto, después esto otro." | Ordenar tarjetas: plantar un árbol (cavar → semilla → tapar → regar), vestirse, hacer un sándwich (`order-cards`); ver qué pasa con el orden incorrecto (animación absurda) | Árboles | Mundo 1 |
| 0.3 | El Patrón | **Patrones y repetición** | "Si se repite, lo digo una vez y cuántas veces." | Completar filas de bloques que se repiten (`pattern-complete`); ritmo de sonidos por repetir (`pattern-sound`); contar cuántas veces se repite algo (`count-repeat`) | Camino y cerca | Mundo 2 (bucles) |
| 0.4 | El Cruce | **Condiciones / decisiones** | "Si pasa esto, hago esto; si no, hago lo otro." | Clasificar según una regla: si es agua → bote, si es tierra → caminar (`sort-by-rule`); semáforo de Cubi (`if-else-choice`) | Río y puente | Mundo 4 |
| 0.5 | La Palanca | **Eventos / causa y efecto** | "Cuando pase esto, ¡yo reacciono!" | Tocar palancas/botones y descubrir qué activan (`cause-effect`); unir "cuando…" con "entonces…" (`match-pairs`) | Molino y faroles | Modo creativo, Mundo 7 |
| 0.6 | El Arreglo | **Depuración** | "Si algo sale mal, busco el paso equivocado y lo arreglo." | Ver una animación de una receta que falla y tocar el paso malo (`find-the-bug`); cambiar una tarjeta para arreglarla (`fix-sequence`) | Casa reparada | Mundo 3 |
| 0.7 | La Receta | **Descomposición + abstracción** (partes y recetas con nombre) | "Algo grande se hace en partes, y a cada parte le pongo un nombre." | Armar una casa por partes: piso → paredes → techo (`build-parts`); agrupar pasos en un "botón mágico" con dibujo, y usarlo 2 veces (`name-a-recipe`) | Aldea con casas | Mundo 5 (funciones) |
| 0.8 | El Cofre | **Datos / variables** | "Guardo cosas en cajitas con nombre, y puedo mirar y cambiar lo que hay." | Guardar gemas en cajas con dibujo-etiqueta y responder "¿cuántas hay en la caja roja?" (`label-boxes`); sumar 1 cada vez que Cubi recoge algo (`counter`) | Cofre y almacén | Mundo 6 |
| 0.★ | Gran Terraformación | **Repaso integrador** | Cubi repite las 8 frases | Mini-aventura de 5 pasos que mezcla todos los conceptos; celebración grande; portal al Mundo 1 | Isla completa + portal | — |

**Reglas del Módulo 0:**
- **Ningún** ícono de comando, bloque ni texto de código. Se manipulan objetos del mundo (tarjetas, bloques,
  cajas, palancas).
- Cada actividad tiene **respuesta verificable** en sus datos (`answer`) y test automático.
- Siempre se puede seguir: tras 2 intentos fallidos la respuesta se muestra animada y el niño la repite.
- Las 8 frases-concepto quedan en un "Libro de Cubi" (galería con audio) accesible desde la isla.
- Recomendado jugarlo completo antes del Mundo 1, pero no es bloqueante si el área de padres lo omite.
- Cada estación tiene una **actividad "desenchufada"** sugerida para padres (ver `04-UX-DESIGN.md`).

## Mundos

| # | Mundo | Concepto | Comandos nuevos | Java equivalente (aparece en modo Puente/Java) | Minijuego |
|---|---|---|---|---|---|
| 1 | La Pradera | **Secuencias** | avanzar, girar izq/der, recoger | `cubi.avanzar();` `cubi.girarIzquierda();` `cubi.recoger();` | *Receta*: ordenar 3–4 dibujos de una acción (plantar → regar → crecer) |
| 2 | El Bosque | **Bucles** (repetir N) | repetir ×N | `for (int i = 0; i < 3; i++) { … }` | *Patrones*: completar la fila de bloques que se repite |
| 3 | La Mina | **Depuración** + acciones sobre bloques | picar, poner bloque | `cubi.picar();` `cubi.poner(Bloque.PIEDRA);` | *¿Qué falló?*: ver una animación y tocar el paso equivocado |
| 4 | El Río | **Condicionales** | si / si no (hay agua, hay bloque, hay gema) | `if (cubi.hayAgua()) { … } else { … }` | *Clasificador*: ¿va a la izquierda o derecha según una regla? |
| 5 | La Aldea | **Funciones** | crear "mi bloque" (secuencia con nombre/ícono) | `void construirPuente() { … }` | *Recetas guardadas*: reutilizar una receta en 3 situaciones |
| 6 | La Fábrica | **Variables y números** | contador, sumar 1, comparar | `int gemas = 0; gemas++; if (gemas == 3)` | *Contar y decidir* |
| 7 | La Noche | **Bucle mientras** + condiciones combinadas | repetir mientras, y / no | `while (!cubi.enCasa()) { … }` | *Llega antes del amanecer* |
| 8 | El Taller | **Objetos y clases (intro)** + Java escrito | crear bloque/criatura con propiedades y acciones | `class BloqueLava extends Bloque { … }` | *Mi primer mod*: diseñar un bloque y usarlo en creativo |

Módulo 0: sin modo de representación (manipulación directa). Mundos 1–3: pensados para modo **Íconos**. Mundos 4–5: **Bloques**. Mundos 6–7: **Puente**. Mundo 8: **Java**.
Cualquier mundo se puede jugar en un modo "superior" si ya está desbloqueado.

## Vocabulario Java progresivo

- Modo Puente: métodos en español (`cubi.avanzar()`), palabras clave reales de Java (`for`, `if`, `while`,
  `int`, `void`, `class`).
- Modo Java: interruptor "nombres en inglés" (`cubi.moveForward()`, `cubi.turnLeft()`, `cubi.isWater()`)
  para acercarlo al Java del mundo real. Ambos idiomas mapean al mismo AST.

## Diseño de un nivel (reglas)

- Cuadrícula pequeña: 5×5 a 8×8 en Mundos 1–3; hasta 10×10 después.
- **Toolbox mínima**: solo los comandos que el nivel necesita (+1 distractor desde el nivel 5 de cada mundo).
- Meta clara y visual: llegar a la bandera, recoger N gemas, construir un puente, etc.
- Estrellas: 1 = resuelto; 2 = resuelto con ≤ X bloques; 3 = solución óptima (`stars.three`).
- Narración obligatoria: `intro`, `hint1`, `hint2`, `hint3`, `success`.
- `solution` (AST) obligatoria; el test la ejecuta y verifica que cumple las metas.
- Primer nivel de cada mundo = tutorial guiado (mano animada que muestra qué arrastrar).

## Mundo 1 — "La Pradera" (detalle para la Fase 2B)

| Nivel | Objetivo | Toolbox | Óptimo |
|---|---|---|---|
| 1-1 | Avanzar 1 casilla hasta la bandera (tutorial) | avanzar | 1 |
| 1-2 | Avanzar 3 casillas | avanzar | 3 |
| 1-3 | Girar a la derecha y avanzar 2 | avanzar, girar der | 3 |
| 1-4 | Girar a la izquierda y avanzar 2 | avanzar, girar izq | 3 |
| 1-5 | Camino en L | avanzar, girar izq, girar der | 5 |
| 1-6 | Recoger 1 manzana en el camino | + recoger | 4 |
| 1-7 | Esquivar un árbol (rodearlo) | avanzar, girar ×2 | 6 |
| 1-8 | Recoger 2 manzanas y llegar a la bandera | todo | 7 |
| 1-9 | Zigzag | todo | 8 |
| 1-10 | "Arregla el camino": el programa ya está armado pero tiene 1 error | todo | — |
| 1-★ | Desafío: recoger 3 manzanas en el mínimo de pasos | todo | 9 |

Los mundos 2–8 se detallan al llegar a su fase, siguiendo estas mismas reglas.

## Modo creativo (sandbox)

- Cuadrícula grande, paleta de bloques desbloqueados, Cubi y los comandos del último mundo completado.
- El niño puede **construir el mundo a mano** (tocando casillas) o **construirlo con código**
  (p.ej. `repetir 5 { poner piedra; avanzar }`).
- Guardar hasta 10 creaciones localmente con una miniatura.
