# 03 — Arquitectura

## Stack

| Capa | Elección | Motivo |
|---|---|---|
| Framework | **Next.js** (App Router, última estable) + **TypeScript** strict | Despliegue nativo en Vercel, rutas simples |
| Estilos | **Tailwind CSS** | Rápido, consistente |
| Estado | **Zustand** + middleware `persist` (localStorage) | Simple, sin backend |
| Editor íconos | **dnd-kit** | Drag & drop táctil confiable |
| Editor bloques | **Blockly** (npm `blockly`) | Estándar para programación por bloques |
| Editor Java | **CodeMirror 6** + `@codemirror/lang-java` | Ligero, buen soporte móvil |
| Animación | **Motion** (`motion/react`) | Animaciones declarativas del mundo y UI |
| Audio | **Web Speech API** (voz) + **Web Audio API** (efectos sintetizados) | Sin assets con licencia; ver Fase 3 para MP3 |
| PWA | **Serwist** (`@serwist/next`) | Offline e instalable en tablet |
| Tests | **Vitest** (unit) + **Playwright** (e2e) | |
| Hosting | **Vercel** | Preview por PR, producción en `main` |

**Sin backend en el MVP.** No hay API routes, base de datos ni auth. Toda la app corre en el cliente.
(Futuro opcional: sincronizar progreso entre dispositivos; no implementar sin una decisión explícita.)

## Estructura de carpetas

```
.
├── CLAUDE.md
├── CHANGELOG.md
├── docs/
├── public/
│   ├── icons/                 # íconos PWA (generados, originales)
│   └── audio/                 # (Fase 3+) MP3 de narración pregenerados
├── scripts/
│   └── validate-content.ts    # valida todos los niveles (también corre en tests)
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx                     # pantalla de inicio / elegir perfil
│   │   ├── isla/page.tsx                # Módulo 0: isla que se terraforma (mapa de estaciones)
│   │   ├── isla/[stationId]/page.tsx    # actividades de una estación
│   │   ├── isla/libro/page.tsx          # "Libro de Cubi" con las frases-concepto
│   │   ├── mapa/page.tsx                # mapa de mundos
│   │   ├── mundo/[worldId]/page.tsx     # niveles del mundo
│   │   ├── nivel/[levelId]/page.tsx     # pantalla de juego
│   │   ├── minijuego/[gameId]/page.tsx
│   │   ├── creativo/page.tsx
│   │   └── padres/                      # detrás de la puerta de padres
│   │       ├── page.tsx                 # progreso
│   │       └── ajustes/page.tsx         # modo, tiempo, voz, reset, exportar/importar
│   ├── core/                  # ⚠ TS puro, sin React/DOM
│   │   ├── ast.ts             # tipos del programa
│   │   ├── world.ts           # modelo del mundo (grid, tiles, entidades)
│   │   ├── interpreter.ts     # ejecución paso a paso (generator)
│   │   ├── goals.ts           # evaluación de metas y estrellas
│   │   ├── activities/        # Módulo 0: evaluadores puros por tipo de actividad
│   │   │   ├── types.ts
│   │   │   └── evaluate.ts    # evaluate(activity, answer) → { correct, feedbackId }
│   │   ├── java/
│   │   │   ├── generator.ts   # AST → texto Java (es/en) con mapa de líneas
│   │   │   ├── lexer.ts       # (Fase 7)
│   │   │   └── parser.ts      # (Fase 7) subconjunto Java → AST, errores amigables
│   │   └── blockly/
│   │       └── convert.ts     # (Fase 5) Blockly JSON ⇄ AST
│   ├── content/
│   │   ├── strings.es-CL.ts   # textos de UI
│   │   ├── commands.ts        # catálogo de comandos: id, ícono, narración, java es/en
│   │   ├── module0/
│   │   │   ├── stations.ts    # 8 estaciones + gran final, frases-concepto, etapas de la isla
│   │   │   └── activities/    # una carpeta/archivo por estación con sus actividades (data)
│   │   ├── worlds/
│   │   │   ├── index.ts
│   │   │   └── w1-pradera.ts  # mundo + niveles
│   │   └── minigames/
│   ├── components/
│   │   ├── game/              # WorldView, Tile, CubiSprite, sprites SVG, controles de ejecución
│   │   ├── module0/           # IslandView (terraformación por etapas) + un componente por tipo de actividad
│   │   ├── editors/           # IconEditor, BlocklyEditor, JavaPanel, JavaEditor
│   │   ├── ui/                # BigButton, StarBar, HintButton, ParentGate, Celebration
│   │   └── minigames/
│   ├── lib/
│   │   ├── audio/             # speak(), sfx (sintetizados), cola de narración
│   │   ├── store/             # progressStore, settingsStore, creationsStore
│   │   └── session-timer.ts
│   └── styles/
└── tests/
    ├── core/                  # interpreter, goals, generator, parser
    ├── content/               # todos los niveles son resolubles
    └── e2e/                   # Playwright
```

