import { describe, expect, it } from "vitest";
import { cmd, program, type StmtInput } from "@/core/ast";
import { toJava, toJavaIdentifier } from "@/core/java/generator";

const { move, left, right, collect, mine, place, repeat, call } = cmd;

describe("toJava", () => {
  it("wraps a simple program in a readable class (Spanish)", () => {
    const prog = program([move(), repeat(3, [collect()])]);
    expect(toJava(prog, { lang: "es" }).code).toBe(
      [
        "public class MiPrograma {",
        "    public static void main(String[] args) {",
        "        cubi.avanzar();",
        "        for (int i = 0; i < 3; i++) {",
        "            cubi.recoger();",
        "        }",
        "    }",
        "}",
        "",
      ].join("\n"),
    );
  });

  it("maps every statement to its line", () => {
    const prog = program([move(), repeat(2, [left(), right()])]);
    const { lineMap } = toJava(prog, { lang: "es" });
    expect(lineMap).toEqual({ s1: 3, s2: 4, s3: 5, s4: 6 });
  });

  it("speaks English with the same structure", () => {
    const prog = program([move(), left(), right(), collect(), mine(), place("stone")]);
    expect(toJava(prog, { lang: "en", wrap: false }).code).toBe(
      [
        "cubi.moveForward();",
        "cubi.turnLeft();",
        "cubi.turnRight();",
        "cubi.collect();",
        "cubi.mine();",
        "cubi.place(Block.STONE);",
        "",
      ].join("\n"),
    );
    expect(toJava(program([place("plank")]), { lang: "es", wrap: false }).code).toBe(
      "cubi.poner(Bloque.TABLON);\n",
    );
  });

  it("names nested loop counters i, j, k", () => {
    const prog = program([repeat(2, [repeat(3, [repeat(4, [move()])])])]);
    const code = toJava(prog, { lang: "es", wrap: false }).code;
    expect(code).toContain("for (int i = 0; i < 2; i++) {");
    expect(code).toContain("    for (int j = 0; j < 3; j++) {");
    expect(code).toContain("        for (int k = 0; k < 4; k++) {");
  });

  it("writes if / else and while with sensors, not and and", () => {
    const stmts: StmtInput[] = [
      { kind: "if", cond: { kind: "isWaterAhead" }, then: [place("plank")], else: [move()] },
      {
        kind: "while",
        cond: {
          kind: "and",
          a: { kind: "not", cond: { kind: "isAtHome" } },
          b: { kind: "not", cond: { kind: "isBlockAhead" } },
        },
        body: [move()],
      },
      { kind: "if", cond: { kind: "isGemHere" }, then: [collect()] },
    ];
    expect(toJava(program(stmts), { lang: "es", wrap: false }).code).toBe(
      [
        "if (cubi.hayAgua()) {",
        "    cubi.poner(Bloque.TABLON);",
        "} else {",
        "    cubi.avanzar();",
        "}",
        "while (!cubi.enCasa() && !cubi.hayBloque()) {",
        "    cubi.avanzar();",
        "}",
        "if (cubi.hayGema()) {",
        "    cubi.recoger();",
        "}",
        "",
      ].join("\n"),
    );
    const en = toJava(program(stmts), { lang: "en", wrap: false }).code;
    expect(en).toContain("if (cubi.isWater()) {");
    expect(en).toContain("while (!cubi.isAtHome() && !cubi.isBlock()) {");
    expect(en).toContain("if (cubi.isGem()) {");
  });

  it("adds parentheses when negating comparisons or conjunctions", () => {
    const n = { kind: "var", name: "n" } as const;
    const stmt: StmtInput = {
      kind: "while",
      cond: {
        kind: "not",
        cond: {
          kind: "and",
          a: { kind: "compare", left: n, op: ">", right: { kind: "number", value: 1 } },
          b: { kind: "isAtHome" },
        },
      },
      body: [
        {
          kind: "if",
          cond: { kind: "not", cond: { kind: "compare", left: n, op: "==", right: n } },
          then: [move()],
        },
      ],
    };
    const code = toJava(program([stmt]), { lang: "es", wrap: false }).code;
    expect(code).toContain("while (!(n > 1 && cubi.enCasa())) {");
    expect(code).toContain("if (!(n == n)) {");
  });

  it("declares variables inline when first set at the top level", () => {
    const stmts: StmtInput[] = [
      { kind: "setVar", name: "gemas", value: { kind: "number", value: 0 } },
      repeat(3, [collect(), { kind: "incVar", name: "gemas" }]),
      {
        kind: "if",
        cond: {
          kind: "compare",
          left: { kind: "var", name: "gemas" },
          op: "==",
          right: { kind: "number", value: 3 },
        },
        then: [move()],
      },
      { kind: "setVar", name: "gemas", value: { kind: "number", value: 0 } },
    ];
    expect(toJava(program(stmts), { lang: "es" }).code).toBe(
      [
        "public class MiPrograma {",
        "    public static void main(String[] args) {",
        "        int gemas = 0;",
        "        for (int i = 0; i < 3; i++) {",
        "            cubi.recoger();",
        "            gemas++;",
        "        }",
        "        if (gemas == 3) {",
        "            cubi.avanzar();",
        "        }",
        "        gemas = 0;",
        "    }",
        "}",
        "",
      ].join("\n"),
    );
  });

  it("hoists variables first used inside blocks or self-referencing", () => {
    const stmts: StmtInput[] = [
      repeat(2, [{ kind: "incVar", name: "pasos" }]),
      { kind: "setVar", name: "x", value: { kind: "var", name: "x" } },
    ];
    const code = toJava(program(stmts), { lang: "es", wrap: false }).code;
    expect(code.split("\n").slice(0, 2)).toEqual(["int pasos = 0;", "int x = 0;"]);
    expect(code).toContain("x = x;");
  });

  it("emits functions as methods and shared variables as fields", () => {
    const prog = program([call("construir puente"), call("construir puente")], {
      "construir puente": [place("plank"), move(), { kind: "incVar", name: "puentes" }],
    });
    const { code, lineMap } = toJava(prog, { lang: "es" });
    expect(code).toBe(
      [
        "public class MiPrograma {",
        "    static int puentes = 0;",
        "    ",
        "    public static void main(String[] args) {",
        "        construirPuente();",
        "        construirPuente();",
        "    }",
        "    ",
        "    static void construirPuente() {",
        "        cubi.poner(Bloque.TABLON);",
        "        cubi.avanzar();",
        "        puentes++;",
        "    }",
        "}",
        "",
      ].join("\n"),
    );
    expect(lineMap.s3).toBe(10);
    const bare = toJava(prog, { lang: "en", wrap: false, className: "X" }).code;
    expect(bare).toContain("int puentes = 0;");
    expect(bare).toContain("void construirPuente() {");
    expect(bare).not.toContain("static");
  });

  it("avoids loop counters that clash with variable names", () => {
    const stmts: StmtInput[] = [
      { kind: "setVar", name: "i", value: { kind: "number", value: 1 } },
      repeat(2, [repeat(2, [repeat(2, [repeat(2, [repeat(2, [repeat(2, [move()])])])])])]),
    ];
    const code = toJava(program(stmts), { lang: "es", wrap: false }).code;
    expect(code).toContain("for (int j = 0;");
    expect(code).not.toContain("for (int i = 0;");
    expect(code).toContain("for (int i6 = 0;"); // ran out of short names
  });

  it("uses a custom class name", () => {
    expect(toJava(program([]), { lang: "es", className: "Puente" }).code).toContain(
      "public class Puente {",
    );
  });
});

describe("toJavaIdentifier", () => {
  it("turns names into lowerCamelCase identifiers", () => {
    expect(toJavaIdentifier("construir puente")).toBe("construirPuente");
    expect(toJavaIdentifier("Mis Gemas Rojas")).toBe("misGemasRojas");
    expect(toJavaIdentifier("árbol-grande")).toBe("arbolGrande");
    expect(toJavaIdentifier("3 saltos")).toBe("_3Saltos");
    expect(toJavaIdentifier("¿?")).toBe("sinNombre");
  });
});
