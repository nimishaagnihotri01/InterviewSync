import { cn } from '../../utils/cn';

export const Badge = ({ children, className }) => (
  <span
    className={cn(
      'inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-500/10 dark:text-blue-200',
      className,
    )}
  >
    {children}
  </span>
);
