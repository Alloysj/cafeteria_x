import { Link } from 'react-router-dom';
import { EmptyState } from '../components/feedback';
export default function AccessDenied() {
  return (
    <EmptyState
      title="Access unavailable"
      description="This workspace requires a verified staff account. Staff access will be enabled in the next stage."
      action={
        <Link className="btn btn-primary" to="/cafeteria">
          Back to menu
        </Link>
      }
    />
  );
}
