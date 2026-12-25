import { useState } from 'react';
import { Mail, MapPin, Phone, Send, CheckCircle2 } from 'lucide-react';
import { userAPI } from '../../services/endpoints';
import { useToast } from '../../context/ToastContext';
import { getApiError } from '../../utils/format';

const ContactPage = () => {
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await userAPI.submitContact(form);
      toast.success('Your message has been delivered to our team!');
      setSubmitted(true);
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      toast.error(getApiError(err, 'Failed to send message.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-12 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">Get In Touch</p>
        <h1 className="mt-2 font-display text-4xl font-extrabold text-white">Contact Us</h1>
        <p className="mx-auto mt-3 max-w-xl text-sm text-slate-400">
          Have a question about hosting an event, volunteering, or your account? Send us a message directly.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          {[
            { icon: Mail, label: 'Email Support', value: 'support@eventora.org' },
            { icon: Phone, label: 'Phone Line', value: '+1 (555) 010-2026' },
            { icon: MapPin, label: 'Headquarters', value: 'Innovation Campus, Tech Avenue, Suite 400' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="glass-card flex items-start gap-4 p-5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/15 text-emerald-300">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{item.label}</p>
                  <p className="mt-1 text-sm font-medium text-white">{item.value}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="glass-card p-6 sm:p-8 lg:col-span-7">
          {submitted ? (
            <div className="py-12 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
              <h2 className="mt-4 text-2xl font-bold text-white">Message Received!</h2>
              <p className="mt-2 text-sm text-slate-400">
                Thank you for contacting Eventora. Our administrators have been notified.
              </p>
              <button onClick={() => setSubmitted(false)} className="btn-secondary mt-6">
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="label-text" htmlFor="c-name">Full Name *</label>
                  <input
                    id="c-name"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="input-field"
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label className="label-text" htmlFor="c-email">Email Address *</label>
                  <input
                    id="c-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="input-field"
                    placeholder="you@example.com"
                  />
                </div>
              </div>
              <div>
                <label className="label-text" htmlFor="c-subject">Subject *</label>
                <input
                  id="c-subject"
                  required
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  className="input-field"
                  placeholder="How can we help?"
                />
              </div>
              <div>
                <label className="label-text" htmlFor="c-message">Message *</label>
                <textarea
                  id="c-message"
                  rows={5}
                  required
                  minLength={10}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="input-field"
                  placeholder="Write your inquiry..."
                />
              </div>
              <button type="submit" disabled={submitting} className="btn-primary w-full sm:w-auto">
                <Send className="h-4 w-4" />
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
