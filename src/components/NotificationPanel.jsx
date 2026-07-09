import { useNotifications } from '../hooks/useFetch';
import { useToast } from '../context/useToast';
import api from '../lib/api';
import { X, CheckCheck } from 'lucide-react';
import clsx from 'clsx';

const typeColors = {
  success: 'text-emerald-400',
  info: 'text-cyan-400',
  warning: 'text-amber-400',
  error: 'text-rose-400',
};

export default function NotificationPanel({ onClose }) {
  const { data, refetch } = useNotifications();
  const { addToast } = useToast();
  const notifications = data?.data || [];

  const handleMarkAllRead = async () => {
    try {
      await api.markAllNotificationsRead();
      refetch();
      addToast('All notifications marked as read', 'success');
    } catch {
      addToast('Failed to mark notifications', 'error');
    }
  };

  return (
    <div className="fixed inset-x-3 top-16 z-50 w-auto max-w-sm rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl sm:absolute sm:inset-auto sm:right-0 sm:top-full sm:mt-2 sm:w-80">
      <div className="flex items-center justify-between border-b border-slate-800 p-4">
        <h3 className="font-semibold text-white">Notifications</h3>
        <div className="flex gap-2">
          <button
            onClick={handleMarkAllRead}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Mark all as read"
          >
            <CheckCheck size={16} />
          </button>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Close notifications"
          >
            <X size={16} />
          </button>
        </div>
      </div>
      <div className="max-h-[65vh] overflow-y-auto p-2 sm:max-h-80">
        {notifications.length === 0 ? (
          <p className="p-4 text-center text-sm text-slate-500">No notifications</p>
        ) : (
          notifications.map((n, i) => (
            <div
              key={n._id || i}
              className={clsx(
                'rounded-xl p-3 transition hover:bg-slate-800/50',
                !n.read && 'bg-slate-800/30',
              )}
            >
              <p className={clsx('text-sm font-medium', typeColors[n.type] || 'text-white')}>{n.title}</p>
              <p className="mt-0.5 text-xs text-slate-400">{n.message}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
