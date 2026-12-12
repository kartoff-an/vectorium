export const VECTOR_COLOR_TOKENS = [
  "vector-orange",
  "vector-violet",
  "vector-cyan",
  "vector-yellow",
  "vector-pink",
  "vector-lime",
  "vector-rose",
  "vector-sky",
] as const;

export type VectorColorToken = (typeof VECTOR_COLOR_TOKENS)[number];
export type ThemeColorToken =
  | VectorColorToken
  | "ink"
  | "surface"
  | "surface-raised"
  | "paper"
  | "muted"
  | "line"
  | "feedback-error"
  | "highlight"
  | "tooltip-background"
  | "tooltip-border"
  | "coordinate-label-background"
  | "coordinate-label"
  | "panel-row"
  | "panel-row-hover";

export function getThemeColor(token: ThemeColorToken): string {
  const color = window
    .getComputedStyle(document.documentElement)
    .getPropertyValue(`--color-${token}`)
    .trim();

  if (!color) {
    throw new Error(`Theme color token "${token}" is not defined.`);
  }

  return color;
}
