import { useCallback, useEffect, useState } from 'react';
import { Check, X, Ban, Eye } from 'lucide-react';
import { registrationAPI, eventAPI } from '../../services/endpoints';
import { useDebounce } from '../../hooks/useDebounce';
import { useToast } from '../../context/ToastContext';
import { REGISTRATION_STATUSES } from '../../utils/constants';
import { formatDate, getApiError } from '../../utils/format';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import SearchBar from '../../components/SearchBar';
import Pagination from '../../components/Pagination';
import Modal from '../../components/Modal';

const ManageRegistrationsPage = () => {
  const toast = useToast();
  const [rows, setRows] = useState([]);
  const [events, setEvents] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [eventId, setEventId] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const [reviewTarget, setReviewTarget] = useState(null);
  const [reviewAction, setReviewAction] = useState('Approved');
  const [reviewNote, setReviewNote] = useState('');
  const [participationStatus, setParticipationStatus] = useState('Not Marked');
  const [submitting, setSubmitting] = useState(false);

  const debouncedSearch = useDebounce(search, 350);

  useEffect(() => {
    eventAPI.list({ limit: 100 }).then((res) => setEvents(res.data.data.events || [])).catch(() => {});
  }, []);

  const loadRows = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await registrationAPI.listAll({
        search: debouncedSearch || undefined,
        eventId: eventId || undefined,
        status: status || undefined,
        page,
        limit: 15,
      });
      setRows(data.data.registrations || []);
      setPagination(data.data.pagination);
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, eventId, status, page, toast]);

  useEffect(() => {
    loadRows();
  }, [loadRows]);

  const quickUpdate = async (row, nextStatus) => {
    try {
      await registrationAPI.updateStatus(row._id, { status: nextStatus });
      toast.success(`Registration marked as ${nextStatus}.`);
      await loadRows();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const openModal = (row, defaultStatus = row.status) => {
    setReviewTarget(row);
    setReviewAction(defaultStatus);
    setReviewNote(row.reviewNote || '');
    setParticipationStatus(row.participationStatus || 'Not Marked');
  };

  const handleModalSubmit = async (e) => {
    e.preventDefault();
    if (!reviewTarget) return;
    setSubmitting(true);
    try {
      await registrationAPI.updateStatus(reviewTarget._id, {
        status: reviewAction,
        reviewNote,
        participationStatus,
      });
      toast.success('Registration updated successfully.');
      setReviewTarget(null);
      await loadRows();
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      key: 'user',
      label: 'Participant',
      render: (r) => (
        <div>
          <p className="font-semibold text-white">{r.user?.fullName || 'Unknown'}</p>
          <p className="text-xs text-slate-400">{r.user?.email}</p>
        </div>
      ),
    },
    {
      key: 'event',
      label: 'Event',
      render: (r) => (
        <div>
          <p className="font-medium text-slate-100">{r.event?.title || 'Event removed'}</p>
          <p className="text-xs text-slate-400">
            {r.event?.availableSeats} / {r.event?.totalSeats} seats left
          </p>
        </div>
      ),
    },
    { key: 'registeredAt', label: 'Registered', render: (r) => formatDate(r.registeredAt) },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'participationStatus',
      label: 'Participation',
      render: (r) => <StatusBadge status={r.participationStatus} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          {r.status !== 'Approved' && (
            <button
              type="button"
              onClick={() => quickUpdate(r, 'Approved')}
              className="rounded-lg border border-emerald-500/30 bg-emerald-500/15 p-1.5 text-emerald-300 hover:bg-emerald-500/25"
              title="Approve & Reserve Seat"
            >
              <Check className="h-4 w-4" />
            </button>
          )}
          {r.status !== 'Rejected' && (
            <button
              type="button"
              onClick={() => openModal(r, 'Rejected')}
              className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/20"
              title="Reject Registration"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          {r.status !== 'Cancelled' && (
            <button
              type="button"
              onClick={() => quickUpdate(r, 'Cancelled')}
              className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:border-amber-400/40 hover:text-amber-300"
              title="Cancel Registration"
            >
              <Ban className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => openModal(r, r.status)}
            className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:border-electric-400/40 hover:text-electric-300"
            title="View & Edit Details"
          >
            <Eye className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">Approval Queue</p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-white">Manage Registrations</h1>
        <p className="mt-1 text-sm text-slate-400">
          Approving a registration atomically reserves a seat; rejecting or cancelling releases it.
        </p>
      </div>

      <div className="glass-card grid grid-cols-1 gap-3 p-4 md:grid-cols-12">
        <SearchBar value={search} onChange={setSearch} placeholder="Search participant name or email..." className="md:col-span-5" />
        <select value={eventId} onChange={(e) => setEventId(e.target.value)} className="input-field md:col-span-4">
          <option value="">All Events</option>
          {events.map((ev) => (
            <option key={ev._id} value={ev._id}>{ev.title}</option>
          ))}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="input-field md:col-span-3">
          <option value="">All Statuses</option>
          {REGISTRATION_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <DataTable columns={columns} rows={rows} loading={loading} emptyTitle="No registrations found" />
      <Pagination pagination={pagination} onPageChange={setPage} />

      <Modal
        isOpen={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        title="Review Registration"
        subtitle={`${reviewTarget?.user?.fullName || ''} — ${reviewTarget?.event?.title || ''}`}
        maxWidth="max-w-lg"
      >
        {reviewTarget && (
          <form onSubmit={handleModalSubmit} className="space-y-4">
            <div className="rounded-xl border border-white/10 bg-navy-950/60 p-4 text-xs text-slate-300 space-y-1">
              <p><strong className="text-white">Email:</strong> {reviewTarget.user?.email}</p>
              <p><strong className="text-white">Phone:</strong> {reviewTarget.user?.phone}</p>
              <p><strong className="text-white">Organization:</strong> {reviewTarget.user?.organization || '—'}</p>
              <p><strong className="text-white">Participant Note:</strong> {reviewTarget.notes || 'None'}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label-text">Registration Status</label>
                <select value={reviewAction} onChange={(e) => setReviewAction(e.target.value)} className="input-field">
                  {REGISTRATION_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label-text">Participation</label>
                <select value={participationStatus} onChange={(e) => setParticipationStatus(e.target.value)} className="input-field">
                  <option value="Not Marked">Not Marked</option>
                  <option value="Attended">Attended</option>
                  <option value="Absent">Absent</option>
                </select>
              </div>
            </div>
            <div>
              <label className="label-text">Review Note (optional)</label>
              <textarea
                rows={3}
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                className="input-field"
                placeholder="Share a note with the participant..."
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setReviewTarget(null)} className="btn-secondary">Cancel</button>
              <button type="submit" disabled={submitting} className="btn-primary">
                {submitting ? 'Updating...' : 'Save Review'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default ManageRegistrationsPage;
