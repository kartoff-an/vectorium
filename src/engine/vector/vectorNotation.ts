export function convertBracketedVector(latex: string): string | null {
  const match = latex.match(
    /(?:\\left\s*)?(?:\\lbrack|\[)([^;]*?);([^;]*?)(?:\\right\s*)?(?:\\rbrack|\])$/,
  );

  if (!match || match.index === undefined) {
    return null;
  }

  const x = match[1].trim() || "\\placeholder{}";
  const y = match[2].trim() || "\\placeholder{}";
  const matrix = `\\begin{bmatrix}${x}\\\\${y}\\end{bmatrix}`;

  return latex.slice(0, match.index) + matrix;
}
