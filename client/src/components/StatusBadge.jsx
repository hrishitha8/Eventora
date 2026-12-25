const STATUS_STYLES = {
  Approved: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Published: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Attended: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Participated: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Present: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Active: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Pending: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Draft: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
  Late: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Completed: 'bg-electric-500/15 text-electric-300 border-electric-500/30',
  Rejected: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  Cancelled: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  Absent: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  Inactive: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  Withdrawn: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
  'Not Marked': 'bg-slate-500/10 text-slate-400 border-white/10',
  ADMIN: 'bg-electric-500/20 text-electric-300 border-electric-400/40',
  USER: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
};

const StatusBadge = ({ status, className = '' }) => {
  const style = STATUS_STYLES[status] || 'bg-white/10 text-slate-300 border-white/15';
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style} ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status || 'Unknown'}
    </span>
  );
};

export default StatusBadge;
