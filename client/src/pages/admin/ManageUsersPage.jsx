import { useCallback, useEffect, useState } from 'react';
import { ShieldCheck, UserX, UserCheck, Eye } from 'lucide-react';
import { userAPI } from '../../services/endpoints';
import { useDebounce } from '../../hooks/useDebounce';
import { useToast } from '../../context/ToastContext';
import { formatDate, getApiError } from '../../utils/format';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import SearchBar from '../../components/SearchBar';
import Pagination from '../../components/Pagination';
import Modal from '../../components/Modal';

const ManageUsersPage = () => {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage] = useState(1);

  const [detail, setDetail] = useState(null);
  const debouncedSearch = useDebounce(search, 350);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await userAPI.list({
        search: debouncedSearch || undefined,
        role: roleFilter || undefined,
        page,
        limit: 15,
      });
      setUsers(data.data.users || []);
      setPagination(data.data.pagination);
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, roleFilter, page, toast]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleToggleStatus = async (u) => {
    try {
      await userAPI.toggleStatus(u._id, !u.isActive);
      toast.success(`Account ${!u.isActive ? 'activated' : 'deactivated'}.`);
      await loadUsers();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleViewDetail = async (id) => {
    try {
      const { data } = await userAPI.getById(id);
      setDetail(data.data);
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const columns = [
    {
      key: 'fullName',
      label: 'User',
      render: (u) => (
        <div>
          <p className="font-semibold text-white">{u.fullName}</p>
          <p className="text-xs text-slate-400">{u.email}</p>
        </div>
      ),
    },
    { key: 'phone', label: 'Phone', render: (u) => <span className="text-xs">{u.phone}</span> },
    { key: 'organization', label: 'Organization', render: (u) => <span className="text-xs text-slate-300">{u.organization || '—'}</span> },
    { key: 'role', label: 'Role', render: (u) => <StatusBadge status={u.role} /> },
    {
      key: 'isActive',
      label: 'Account',
      render: (u) => <StatusBadge status={u.isActive ? 'Active' : 'Inactive'} />,
    },
    { key: 'createdAt', label: 'Joined', render: (u) => formatDate(u.createdAt) },
    {
      key: 'actions',
      label: 'Actions',
      render: (u) => (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleViewDetail(u._id)}
            className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:border-electric-400/40 hover:text-electric-300"
            title="View details"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => handleToggleStatus(u)}
            className={`rounded-lg border p-1.5 transition ${
              u.isActive
                ? 'border-rose-500/25 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20'
                : 'border-emerald-500/25 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
            }`}
            title={u.isActive ? 'Deactivate user' : 'Activate user'}
          >
            {u.isActive ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">Directory</p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-white">Manage Users</h1>
      </div>

      <div className="glass-card grid grid-cols-1 gap-3 p-4 md:grid-cols-12">
        <SearchBar value={search} onChange={setSearch} placeholder="Search name, email, phone..." className="md:col-span-8" />
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="input-field md:col-span-4">
          <option value="">All Roles</option>
          <option value="USER">Users / Volunteers</option>
          <option value="ADMIN">Administrators</option>
        </select>
      </div>

      <DataTable columns={columns} rows={users} loading={loading} />
      <Pagination pagination={pagination} onPageChange={setPage} />

      <Modal
        isOpen={Boolean(detail)}
        onClose={() => setDetail(null)}
        title={detail?.user?.fullName || 'User Profile'}
        subtitle={detail?.user?.email}
        maxWidth="max-w-2xl"
      >
        {detail && (
          <div className="space-y-5 text-sm">
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-navy-950/60 p-4 text-xs">
              <p><strong className="text-slate-400">Phone:</strong> <span className="text-white">{detail.user.phone}</span></p>
              <p><strong className="text-slate-400">Organization:</strong> <span className="text-white">{detail.user.organization || '—'}</span></p>
              <p className="col-span-2 flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <span className="text-slate-300">Skills: {(detail.user.skills || []).join(', ') || 'None listed'}</span>
              </p>
            </div>

            <div>
              <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-emerald-300">
                Event Registrations ({detail.registrations?.length || 0})
              </h4>
              <div className="space-y-2">
                {detail.registrations?.map((r) => (
                  <div key={r._id} className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2 text-xs">
                    <span className="text-white">{r.event?.title}</span>
                    <StatusBadge status={r.status} />
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-electric-300">
                Volunteer Applications ({detail.volunteerApplications?.length || 0})
              </h4>
              <div className="space-y-2">
                {detail.volunteerApplications?.map((v) => (
                  <div key={v._id} className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2 text-xs">
                    <span className="text-white">{v.event?.title} — {v.preferredRole}</span>
                    <StatusBadge status={v.status} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ManageUsersPage;
