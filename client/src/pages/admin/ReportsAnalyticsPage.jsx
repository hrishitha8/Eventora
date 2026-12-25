import { useCallback, useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { Download, Filter, RotateCcw } from 'lucide-react';
import { reportAPI, eventAPI } from '../../services/endpoints';
import { downloadBlob } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { APPLICATION_STATUSES, REGISTRATION_STATUSES } from '../../utils/constants';
import { formatDate, getApiError } from '../../utils/format';
import StatCard from '../../components/StatCard';
import DataTable from '../../components/DataTable';

const tooltipStyle = {
  backgroundColor: '#0a1226',
  border: '1px solid rgba(255,255,255,0.12)',
  borderRadius: '12px',
  color: '#f8fafc',
  fontSize: '12px',
};

const ReportsAnalyticsPage = () => {
  const toast = useToast();
  const [eventsList, setEventsList] = useState([]);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState('');

  const [filters, setFilters] = useState({
    eventId: '',
    startDate: '',
    endDate: '',
    registrationStatus: '',
    volunteerStatus: '',
  });

  useEffect(() => {
    eventAPI.list({ limit: 100 }).then((res) => setEventsList(res.data.data.events || [])).catch(() => {});
  }, []);

  const loadReport = useCallback(async () => {
    setLoading(true);
    try {
      const cleanParams = Object.fromEntries(
        Object.entries(filters).filter(([, v]) => Boolean(v))
      );
      const { data } = await reportAPI.overview(cleanParams);
      setReport(data.data);
    } catch (err) {
      toast.error(getApiError(err, 'Failed to generate report.'));
    } finally {
      setLoading(false);
    }
  }, [filters, toast]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const handleExport = async (type) => {
    setExporting(type);
    try {
      const cleanParams = {
        type,
        ...Object.fromEntries(Object.entries(filters).filter(([, v]) => Boolean(v))),
      };
      const res = await reportAPI.exportCsv(cleanParams);
      downloadBlob(res.data, `eventora-${type}-report.csv`);
      toast.success(`Exported ${type} report as CSV!`);
    } catch (err) {
      toast.error(getApiError(err, 'CSV export failed.'));
    } finally {
      setExporting('');
    }
  };

  const resetFilters = () =>
    setFilters({ eventId: '', startDate: '', endDate: '', registrationStatus: '', volunteerStatus: '' });

  const s = report?.summary;

  const eventColumns = [
    { key: 'title', label: 'Event', render: (e) => <span className="font-semibold text-white">{e.title}</span> },
    { key: 'category', label: 'Category', render: (e) => <span className="text-xs text-emerald-300">{e.category}</span> },
    { key: 'eventDate', label: 'Date', render: (e) => formatDate(e.eventDate) },
    { key: 'seats', label: 'Available / Total', render: (e) => `${e.availableSeats} / ${e.totalSeats}` },
    { key: 'approvedRegistrations', label: 'Approved Reg.' },
    { key: 'pendingRegistrations', label: 'Pending Reg.' },
    { key: 'approvedVolunteers', label: 'Approved Vols.' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">Analytics &amp; Export</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-white">Reports &amp; Analytics</h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {['events', 'registrations', 'volunteers'].map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => handleExport(type)}
              disabled={exporting === type}
              className={type === 'events' ? 'btn-primary text-xs' : 'btn-secondary text-xs'}
            >
              <Download className="h-3.5 w-3.5" />
              {exporting === type ? 'Exporting...' : `Export ${type[0].toUpperCase() + type.slice(1)} CSV`}
            </button>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="glass-card space-y-3 p-5">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
            <Filter className="h-3.5 w-3.5" /> Report Filters
          </span>
          <button type="button" onClick={resetFilters} className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-emerald-300">
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
          <select value={filters.eventId} onChange={(e) => setFilters({ ...filters, eventId: e.target.value })} className="input-field">
            <option value="">All Events</option>
            {eventsList.map((ev) => (
              <option key={ev._id} value={ev._id}>{ev.title}</option>
            ))}
          </select>
          <input type="date" value={filters.startDate} onChange={(e) => setFilters({ ...filters, startDate: e.target.value })} className="input-field" aria-label="Start date" />
          <input type="date" value={filters.endDate} onChange={(e) => setFilters({ ...filters, endDate: e.target.value })} className="input-field" aria-label="End date" />
          <select value={filters.registrationStatus} onChange={(e) => setFilters({ ...filters, registrationStatus: e.target.value })} className="input-field">
            <option value="">All Reg. Status</option>
            {REGISTRATION_STATUSES.map((st) => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>
          <select value={filters.volunteerStatus} onChange={(e) => setFilters({ ...filters, volunteerStatus: e.target.value })} className="input-field">
            <option value="">All Volunteer Status</option>
            {APPLICATION_STATUSES.map((st) => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-7">
        <StatCard title="Events" value={s?.totalEvents} accent="emerald" />
        <StatCard title="Participants" value={s?.totalParticipants} accent="blue" />
        <StatCard title="Approved Reg" value={s?.approvedRegistrations} accent="emerald" />
        <StatCard title="Pending Reg" value={s?.pendingRegistrations} accent="amber" />
        <StatCard title="Rejected Reg" value={s?.rejectedRegistrations} accent="rose" />
        <StatCard title="Total Vols" value={s?.totalVolunteers} accent="purple" />
        <StatCard title="Approved Vols" value={s?.approvedVolunteers} accent="emerald" />
      </div>

      {/* Event-Wise Bar Chart */}
      <div className="glass-card p-6">
        <h2 className="mb-4 text-base font-bold text-white">Event-Wise Participation &amp; Volunteers</h2>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={(report?.eventWiseParticipation || []).slice(0, 10)}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
              <XAxis
                dataKey="title"
                stroke="#94a3b8"
                fontSize={11}
                tickFormatter={(v) => (v.length > 16 ? `${v.slice(0, 16)}…` : v)}
              />
              <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={11} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="approvedRegistrations" name="Approved Participants" fill="#10b981" radius={[6, 6, 0, 0]} />
              <Bar dataKey="pendingRegistrations" name="Pending Participants" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              <Bar dataKey="approvedVolunteers" name="Approved Volunteers" fill="#3b82f6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div>
        <h2 className="mb-4 text-lg font-bold text-white">Event-Wise Summary Table</h2>
        <DataTable columns={eventColumns} rows={report?.eventWiseParticipation || []} loading={loading} />
      </div>
    </div>
  );
};

export default ReportsAnalyticsPage;