## Modelo central: un solo AST, varias vistas

Toda forma de programar (íconos, bloques, Java) produce el **mismo AST**. El intérprete solo conoce el AST.

```ts
// src/core/ast.ts
export type Direction = 'N' | 'E' | 'S' | 'W';
export type BlockType = 'grass' | 'dirt' | 'stone' | 'wood' | 'plank' | 'water' | 'sand' | 'gem' | 'apple';

export type Condition =
  | { kind: 'isWaterAhead' } | { kind: 'isBlockAhead' } | { kind: 'isGemHere' }
  | { kind: 'isAtHome' } | { kind: 'compare'; left: Expr; op: '==' | '<' | '>'; right: Expr }
  | { kind: 'not'; cond: Condition } | { kind: 'and'; a: Condition; b: Condition };

export type Expr = { kind: 'number'; value: number } | { kind: 'var'; name: string };

export type Stmt =
  | { kind: 'move'; id: string }
  | { kind: 'turn'; id: string; dir: 'left' | 'right' }
  | { kind: 'collect'; id: string }
  | { kind: 'mine'; id: string }
  | { kind: 'place'; id: string; block: BlockType }
  | { kind: 'repeat'; id: string; times: number; body: Stmt[] }
  | { kind: 'if'; id: string; cond: Condition; then: Stmt[]; else?: Stmt[] }
  | { kind: 'while'; id: string; cond: Condition; body: Stmt[] }
  | { kind: 'call'; id: string; name: string }
  | { kind: 'setVar'; id: string; name: string; value: Expr }
  | { kind: 'incVar'; id: string; name: string };

export interface Program { main: Stmt[]; functions: Record<string, Stmt[]>; }
```

Cada `Stmt` tiene `id` estable para resaltar el bloque/línea en ejecución en cualquier vista.

## Intérprete

- `run(program, world): Generator<Step>` — cada `yield` es un paso observable
  `{ stmtId, action, worldSnapshot, event? }`; la UI anima paso a paso (velocidades: lenta, normal, rápida).
- Determinista y puro (el mundo es inmutable; cada paso devuelve un mundo nuevo).
- **Límite de pasos** (p.ej. 500) para cortar bucles infinitos con mensaje amigable ("¡Cubi se mareó dando vueltas!").
- Errores de ejecución tipados: `bumpedIntoBlock`, `fellInWater`, `nothingToCollect`, `outOfBounds`,
  `stepLimit`. Cada uno tiene narración y animación propias. Nunca lanzan excepciones a la UI.
- Modos: ejecutar todo, paso a paso (botón "siguiente"), detener y reiniciar.

## Esquema de nivel

```ts
export interface Level {
  id: string;                 // 'w1-l3'
  worldId: string;
  order: number;
  isChallenge?: boolean;
  concept: 'sequence' | 'loop' | 'debug' | 'conditional' | 'function' | 'variable' | 'while' | 'class';
  grid: { width: number; height: number; tiles: string[] };   // filas como strings: 'GGGTG', leyenda en world.ts
  cubi: { x: number; y: number; dir: Direction };
  items?: { x: number; y: number; type: 'apple' | 'gem' }[];
  goals: ({ type: 'reach'; x: number; y: number } | { type: 'collect'; item: 'apple' | 'gem'; count: number }
         | { type: 'build'; x: number; y: number; block: BlockType })[];
  toolbox: string[];          // ids de commands.ts
  starterProgram?: Program;   // para niveles "arregla el error"
  stars: { two: number; three: number };   // máx. bloques para 2 y 3 estrellas
  narration: { intro: string; hint1: string; hint2: string; hint3: string; success: string };
  solution: Program;          // obligatoria
}
```

Test obligatorio (`tests/content/levels.test.ts`): para cada nivel, ejecutar `solution`, verificar que cumple
todas las metas, que no excede `stars.three` bloques (o documentar por qué) y que solo usa comandos del `toolbox`.

## Módulo 0: motor de actividades

