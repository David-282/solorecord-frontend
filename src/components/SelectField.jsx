import { useId } from 'react';

// Label + select. Pass <option> elements as children.
export default function SelectField({ label, children, ...selectProps }) {
  const id = useId();
  return (
    <div className="field">
      <div className="field__row">
        <label className="field__label" htmlFor={id}>{label}</label>
      </div>
      <select id={id} className="input" {...selectProps}>{children}</select>
    </div>
  );
}
