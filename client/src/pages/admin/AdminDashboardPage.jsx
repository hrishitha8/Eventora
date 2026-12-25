import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import {
  Users,
  CalendarDays,
  CalendarClock,
  ClipboardList,
  Clock,
  HeartHandshake,
  ArrowRight,
} from 'lucide-react';
import { dashboardAPI } from '../../services/endpoints';
import { useToast } from '../../context/ToastContext';
import { CHART_COLORS } from '../../utils/constants';
import { formatDate, getApiError } from '../../utils/format';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import { SkeletonStat } from '../../components/Skeleton';

const tooltipStyle = {
  backgroundColor: '#0a1226',
  border: '1px solid rgba(255,255,255,0.12)',
  borderRadius: '12px',
  color: '#f8fafc',
  fontSize: '12px',
};

const AdminDashboardPage = () => {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await dashboardAPI.admin();
        setData(res.data.data);
      } catch (err) {
        toast.error(getApiError(err, 'Failed to load admin analytics.'));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [toast]);

  const stats = data?.stats;
  const charts = data?.charts;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">
            Command Center
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-white">
            Admin Overview
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Live metrics, approval queues, and trends pulled directly from MongoDB.
          </p>
        </div>
        <div className="flex gap-3">
          <Link to="/admin/reports" className="btn-secondary text-xs">
            View Reports
          </Link>
          <Link to="/admin/events/create" className="btn-primary text-xs">
            Create Event
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => <SkeletonStat key={i} />)
        ) : (
          <>
            <StatCard title="Total Users" value={stats?.totalUsers} icon={Users} accent="blue" />
            <StatCard title="Total Events" value={stats?.totalEvents} icon={CalendarDays} accent="emerald" />
            <StatCard title="Upcoming Events" value={stats?.upcomingEvents} icon={CalendarClock} accent="purple" />
            <StatCard title="Registrations" value={stats?.totalRegistrations} icon={ClipboardList} accent="blue" />
            <StatCard title="Pending Approvals" value={stats?.pendingApprovals} subtitle={`${stats?.pendingRegistrations || 0} reg • ${stats?.pendingVolunteers || 0} vol`} icon={Clock} accent="amber" />
            <StatCard title="Approved Vols" value={stats?.approvedVolunteers} icon={HeartHandshake} accent="emerald" />
          </>
        )}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* 1. Monthly Event Creation */}
        <div className="glass-card p-6">
          <h2 className="mb-4 text-base font-bold text-white">Monthly Event Creation</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts?.monthlyEvents || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={11} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" name="Events Created" fill="#10b981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2. Registration Trends */}
        <div className="glass-card p-6">
          <h2 className="mb-4 text-base font-bold text-white">Registration Trends</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts?.registrationTrends || []}>
                <defs>
                  <linearGradient id="regGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="appGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={11} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area type="monotone" dataKey="count" name="Total" stroke="#3b82f6" fill="url(#regGrad)" strokeWidth={2} />
                <Area type="monotone" dataKey="approved" name="Approved" stroke="#10b981" fill="url(#appGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* 3. Volunteer Participation */}
        <div className="glass-card p-6">
          <h2 className="mb-4 text-base font-bold text-white">Volunteer Participation</h2>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts?.volunteerParticipation || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={11} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="count" name="Applied" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                <Bar dataKey="approved" name="Approved" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 4. Event Category Distribution */}
        <div className="glass-card p-6">
          <h2 className="mb-4 text-base font-bold text-white">Category Distribution</h2>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts?.categoryDistribution || []}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={78}
                  paddingAngle={3}
                >
                  {(charts?.categoryDistribution || []).map((entry, idx) => (
                    <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 5. Registration Status Breakdown */}
        <div className="glass-card p-6">
          <h2 className="mb-4 text-base font-bold text-white">Registration Status</h2>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts?.registrationStatusBreakdown || []}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={78}
                  paddingAngle={3}
                >
                  {(charts?.registrationStatusBreakdown || []).map((entry) => {
                    const colorMap = {
                      Pending: '#f59e0b',
                      Approved: '#10b981',
                      Rejected: '#f43f5e',
                      Cancelled: '#64748b',
                    };
                    return <Cell key={entry.name} fill={colorMap[entry.name] || '#3b82f6'} />;
                  })}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Tables */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="glass-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-white">Recent Registrations</h2>
            <Link to="/admin/registrations" className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300 hover:text-emerald-200">
              Manage <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {data?.recentRegistrations?.length ? (
              data.recentRegistrations.map((reg) => (
                <div key={reg._id} className="flex items-center justify-between gap-3 rounded-xl border border-white/5 bg-navy-950/60 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">
                      {reg.user?.fullName || 'Unknown'}
                    </p>
                    <p className="truncate text-xs text-slate-400">
                      {reg.event?.title} • {formatDate(reg.createdAt)}
                    </p>
                  </div>
                  <StatusBadge status={reg.status} />
                </div>
              ))
            ) : (
              <p className="py-6 text-center text-xs text-slate-400">No registrations yet.</p>
            )}
          </div>
        </div>

        <div className="glass-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-white">Recent Volunteer Applications</h2>
            <Link to="/admin/volunteers" className="inline-flex items-center gap-1 text-xs font-semibold text-electric-300 hover:text-electric-200">
              Manage <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {data?.recentVolunteers?.length ? (
              data.recentVolunteers.map((v) => (
                <div key={v._id} className="flex items-center justify-between gap-3 rounded-xl border border-white/5 bg-navy-950/60 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{v.fullName}</p>
                    <p className="truncate text-xs text-slate-400">
                      {v.preferredRole} • {v.event?.title}
                    </p>
                  </div>
                  <StatusBadge status={v.status} />
                </div>
              ))
            ) : (
              <p className="py-6 text-center text-xs text-slate-400">No volunteer applications yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
