import { useCallback, useEffect, useState } from 'react';
import { Download, Undo2 } from 'lucide-react';
import { volunteerAPI, documentAPI } from '../../services/endpoints';
import { downloadBlob } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDate, getApiError } from '../../utils/format';
import { APPLICATION_STATUSES } from '../../utils/constants';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import ConfirmationDialog from '../../components/ConfirmationDialog';

const MyVolunteerApplicationsPage = () => {
  const toast = useToast();
  const [rows, setRows] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [withdrawTarget, setWithdrawTarget] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadApps = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await volunteerAPI.getMy({
        status: statusFilter || undefined,
        limit: 50,
      });
      setRows(data.data.applications || []);
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, toast]);

  useEffect(() => {
    loadApps();
  }, [loadApps]);

  const handleWithdraw = async () => {
    if (!withdrawTarget) return;
    setSubmitting(true);
    try {
      await volunteerAPI.withdraw(withdrawTarget._id);
      toast.success('Volunteer application withdrawn.');
      setWithdrawTarget(null);
      await loadApps();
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
      key: 'event',
      label: 'Event',
      render: (r) => (
        <div>
          <p className="font-semibold text-white">{r.event?.title || 'Event removed'}</p>
          <p className="text-xs text-slate-400">{formatDate(r.event?.eventDate)}</p>
        </div>
      ),
    },
    {
      key: 'preferredRole',
      label: 'Preferred Role',
      render: (r) => <span className="font-medium text-electric-300">{r.preferredRole}</span>,
    },
    { key: 'createdAt', label: 'Applied Date', render: (r) => formatDate(r.createdAt) },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'supportingDocument',
      label: 'Document',
      render: (r) =>
        r.supportingDocument ? (
          <button
            type="button"
            onClick={() => handleDownload(r.supportingDocument)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300 hover:text-emerald-200"
          >
            <Download className="h-3.5 w-3.5" /> {r.supportingDocument.originalName}
          </button>
        ) : (
          <span className="text-xs text-slate-500">None</span>
        ),
    },
    {
      key: 'reviewNote',
      label: 'Review Note',
      render: (r) => <span className="text-xs text-slate-400">{r.reviewNote || '—'}</span>,
    },
    {
      key: 'actions',
      label: 'Action',
      render: (r) =>
        r.status === 'Pending' || r.status === 'Approved' ? (
          <button
            type="button"
            onClick={() => setWithdrawTarget(r)}
            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-300 hover:border-rose-400/40 hover:text-rose-300"
          >
            <Undo2 className="h-3.5 w-3.5" /> Withdraw
          </button>
        ) : (
          <span className="text-xs text-slate-500">—</span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">Volunteer Portal</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-white">My Volunteer Applications</h1>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field w-48"
        >
          <option value="">All Statuses</option>
          {APPLICATION_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        loading={loading}
        emptyTitle="No volunteer applications yet"
        emptyDescription="Open any published event and click 'Apply as Volunteer' to contribute."
      />

      <ConfirmationDialog
        isOpen={Boolean(withdrawTarget)}
        onClose={() => setWithdrawTarget(null)}
        onConfirm={handleWithdraw}
        loading={submitting}
        title="Withdraw Volunteer Application"
        message={`Withdraw your volunteer application for "${withdrawTarget?.event?.title}"?`}
        confirmLabel="Withdraw"
      />
    </div>
  );
};

export default MyVolunteerApplicationsPage;
