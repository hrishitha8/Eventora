import { useEffect, useState } from 'react';
import { Award, Calendar, MapPin } from 'lucide-react';
import { registrationAPI, volunteerAPI } from '../../services/endpoints';
import { useToast } from '../../context/ToastContext';
import { formatDate, getApiError } from '../../utils/format';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import LoadingSpinner from '../../components/LoadingSpinner';

const MyParticipatedEventsPage = () => {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [regRes, volRes] = await Promise.all([
          registrationAPI.getMy({ status: 'Approved', limit: 100 }),
          volunteerAPI.getMy({ status: 'Approved', limit: 100 }),
        ]);

        const now = new Date();
        const regs = (regRes.data.data.registrations || [])
          .filter(
            (r) =>
              r.event &&
              (r.participationStatus === 'Attended' || new Date(r.event.eventDate) <= now)
          )
          .map((r) => ({
            id: `reg-${r._id}`,
            event: r.event,
            role: 'Participant',
            status: r.participationStatus === 'Attended' ? 'Attended' : r.status,
            date: r.event.eventDate,
          }));

        const vols = (volRes.data.data.applications || [])
          .filter(
            (v) =>
              v.event &&
              (v.participationStatus === 'Participated' || new Date(v.event.eventDate) <= now)
          )
          .map((v) => ({
            id: `vol-${v._id}`,
            event: v.event,
            role: `Volunteer (${v.preferredRole})`,
            status: v.participationStatus === 'Participated' ? 'Participated' : v.status,
            date: v.event.eventDate,
          }));

        setItems([...regs, ...vols].sort((a, b) => new Date(b.date) - new Date(a.date)));
      } catch (err) {
        toast.error(getApiError(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [toast]);

  if (loading) return <LoadingSpinner fullScreen label="Loading participation history..." />;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">Impact Record</p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-white">My Participated Events</h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Completed and verified events you attended as a participant or volunteer.
        </p>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No completed events yet"
          description="Once you attend an event or complete a volunteer shift, it will appear in your record here."
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div key={item.id} className="glass-card card-3d p-6">
              <div className="flex items-start justify-between gap-2">
                <span className="rounded-full border border-electric-400/30 bg-electric-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-electric-200">
                  {item.role}
                </span>
                <StatusBadge status={item.status} />
              </div>
              <h3 className="mt-3 text-lg font-bold text-white">{item.event.title}</h3>
              <p className="mt-2 flex items-center gap-2 text-xs text-slate-300">
                <Calendar className="h-3.5 w-3.5 text-emerald-400" /> {formatDate(item.event.eventDate)}
              </p>
              <p className="mt-1.5 flex items-center gap-2 text-xs text-slate-400">
                <MapPin className="h-3.5 w-3.5 text-electric-400" /> {item.event.venue}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyParticipatedEventsPage;
