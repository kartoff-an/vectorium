import { render } from "katex";
import "katex/dist/katex.min.css";

export function renderLatex(expression: string, element: HTMLElement): void {
  render(expression, element, { output: "html" });
}
