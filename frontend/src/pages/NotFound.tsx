import { Link } from 'react-router-dom';
import { EmptyState } from '../components/feedback';
export default function NotFound() {
  return (
    <EmptyState
      title="Page not found"
      description="This page may have moved. Let's get you back to the menu."
      action={
        <Link className="btn btn-primary" to="/cafeteria">
          Browse menu
        </Link>
      }
    />
  );
}
