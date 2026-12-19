import { common } from '../../strings';

// A failed load, with a retry button when the caller can try again.
export default function ErrorState({ message, onRetry }) {
  return (
    <div className="alert alert--block" role="alert">
      <p>{message}</p>
      {onRetry && (
        <button type="button" className="btn btn--sm btn--outline" onClick={onRetry}>
          {common.retry}
        </button>
      )}
    </div>
  );
}
