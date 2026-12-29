import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import { Button } from '../../components/ui/Button';

export function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <p className="text-7xl font-extrabold tracking-tight text-[#16A34A]">404</p>
      <h1 className="mt-3 text-2xl font-bold text-white">Page Out of Bounds</h1>
      <p className="mt-2 text-sm text-slate-400">
        The page you are looking for doesn&apos;t exist or has been moved off the pitch.
      </p>
      <Link to="/" className="mt-6">
        <Button variant="primary" size="lg">
          <Home className="h-4 w-4" />
          Back to Home
        </Button>
      </Link>
    </div>
  );
}
