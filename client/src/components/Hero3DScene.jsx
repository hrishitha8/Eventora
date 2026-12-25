import { motion } from 'framer-motion';
import { CalendarCheck2, ShieldCheck, Sparkles, Users, Award } from 'lucide-react';

const Hero3DScene = ({ stats }) => (
  <div className="perspective-1200 relative mx-auto w-full max-w-lg py-6">
    {/* Ambient Glowing Orbs */}
    <div className="pointer-events-none absolute -left-8 top-2 h-44 w-44 rounded-full bg-emerald-500/20 blur-3xl animate-pulse-slow" />
    <div className="pointer-events-none absolute -right-6 bottom-0 h-52 w-52 rounded-full bg-electric-500/25 blur-3xl animate-pulse-slow" />

    {/* Main 3D Glass Card */}
    <motion.div
      initial={{ opacity: 0, rotateY: -12, rotateX: 8, y: 24 }}
      animate={{ opacity: 1, rotateY: -6, rotateX: 4, y: 0 }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
      whileHover={{ rotateY: 0, rotateX: 0, scale: 1.02 }}
      className="glass-panel relative z-10 overflow-hidden p-5 sm:p-6"
    >
      <div className="relative h-52 overflow-hidden rounded-xl border border-white/10">
        <img
          src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1000&q=80"
          alt="Conference hall filled with engaged attendees"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/30 to-transparent" />
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300 backdrop-blur-md">
              <Sparkles className="h-3 w-3" /> Live Platform
            </span>
            <p className="mt-1 font-display text-lg font-bold text-white">Eventora Command Hub</p>
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-white/10 bg-navy-950/60 p-3 text-center">
          <p className="font-display text-xl font-bold text-emerald-300">
            {stats?.totalEvents ?? '8+'}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">Events</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-navy-950/60 p-3 text-center">
          <p className="font-display text-xl font-bold text-electric-300">
            {stats?.approvedRegistrations ?? '5+'}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">Confirmed</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-navy-950/60 p-3 text-center">
          <p className="font-display text-xl font-bold text-teal-300">
            {stats?.approvedVolunteers ?? '2+'}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">Volunteers</p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between rounded-xl border border-emerald-500/20 bg-emerald-500/[0.08] px-3.5 py-2.5 text-xs text-emerald-200">
        <span className="flex items-center gap-2 font-medium">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          Atomic seat reservation active
        </span>
        <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
      </div>
    </motion.div>

    {/* Floating Badge Top Right */}
    <motion.div
      animate={{ y: [0, -10, 0] }}
      transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      className="glass-card absolute -right-3 -top-2 z-20 hidden items-center gap-2.5 rounded-2xl border-emerald-400/30 px-3.5 py-2.5 sm:flex"
    >
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300">
        <CalendarCheck2 className="h-4 w-4" />
      </div>
      <div>
        <p className="text-[11px] text-slate-400">Instant Tracking</p>
        <p className="text-xs font-bold text-white">Real-time Approvals</p>
      </div>
    </motion.div>

    {/* Floating Badge Bottom Left */}
    <motion.div
      animate={{ y: [0, 10, 0] }}
      transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
      className="glass-card absolute -bottom-3 -left-4 z-20 hidden items-center gap-2.5 rounded-2xl border-electric-400/30 px-3.5 py-2.5 sm:flex"
    >
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-electric-500/20 text-electric-300">
        <Award className="h-4 w-4" />
      </div>
      <div>
        <p className="text-[11px] text-slate-400">Impact Network</p>
        <p className="text-xs font-bold text-white flex items-center gap-1">
          <Users className="h-3 w-3 text-emerald-400" /> Volunteer Ready
        </p>
      </div>
    </motion.div>
  </div>
);

export default Hero3DScene;
