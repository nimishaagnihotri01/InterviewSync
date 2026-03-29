import { Bell } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { useSocket } from '../../hooks/useSocket';
import {
  fetchNotifications,
  markNotificationRead,
  prependNotification,
} from '../../store/slices/notificationSlice';

export const NotificationBell = () => {
  const [open, setOpen] = useState(false);
  const dispatch = useDispatch();
  const socket = useSocket();
  const user = useSelector((state) => state.auth.user);
  const notifications = useSelector((state) => state.notifications.items);

  useEffect(() => {
    if (!user) {
      return;
    }

    dispatch(fetchNotifications());
  }, [dispatch, user]);

  useEffect(() => {
    if (!socket) {
      return undefined;
    }

    const handleNotification = (notification) => {
      dispatch(prependNotification(notification));
    };

    socket.on('notification:new', handleNotification);

    return () => {
      socket.off('notification:new', handleNotification);
    };
  }, [dispatch, socket]);

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.isRead).length,
    [notifications],
  );

  return (
    <div className="relative">
      <button
        className="relative rounded-2xl bg-white/80 p-3 ring-1 ring-slate-200 transition hover:bg-white dark:bg-slate-900 dark:ring-slate-700"
        onClick={() => setOpen((current) => !current)}
      >
        <Bell className="h-5 w-5" />
        {unreadCount ? (
          <span className="absolute right-1 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-ember px-1 text-[10px] font-bold text-white">
            {unreadCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="absolute right-0 top-14 z-30 w-80 rounded-3xl border border-slate-200 bg-white p-4 shadow-panel dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 flex items-center justify-between">
            <p className="font-display text-lg font-semibold">Notifications</p>
          </div>
          <div className="space-y-3">
            {notifications.slice(0, 6).map((notification) => (
              <button
                key={notification._id}
                className="w-full rounded-2xl bg-slate-50 px-4 py-3 text-left dark:bg-slate-800"
                onClick={() => dispatch(markNotificationRead(notification._id))}
              >
                <p className="text-sm font-semibold">{notification.title}</p>
                <p className="mt-1 text-xs text-slate-500">{notification.body}</p>
              </button>
            ))}
            {!notifications.length ? (
              <p className="text-sm text-slate-500">Nothing new right now.</p>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
};
