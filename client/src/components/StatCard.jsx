import { motion } from 'framer-motion';

const ACCENT_MAP = {
  emerald: 'from-emerald-500/20 to-teal-500/5 text-emerald-300 border-emerald-500/25',
  blue: 'from-electric-500/20 to-cyan-500/5 text-electric-300 border-electric-500/25',
  amber: 'from-amber-500/20 to-orange-500/5 text-amber-300 border-amber-500/25',
  purple: 'from-purple-500/20 to-indigo-500/5 text-purple-300 border-purple-500/25',
  rose: 'from-rose-500/20 to-pink-500/5 text-rose-300 border-rose-500/25',
};

const StatCard = ({ title, value, subtitle, icon: Icon, accent = 'emerald', delay = 0 }) => {
  const tone = ACCENT_MAP[accent] || ACCENT_MAP.emerald;
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
      className="glass-card card-3d relative overflow-hidden p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{title}</p>
          <p className="mt-2 font-display text-3xl font-bold tracking-tight text-white">
            {value ?? 0}
          </p>
        </div>
        {Icon && (
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border bg-gradient-to-br ${tone}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      {subtitle && <p className="mt-3 text-xs text-slate-400">{subtitle}</p>}
    </motion.div>
  );
};

export default StatCard;
