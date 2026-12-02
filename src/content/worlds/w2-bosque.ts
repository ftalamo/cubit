import { cmd, program } from "@/core/ast";
import type { Level } from "@/core/level";

/**
 * World 2 — "El Bosque": loops (repeat ×N, nestable).
 * Paths are dirt trails (D) among trees (T). Every level ships its reference `solution`;
 * tests/content/levels.test.ts checks that repeating is really needed for 3 stars.
 */
const { move, left, right, collect, repeat } = cmd;

const WORLD_ID = "w2";
const ALL = ["move", "turnLeft", "turnRight", "collect", "repeat"] as const;
const WALK = ["move", "turnLeft", "turnRight", "repeat"] as const;

/** Apples on every cell of the square trail with corners (1,1) and (5,5). */
const ringApples = (): Level["items"] => {
  const cells: { x: number; y: number }[] = [];
  for (let i = 1; i <= 5; i++) {
    cells.push({ x: i, y: 1 }, { x: i, y: 5 });
    if (i > 1 && i < 5) cells.push({ x: 1, y: i }, { x: 5, y: i });
  }
  return cells.map((c) => ({ ...c, type: "apple" as const }));
};

export const bosque: Level[] = [
  {
    id: "w2-l1",
    worldId: WORLD_ID,
    order: 1,
    concept: "loop",
    grid: { width: 7, height: 5, tiles: ["TTTTTTT", "TGTTGTT", "DDDDDDT", "TTGTTGT", "TTTTTTT"] },
    cubi: { x: 0, y: 2, dir: "E" },
    goals: [{ type: "reach", x: 5, y: 2 }],
    toolbox: ["move", "repeat"],
    stars: { two: 4, three: 2 },
    narration: {
      intro:
        "¡Bienvenido al bosque! El camino es largo. Con la ficha morada repito algo muchas veces, ¡sin poner tantas fichas!",
      hint1: "Tengo que avanzar varias veces seguidas. ¿Cuántas?",
      hint2: "Pon la ficha morada de repetir y mete una flecha verde adentro.",
      hint3: "Pon repetir, toca el número hasta que diga cinco, y adentro una flecha verde.",
      success:
        "¡Con solo dos fichas llegué lejísimos! Si se repite, lo digo una vez y cuántas veces.",
    },
    solution: program([repeat(5, [move()])]),
  },
  {
    id: "w2-l2",
    worldId: WORLD_ID,
    order: 2,
    concept: "loop",
    grid: { width: 6, height: 5, tiles: ["TTTTTT", "TGTTGT", "DDDDDT", "TTGTTT", "TTTTTT"] },
    cubi: { x: 0, y: 2, dir: "E" },
    items: [1, 2, 3, 4].map((x) => ({ x, y: 2, type: "apple" as const })),
    goals: [{ type: "collect", item: "apple", count: 4 }],
    toolbox: ["move", "collect", "repeat"],
    stars: { two: 5, three: 3 },
    narration: {
      intro: "¡Una fila de manzanas! Avanzar y recoger, avanzar y recoger… ¿Se repite?",
      hint1: "Mira: siempre hago lo mismo, avanzar y recoger.",
      hint2: "Adentro de repetir pueden ir dos fichas: avanzar y recoger.",
      hint3: "Pon repetir con el número cuatro, y adentro avanzar y recoger.",
      success: "¡Cuatro manzanas con solo tres fichas!",
    },
    solution: program([repeat(4, [move(), collect()])]),
  },
  {
    id: "w2-l3",
    worldId: WORLD_ID,
    order: 3,
    concept: "loop",
    grid: {
      width: 5,
      height: 7,
      tiles: ["TTTTT", "TTTTT", "TTTTT", "TTTDT", "TTDDT", "TDDTT", "DDTTT"],
    },
    cubi: { x: 0, y: 6, dir: "E" },
    goals: [{ type: "reach", x: 3, y: 3 }],
    toolbox: [...WALK],
    stars: { two: 7, three: 5 },
    narration: {
      intro: "¡Una escalera en el bosque! Mira bien: cada escalón es igual.",
      hint1: "Un escalón es: avanzar, girar, avanzar, girar. ¿Cuántos escalones hay?",
      hint2: "Adentro de repetir va un escalón completo: avanzar, izquierda, avanzar, derecha.",
      hint3: "Pon repetir con el número tres.",
      success: "¡Subimos tres escalones con un solo repetir!",
    },
    solution: program([repeat(3, [move(), left(), move(), right()])]),
  },
  {
    id: "w2-l4",
    worldId: WORLD_ID,
    order: 4,
    concept: "loop",
    grid: {
      width: 6,
      height: 6,
      tiles: ["TTTTTT", "TDDDDT", "TDTTDT", "TDTTDT", "TDDDDT", "TTTTTT"],
    },
    cubi: { x: 1, y: 1, dir: "E" },
    items: [
      { x: 4, y: 1, type: "apple" },
      { x: 4, y: 4, type: "apple" },
      { x: 1, y: 4, type: "apple" },
      { x: 1, y: 1, type: "apple" },
    ],
    goals: [{ type: "collect", item: "apple", count: 4 }],
    toolbox: ["move", "turnRight", "collect", "repeat"],
    stars: { two: 8, three: 6 },
    narration: {
      intro: "El camino da la vuelta a los árboles. Hay una manzana en cada esquina.",
      hint1: "Cada lado del cuadrado es igual: avanzar hasta la esquina, recoger y girar.",
      hint2: "Un lado es: avanzar tres veces, recoger y girar a la derecha. ¡Y hay cuatro lados!",
      hint3: "Pon repetir con el número cuatro.",
      success: "¡Dimos la vuelta completa! Cuatro lados iguales.",
    },
    solution: program([repeat(4, [move(), move(), move(), collect(), right()])]),
  },
  {
    id: "w2-l5",
    worldId: WORLD_ID,
    order: 5,
    concept: "loop",
    grid: {
      width: 6,
      height: 6,
      tiles: ["DDDDDT", "TTTTDT", "TGTTDT", "TTTGDT", "TTTTDT", "TTTTTT"],
    },
    cubi: { x: 0, y: 0, dir: "E" },
    goals: [{ type: "reach", x: 4, y: 4 }],
    toolbox: [...ALL],
    stars: { two: 7, three: 5 },
    narration: {
      intro: "Un camino largo que dobla. ¡Puedo usar repetir más de una vez!",
      hint1: "Primero avanzo muchas veces, después giro, y después avanzo muchas veces otra vez.",
      hint2: "Usa un repetir para cada tramo recto, y un giro a la derecha entre los dos.",
      hint3: "Empieza con repetir cuatro veces avanzar.",
      success: "¡Dos repetir y un giro! Qué programa más cortito.",
    },
    solution: program([repeat(4, [move()]), right(), repeat(4, [move()])]),
  },
  {
    id: "w2-l6",
    worldId: WORLD_ID,
    order: 6,
    concept: "loop",
    grid: {
      width: 6,
      height: 6,
      tiles: ["TTTTTT", "TTGTTT", "TTTDTT", "TTTDTT", "TGTDTT", "DDDDTT"],
    },
    cubi: { x: 0, y: 5, dir: "E" },
    items: [
      { x: 1, y: 5, type: "apple" },
      { x: 2, y: 5, type: "apple" },
      { x: 3, y: 5, type: "apple" },
      { x: 3, y: 4, type: "apple" },
      { x: 3, y: 3, type: "apple" },
      { x: 3, y: 2, type: "apple" },
    ],
    goals: [{ type: "collect", item: "apple", count: 6 }],
    toolbox: [...ALL],
    stars: { two: 9, three: 7 },
    narration: {
      intro: "¡Seis manzanas en un camino que dobla hacia arriba!",
      hint1: "En cada tramo hago lo mismo: avanzar y recoger.",
      hint2: "Repetir avanzar y recoger, girar a la izquierda, y otra vez repetir.",
      hint3: "Empieza con repetir tres veces: avanzar y recoger.",
      success: "¡Seis manzanas! Ya eres experto en repetir.",
    },
    solution: program([repeat(3, [move(), collect()]), left(), repeat(3, [move(), collect()])]),
  },
  {
    id: "w2-l7",
    worldId: WORLD_ID,
    order: 7,
    concept: "loop",
    grid: {
      width: 7,
      height: 7,
      tiles: ["TTTTTTT", "TDDDDDT", "TDTTTDT", "TDTGTDT", "TDTTTDT", "TDDDDDT", "TTTTTTT"],
    },
    cubi: { x: 1, y: 1, dir: "E" },
    items: [
      { x: 5, y: 1, type: "apple" },
      { x: 5, y: 5, type: "apple" },
      { x: 1, y: 5, type: "apple" },
      { x: 1, y: 1, type: "apple" },
    ],
    goals: [{ type: "collect", item: "apple", count: 4 }],
    toolbox: [...ALL],
    stars: { two: 7, three: 5 },
    narration: {
      intro: "Un cuadrado más grande. ¡Puedo poner un repetir adentro de otro repetir!",
      hint1:
        "Cada lado: avanzar cuatro veces, recoger y girar. Y avanzar cuatro veces también se repite.",
      hint2: "Pon un repetir chico, avanzar cuatro veces, adentro del repetir grande.",
      hint3: "Pon repetir con el número cuatro, y adentro otro repetir con el número cuatro.",
      success: "¡Un repetir adentro de otro! Eso es pensar como programador.",
    },
    solution: program([repeat(4, [repeat(4, [move()]), collect(), right()])]),
  },
  {
    id: "w2-l8",
    worldId: WORLD_ID,
    order: 8,
    concept: "loop",
    grid: {
      width: 6,
      height: 8,
      tiles: ["TTTTTT", "TTTTTT", "TTTTTT", "TTTTDT", "TTTDDT", "TTDDTT", "TDDTTT", "DDTTTT"],
    },
    cubi: { x: 0, y: 7, dir: "E" },
    items: [
      { x: 1, y: 6, type: "apple" },
      { x: 2, y: 5, type: "apple" },
      { x: 3, y: 4, type: "apple" },
      { x: 4, y: 3, type: "apple" },
    ],
    goals: [{ type: "collect", item: "apple", count: 4 }],
    toolbox: [...ALL],
    stars: { two: 8, three: 6 },
    narration: {
      intro: "¡Una escalera con manzanas en cada escalón!",
      hint1: "Cada escalón: avanzar, girar, avanzar, recoger y girar de vuelta.",
      hint2: "Adentro de repetir va un escalón con su manzana.",
      hint3: "Pon repetir con el número cuatro.",
      success: "¡Cuatro escalones y cuatro manzanas!",
    },
    solution: program([repeat(4, [move(), left(), move(), collect(), right()])]),
  },
  {
    id: "w2-l9",
    worldId: WORLD_ID,
    order: 9,
    concept: "debug",
    grid: { width: 7, height: 5, tiles: ["TTTTTTT", "TGTTTGT", "DDDDDWT", "TTGTTTT", "TTTTTTT"] },
    cubi: { x: 0, y: 2, dir: "E" },
    goals: [{ type: "reach", x: 4, y: 2 }],
    toolbox: ["move", "repeat"],
    starterProgram: program([repeat(3, [move()])]),
    stars: { two: 3, three: 2 },
    narration: {
      intro: "¡Ups! Con este programa no llego a la bandera. Ejecútalo y mira qué pasa.",
      hint1: "Cuenta cuántos pasos hay hasta la bandera.",
      hint2: "El número de repetir está mal. Tócalo para cambiarlo.",
      hint3: "Toca el número de repetir hasta que diga cuatro.",
      success: "¡Arreglado! Solo había que cambiar un número.",
    },
    solution: program([repeat(4, [move()])]),
  },
  {
    id: "w2-challenge",
    worldId: WORLD_ID,
    order: 10,
    isChallenge: true,
    concept: "loop",
    grid: {
      width: 7,
      height: 7,
      tiles: ["TTTTTTT", "TDDDDDT", "TDTTTDT", "TDTGTDT", "TDTTTDT", "TDDDDDT", "TTTTTTT"],
    },
    cubi: { x: 1, y: 1, dir: "E" },
    items: ringApples(),
    goals: [{ type: "collect", item: "apple", count: 16 }],
    toolbox: [...ALL],
    stars: { two: 7, three: 5 },
    narration: {
      intro:
        "¡Desafío! Hay dieciséis manzanas alrededor del bosque. ¿Puedes recogerlas todas con cinco fichas?",
      hint1: "En cada lado hago lo mismo cuatro veces: avanzar y recoger.",
      hint2: "Un repetir para un lado, adentro de otro repetir para los cuatro lados.",
      hint3: "Pon repetir cuatro, y adentro otro repetir cuatro con avanzar y recoger.",
      success: "¡Dieciséis manzanas con cinco fichas! ¡Eres un genio de los bucles!",
    },
    solution: program([repeat(4, [repeat(4, [move(), collect()]), right()])]),
  },
];
