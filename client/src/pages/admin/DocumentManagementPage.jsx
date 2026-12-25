import { useCallback, useEffect, useState } from 'react';
import { Upload, Download, Trash2, FileText } from 'lucide-react';
import { documentAPI, eventAPI } from '../../services/endpoints';
import { downloadBlob } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { DOCUMENT_TYPES } from '../../utils/constants';
import { formatBytes, formatDate, getApiError } from '../../utils/format';
import DataTable from '../../components/DataTable';
import ConfirmationDialog from '../../components/ConfirmationDialog';

const DocumentManagementPage = () => {
  const toast = useToast();
  const [docs, setDocs] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [file, setFile] = useState(null);
  const [documentType, setDocumentType] = useState('Event Document');
  const [eventId, setEventId] = useState('');
  const [description, setDescription] = useState('');
  const [uploading, setUploading] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadDocs = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await documentAPI.list({ limit: 50 });
      setDocs(data.data.documents || []);
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadDocs();
    eventAPI.list({ limit: 100 }).then((res) => setEvents(res.data.data.events || [])).catch(() => {});
  }, [loadDocs]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please choose a file first.');
      return;
    }
    const fd = new FormData();
    fd.append('file', file);
    fd.append('documentType', documentType);
    if (eventId) fd.append('eventId', eventId);
    if (description) fd.append('description', description);

    setUploading(true);
    try {
      await documentAPI.upload(fd);
      toast.success('Document uploaded securely!');
      setFile(null);
      setDescription('');
      await loadDocs();
    } catch (err) {
      toast.error(getApiError(err, 'Upload failed.'));
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (doc) => {
    try {
      const res = await documentAPI.download(doc._id);
      downloadBlob(res.data, doc.originalName);
    } catch (err) {
      toast.error(getApiError(err, 'Download failed.'));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await documentAPI.remove(deleteTarget._id);
      toast.success('Document deleted.');
      setDeleteTarget(null);
      await loadDocs();
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: 'originalName',
      label: 'Document Name',
      render: (d) => (
        <div className="flex items-center gap-2.5">
          <FileText className="h-4 w-4 shrink-0 text-electric-400" />
          <div className="min-w-0">
            <p className="truncate font-semibold text-white">{d.originalName}</p>
            <p className="text-xs text-slate-400">{d.description || d.mimeType}</p>
          </div>
        </div>
      ),
    },
    { key: 'documentType', label: 'Type', render: (d) => <span className="text-xs text-emerald-300">{d.documentType}</span> },
    { key: 'event', label: 'Linked Event', render: (d) => <span className="text-xs text-slate-300">{d.event?.title || 'General'}</span> },
    { key: 'uploadedBy', label: 'Uploaded By', render: (d) => <span className="text-xs">{d.uploadedBy?.fullName || '—'}</span> },
    { key: 'sizeBytes', label: 'Size', render: (d) => <span className="text-xs text-slate-400">{formatBytes(d.sizeBytes)}</span> },
    { key: 'createdAt', label: 'Uploaded', render: (d) => formatDate(d.createdAt) },
    {
      key: 'actions',
      label: 'Actions',
      render: (d) => (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleDownload(d)}
            className="rounded-lg border border-emerald-500/30 bg-emerald-500/15 p-1.5 text-emerald-300 hover:bg-emerald-500/25"
            title="Secure Download"
          >
            <Download className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(d)}
            className="rounded-lg border border-rose-500/25 bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/20"
            title="Delete Document"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">Protected Storage</p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-white">Document Management</h1>
        <p className="mt-1 text-sm text-slate-400">
          Files are stored privately outside public static routes and served only through authorized endpoints.
        </p>
      </div>

      <form onSubmit={handleUpload} className="glass-card space-y-4 p-6">
        <h2 className="text-base font-bold text-white">Upload New Event Document</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <div className="md:col-span-4">
            <label className="label-text">Document File *</label>
            <label className="input-field flex cursor-pointer items-center gap-2 truncate">
              <Upload className="h-4 w-4 shrink-0 text-emerald-400" />
              <span className="truncate">{file ? file.name : 'Choose PDF, DOC, XLS, IMG...'}</span>
              <input
                type="file"
                className="hidden"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.csv,.jpg,.jpeg,.png,.webp"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>
          <div className="md:col-span-3">
            <label className="label-text">Document Type</label>
            <select value={documentType} onChange={(e) => setDocumentType(e.target.value)} className="input-field">
              {DOCUMENT_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div className="md:col-span-3">
            <label className="label-text">Link to Event (Optional)</label>
            <select value={eventId} onChange={(e) => setEventId(e.target.value)} className="input-field">
              <option value="">General / Unlinked</option>
              {events.map((ev) => (
                <option key={ev._id} value={ev._id}>{ev.title}</option>
              ))}
            </select>
          </div>
          <div className="flex items-end md:col-span-2">
            <button type="submit" disabled={uploading} className="btn-primary w-full">
              {uploading ? 'Uploading...' : 'Upload'}
            </button>
          </div>
          <div className="md:col-span-12">
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description (e.g. Speaker schedule, volunteer handbook)..."
              className="input-field"
            />
          </div>
        </div>
      </form>

      <DataTable columns={columns} rows={docs} loading={loading} emptyTitle="No documents uploaded yet" />

      <ConfirmationDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Document"
        message={`Permanently delete "${deleteTarget?.originalName}" from storage and MongoDB?`}
        confirmLabel="Delete"
      />
    </div>
  );
};

export default DocumentManagementPage;
