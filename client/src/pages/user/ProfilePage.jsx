import { useState } from 'react';
import { Save, UserCircle2, Mail, Phone, Building2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { userAPI } from '../../services/endpoints';
import { useToast } from '../../context/ToastContext';
import { getApiError } from '../../utils/format';
import StatusBadge from '../../components/StatusBadge';

const ProfilePage = () => {
  const { user, updateUserState } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    organization: user?.organization || '',
    skills: (user?.skills || []).join(', '),
    bio: user?.bio || '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await userAPI.updateProfile(form);
      updateUserState(data.data.user);
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(getApiError(err, 'Failed to update profile.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">Account Settings</p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-white">My Profile</h1>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="glass-card p-6 text-center lg:col-span-4">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border border-emerald-400/40 bg-gradient-to-br from-emerald-500/20 to-electric-500/20 text-emerald-300">
            <UserCircle2 className="h-14 w-14" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-white">{user?.fullName}</h2>
          <div className="mt-2 flex justify-center">
            <StatusBadge status={user?.role} />
          </div>
          <div className="mt-6 space-y-2.5 border-t border-white/10 pt-5 text-left text-xs text-slate-300">
            <p className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 text-electric-400" /> {user?.email}
            </p>
            <p className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 text-emerald-400" /> {user?.phone}
            </p>
            {user?.organization && (
              <p className="flex items-center gap-2.5">
                <Building2 className="h-4 w-4 text-purple-300" /> {user.organization}
              </p>
            )}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="glass-card space-y-5 p-6 sm:p-8 lg:col-span-8">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="label-text" htmlFor="p-name">Full Name</label>
              <input
                id="p-name"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text" htmlFor="p-phone">Phone Number</label>
              <input
                id="p-phone"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text" htmlFor="p-org">College / Organization</label>
              <input
                id="p-org"
                value={form.organization}
                onChange={(e) => setForm({ ...form, organization: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text" htmlFor="p-skills">Skills (comma-separated)</label>
              <input
                id="p-skills"
                value={form.skills}
                onChange={(e) => setForm({ ...form, skills: e.target.value })}
                className="input-field"
                placeholder="Leadership, Coding, Photography"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label-text" htmlFor="p-bio">Bio</label>
              <textarea
                id="p-bio"
                rows={4}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                className="input-field"
                placeholder="Tell organizers a little about yourself..."
              />
            </div>
          </div>

          <div className="flex justify-end border-t border-white/10 pt-5">
            <button type="submit" disabled={saving} className="btn-primary">
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;
