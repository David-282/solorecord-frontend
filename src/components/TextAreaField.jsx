import { useId } from 'react';

// Label + textarea. Pass `error` to show a message and mark the box invalid.
export default function TextAreaField({ label, error, ...props }) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div className="field">
      <div className="field__row">
        <label className="field__label" htmlFor={id}>{label}</label>
      </div>
      <textarea
        id={id}
        className="input"
        rows={4}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? errorId : undefined}
        {...props}
      />
      {error && <p id={errorId} className="field__error">{error}</p>}
    </div>
  );
}
