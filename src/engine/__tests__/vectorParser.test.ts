import { describe, expect, it } from "vitest";
import { parseVectorEquation } from "../vector/vectorParser";

describe("parseVectorEquation", () => {
  it("parses a named column vector", () => {
    expect(parseVectorEquation("\\mathbf{u}=\\begin{bmatrix}3\\\\-2\\end{bmatrix}")).toEqual({
      name: "u",
      x: 3,
      y: -2,
    });
  });

  it("parses Greek names and arithmetic components", () => {
    expect(parseVectorEquation("\\alpha=\\begin{pmatrix}1.5\\\\2+3\\end{pmatrix}")).toEqual({
      name: "\\alpha",
      x: 1.5,
      y: 5,
    });
  });

  it("parses an unnamed vector in brackets", () => {
    expect(parseVectorEquation("[1/2, -3.25]")).toEqual({
      name: undefined,
      x: 0.5,
      y: -3.25,
    });
  });

  it("rejects malformed, unsupported, or non-finite components", () => {
    expect(() => parseVectorEquation("\\begin{bmatrix}1\\\\2\\\\3\\end{bmatrix}")).toThrow(
      "exactly two components",
    );
    expect(() => parseVectorEquation("[x, 2]")).toThrow("numeric expressions");
    expect(() => parseVectorEquation("[1/0, 2]")).toThrow("finite numbers");
  });
});
