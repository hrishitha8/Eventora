import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Edit2, Trash2, Eye, Globe, Archive } from 'lucide-react';
import { eventAPI } from '../../services/endpoints';
import { useDebounce } from '../../hooks/useDebounce';
import { useToast } from '../../context/ToastContext';
import { EVENT_CATEGORIES, EVENT_STATUSES } from '../../utils/constants';
import { formatDate, getApiError } from '../../utils/format';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import SearchBar from '../../components/SearchBar';
import Pagination from '../../components/Pagination';
import ConfirmationDialog from '../../components/ConfirmationDialog';

const ManageEventsPage = () => {
  const toast = useToast();
  const [events, setEvents] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const debouncedSearch = useDebounce(search, 350);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await eventAPI.list({
        search: debouncedSearch || undefined,
        category: category !== 'All' ? category : undefined,
        status: status || undefined,
        page,
        limit: 12,
        sort: '-createdAt',
      });
      setEvents(data.data.events || []);
      setPagination(data.data.pagination);
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, category, status, page, toast]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const handleTogglePublish = async (ev) => {
    const nextStatus = ev.status === 'Published' ? 'Draft' : 'Published';
    try {
      await eventAPI.update(ev._id, { status: nextStatus });
      toast.success(`Event moved to ${nextStatus}.`);
      await loadEvents();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await eventAPI.remove(deleteTarget._id);
      toast.success('Event deleted successfully.');
      setDeleteTarget(null);
      await loadEvents();
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: 'title',
      label: 'Event',
      render: (ev) => (
        <div>
          <p className="font-semibold text-white">{ev.title}</p>
          <p className="text-xs text-slate-400">{ev.category} • {ev.venue}</p>
        </div>
      ),
    },
    { key: 'eventDate', label: 'Date', render: (ev) => formatDate(ev.eventDate) },
    {
      key: 'seats',
      label: 'Seats Left',
      render: (ev) => (
        <span className="text-xs font-semibold text-slate-200">
          {ev.availableSeats} / {ev.totalSeats}
        </span>
      ),
    },
    { key: 'status', label: 'Status', render: (ev) => <StatusBadge status={ev.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      render: (ev) => (
        <div className="flex items-center gap-1.5">
          <Link
            to={`/events/${ev._id}`}
            className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:border-electric-400/40 hover:text-electric-300"
            title="View public page"
          >
            <Eye className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => handleTogglePublish(ev)}
            className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:border-emerald-400/40 hover:text-emerald-300"
            title={ev.status === 'Published' ? 'Unpublish to Draft' : 'Publish Event'}
          >
            {ev.status === 'Published' ? <Archive className="h-4 w-4" /> : <Globe className="h-4 w-4" />}
          </button>
          <Link
            to={`/admin/events/${ev._id}/edit`}
            className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:border-amber-400/40 hover:text-amber-300"
            title="Edit event"
          >
            <Edit2 className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => setDeleteTarget(ev)}
            className="rounded-lg border border-rose-500/20 bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/20"
            title="Delete event"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">Event Management</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-white">Manage Events</h1>
        </div>
        <Link to="/admin/events/create" className="btn-primary">
          <PlusCircle className="h-4 w-4" /> Create Event
        </Link>
      </div>

      <div className="glass-card grid grid-cols-1 gap-3 p-4 md:grid-cols-12">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search events..."
          className="md:col-span-6"
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-field md:col-span-3">
          <option value="All">All Categories</option>
          {EVENT_CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="input-field md:col-span-3">
          <option value="">All Statuses</option>
          {EVENT_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <DataTable columns={columns} rows={events} loading={loading} emptyTitle="No events found" />
      <Pagination pagination={pagination} onPageChange={setPage} />

      <ConfirmationDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Event"
        message={`Delete "${deleteTarget?.title}"? All linked registrations, volunteer applications, and documents will also be removed.`}
        confirmLabel="Delete Event"
      />
    </div>
  );
};

export default ManageEventsPage;
