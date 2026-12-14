import { Compass } from 'lucide-react';
import Button from '../components/common/Button';

/** Shown for any URL that does not match a route. */
function NotFoundPage() {
  return (
    <div className="container">
      <div className="empty-state">
        <Compass size={36} aria-hidden="true" />
        <h1 className="text-headline-md">Page not found</h1>
        <p>The page you are looking for does not exist.</p>
        <Button to="/">Back to home</Button>
      </div>
    </div>
  );
}

export default NotFoundPage;
