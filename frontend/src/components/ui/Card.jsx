import { cn } from '../../utils/cn';

export const Card = ({ className, children }) => (
  <div className={cn('glass-panel p-5', className)}>{children}</div>
);
