import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { eventAPI } from '../../services/endpoints';
import { useToast } from '../../context/ToastContext';
import { getApiError } from '../../utils/format';
import EventForm from '../../components/EventForm';
import LoadingSpinner from '../../components/LoadingSpinner';

const EditEventPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await eventAPI.getById(id);
        setEvent(data.data.event);
      } catch (err) {
        toast.error(getApiError(err, 'Unable to load event.'));
        navigate('/admin/events');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, navigate, toast]);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      await eventAPI.update(id, payload);
      toast.success('Event updated successfully!');
      navigate('/admin/events');
    } catch (err) {
      toast.error(getApiError(err, 'Failed to update event.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen label="Loading event editor..." />;

  return (
    <div className="space-y-6">
      <div>
        <Link to="/admin/events" className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-emerald-300">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Events
        </Link>
        <h1 className="font-display text-3xl font-extrabold text-white">Edit Event</h1>
        <p className="mt-1 text-sm text-slate-400">Update &ldquo;{event?.title}&rdquo;</p>
      </div>

      {event && (
        <EventForm
          initialValues={event}
          onSubmit={handleSubmit}
          submitting={submitting}
          submitLabel="Update Event"
        />
      )}
    </div>
  );
};

export default EditEventPage;
