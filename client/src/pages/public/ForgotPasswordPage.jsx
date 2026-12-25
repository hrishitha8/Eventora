import { useState } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { authAPI } from '../../services/endpoints';
import { useToast } from '../../context/ToastContext';
import { getApiError } from '../../utils/format';

const ForgotPasswordPage = () => {
  const toast = useToast();
  const [step, setStep] = useState('request'); // request | reset | done
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [devToken, setDevToken] = useState('');

  const handleRequest = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authAPI.forgotPassword({ email });
      toast.success(data.message);
      if (data.data?.resetToken) {
        setDevToken(data.data.resetToken);
        setToken(data.data.resetToken);
      }
      setStep('reset');
    } catch (err) {
      toast.error(getApiError(err, 'Unable to process request.'));
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authAPI.resetPassword({ token, password });
      toast.success('Password updated successfully!');
      setStep('done');
    } catch (err) {
      toast.error(getApiError(err, 'Unable to reset password.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div className="glass-panel w-full max-w-md p-7 sm:p-9">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-electric-400/30 bg-electric-500/15 text-electric-300">
            <KeyRound className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-white">Reset Password</h1>
          <p className="mt-1.5 text-sm text-slate-400">
            {step === 'request'
              ? 'Enter your account email to receive a reset token.'
              : step === 'reset'
              ? 'Enter your reset token and choose a strong new password.'
              : 'Your password has been securely updated.'}
          </p>
        </div>

        {step === 'request' && (
          <form onSubmit={handleRequest} className="space-y-4">
            <div>
              <label className="label-text" htmlFor="fp-email">Email Address</label>
              <input
                id="fp-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                placeholder="you@example.com"
              />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? 'Generating Token...' : 'Request Reset Token'}
            </button>
          </form>
        )}

        {step === 'reset' && (
          <form onSubmit={handleReset} className="space-y-4">
            {devToken && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                <strong className="block">Development Mode Token:</strong>
                <code className="mt-1 block break-all text-amber-100">{devToken}</code>
              </div>
            )}
            <div>
              <label className="label-text" htmlFor="fp-token">Reset Token</label>
              <input
                id="fp-token"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text" htmlFor="fp-password">New Password</label>
              <input
                id="fp-password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field"
                placeholder="Min 8 chars, uppercase, lowercase, number"
              />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? 'Updating Password...' : 'Update Password'}
            </button>
          </form>
        )}

        {step === 'done' && (
          <div className="text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
            <p className="mt-3 text-sm text-slate-300">
              You can now sign in with your new credentials.
            </p>
            <Link to="/login" className="btn-primary mt-6 w-full">
              Proceed to Login
            </Link>
          </div>
        )}

        <div className="mt-6 text-center">
          <Link to="/login" className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-emerald-300">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
