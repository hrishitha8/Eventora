import { useState } from 'react';
import { Outlet, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarDays,
  PlusCircle,
  ClipboardList,
  HeartHandshake,
  Users,
  FileText,
  BarChart3,
  Settings,
  Menu,
} from 'lucide-react';
import Sidebar from '../components/Sidebar';

const ADMIN_NAV = [
  { to: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/events', label: 'Events', icon: CalendarDays },
  { to: '/admin/events/create', label: 'Create Event', icon: PlusCircle },
  { to: '/admin/registrations', label: 'Registrations', icon: ClipboardList },
  { to: '/admin/volunteers', label: 'Volunteers', icon: HeartHandshake },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/documents', label: 'Documents', icon: FileText },
  { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
  { to: '/admin/profile', label: 'Settings', icon: Settings },
];

const AdminLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-navy-950">
      <Sidebar
        items={ADMIN_NAV}
        title="Admin Console"
        badge="ADMINISTRATOR"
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
            <span className="text-sm font-semibold text-slate-300">Eventora Administration</span>
          </div>
          <Link to="/admin/events/create" className="btn-primary px-3.5 py-2 text-xs">
            <PlusCircle className="h-4 w-4" /> New Event
          </Link>
        </header>
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
