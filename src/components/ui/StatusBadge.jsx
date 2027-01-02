// Colour is decided per status here so every page uses the same one.
// Red is kept for danger, so no status uses it.
const TONES = {
  // outbreak alerts
  OPEN: ['amber', 'Open'],
  ESCALATED: ['indigo', 'Escalated'],
  DISMISSED: ['grey', 'Dismissed'],
  REOPENED: ['teal', 'Reopened'],
  // accounts
  ACTIVE: ['green', 'Active'],
  INACTIVE: ['grey', 'Inactive'],
  PENDING_VERIFICATION: ['amber', 'Pending verification'],
  // lab results
  POSITIVE: ['amber', 'Positive'],
  NEGATIVE: ['green', 'Negative'],
  DRAFT: ['amber', 'Draft'],
  // lab orders
  FULFILLED: ['green', 'Done'],
  // access grants
  GRANTED: ['green', 'Granted'],
  PENDING: ['amber', 'Pending'],
  DENIED: ['grey', 'Denied'],
  REVOKED: ['grey', 'Revoked'],
};

export default function StatusBadge({ status }) {
  const [tone, label] = TONES[status] ?? ['grey', status];
  return <span className={`status status--${tone}`}>{label}</span>;
}