El Módulo 0 **no usa el AST ni el intérprete**. Usa un motor de actividades data-driven: pocos tipos
reutilizables, cada uno con un componente de UI y un evaluador puro en `core/activities`.

```ts
type ActivityType =
  | 'tap-command'      // Simón dice: tocar órdenes, Cubi las cumple literal
  | 'choose-one'       // elegir la opción correcta entre 2–3 dibujos
  | 'order-cards'      // ordenar tarjetas en secuencia
  | 'pattern-complete' // completar fila de bloques
  | 'pattern-sound'    // repetir un ritmo
  | 'count-repeat'     // ¿cuántas veces se repite?
  | 'sort-by-rule'     // arrastrar ítems a 2 grupos según regla
  | 'if-else-choice'   // dada una situación, elegir la acción
  | 'cause-effect'     // explorar palancas → efectos
  | 'match-pairs'      // unir "cuando…" con "entonces…"
  | 'find-the-bug'     // tocar el paso equivocado tras ver la animación
  | 'fix-sequence'     // reemplazar la tarjeta mala
  | 'build-parts'      // armar un objeto en el orden de sus partes
  | 'name-a-recipe'    // agrupar pasos en un "botón mágico" y reutilizarlo
  | 'label-boxes'      // guardar/consultar cosas en cajas etiquetadas
  | 'counter';         // sumar 1 por evento y responder el total

interface Activity {
  id: string;                 // 's2-a1'
  stationId: string;          // 's2'
  type: ActivityType;
  payload: unknown;           // tipado por type (unión discriminada en types.ts)
  answer: unknown;            // respuesta correcta verificable
  narration: { intro: string; retry: string; reveal: string; success: string };
}

interface Station {
  id: string; order: number;
  concept: 'instruction' | 'sequence' | 'pattern' | 'condition' | 'event' | 'debug' | 'decomposition' | 'data' | 'review';
  conceptPhrase: string;      // frase-concepto de Cubi (con audio)
  islandStage: number;        // etapa de terraformación que desbloquea
  activities: Activity[];
  unpluggedTip: string;       // actividad sin pantalla sugerida a los padres
}
```

- La isla (`IslandView`) se dibuja por **capas acumulativas** según `islandStage` (0 = roca gris … 9 = isla
  completa con portal), con animación de "terraformación" al subir de etapa.
- Test obligatorio (`tests/content/module0.test.ts`): toda actividad evalúa `answer` como correcta, al menos
  una respuesta incorrecta como incorrecta, y toda narración existe.
- Progreso del Módulo 0 en `SaveData.progress` con ids `m0-*` (completado sí/no; sin estrellas).

## Generador Java

- `toJava(program, { lang: 'es' | 'en' }) → { code: string; lineMap: Record<stmtId, number> }`.
- Envuelve en una clase legible:

```java
public class MiPrograma {
    public static void main(String[] args) {
        cubi.avanzar();
        for (int i = 0; i < 3; i++) {
            cubi.recoger();
        }
    }
}
```

- En modo Puente se puede ocultar el envoltorio (`class`/`main`) hasta el Mundo 8.

## Parser Java (Fase 7)

- Lexer + parser de **descenso recursivo** propio (no un parser Java completo). Gramática = solo lo que el AST
  representa: llamadas a `cubi.*`, `for` con contador simple, `if/else`, `while`, `int`, `boolean`, `++`,
  comparaciones, `&&`, `!`, métodos `void` sin parámetros, y en Mundo 8 una `class` con campos y métodos simples.
- Errores amigables en español con línea y sugerencia: "Falta un `;` al final de la línea 3. En Java cada orden
  termina con punto y coma, como un punto final."

## Persistencia (localStorage, versionada)

```ts
interface SaveData {
  version: 1;
  profiles: { id: string; name: string; avatar: string }[];   // hasta 3 (hermanos)
  progress: Record<profileId, Record<levelId, { stars: 0|1|2|3; bestBlocks: number; completedAt: string }>>;
  unlocks: Record<profileId, { modes: Mode[]; creativeItems: string[] }>;
  settings: { mode: Mode; voice: string; speechRate: number; sessionMinutes: number; sfx: boolean };
  creations: Record<profileId, Creation[]>;
}
```

- Migraciones por `version`. Exportar/importar JSON desde el área de padres (respaldo manual).

## Calidad

- `tsconfig` strict, ESLint (next + typescript), Prettier.
- Cobertura objetivo en `src/core`: ≥ 90%.
- Playwright: smoke de "abrir app → mapa → nivel 1-1 → arrastrar avanzar → ejecutar → celebración".
