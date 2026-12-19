import { common } from '../../strings';

// Shown while a page or list is waiting for the server.
export default function Loading({ label = common.loading }) {
  return (
    <p className="loading" role="status">
      <span className="loading__dot" aria-hidden="true" />
      {label}
    </p>
  );
}
