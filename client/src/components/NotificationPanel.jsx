import { Link } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { formatTimeAgo } from '../utils/format';

const NotificationPanel = ({ notifications = [], onMarkRead, onMarkAllRead, compact = false }) => (
  <div className="glass-card p-5">
    <div className="mb-4 flex items-center justify-between gap-2">
      <h3 className="flex items-center gap-2 text-base font-bold text-white">
        <Bell className="h-4 w-4 text-emerald-400" /> Notifications
      </h3>
      {notifications.some((n) => !n.isRead) && onMarkAllRead && (
        <button
          type="button"
          onClick={onMarkAllRead}
          className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300 hover:text-emerald-200"
        >
          <CheckCheck className="h-3.5 w-3.5" /> Mark all read
        </button>
      )}
    </div>

    {notifications.length === 0 ? (
      <p className="py-6 text-center text-sm text-slate-400">You&apos;re all caught up!</p>
    ) : (
      <div className="space-y-2.5">
        {notifications.map((n) => (
          <div
            key={n._id}
            onClick={() => !n.isRead && onMarkRead?.(n._id)}
            className={`cursor-pointer rounded-xl border p-3.5 transition ${
              n.isRead
                ? 'border-white/5 bg-white/[0.02] text-slate-400'
                : 'border-emerald-500/30 bg-emerald-500/[0.07] text-slate-200 hover:border-emerald-400/50'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-semibold text-white">{n.title}</p>
              <span className="shrink-0 text-[11px] text-slate-400">{formatTimeAgo(n.createdAt)}</span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">{n.message}</p>
          </div>
        ))}
      </div>
    )}

    {compact && (
      <Link
        to="/dashboard/notifications"
        className="mt-4 block text-center text-xs font-semibold text-electric-300 hover:text-electric-200"
      >
        View all notifications →
      </Link>
    )}
  </div>
);

export default NotificationPanel;
