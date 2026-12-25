import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { XCircle, ExternalLink } from 'lucide-react';
import { registrationAPI } from '../../services/endpoints';
import { useToast } from '../../context/ToastContext';
import { formatDate, getApiError } from '../../utils/format';
import { REGISTRATION_STATUSES } from '../../utils/constants';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import ConfirmationDialog from '../../components/ConfirmationDialog';

const MyRegistrationsPage = () => {
  const toast = useToast();
  const [rows, setRows] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadRegistrations = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await registrationAPI.getMy({
        status: statusFilter || undefined,
        limit: 50,
      });
      setRows(data.data.registrations || []);
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, toast]);

  useEffect(() => {
    loadRegistrations();
  }, [loadRegistrations]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await registrationAPI.cancelOrDelete(cancelTarget._id);
      toast.success('Registration cancelled and seat released if reserved.');
      setCancelTarget(null);
      await loadRegistrations();
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setCancelling(false);
    }
  };

  const columns = [
    {
      key: 'event',
      label: 'Event',
      render: (r) => (
        <div>
          <p className="font-semibold text-white">{r.event?.title || 'Event removed'}</p>
          <p className="text-xs text-slate-400">{r.event?.category} • {r.event?.venue}</p>
        </div>
      ),
    },
    { key: 'eventDate', label: 'Event Date', render: (r) => formatDate(r.event?.eventDate) },
    { key: 'registeredAt', label: 'Registered On', render: (r) => formatDate(r.registeredAt) },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'participationStatus',
      label: 'Participation',
      render: (r) => <StatusBadge status={r.participationStatus} />,
    },
    {
      key: 'reviewNote',
      label: 'Admin Note',
      render: (r) => <span className="text-xs text-slate-400">{r.reviewNote || '—'}</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-2">
          {r.event?._id && (
            <Link
              to={`/events/${r.event._id}`}
              className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:border-electric-400/40 hover:text-electric-300"
              title="View event"
            >
              <ExternalLink className="h-4 w-4" />
            </Link>
          )}
          {r.status !== 'Cancelled' && r.status !== 'Rejected' && (
            <button
              type="button"
              onClick={() => setCancelTarget(r)}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
            >
              <XCircle className="h-3.5 w-3.5" /> Cancel
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">Participant History</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-white">My Registrations</h1>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field w-48"
        >
          <option value="">All Statuses</option>
          {REGISTRATION_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        loading={loading}
        emptyTitle="No registrations yet"
        emptyDescription="Explore upcoming events and reserve your seat to see them listed here."
      />

      <ConfirmationDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleConfirmCancel}
        loading={cancelling}
        title="Cancel Registration"
        message={`Are you sure you want to cancel your registration for "${cancelTarget?.event?.title}"? Any reserved seat will be released.`}
        confirmLabel="Yes, Cancel"
      />
    </div>
  );
};

export default MyRegistrationsPage;
