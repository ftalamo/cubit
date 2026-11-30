import type { BlockType, Condition, Expr, Program, Stmt } from "../ast";
import { walkStmts } from "../ast";

export type JavaLang = "es" | "en";

export interface JavaOptions {
  lang: JavaLang;
  /** Wrap in `public class MiPrograma { public static void main… }` (default true). */
  wrap?: boolean;
  /** Class name when wrapping (default "MiPrograma"). */
  className?: string;
}

export interface JavaOutput {
  code: string;
  /** Statement id → 1-based line number where it starts. */
  lineMap: Record<string, number>;
}

const INDENT = "    ";

const ACTIONS: Record<JavaLang, Record<"move" | "left" | "right" | "collect" | "mine", string>> = {
  es: {
    move: "avanzar",
    left: "girarIzquierda",
    right: "girarDerecha",
    collect: "recoger",
    mine: "picar",
  },
  en: {
    move: "moveForward",
    left: "turnLeft",
    right: "turnRight",
    collect: "collect",
    mine: "mine",
  },
};

const PLACE: Record<JavaLang, { method: string; enumName: string }> = {
  es: { method: "poner", enumName: "Bloque" },
  en: { method: "place", enumName: "Block" },
};

const BLOCK_NAMES: Record<JavaLang, Record<BlockType, string>> = {
  es: {
    grass: "PASTO",
    dirt: "TIERRA",
    stone: "PIEDRA",
    wood: "MADERA",
    plank: "TABLON",
    water: "AGUA",
    sand: "ARENA",
    gem: "GEMA",
    apple: "MANZANA",
  },
  en: {
    grass: "GRASS",
    dirt: "DIRT",
    stone: "STONE",
    wood: "WOOD",
    plank: "PLANK",
    water: "WATER",
    sand: "SAND",
    gem: "GEM",
    apple: "APPLE",
  },
};

const SENSORS: Record<
  JavaLang,
  Record<"isWaterAhead" | "isBlockAhead" | "isGemHere" | "isAtHome", string>
> = {
  es: {
    isWaterAhead: "hayAgua",
    isBlockAhead: "hayBloque",
    isGemHere: "hayGema",
    isAtHome: "enCasa",
  },
  en: {
    isWaterAhead: "isWater",
    isBlockAhead: "isBlock",
    isGemHere: "isGem",
    isAtHome: "isAtHome",
  },
};

const LOOP_COUNTERS = ["i", "j", "k", "m", "n"];

/** Turns any user-given name ("construir puente", "mis gemas") into a lowerCamelCase identifier. */
export function toJavaIdentifier(name: string): string {
  const words = name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean);
  if (words.length === 0) return "sinNombre";
  const [first = "", ...rest] = words;
  const id =
    first.charAt(0).toLowerCase() +
    first.slice(1) +
    rest.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join("");
  return /^[0-9]/.test(id) ? `_${id}` : id;
}

function varsIn(list: readonly Stmt[]): Set<string> {
  const names = new Set<string>();
  const fromExpr = (e: Expr) => {
    if (e.kind === "var") names.add(e.name);
  };
  const fromCond = (c: Condition): void => {
    if (c.kind === "compare") {
      fromExpr(c.left);
      fromExpr(c.right);
    } else if (c.kind === "not") fromCond(c.cond);
    else if (c.kind === "and") {
      fromCond(c.a);
      fromCond(c.b);
    }
  };
  walkStmts(list, (stmt) => {
    if (stmt.kind === "setVar") {
      names.add(stmt.name);
      fromExpr(stmt.value);
    } else if (stmt.kind === "incVar") names.add(stmt.name);
    else if (stmt.kind === "if" || stmt.kind === "while") fromCond(stmt.cond);
  });
  return names;
}

