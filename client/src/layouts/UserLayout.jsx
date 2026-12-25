import { useState } from 'react';
import { Outlet, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  CalendarCheck,
  HeartHandshake,
  Award,
  Bell,
  Menu,
  Compass,
} from 'lucide-react';
import Sidebar from '../components/Sidebar';

const USER_NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/dashboard/registrations', label: 'My Registrations', icon: CalendarCheck },
  { to: '/dashboard/volunteers', label: 'Volunteer Applications', icon: HeartHandshake },
  { to: '/dashboard/participated', label: 'Participated Events', icon: Award },
  { to: '/dashboard/notifications', label: 'Notifications', icon: Bell },
  { to: '/dashboard/profile', label: 'My Profile', icon: User },
];

const UserLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-navy-950">
      <Sidebar
        items={USER_NAV}
        title="Member Portal"
        badge="USER / VOLUNTEER"
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/10 bg-navy-950/80 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-200 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-semibold text-slate-300">Eventora Workspace</span>
          </div>
          <Link to="/events" className="btn-secondary px-3.5 py-2 text-xs">
            <Compass className="h-4 w-4 text-emerald-400" /> Explore Events
          </Link>
        </header>
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default UserLayout;
