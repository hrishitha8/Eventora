import { Inbox } from 'lucide-react';

const EmptyState = ({ icon: Icon = Inbox, title = 'No data found', description = '', action = null }) => (
  <div className="glass-card flex flex-col items-center justify-center px-6 py-14 text-center">
    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-emerald-400">
      <Icon className="h-7 w-7" />
    </div>
    <h3 className="text-lg font-semibold text-white">{title}</h3>
    {description && <p className="mt-1.5 max-w-md text-sm text-slate-400">{description}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export default EmptyState;
