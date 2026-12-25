import { useCallback, useEffect, useState } from 'react';
import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import { notificationAPI } from '../../services/endpoints';
import { useToast } from '../../context/ToastContext';
import { formatTimeAgo, getApiError } from '../../utils/format';
import EmptyState from '../../components/EmptyState';
import LoadingSpinner from '../../components/LoadingSpinner';

const NotificationsPage = () => {
  const toast = useToast();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const { data } = await notificationAPI.list({ limit: 50 });
      setNotifications(data.data.notifications || []);
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleMarkRead = async (id) => {
    try {
      await notificationAPI.markRead(id);
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationAPI.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      toast.success('All notifications marked as read.');
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleDelete = async (id) => {
    try {
      await notificationAPI.remove(id);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
      toast.success('Notification removed.');
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  if (loading) return <LoadingSpinner fullScreen label="Loading notifications..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">Inbox</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-white">Notifications</h1>
        </div>
        {notifications.some((n) => !n.isRead) && (
          <button onClick={handleMarkAllRead} className="btn-secondary text-xs">
            <CheckCheck className="h-4 w-4 text-emerald-400" /> Mark All as Read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications"
          description="You will receive updates here when your registrations or volunteer applications are reviewed."
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n._id}
              onClick={() => !n.isRead && handleMarkRead(n._id)}
              className={`glass-card flex cursor-pointer items-start justify-between gap-4 p-5 transition ${
                n.isRead ? 'opacity-75' : 'border-emerald-500/35 bg-emerald-500/[0.06]'
              }`}
            >
              <div>
                <div className="flex items-center gap-2.5">
                  {!n.isRead && <span className="h-2 w-2 rounded-full bg-emerald-400" />}
                  <h3 className="text-sm font-bold text-white">{n.title}</h3>
                  <span className="text-xs text-slate-500">{formatTimeAgo(n.createdAt)}</span>
                </div>
                <p className="mt-1.5 text-sm text-slate-300">{n.message}</p>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(n._id);
                }}
                className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-500/15 hover:text-rose-300"
                aria-label="Delete notification"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
