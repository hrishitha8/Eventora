import { useCallback, useEffect, useState } from 'react';
import { Check, X, Eye, Download } from 'lucide-react';
import { volunteerAPI, eventAPI, documentAPI } from '../../services/endpoints';
import { downloadBlob } from '../../services/api';
import { useDebounce } from '../../hooks/useDebounce';
import { useToast } from '../../context/ToastContext';
import { APPLICATION_STATUSES, VOLUNTEER_ROLES } from '../../utils/constants';
import { formatDate, getApiError } from '../../utils/format';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import SearchBar from '../../components/SearchBar';
import Pagination from '../../components/Pagination';
import Modal from '../../components/Modal';

const ManageVolunteersPage = () => {
  const toast = useToast();
  const [rows, setRows] = useState([]);
  const [events, setEvents] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [eventId, setEventId] = useState('');
  const [status, setStatus] = useState('');
  const [role, setRole] = useState('');
  const [page, setPage] = useState(1);

  const [reviewTarget, setReviewTarget] = useState(null);
  const [reviewStatus, setReviewStatus] = useState('Approved');
  const [participationStatus, setParticipationStatus] = useState('Not Marked');
  const [reviewNote, setReviewNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const debouncedSearch = useDebounce(search, 350);

  useEffect(() => {
    eventAPI.list({ limit: 100 }).then((res) => setEvents(res.data.data.events || [])).catch(() => {});
  }, []);

  const loadRows = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await volunteerAPI.listAll({
        search: debouncedSearch || undefined,
        eventId: eventId || undefined,
        status: status || undefined,
        preferredRole: role || undefined,
        page,
        limit: 15,
      });
      setRows(data.data.applications || []);
      setPagination(data.data.pagination);
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, eventId, status, role, page, toast]);

  useEffect(() => {
    loadRows();
  }, [loadRows]);

  const openModal = (app, defaultStatus = app.status) => {
    setReviewTarget(app);
    setReviewStatus(defaultStatus);
    setParticipationStatus(app.participationStatus || 'Not Marked');
    setReviewNote(app.reviewNote || '');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!reviewTarget) return;
    setSubmitting(true);
    try {
      await volunteerAPI.updateStatus(reviewTarget._id, {
        status: reviewStatus,
        participationStatus,
        reviewNote,
      });
      toast.success('Volunteer application updated.');
      setReviewTarget(null);
      await loadRows();
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownload = async (doc) => {
    try {
      const res = await documentAPI.download(doc._id);
      downloadBlob(res.data, doc.originalName);
    } catch (err) {
      toast.error(getApiError(err, 'Failed to download document.'));
    }
  };

  const columns = [
    {
      key: 'fullName',
      label: 'Applicant',
      render: (v) => (
        <div>
          <p className="font-semibold text-white">{v.fullName}</p>
          <p className="text-xs text-slate-400">{v.email}</p>
        </div>
      ),
    },
    {
      key: 'event',
      label: 'Event',
      render: (v) => <span className="text-xs font-medium text-slate-200">{v.event?.title || 'Removed'}</span>,
    },
    {
      key: 'preferredRole',
      label: 'Role',
      render: (v) => <span className="text-xs font-semibold text-electric-300">{v.preferredRole}</span>,
    },
    { key: 'createdAt', label: 'Applied', render: (v) => formatDate(v.createdAt) },
    { key: 'status', label: 'Status', render: (v) => <StatusBadge status={v.status} /> },
    {
      key: 'doc',
      label: 'Document',
      render: (v) =>
        v.supportingDocument ? (
          <button
            type="button"
            onClick={() => handleDownload(v.supportingDocument)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300 hover:text-emerald-200"
          >
            <Download className="h-3.5 w-3.5" /> File
          </button>
        ) : (
          <span className="text-xs text-slate-500">—</span>
        ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (v) => (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => openModal(v, 'Approved')}
            className="rounded-lg border border-emerald-500/30 bg-emerald-500/15 p-1.5 text-emerald-300 hover:bg-emerald-500/25"
            title="Approve"
          >
            <Check className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => openModal(v, 'Rejected')}
            className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/20"
            title="Reject"
          >
            <X className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => openModal(v, v.status)}
            className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:border-electric-400/40 hover:text-electric-300"
            title="View full application"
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
        <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">Volunteer Roster</p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-white">Manage Volunteers</h1>
      </div>

      <div className="glass-card grid grid-cols-1 gap-3 p-4 md:grid-cols-12">
        <SearchBar value={search} onChange={setSearch} placeholder="Search volunteer name, email..." className="md:col-span-4" />
        <select value={eventId} onChange={(e) => setEventId(e.target.value)} className="input-field md:col-span-3">
          <option value="">All Events</option>
          {events.map((ev) => (
            <option key={ev._id} value={ev._id}>{ev.title}</option>
          ))}
        </select>
        <select value={role} onChange={(e) => setRole(e.target.value)} className="input-field md:col-span-3">
          <option value="">All Roles</option>
          {VOLUNTEER_ROLES.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="input-field md:col-span-2">
          <option value="">All Status</option>
          {APPLICATION_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <DataTable columns={columns} rows={rows} loading={loading} emptyTitle="No volunteer applications" />
      <Pagination pagination={pagination} onPageChange={setPage} />

      <Modal
        isOpen={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        title="Volunteer Application Review"
        subtitle={`${reviewTarget?.fullName || ''} — ${reviewTarget?.preferredRole || ''}`}
        maxWidth="max-w-xl"
      >
        {reviewTarget && (
          <form onSubmit={handleSave} className="space-y-4 text-sm">
            <div className="space-y-2 rounded-xl border border-white/10 bg-navy-950/60 p-4 text-xs text-slate-300">
              <p><strong className="text-white">Event:</strong> {reviewTarget.event?.title}</p>
              <p><strong className="text-white">Contact:</strong> {reviewTarget.email} • {reviewTarget.phone}</p>
              <p><strong className="text-white">Skills:</strong> {(reviewTarget.skills || []).join(', ') || '—'}</p>
              <p><strong className="text-white">Availability:</strong> {reviewTarget.availability}</p>
              <p><strong className="text-white">Experience:</strong> {reviewTarget.previousExperience || 'None listed'}</p>
              <p><strong className="text-white">Motivation:</strong> {reviewTarget.motivation}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label-text">Application Status</label>
                <select value={reviewStatus} onChange={(e) => setReviewStatus(e.target.value)} className="input-field">
                  {APPLICATION_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label-text">Participation</label>
                <select value={participationStatus} onChange={(e) => setParticipationStatus(e.target.value)} className="input-field">
                  <option value="Not Marked">Not Marked</option>
                  <option value="Participated">Participated</option>
                  <option value="Absent">Absent</option>
                </select>
              </div>
            </div>
            <div>
              <label className="label-text">Review Note</label>
              <textarea
                rows={3}
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                className="input-field"
                placeholder="Assignment instructions or feedback..."
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setReviewTarget(null)} className="btn-secondary">Cancel</button>
              <button type="submit" disabled={submitting} className="btn-primary">
                {submitting ? 'Saving...' : 'Save Review'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default ManageVolunteersPage;
