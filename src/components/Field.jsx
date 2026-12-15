import { useId } from 'react';

// Label + input. Pass `error` to show a message and mark the input invalid.
// Extra props (type, value, onChange, autoComplete...) go to the input.
export default function Field({ label, link, error, ...inputProps }) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div className="field">
      <div className="field__row">
        <label className="field__label" htmlFor={id}>{label}</label>
        {link}
      </div>
      <input
        id={id}
        className="input"
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? errorId : undefined}
        {...inputProps}
      />
      {error && <p id={errorId} className="field__error">{error}</p>}
    </div>
  );
}
