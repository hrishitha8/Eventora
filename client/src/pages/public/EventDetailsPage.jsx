import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Users,
  HeartHandshake,
  FileText,
  Download,
  CheckCircle2,
  Upload,
  ShieldCheck,
} from 'lucide-react';
import {
  eventAPI,
  registrationAPI,
  volunteerAPI,
  documentAPI,
} from '../../services/endpoints';
import { downloadBlob } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { CATEGORY_FALLBACK_IMAGES, VOLUNTEER_ROLES } from '../../utils/constants';
import { formatBytes, formatDate, getApiError, getAssetUrl, getSeatPercentage } from '../../utils/format';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';

const EventDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const toast = useToast();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const [regModal, setRegModal] = useState(false);
  const [regNotes, setRegNotes] = useState('');
  const [regSubmitting, setRegSubmitting] = useState(false);

  const [volModal, setVolModal] = useState(false);
  const [volSubmitting, setVolSubmitting] = useState(false);
  const [volFile, setVolFile] = useState(null);
  const [volForm, setVolForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    skills: '',
    preferredRole: 'General Volunteer',
    previousExperience: '',
    availability: '',
    motivation: '',
  });

  const loadEvent = useCallback(async () => {
    setLoading(true);
    try {
      const res = await eventAPI.getById(id);
      setData(res.data.data);
    } catch (err) {
      toast.error(getApiError(err, 'Unable to load event details.'));
    } finally {
      setLoading(false);
    }
  }, [id, toast]);

  useEffect(() => {
    loadEvent();
  }, [loadEvent]);

  useEffect(() => {
    if (user) {
      setVolForm((prev) => ({
        ...prev,
        fullName: prev.fullName || user.fullName || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
        skills: prev.skills || (user.skills || []).join(', '),
      }));
    }
  }, [user]);

  const requireAuth = () => {
    if (!isAuthenticated) {
      toast.info('Please log in to continue.');
      navigate('/login', { state: { from: { pathname: `/events/${id}` } } });
      return false;
    }
    return true;
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!requireAuth()) return;
    setRegSubmitting(true);
    try {
      await registrationAPI.create({ eventId: id, notes: regNotes });
      toast.success('Registration submitted! Track approval in your dashboard.');
      setRegModal(false);
      setRegNotes('');
      await loadEvent();
    } catch (err) {
      toast.error(getApiError(err, 'Registration failed.'));
    } finally {
      setRegSubmitting(false);
    }
  };

  const handleVolunteerSubmit = async (e) => {
    e.preventDefault();
    if (!requireAuth()) return;
    setVolSubmitting(true);
    try {
      let supportingDocumentId = null;
      if (volFile) {
        const fd = new FormData();
        fd.append('file', volFile);
        fd.append('documentType', 'Volunteer Supporting Document');
        fd.append('eventId', id);
        fd.append('description', `Supporting document for ${volForm.preferredRole} application`);
        const uploadRes = await documentAPI.upload(fd);
        supportingDocumentId = uploadRes.data.data.document._id;
      }

      await volunteerAPI.apply({
        eventId: id,
        ...volForm,
        skills: volForm.skills,
        supportingDocumentId,
      });

      toast.success('Volunteer application submitted successfully!');
      setVolModal(false);
      setVolFile(null);
      await loadEvent();
    } catch (err) {
      toast.error(getApiError(err, 'Volunteer application failed.'));
    } finally {
      setVolSubmitting(false);
    }
  };

  const handleDownload = async (doc) => {
    if (!requireAuth()) return;
    try {
      const res = await documentAPI.download(doc._id);
      downloadBlob(res.data, doc.originalName);
      toast.success(`Downloading ${doc.originalName}`);
    } catch (err) {
      toast.error(getApiError(err, 'Failed to download document.'));
    }
  };

  if (loading) return <LoadingSpinner fullScreen label="Loading event details..." />;
  if (!data?.event) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-white">Event not found</h2>
        <Link to="/events" className="btn-secondary mt-5">
          <ArrowLeft className="h-4 w-4" /> Back to Events
        </Link>
      </div>
    );
  }

  const { event, metrics, documents, userRegistration, userVolunteerApplication } = data;
  const imgSrc =
    getAssetUrl(event.imageUrl) ||
    CATEGORY_FALLBACK_IMAGES[event.category] ||
    CATEGORY_FALLBACK_IMAGES.Others;
  const fillPct = getSeatPercentage(event.availableSeats, event.totalSeats);
  const deadlinePassed = new Date(event.registrationDeadline) < new Date();
  const isFull = event.availableSeats <= 0;
  const canRegister =
    event.status === 'Published' &&
    !deadlinePassed &&
    !isFull &&
    (!userRegistration || userRegistration.status === 'Cancelled');
  const canVolunteer =
    event.status === 'Published' &&
    (!userVolunteerApplication || userVolunteerApplication.status === 'Withdrawn');

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/events"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition hover:text-emerald-300"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Explore Events
      </Link>

      {/* Hero Banner */}
      <div className="glass-panel relative overflow-hidden">
        <div className="relative h-64 sm:h-80 lg:h-96">
          <img src={imgSrc} alt={event.title} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/50 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-emerald-400/40 bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-200 backdrop-blur-md">
                {event.category}
              </span>
              <StatusBadge status={event.status} />
            </div>
            <h1 className="font-display text-2xl font-extrabold text-white sm:text-4xl">
              {event.title}
            </h1>
            <p className="mt-2 text-sm text-slate-300">Organized by {event.organizer}</p>
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Content */}
        <div className="space-y-6 lg:col-span-8">
          <div className="glass-card p-6 sm:p-8">
            <h2 className="text-xl font-bold text-white">About This Event</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-300">
              {event.description}
            </p>
          </div>

          {(event.requirements || event.volunteerRequirements) && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {event.requirements && (
                <div className="glass-card p-6">
                  <h3 className="text-base font-bold text-emerald-300">Participant Requirements</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{event.requirements}</p>
                </div>
              )}
              {event.volunteerRequirements && (
                <div className="glass-card p-6">
                  <h3 className="text-base font-bold text-electric-300">Volunteer Requirements</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {event.volunteerRequirements}
                  </p>
                </div>
              )}
            </div>
          )}

          {documents?.length > 0 && (
            <div className="glass-card p-6">
              <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-white">
                <FileText className="h-5 w-5 text-electric-400" /> Event Documents
              </h3>
              <div className="space-y-2.5">
                {documents.map((doc) => (
                  <div
                    key={doc._id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-navy-950/60 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">{doc.originalName}</p>
                      <p className="text-xs text-slate-400">
                        {doc.documentType} • {formatBytes(doc.sizeBytes)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDownload(doc)}
                      className="btn-secondary px-3 py-1.5 text-xs"
                    >
                      <Download className="h-3.5 w-3.5" /> Download
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Sticky Action Card */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="glass-panel sticky top-24 space-y-5 p-6">
            <div className="space-y-3 text-sm text-slate-200">
              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>{formatDate(event.eventDate)}</span>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="h-4 w-4 shrink-0 text-electric-400" />
                <span>
                  {event.startTime} – {event.endTime}
                </span>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>{event.venue}</span>
              </div>
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-4 w-4 shrink-0 text-amber-400" />
                <span>Deadline: {formatDate(event.registrationDeadline)}</span>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-navy-950/60 p-4">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 font-semibold text-slate-300">
                  <Users className="h-4 w-4 text-emerald-400" /> Seat Availability
                </span>
                <span className="font-bold text-white">
                  {event.availableSeats} / {event.totalSeats}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-electric-400 transition-all"
                  style={{ width: `${fillPct}%` }}
                />
              </div>
              <div className="mt-3 flex justify-between text-[11px] text-slate-400">
                <span>{metrics?.approvedParticipants || 0} confirmed participants</span>
                <span>{metrics?.approvedVolunteers || 0} volunteers</span>
              </div>
            </div>

            {/* Existing Status Indicators */}
            {userRegistration && userRegistration.status !== 'Cancelled' && (
              <div className="flex items-center justify-between rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2.5 text-xs">
                <span className="flex items-center gap-1.5 text-emerald-200">
                  <CheckCircle2 className="h-4 w-4" /> Your Registration:
                </span>
                <StatusBadge status={userRegistration.status} />
              </div>
            )}

            {userVolunteerApplication && userVolunteerApplication.status !== 'Withdrawn' && (
              <div className="flex items-center justify-between rounded-xl border border-electric-500/25 bg-electric-500/10 px-3.5 py-2.5 text-xs">
                <span className="text-electric-200">Volunteer App:</span>
                <StatusBadge status={userVolunteerApplication.status} />
              </div>
            )}

            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                disabled={!canRegister}
                onClick={() => requireAuth() && setRegModal(true)}
                className="btn-primary w-full py-3"
              >
                {userRegistration && userRegistration.status !== 'Cancelled'
                  ? 'Already Registered'
                  : deadlinePassed
                  ? 'Registration Closed'
                  : isFull
                  ? 'Event Full'
                  : 'Register for Event'}
              </button>

              <button
                type="button"
                disabled={!canVolunteer}
                onClick={() => requireAuth() && setVolModal(true)}
                className="btn-blue w-full py-3"
              >
                <HeartHandshake className="h-4 w-4" />
                {userVolunteerApplication && userVolunteerApplication.status !== 'Withdrawn'
                  ? 'Volunteer Application Submitted'
                  : 'Apply as Volunteer'}
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Registration Modal */}
      <Modal
        isOpen={regModal}
        onClose={() => setRegModal(false)}
        title="Confirm Event Registration"
        subtitle={event.title}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleRegister} className="space-y-4">
          <div className="rounded-xl border border-white/10 bg-navy-950/60 p-3.5 text-xs text-slate-300">
            <p><strong className="text-white">Date:</strong> {formatDate(event.eventDate)}</p>
            <p className="mt-1"><strong className="text-white">Venue:</strong> {event.venue}</p>
            <p className="mt-1 text-emerald-300">
              Your seat is reserved immediately once an administrator approves your registration.
            </p>
          </div>
          <div>
            <label className="label-text" htmlFor="reg-notes">Optional Notes</label>
            <textarea
              id="reg-notes"
              rows={3}
              value={regNotes}
              onChange={(e) => setRegNotes(e.target.value)}
              placeholder="Accessibility requests, questions, or track preferences..."
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setRegModal(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={regSubmitting} className="btn-primary">
              {regSubmitting ? 'Submitting...' : 'Submit Registration'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Volunteer Application Modal */}
      <Modal
        isOpen={volModal}
        onClose={() => setVolModal(false)}
        title="Volunteer Application"
        subtitle={`Apply to support ${event.title}`}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleVolunteerSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Full Name *</label>
              <input
                required
                value={volForm.fullName}
                onChange={(e) => setVolForm({ ...volForm, fullName: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Email *</label>
              <input
                type="email"
                required
                value={volForm.email}
                onChange={(e) => setVolForm({ ...volForm, email: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Phone Number *</label>
              <input
                required
                value={volForm.phone}
                onChange={(e) => setVolForm({ ...volForm, phone: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Preferred Role *</label>
              <select
                value={volForm.preferredRole}
                onChange={(e) => setVolForm({ ...volForm, preferredRole: e.target.value })}
                className="input-field"
              >
                {VOLUNTEER_ROLES.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Skills (comma-separated)</label>
              <input
                value={volForm.skills}
                onChange={(e) => setVolForm({ ...volForm, skills: e.target.value })}
                placeholder="Communication, First Aid, AV Setup"
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Availability *</label>
              <input
                required
                value={volForm.availability}
                onChange={(e) => setVolForm({ ...volForm, availability: e.target.value })}
                placeholder="e.g. Full day (8 AM - 5 PM)"
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="label-text">Previous Experience</label>
            <textarea
              rows={2}
              value={volForm.previousExperience}
              onChange={(e) => setVolForm({ ...volForm, previousExperience: e.target.value })}
              placeholder="Briefly share relevant volunteering or event experience..."
              className="input-field"
            />
          </div>

          <div>
            <label className="label-text">Motivation / Reason for Applying *</label>
            <textarea
              required
              minLength={10}
              rows={3}
              value={volForm.motivation}
              onChange={(e) => setVolForm({ ...volForm, motivation: e.target.value })}
              placeholder="Why would you like to volunteer for this event?"
              className="input-field"
            />
          </div>

          <div>
            <label className="label-text">Supporting Document (Optional — PDF, DOC, Image, max 5MB)</label>
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-dashed border-white/20 bg-navy-950/60 px-4 py-3 text-sm text-slate-300 transition hover:border-emerald-400/50">
              <span className="flex items-center gap-2 truncate">
                <Upload className="h-4 w-4 shrink-0 text-emerald-400" />
                {volFile ? volFile.name : 'Choose resume, ID proof, or certificate...'}
              </span>
              <input
                type="file"
                className="hidden"
                accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp"
                onChange={(e) => setVolFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
            <button type="button" onClick={() => setVolModal(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={volSubmitting} className="btn-primary">
              {volSubmitting ? 'Submitting...' : 'Submit Application'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default EventDetailsPage;
