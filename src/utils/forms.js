// Moves the cursor to the first field that has an error, in the order the fields appear.
export function focusFirst(form, order, errors) {
  const first = order.find((name) => errors[name]);
  if (first) form?.querySelector(`[name="${first}"]`)?.focus();
}
