import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { eventAPI } from '../../services/endpoints';
import { useToast } from '../../context/ToastContext';
import { getApiError } from '../../utils/format';
import EventForm from '../../components/EventForm';

const CreateEventPage = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      await eventAPI.create(payload);
      toast.success('Event created successfully!');
      navigate('/admin/events');
    } catch (err) {
      toast.error(getApiError(err, 'Failed to create event.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <Link to="/admin/events" className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-emerald-300">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Events
        </Link>
        <h1 className="font-display text-3xl font-extrabold text-white">Create New Event</h1>
        <p className="mt-1 text-sm text-slate-400">
          Configure event details, capacity, deadlines, and volunteer requirements.
        </p>
      </div>

      <EventForm onSubmit={handleSubmit} submitting={submitting} submitLabel="Create Event" />
    </div>
  );
};

export default CreateEventPage;
