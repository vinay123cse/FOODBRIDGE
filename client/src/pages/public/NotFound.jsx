import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="dot-grid grid min-h-[70vh] place-items-center px-4 text-center">
      <div>
        <p className="font-mono text-sm text-muted">404</p>
        <h1 className="mt-2 text-5xl font-semibold tracking-tightest">Nothing on this plate.</h1>
        <p className="mt-3 text-muted">The page you are looking for moved or never existed.</p>
        <Link to="/" className="mt-8 inline-flex h-11 items-center rounded-full bg-brand-gradient px-6 font-semibold text-brand-fg">Back to home</Link>
      </div>
    </div>
  );
}
