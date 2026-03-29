import { Link } from 'react-router-dom';

import { Button } from '../components/ui/Button';

export const NotFoundPage = () => (
  <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
    <p className="font-display text-6xl font-bold">404</p>
    <p className="text-lg text-slate-500">That page drifted out of sync.</p>
    <Link to="/">
      <Button>Back to home</Button>
    </Link>
  </div>
);
