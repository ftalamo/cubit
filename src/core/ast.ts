/**
 * Program model shared by every editing mode (icons, blocks, Java).
 * The interpreter, goal checker and Java generator only know this AST.
 */
export type Direction = "N" | "E" | "S" | "W";

export type BlockType =
  "grass" | "dirt" | "stone" | "wood" | "plank" | "water" | "sand" | "gem" | "apple";

export type Expr = { kind: "number"; value: number } | { kind: "var"; name: string };

export type Condition =
  | { kind: "isWaterAhead" }
  | { kind: "isBlockAhead" }
  | { kind: "isGemHere" }
  | { kind: "isAtHome" }
  | { kind: "compare"; left: Expr; op: "==" | "<" | ">"; right: Expr }
  | { kind: "not"; cond: Condition }
  | { kind: "and"; a: Condition; b: Condition };

export type Stmt =
  | { kind: "move"; id: string }
  | { kind: "turn"; id: string; dir: "left" | "right" }
  | { kind: "collect"; id: string }
  | { kind: "mine"; id: string }
  | { kind: "place"; id: string; block: BlockType }
  | { kind: "repeat"; id: string; times: number; body: Stmt[] }
  | { kind: "if"; id: string; cond: Condition; then: Stmt[]; else?: Stmt[] }
  | { kind: "while"; id: string; cond: Condition; body: Stmt[] }
  | { kind: "call"; id: string; name: string }
  | { kind: "setVar"; id: string; name: string; value: Expr }
  | { kind: "incVar"; id: string; name: string };

export type StmtKind = Stmt["kind"];

export interface Program {
  main: Stmt[];
  functions: Record<string, Stmt[]>;
}

/* ------------------------------------------------------------------ */
/* Authoring helpers: write programs without ids, get stable ids.      */
/* ------------------------------------------------------------------ */

type WithoutId<T> = T extends { id: string } ? Omit<T, "id"> : never;

/** A statement as written in content files: no id, children also without ids. */
export type StmtInput =
  | Exclude<WithoutId<Stmt>, { kind: "repeat" | "if" | "while" }>
  | { kind: "repeat"; times: number; body: StmtInput[] }
  | { kind: "if"; cond: Condition; then: StmtInput[]; else?: StmtInput[] }
  | { kind: "while"; cond: Condition; body: StmtInput[] };

/**
 * Builds a Program assigning deterministic ids ("s1", "s2", …) in depth-first order,
 * main first and then functions in key order.
 */
export function program(main: StmtInput[], functions: Record<string, StmtInput[]> = {}): Program {
  let counter = 0;
  const nextId = () => `s${++counter}`;
  const withIds = (list: StmtInput[]): Stmt[] =>
    list.map((input): Stmt => {
      const id = nextId();
      switch (input.kind) {
        case "repeat":
          return { kind: "repeat", id, times: input.times, body: withIds(input.body) };
        case "while":
          return { kind: "while", id, cond: input.cond, body: withIds(input.body) };
        case "if":
          return input.else
            ? {
                kind: "if",
                id,
                cond: input.cond,
                then: withIds(input.then),
                else: withIds(input.else),
              }
            : { kind: "if", id, cond: input.cond, then: withIds(input.then) };
        default:
          return { ...input, id };
      }
    });
  const builtMain = withIds(main);
  const builtFunctions: Record<string, Stmt[]> = {};
  for (const name of Object.keys(functions).sort()) {
    builtFunctions[name] = withIds(functions[name] ?? []);
  }
  return { main: builtMain, functions: builtFunctions };
}

/** Short constructors for the most common statements (content readability). */
export const cmd = {
  move: (): StmtInput => ({ kind: "move" }),
  left: (): StmtInput => ({ kind: "turn", dir: "left" }),
  right: (): StmtInput => ({ kind: "turn", dir: "right" }),
  collect: (): StmtInput => ({ kind: "collect" }),
  mine: (): StmtInput => ({ kind: "mine" }),
  place: (block: BlockType): StmtInput => ({ kind: "place", block }),
  repeat: (times: number, body: StmtInput[]): StmtInput => ({ kind: "repeat", times, body }),
  call: (name: string): StmtInput => ({ kind: "call", name }),
};

/** Visits every statement (depth-first) in a list. */
export function walkStmts(list: readonly Stmt[], visit: (stmt: Stmt) => void): void {
  for (const stmt of list) {
    visit(stmt);
    switch (stmt.kind) {
      case "repeat":
      case "while":
        walkStmts(stmt.body, visit);
        break;
      case "if":
        walkStmts(stmt.then, visit);
        if (stmt.else) walkStmts(stmt.else, visit);
        break;
      default:
        break;
    }
  }
}

/** Visits every statement of the program (main and all functions). */
export function walkProgram(prog: Program, visit: (stmt: Stmt) => void): void {
  walkStmts(prog.main, visit);
  for (const body of Object.values(prog.functions)) walkStmts(body, visit);
}
