import { DIAL_CODES } from '@shadiwaly/shared';

type DialPhoneProps = {
  id: string;
  label: string;
  dial: string;
  number: string;
  onDial: (value: string) => void;
  onNumber: (value: string) => void;
  hint?: string;
  error?: string;
};

export function DialPhone({
  id,
  label,
  dial,
  number,
  onDial,
  onNumber,
  hint,
  error,
}: DialPhoneProps) {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;

  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <div className="mt-1.5 flex gap-2">
        <select
          aria-label={label}
          value={dial}
          onChange={(event) => onDial(event.target.value)}
          className="field-input w-[104px] shrink-0"
        >
          {DIAL_CODES.map((item, index) => (
            <option key={`${item.country}-${item.dial}-${index}`} value={item.dial}>
              {item.country} {item.dial}
            </option>
          ))}
        </select>
        <input
          id={id}
          name={id}
          type="tel"
          inputMode="tel"
          dir="ltr"
          autoComplete="tel-national"
          value={number}
          onChange={(event) => onNumber(event.target.value)}
          className="field-input min-w-0 flex-1"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : hint ? hintId : undefined}
        />
      </div>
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
