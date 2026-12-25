import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UserPlus, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getApiError } from '../../utils/format';

const RegisterPage = () => {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    organization: '',
    skills: '',
    password: '',
    confirmPassword: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register(form);
      toast.success('Account created! Welcome to Eventora.');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const msg = getApiError(err, 'Registration failed. Please verify your details.');
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel w-full max-w-xl p-7 sm:p-9"
      >
        <div className="mb-7 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-electric-500 text-navy-950 shadow-glow">
            <Sparkles className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-white">Create Your Account</h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Join Eventora to attend events and volunteer for meaningful causes
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label-text" htmlFor="fullName">Full Name *</label>
              <input id="fullName" name="fullName" required minLength={2} value={form.fullName} onChange={handleChange} className="input-field" placeholder="Alex Morgan" />
            </div>
            <div>
              <label className="label-text" htmlFor="email">Email Address *</label>
              <input id="email" name="email" type="email" required value={form.email} onChange={handleChange} className="input-field" placeholder="alex@university.edu" />
            </div>
            <div>
              <label className="label-text" htmlFor="phone">Phone Number *</label>
              <input id="phone" name="phone" required value={form.phone} onChange={handleChange} className="input-field" placeholder="+1 555 010 2026" />
            </div>
            <div>
              <label className="label-text" htmlFor="organization">College / Organization</label>
              <input id="organization" name="organization" value={form.organization} onChange={handleChange} className="input-field" placeholder="Optional" />
            </div>
            <div>
              <label className="label-text" htmlFor="skills">Skills (comma-separated)</label>
              <input id="skills" name="skills" value={form.skills} onChange={handleChange} className="input-field" placeholder="Design, Coding, Logistics" />
            </div>
            <div>
              <label className="label-text" htmlFor="password">Password *</label>
              <input id="password" name="password" type="password" required minLength={8} value={form.password} onChange={handleChange} className="input-field" placeholder="Min 8 chars, Aa1" />
            </div>
            <div>
              <label className="label-text" htmlFor="confirmPassword">Confirm Password *</label>
              <input id="confirmPassword" name="confirmPassword" type="password" required minLength={8} value={form.confirmPassword} onChange={handleChange} className="input-field" placeholder="Re-enter password" />
            </div>
          </div>

          <p className="text-[11px] text-slate-400">
            Password must be at least 8 characters and include an uppercase letter, lowercase letter, and number.
          </p>

          <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
            <UserPlus className="h-4 w-4" />
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-emerald-300 hover:text-emerald-200">
            Sign in here
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default RegisterPage;
