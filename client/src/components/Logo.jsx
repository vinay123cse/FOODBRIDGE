import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';

export function LogoMark({ className }) {
  return (
    <span className={cn('grid h-8 w-8 place-items-center rounded-[10px] bg-brand-gradient', className)}>
      <svg viewBox="0 0 32 32" className="h-5 w-5" aria-hidden="true"><path d="M9 17c0-4 3-7 7-7 0 4-3 7-7 7zm14-2c0 4-3 7-7 7 0-4 3-7 7-7z" fill="#04210F" /></svg>
    </span>
  );
}
export const Logo = ({ to = '/', text = true }) => (
  <Link to={to} className="flex items-center gap-2 font-semibold tracking-tight">
    <LogoMark />{text && <span className="text-[17px]">FoodBridge</span>}
  </Link>
);
