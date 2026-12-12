import { describe, expect, it } from "vitest";
import { convertBracketedVector } from "../vector/vectorNotation";

describe("convertBracketedVector", () => {
  it("converts a typed semicolon vector into column-vector notation", () => {
    expect(convertBracketedVector("[x;y]")).toBe("\\begin{bmatrix}x\\\\y\\end{bmatrix}");
  });

  it("converts a bracketed vector at the end of an equation", () => {
    expect(convertBracketedVector("v=\\left[ x ; y \\right]")).toBe(
      "v=\\begin{bmatrix}x\\\\y\\end{bmatrix}",
    );
  });

  it("converts MathLive bracket output and leaves editable components for empty input", () => {
    expect(convertBracketedVector("\\left\\lbrack x;y\\right\\rbrack")).toBe(
      "\\begin{bmatrix}x\\\\y\\end{bmatrix}",
    );
    expect(convertBracketedVector("[;]")).toBe(
      "\\begin{bmatrix}\\placeholder{}\\\\\\placeholder{}\\end{bmatrix}",
    );
  });

  it("leaves incomplete or ambiguous input unchanged", () => {
    expect(convertBracketedVector("[x;y")).toBeNull();
    expect(convertBracketedVector("[x;y;z]")).toBeNull();
  });
});
