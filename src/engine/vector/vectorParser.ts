export type ParsedVectorEquation = {
  name: string | undefined;
  x: number;
  y: number;
};

const SUPPORTED_GREEK_NAMES = new Set([
  "alpha",
  "beta",
  "gamma",
  "delta",
  "epsilon",
  "zeta",
  "eta",
  "theta",
  "iota",
  "kappa",
  "lambda",
  "mu",
  "nu",
  "xi",
  "pi",
  "rho",
  "sigma",
  "tau",
  "upsilon",
  "phi",
  "chi",
  "psi",
  "omega",
]);

export function parseVectorEquation(latex: string): ParsedVectorEquation {
  const expression = latex.trim();

  if (!expression) {
    throw new Error("Enter a two-dimensional vector.");
  }

  const equalsIndex = expression.indexOf("=");
  const name = equalsIndex < 0 ? undefined : parseName(expression.slice(0, equalsIndex));
  const vectorExpression = equalsIndex < 0 ? expression : expression.slice(equalsIndex + 1).trim();

  if (equalsIndex >= 0 && expression.indexOf("=", equalsIndex + 1) >= 0) {
    throw new Error("Use one vector equation with a single equals sign.");
  }

  const components = parseComponents(vectorExpression);

  if (components.length !== 2) {
    throw new Error("A 2D vector must have exactly two components.");
  }

  return {
    name,
    x: parseNumericExpression(components[0]),
    y: parseNumericExpression(components[1]),
  };
}

function parseName(source: string): string {
  let name = source.trim();
  const styledName = name.match(/^\\(?:mathbf|boldsymbol|vec|mathrm|mathit)\s*\{([\s\S]*)\}$/);

  if (styledName) {
    name = styledName[1].trim();
  }

  const greekName = name.match(/^\\([A-Za-z]+)(?:_\{?([A-Za-z0-9]+)\}?)?$/);

  if (greekName && SUPPORTED_GREEK_NAMES.has(greekName[1])) {
    return greekName[2] ? `\\${greekName[1]}_{${greekName[2]}}` : `\\${greekName[1]}`;
  }

  const letterName = name.match(/^([A-Za-z])(?:_\{?([A-Za-z0-9]+)\}?)?$/);

  if (letterName) {
    return letterName[2] ? `${letterName[1]}_{${letterName[2]}}` : letterName[1];
  }

  throw new Error("Use a single letter or supported Greek letter as the vector name.");
}

function parseComponents(source: string): string[] {
  const matrix = source.match(/^\\begin\{(bmatrix|pmatrix|vmatrix|matrix)\}([\s\S]*?)\\end\{\1\}$/);

  if (matrix) {
    const rows = matrix[2].split(/\\\\/).map((component) => component.trim());

    return rows.length === 1 && rows[0].includes("&")
      ? rows[0].split("&").map((component) => component.trim())
      : rows;
  }

  const bracketed = source
    .trim()
    .replace(/^\\left\s*/, "")
    .replace(/\\right\s*$/, "");
  const delimiters = new Map([
    ["[", "]"],
    ["(", ")"],
    ["{", "}"],
  ]);
  const closingDelimiter = delimiters.get(bracketed[0]);

  if (!closingDelimiter || !bracketed.endsWith(closingDelimiter)) {
    throw new Error("Use a two-component vector such as [x, y] or a column vector.");
  }

  const content = bracketed.slice(1, -1);
  const components: string[] = [];
  let nesting = 0;
  let start = 0;

  for (let index = 0; index < content.length; index += 1) {
    const character = content[index];

    if (character === "(" || character === "{" || character === "[") {
      nesting += 1;
    } else if (character === ")" || character === "}" || character === "]") {
      nesting -= 1;
    } else if ((character === "," || character === ";") && nesting === 0) {
      components.push(content.slice(start, index).trim());
      start = index + 1;
    }
  }

  components.push(content.slice(start).trim());

  return components;
}

function parseNumericExpression(source: string): number {
  const normalized = normalizeNumericExpression(source);
  const tokens = normalized.match(/(?:\d+(?:\.\d*)?|\.\d+)|[()+\-*/^]/g) ?? [];

  if (tokens.length === 0 || normalized.replace(/\s/g, "") !== tokens.join("")) {
    throw new Error("Vector components must contain numeric expressions.");
  }

  let index = 0;

  const parsePrimary = (): number => {
    const token = tokens[index];

    if (token === "+" || token === "-") {
      index += 1;
      const value = parsePrimary();

      return token === "-" ? -value : value;
    }

    if (token === "(") {
      index += 1;
      const value = parseSum();

      if (tokens[index] !== ")") {
        throw new Error("Vector components contain unmatched parentheses.");
      }

      index += 1;
      return value;
    }

    if (!token || !/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(token)) {
      throw new Error("Vector components must contain numeric expressions.");
    }

    index += 1;
    return Number(token);
  };

  const parsePower = (): number => {
    const base = parsePrimary();

    if (tokens[index] !== "^") {
      return base;
    }

    index += 1;
    return base ** parsePower();
  };

  const parseProduct = (): number => {
    let value = parsePower();

    while (tokens[index] === "*" || tokens[index] === "/") {
      const operator = tokens[index];
      index += 1;
      const operand = parsePower();

      if (operator === "/" && operand === 0) {
        throw new Error("Vector components must evaluate to finite numbers.");
      }

      value = operator === "*" ? value * operand : value / operand;
    }

    return value;
  };

  const parseSum = (): number => {
    let value = parseProduct();

    while (tokens[index] === "+" || tokens[index] === "-") {
      const operator = tokens[index];
      index += 1;
      const operand = parseProduct();
      value = operator === "+" ? value + operand : value - operand;
    }

    return value;
  };

  const value = parseSum();

  if (index !== tokens.length || !Number.isFinite(value)) {
    throw new Error("Vector components must evaluate to finite numbers.");
  }

  return value;
}

function normalizeNumericExpression(source: string): string {
  let normalized = source.trim();
  const fractionStart = normalized.indexOf("\\frac{");

  if (fractionStart >= 0) {
    const numerator = readGroup(normalized, fractionStart + "\\frac".length);
    const denominator = readGroup(normalized, numerator.end);
    normalized =
      normalized.slice(0, fractionStart) +
      `((${normalizeNumericExpression(numerator.value)})/(${normalizeNumericExpression(denominator.value)}))` +
      normalizeNumericExpression(normalized.slice(denominator.end));
    return normalized;
  }

  return normalized
    .replace(/\\(?:left|right)\s*/g, "")
    .replace(/\\(?:cdot|times)/g, "*")
    .replace(/\\div/g, "/")
    .replace(/\\,/g, "")
    .replace(/\^\s*\{/g, "^(")
    .replace(/{/g, "(")
    .replace(/}/g, ")");
}

function readGroup(source: string, start: number): { value: string; end: number } {
  while (/\s/.test(source[start] ?? "")) {
    start += 1;
  }

  if (source[start] !== "{") {
    throw new Error("Fractions must use braced numerator and denominator values.");
  }

  let depth = 1;
  let index = start + 1;

  while (index < source.length && depth > 0) {
    if (source[index] === "{") {
      depth += 1;
    } else if (source[index] === "}") {
      depth -= 1;
    }
    index += 1;
  }

  if (depth !== 0) {
    throw new Error("Vector components contain an incomplete fraction.");
  }

  return {
    value: source.slice(start + 1, index - 1),
    end: index,
  };
}
