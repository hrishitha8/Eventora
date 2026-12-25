import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  HeartHandshake,
  ArrowRight,
  Activity,
  MapPin,
} from 'lucide-react';
import { dashboardAPI, notificationAPI } from '../../services/endpoints';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatDate, formatTimeAgo, getApiError } from '../../utils/format';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import NotificationPanel from '../../components/NotificationPanel';
import { SkeletonStat } from '../../components/Skeleton';

const UserDashboardPage = () => {
  const { user } = useAuth();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    try {
      const res = await dashboardAPI.user();
      setData(res.data.data);
    } catch (err) {
      toast.error(getApiError(err, 'Unable to load dashboard.'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleMarkRead = async (id) => {
    try {
      await notificationAPI.markRead(id);
      await loadDashboard();
    } catch {
      // ignore
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationAPI.markAllRead();
      toast.success('All notifications marked as read.');
      await loadDashboard();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const stats = data?.stats;

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="glass-panel flex flex-col justify-between gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">
            Personal Dashboard
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-white sm:text-3xl">
            Welcome back, {user?.fullName?.split(' ')[0] || 'Member'} 👋
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            {user?.organization || 'Eventora Community Member'} • Track your seats, volunteer roles, and notifications.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/events" className="btn-primary">
            Explore Events <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/dashboard/profile" className="btn-secondary">
            Edit Profile
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <SkeletonStat key={i} />)
        ) : (
          <>
            <StatCard
              title="Total Registered"
              value={stats?.totalRegistrations}
              subtitle={`${stats?.upcomingEvents || 0} upcoming events`}
              icon={CalendarCheck}
              accent="blue"
            />
            <StatCard
              title="Approved Seats"
              value={stats?.approvedRegistrations}
              subtitle={`${stats?.participatedEvents || 0} attended`}
              icon={CheckCircle2}
              accent="emerald"
              delay={0.05}
            />
            <StatCard
              title="Pending Approvals"
              value={stats?.pendingRegistrations}
              subtitle="Awaiting admin review"
              icon={Clock}
              accent="amber"
              delay={0.1}
            />
            <StatCard
              title="Volunteer Apps"
              value={stats?.volunteerApplications}
              subtitle={`${stats?.approvedVolunteers || 0} approved roles`}
              icon={HeartHandshake}
              accent="purple"
              delay={0.15}
            />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-8">
          {/* A. Upcoming Events */}
          <div className="glass-card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Upcoming Registered Events</h2>
              <Link to="/events" className="text-xs font-semibold text-emerald-300 hover:text-emerald-200">
                Find more →
              </Link>
            </div>
            {data?.upcomingEvents?.length ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {data.upcomingEvents.map((reg) => (
                  <Link
                    key={reg._id}
                    to={`/events/${reg.event?._id}`}
                    className="group rounded-xl border border-white/10 bg-navy-950/60 p-4 transition hover:border-emerald-400/40"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase text-emerald-300">
                        {reg.event?.category}
                      </span>
                      <StatusBadge status={reg.status} />
                    </div>
                    <h3 className="mt-2 truncate font-bold text-white group-hover:text-emerald-300">
                      {reg.event?.title}
                    </h3>
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-400">
                      <MapPin className="h-3.5 w-3.5 text-electric-400" />
                      <span className="truncate">{reg.event?.venue}</span>
                    </p>
                    <p className="mt-1 text-xs text-slate-300">
                      {formatDate(reg.event?.eventDate)} • {reg.event?.startTime}
                    </p>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="py-6 text-center text-sm text-slate-400">
                No upcoming registered events yet. Browse events to book your seat!
              </p>
            )}
          </div>

          {/* B. My Registrations */}
          <div className="glass-card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Recent Registrations</h2>
              <Link to="/dashboard/registrations" className="text-xs font-semibold text-electric-300 hover:text-electric-200">
                View all →
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-xs uppercase text-slate-400">
                    <th className="pb-3 pr-3">Event</th>
                    <th className="pb-3 px-3">Event Date</th>
                    <th className="pb-3 px-3">Registered</th>
                    <th className="pb-3 px-3">Status</th>
                    <th className="pb-3 pl-3">Participation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {data?.recentRegistrations?.length ? (
                    data.recentRegistrations.map((reg) => (
                      <tr key={reg._id}>
                        <td className="py-3 pr-3 font-medium text-white">
                          {reg.event?.title || 'Event removed'}
                        </td>
                        <td className="py-3 px-3 text-xs text-slate-300">
                          {formatDate(reg.event?.eventDate)}
                        </td>
                        <td className="py-3 px-3 text-xs text-slate-400">
                          {formatDate(reg.registeredAt)}
                        </td>
                        <td className="py-3 px-3">
                          <StatusBadge status={reg.status} />
                        </td>
                        <td className="py-3 pl-3">
                          <StatusBadge status={reg.participationStatus} />
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-sm text-slate-400">
                        No registrations recorded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* C. My Volunteer Applications */}
          <div className="glass-card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Volunteer Applications</h2>
              <Link to="/dashboard/volunteers" className="text-xs font-semibold text-electric-300 hover:text-electric-200">
                Manage →
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-xs uppercase text-slate-400">
                    <th className="pb-3 pr-3">Event</th>
                    <th className="pb-3 px-3">Role</th>
                    <th className="pb-3 px-3">Applied</th>
                    <th className="pb-3 pl-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {data?.recentVolunteerApplications?.length ? (
                    data.recentVolunteerApplications.map((app) => (
                      <tr key={app._id}>
                        <td className="py-3 pr-3 font-medium text-white">
                          {app.event?.title || 'Event removed'}
                        </td>
                        <td className="py-3 px-3 text-xs text-electric-300">{app.preferredRole}</td>
                        <td className="py-3 px-3 text-xs text-slate-400">
                          {formatDate(app.createdAt)}
                        </td>
                        <td className="py-3 pl-3">
                          <StatusBadge status={app.status} />
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="py-6 text-center text-sm text-slate-400">
                        You haven&apos;t applied as a volunteer yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Sidebar Widgets */}
        <div className="space-y-6 xl:col-span-4">
          <NotificationPanel
            notifications={data?.notifications || []}
            onMarkRead={handleMarkRead}
            onMarkAllRead={handleMarkAllRead}
            compact
          />

          <div className="glass-card p-5">
            <h3 className="mb-4 flex items-center gap-2 text-base font-bold text-white">
              <Activity className="h-4 w-4 text-electric-400" /> Recent Activity
            </h3>
            {data?.recentActivity?.length ? (
              <div className="space-y-3">
                {data.recentActivity.slice(0, 6).map((act) => (
                  <div key={act._id} className="border-l-2 border-emerald-500/40 pl-3">
                    <p className="text-xs text-slate-200">{act.description}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {formatTimeAgo(act.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-4 text-center text-xs text-slate-400">No recent activity yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboardPage;
