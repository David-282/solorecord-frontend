import { Link } from 'react-router-dom';
import EmptyState from '../components/ui/EmptyState';
import { common } from '../strings';

// Shown when a signed-in user opens a page their role is not allowed to use.
export default function Forbidden() {
  return (
    <EmptyState
      title={common.forbiddenTitle}
      action={<Link className="btn btn--sm btn--outline" to="/">{common.home}</Link>}
    >
      {common.forbiddenBody}
    </EmptyState>
  );
}
