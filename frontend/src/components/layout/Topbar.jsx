import { LogOut, MoonStar, SunMedium } from 'lucide-react';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

import { NotificationBell } from '../notifications/NotificationBell';
import { Button } from '../ui/Button';
import { authService } from '../../services/authService';
import { logoutLocal } from '../../store/slices/authSlice';
import { toggleDarkMode } from '../../store/slices/uiSlice';

export const Topbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const darkMode = useSelector((state) => state.ui.darkMode);
  const user = useSelector((state) => state.auth.user);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);

    try {
      await authService.logout();
    } catch {
      // We still clear local auth state so the user is not trapped in a broken session.
    } finally {
      dispatch(logoutLocal());
      navigate('/login', { replace: true });
      setIsLoggingOut(false);
    }
  };

  return (
    <header className="flex items-center justify-between px-4 py-5 lg:px-8">
      <div>
        <p className="text-sm text-slate-500 dark:text-slate-400">Logged in as</p>
        <h1 className="font-display text-2xl font-bold">
          {user?.firstName} {user?.lastName}
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <Button variant="secondary" onClick={handleLogout} disabled={isLoggingOut}>
          <LogOut className="mr-2 h-4 w-4" />
          {isLoggingOut ? 'Signing out...' : 'Logout'}
        </Button>
        <button
          onClick={() => dispatch(toggleDarkMode())}
          className="rounded-2xl bg-white/80 p-3 ring-1 ring-slate-200 transition hover:bg-white dark:bg-slate-900 dark:ring-slate-700"
        >
          {darkMode ? <SunMedium className="h-5 w-5" /> : <MoonStar className="h-5 w-5" />}
        </button>
        <NotificationBell />
      </div>
    </header>
  );
};