/** Generates readable Java for a program, plus a statement → line map for highlighting. */
export function toJava(prog: Program, options: JavaOptions): JavaOutput {
  const { lang } = options;
  const wrap = options.wrap ?? true;
  const className = options.className ?? "MiPrograma";
  const lines: string[] = [];
  const lineMap: Record<string, number> = {};

  const functionNames = Object.keys(prog.functions);
  const fieldVars = new Set<string>();
  for (const name of functionNames) {
    for (const v of varsIn(prog.functions[name] ?? [])) fieldVars.add(v);
  }
  const mainVars = [...varsIn(prog.main)].filter((v) => !fieldVars.has(v));
  // A main-only variable is declared inline when its first use is a top-level `setVar`.
  const inlineDeclared = new Set<string>();
  const seen = new Set<string>();
  for (const stmt of prog.main) {
    const used = varsIn([stmt]);
    if (stmt.kind === "setVar" && !seen.has(stmt.name) && mainVars.includes(stmt.name)) {
      const valueUsesSelf = stmt.value.kind === "var" && stmt.value.name === stmt.name;
      if (!valueUsesSelf) inlineDeclared.add(stmt.name);
    }
    used.forEach((v) => seen.add(v));
  }
  const hoisted = mainVars.filter((v) => !inlineDeclared.has(v));
  const declared = new Set<string>();
  const allVarIds = new Set([...fieldVars, ...mainVars].map(toJavaIdentifier));
  const counters = LOOP_COUNTERS.filter((c) => !allVarIds.has(c));

  const expr = (e: Expr): string =>
    e.kind === "number" ? String(e.value) : toJavaIdentifier(e.name);

  const cond = (c: Condition): string => {
    switch (c.kind) {
      case "isWaterAhead":
      case "isBlockAhead":
      case "isGemHere":
      case "isAtHome":
        return `cubi.${SENSORS[lang][c.kind]}()`;
      case "compare":
        return `${expr(c.left)} ${c.op} ${expr(c.right)}`;
      case "not": {
        const inner = cond(c.cond);
        return c.cond.kind === "compare" || c.cond.kind === "and" ? `!(${inner})` : `!${inner}`;
      }
      case "and":
        return `${cond(c.a)} && ${cond(c.b)}`;
    }
  };

  const emit = (depth: number, text: string, stmtId?: string) => {
    lines.push(INDENT.repeat(depth) + text);
    if (stmtId !== undefined) lineMap[stmtId] = lines.length;
  };

  const block = (list: readonly Stmt[], depth: number, loopDepth: number) => {
    for (const stmt of list) statement(stmt, depth, loopDepth);
  };

  const statement = (stmt: Stmt, depth: number, loopDepth: number): void => {
    switch (stmt.kind) {
      case "move":
        return emit(depth, `cubi.${ACTIONS[lang].move}();`, stmt.id);
      case "turn":
        return emit(depth, `cubi.${ACTIONS[lang][stmt.dir]}();`, stmt.id);
      case "collect":
        return emit(depth, `cubi.${ACTIONS[lang].collect}();`, stmt.id);
      case "mine":
        return emit(depth, `cubi.${ACTIONS[lang].mine}();`, stmt.id);
      case "place": {
        const { method, enumName } = PLACE[lang];
        return emit(
          depth,
          `cubi.${method}(${enumName}.${BLOCK_NAMES[lang][stmt.block]});`,
          stmt.id,
        );
      }
      case "repeat": {
        const c = counters[loopDepth] ?? `i${loopDepth + 1}`;
        emit(depth, `for (int ${c} = 0; ${c} < ${stmt.times}; ${c}++) {`, stmt.id);
        block(stmt.body, depth + 1, loopDepth + 1);
        return emit(depth, "}");
      }
      case "if":
        emit(depth, `if (${cond(stmt.cond)}) {`, stmt.id);
        block(stmt.then, depth + 1, loopDepth);
        if (stmt.else) {
          emit(depth, "} else {");
          block(stmt.else, depth + 1, loopDepth);
        }
        return emit(depth, "}");
      case "while":
        emit(depth, `while (${cond(stmt.cond)}) {`, stmt.id);
        block(stmt.body, depth + 1, loopDepth);
        return emit(depth, "}");
      case "call":
        return emit(depth, `${toJavaIdentifier(stmt.name)}();`, stmt.id);
      case "setVar": {
        const name = toJavaIdentifier(stmt.name);
        const value = expr(stmt.value);
        if (depth === mainDepth && inlineDeclared.has(stmt.name) && !declared.has(stmt.name)) {
          declared.add(stmt.name);
          return emit(depth, `int ${name} = ${value};`, stmt.id);
        }
        return emit(depth, `${name} = ${value};`, stmt.id);
      }
      case "incVar":
        return emit(depth, `${toJavaIdentifier(stmt.name)}++;`, stmt.id);
    }
  };

  const mainDepth = wrap ? 2 : 0;
  const memberDepth = wrap ? 1 : 0;
  const staticKw = wrap ? "static " : "";

  if (wrap) emit(0, `public class ${className} {`);
  for (const v of fieldVars) emit(memberDepth, `${staticKw}int ${toJavaIdentifier(v)} = 0;`);
  if (fieldVars.size > 0) emit(memberDepth, "");
  if (wrap) emit(1, "public static void main(String[] args) {");
  for (const v of hoisted) emit(mainDepth, `int ${toJavaIdentifier(v)} = 0;`);
  block(prog.main, mainDepth, 0);
  if (wrap) emit(1, "}");
  for (const name of functionNames) {
    emit(memberDepth, "");
    emit(memberDepth, `${staticKw}void ${toJavaIdentifier(name)}() {`);
    block(prog.functions[name] ?? [], memberDepth + 1, 0);
    emit(memberDepth, "}");
  }
  if (wrap) emit(0, "}");

  return { code: lines.join("\n") + "\n", lineMap };
}
