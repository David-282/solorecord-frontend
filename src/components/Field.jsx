import { useId } from 'react';

// Label + input. Extra props (type, value, onChange, autoComplete...) go to the input.
export default function Field({ label, link, ...inputProps }) {
  const id = useId();
  return (
    <div className="field">
      <div className="field__row">
        <label className="field__label" htmlFor={id}>{label}</label>
        {link}
      </div>
      <input id={id} className="input" {...inputProps} />
    </div>
  );
}
