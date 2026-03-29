import { CalendarRange, LayoutDashboard, Shield, Sparkles } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';

import { cn } from '../../utils/cn';

const navByRole = {
  candidate: [
    { to: '/candidate', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/practice', label: 'Practice', icon: Sparkles },
  ],
  interviewer: [
    { to: '/recruiter', label: 'Recruiter Hub', icon: CalendarRange },
    { to: '/practice', label: 'Practice', icon: Sparkles },
  ],
  admin: [
    { to: '/admin', label: 'Admin Panel', icon: Shield },
    { to: '/recruiter', label: 'Recruiter Hub', icon: CalendarRange },
  ],
};

export const Sidebar = () => {
  const user = useSelector((state) => state.auth.user);
  const items = navByRole[user?.role] ?? navByRole.candidate;

  return (
    <aside className="hidden w-72 flex-col border-r border-white/50 bg-white/75 px-6 py-8 backdrop-blur xl:flex dark:border-slate-800 dark:bg-slate-950/60">
      <div>
        <p className="font-display text-2xl font-bold">InterviewSync</p>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Real-time technical interviews that feel prepared, calm, and rigorous.
        </p>
      </div>

      <nav className="mt-10 space-y-2">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800',
                  isActive &&
                    'bg-slate-900 text-white shadow-lg dark:bg-blue-500 dark:text-white',
                )
              }
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
};
