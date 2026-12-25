import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Sparkles, LogOut, X, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ items, title, badge, mobileOpen, onClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const content = (
    <div className="flex h-full flex-col border-r border-white/10 bg-navy-900/95 backdrop-blur-2xl">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-electric-500 text-navy-950">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <span className="font-display text-lg font-extrabold text-white">
              Event<span className="text-emerald-400">ora</span>
            </span>
          </div>
        </Link>
        <button
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="border-b border-white/5 px-5 py-4">
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{title}</p>
        <p className="mt-1 truncate text-sm font-semibold text-white">{user?.fullName}</p>
        <span className="mt-1 inline-block rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
          {badge}
        </span>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'border border-emerald-500/30 bg-gradient-to-r from-emerald-500/20 to-electric-500/10 text-white shadow-sm'
                    : 'border border-transparent text-slate-400 hover:bg-white/5 hover:text-slate-100'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="space-y-2 border-t border-white/10 p-3">
        <Link
          to="/events"
          onClick={onClose}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-400 transition hover:bg-white/5 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Browse Public Site
        </Link>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-300 transition hover:bg-rose-500/15"
        >
          <LogOut className="h-4 w-4" /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 lg:block">{content}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-navy-950/80 backdrop-blur-sm" onClick={onClose} />
          <aside className="relative z-10 w-64 max-w-[82vw]">{content}</aside>
        </div>
      )}
    </>
  );
};

export default Sidebar;
