import { useEffect, useRef } from "react";
import "mathlive";
import type { MathfieldElement } from "mathlive";
import { convertBracketedVector } from "@engine/vector/vectorNotation";
import "./VectorEquationEditor.css";

type VectorEquationEditorProps = {
  value: string;
  onInput: (latex: string) => void;
  onCommit: () => void;
};

export default function VectorEquationEditor({
  value,
  onInput,
  onCommit,
}: VectorEquationEditorProps) {
  const fieldRef = useRef<MathfieldElement>(null);
  const onInputRef = useRef(onInput);
  const onCommitRef = useRef(onCommit);
  const initialValueRef = useRef(value);

  useEffect(() => {
    onInputRef.current = onInput;
    onCommitRef.current = onCommit;
  }, [onInput, onCommit]);

  useEffect(() => {
    const field = fieldRef.current;

    if (!field) {
      return;
    }

    field.value = initialValueRef.current;
    field.mathVirtualKeyboardPolicy = "manual";

    const handleInput = () => {
      const convertedValue = convertBracketedVector(field.value);

      if (convertedValue) {
        field.value = convertedValue;
        onInputRef.current(convertedValue);
        return;
      }

      onInputRef.current(field.value);
    };
    const handleBlur = () => {
      onCommitRef.current();
    };

    field.addEventListener("input", handleInput);
    field.addEventListener("focusout", handleBlur);
    field.focus();

    return () => {
      field.removeEventListener("input", handleInput);
      field.removeEventListener("focusout", handleBlur);
    };
  }, []);

  useEffect(() => {
    const field = fieldRef.current;

    if (field && field.value !== value) {
      field.value = value;
    }
  }, [value]);

  return (
    <math-field
      ref={fieldRef}
      className="vector-equation-editor block min-h-mathfield w-full rounded-md border border-line bg-ink px-2 py-2 text-base text-paper"
      aria-label="Vector equation"
      math-virtual-keyboard-policy="manual"
    />
  );
}
