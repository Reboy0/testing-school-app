"use client";

import { borderFor, controlClassName, FieldShell } from "@/components/FieldShell";

export function Field({
  id, label, type = "text", value, onChange, errors, autoComplete, placeholder, required, inputMode,
}: {
  id: string; label: string; type?: string; value: string;
  onChange: (value: string) => void; errors?: string[]; autoComplete?: string; placeholder?: string;
  required?: boolean; inputMode?: "numeric";
}) {
  const hasErrors = Boolean(errors?.length);
  return (
    <FieldShell id={id} label={label} required={required} errors={errors}>
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        autoComplete={autoComplete}
        placeholder={placeholder}
        inputMode={inputMode}
        aria-required={required || undefined}
        aria-invalid={hasErrors || undefined}
        aria-describedby={hasErrors ? `${id}-error` : undefined}
        onChange={(event) => onChange(event.target.value)}
        className={`${controlClassName} ${borderFor(hasErrors)}`}
      />
    </FieldShell>
  );
}
