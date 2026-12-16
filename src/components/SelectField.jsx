import { useId } from 'react';

// Label + select. Pass <option> elements as children, and `error` to show a message.
export default function SelectField({ label, error, children, ...selectProps }) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div className="field">
      <div className="field__row">
        <label className="field__label" htmlFor={id}>{label}</label>
      </div>
      <select
        id={id}
        className="input"
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? errorId : undefined}
        {...selectProps}
      >
        {children}
      </select>
      {error && <p id={errorId} className="field__error">{error}</p>}
    </div>
  );
}
