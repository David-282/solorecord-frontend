// A short confirmation after an action succeeds. Announced to screen readers.
export default function Notice({ children }) {
  if (!children) return null;
  return <p className="notice" role="status">{children}</p>;
}
