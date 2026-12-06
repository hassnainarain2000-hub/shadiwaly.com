type AuthInputProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: 'text' | 'email' | 'password' | 'tel';
  autoComplete?: string;
  inputMode?: 'text' | 'email' | 'numeric' | 'tel';
  hint?: string;
  error?: string;
  dir?: 'ltr' | 'rtl' | 'auto';
  maxLength?: number;
};

export function AuthInput({
  id,
  label,
  value,
  onChange,
  type = 'text',
  autoComplete,
  inputMode,
  hint,
  error,
  dir = 'ltr',
  maxLength,
}: AuthInputProps) {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = error ? errorId : hint ? hintId : undefined;

  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete={autoComplete}
        inputMode={inputMode}
        dir={dir}
        maxLength={maxLength}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className="field-input mt-1.5"
      />
      {error ? (
        <p id={errorId} role="alert" className="field-error mt-1.5">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="field-hint mt-1.5">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
