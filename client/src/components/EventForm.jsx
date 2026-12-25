import { useState } from 'react';
import { Upload, Save, ImageIcon } from 'lucide-react';
import { EVENT_CATEGORIES, EVENT_STATUSES } from '../utils/constants';
import { eventAPI } from '../services/endpoints';
import { useToast } from '../context/ToastContext';
import { formatDateInput, getApiError, getAssetUrl } from '../utils/format';

const EventForm = ({ initialValues = null, onSubmit, submitting = false, submitLabel = 'Save Event' }) => {
  const toast = useToast();
  const [uploadingImage, setUploadingImage] = useState(false);

  const [form, setForm] = useState({
    title: initialValues?.title || '',
    description: initialValues?.description || '',
    category: initialValues?.category || 'Technical',
    eventDate: formatDateInput(initialValues?.eventDate) || '',
    startTime: initialValues?.startTime || '09:00',
    endTime: initialValues?.endTime || '17:00',
    venue: initialValues?.venue || '',
    imageUrl: initialValues?.imageUrl || '',
    totalSeats: initialValues?.totalSeats || 100,
    registrationDeadline: formatDateInput(initialValues?.registrationDeadline) || '',
    organizer: initialValues?.organizer || '',
    requirements: initialValues?.requirements || '',
    volunteerRequirements: initialValues?.volunteerRequirements || '',
    volunteerSlotsNeeded: initialValues?.volunteerSlotsNeeded ?? 10,
    status: initialValues?.status || 'Published',
    isFeatured: Boolean(initialValues?.isFeatured),
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('image', file);
    setUploadingImage(true);
    try {
      const { data } = await eventAPI.uploadImage(fd);
      setForm((prev) => ({ ...prev, imageUrl: data.data.imageUrl }));
      toast.success('Event cover image uploaded.');
    } catch (err) {
      toast.error(getApiError(err, 'Failed to upload image.'));
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...form,
      totalSeats: Number(form.totalSeats),
      volunteerSlotsNeeded: Number(form.volunteerSlotsNeeded),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="glass-card space-y-6 p-6 sm:p-8">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="md:col-span-2">
          <label className="label-text" htmlFor="title">Event Title *</label>
          <input
            id="title"
            name="title"
            required
            minLength={3}
            maxLength={150}
            value={form.title}
            onChange={handleChange}
            placeholder="e.g. Global AI & Cloud Summit 2027"
            className="input-field"
          />
        </div>

        <div className="md:col-span-2">
          <label className="label-text" htmlFor="description">Event Description *</label>
          <textarea
            id="description"
            name="description"
            required
            rows={4}
            minLength={10}
            value={form.description}
            onChange={handleChange}
            placeholder="Describe the agenda, audience, highlights, and impact..."
            className="input-field"
          />
        </div>

        <div>
          <label className="label-text" htmlFor="category">Event Category *</label>
          <select id="category" name="category" value={form.category} onChange={handleChange} className="input-field">
            {EVENT_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="label-text" htmlFor="status">Event Status *</label>
          <select id="status" name="status" value={form.status} onChange={handleChange} className="input-field">
            {EVENT_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="label-text" htmlFor="eventDate">Event Date *</label>
          <input id="eventDate" name="eventDate" type="date" required value={form.eventDate} onChange={handleChange} className="input-field" />
        </div>

        <div>
          <label className="label-text" htmlFor="registrationDeadline">Registration Deadline *</label>
          <input
            id="registrationDeadline"
            name="registrationDeadline"
            type="date"
            required
            value={form.registrationDeadline}
            onChange={handleChange}
            className="input-field"
          />
        </div>

        <div>
          <label className="label-text" htmlFor="startTime">Start Time *</label>
          <input id="startTime" name="startTime" type="time" required value={form.startTime} onChange={handleChange} className="input-field" />
        </div>

        <div>
          <label className="label-text" htmlFor="endTime">End Time *</label>
          <input id="endTime" name="endTime" type="time" required value={form.endTime} onChange={handleChange} className="input-field" />
        </div>

        <div>
          <label className="label-text" htmlFor="venue">Venue *</label>
          <input id="venue" name="venue" required value={form.venue} onChange={handleChange} placeholder="Hall, Auditorium, or Online link" className="input-field" />
        </div>

        <div>
          <label className="label-text" htmlFor="organizer">Event Organizer *</label>
          <input id="organizer" name="organizer" required value={form.organizer} onChange={handleChange} placeholder="Organization or department" className="input-field" />
        </div>

        <div>
          <label className="label-text" htmlFor="totalSeats">Total Available Seats *</label>
          <input id="totalSeats" name="totalSeats" type="number" min={1} max={100000} required value={form.totalSeats} onChange={handleChange} className="input-field" />
        </div>

        <div>
          <label className="label-text" htmlFor="volunteerSlotsNeeded">Volunteer Slots Needed</label>
          <input
            id="volunteerSlotsNeeded"
            name="volunteerSlotsNeeded"
            type="number"
            min={0}
            value={form.volunteerSlotsNeeded}
            onChange={handleChange}
            className="input-field"
          />
        </div>

        <div className="md:col-span-2">
          <label className="label-text" htmlFor="imageUrl">Event Image URL or Upload</label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              id="imageUrl"
              name="imageUrl"
              value={form.imageUrl}
              onChange={handleChange}
              placeholder="https://images.unsplash.com/..."
              className="input-field flex-1"
            />
            <label className="btn-secondary shrink-0 cursor-pointer">
              <Upload className="h-4 w-4" />
              {uploadingImage ? 'Uploading...' : 'Upload Image'}
              <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleImageUpload} disabled={uploadingImage} />
            </label>
          </div>
          {form.imageUrl ? (
            <div className="mt-3 h-40 w-full overflow-hidden rounded-xl border border-white/10 bg-navy-950/60">
              <img src={getAssetUrl(form.imageUrl)} alt="Event preview" className="h-full w-full object-cover" />
            </div>
          ) : (
            <div className="mt-3 flex h-24 items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 text-xs text-slate-500">
              <ImageIcon className="h-4 w-4" /> Default category banner will be used if no image is provided
            </div>
          )}
        </div>

        <div className="md:col-span-2">
          <label className="label-text" htmlFor="requirements">Event Requirements</label>
          <textarea
            id="requirements"
            name="requirements"
            rows={2}
            value={form.requirements}
            onChange={handleChange}
            placeholder="Items to bring, dress code, prerequisites..."
            className="input-field"
          />
        </div>

        <div className="md:col-span-2">
          <label className="label-text" htmlFor="volunteerRequirements">Volunteer Requirements</label>
          <textarea
            id="volunteerRequirements"
            name="volunteerRequirements"
            rows={2}
            value={form.volunteerRequirements}
            onChange={handleChange}
            placeholder="Skills, shift availability, or roles needed..."
            className="input-field"
          />
        </div>

        <div className="md:col-span-2">
          <label className="inline-flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-slate-200">
            <input
              type="checkbox"
              name="isFeatured"
              checked={form.isFeatured}
              onChange={handleChange}
              className="h-4 w-4 rounded border-white/20 bg-navy-950 accent-emerald-500"
            />
            <span>Feature this event prominently on the Home Page</span>
          </label>
        </div>
      </div>

      <div className="flex justify-end gap-3 border-t border-white/10 pt-5">
        <button type="submit" disabled={submitting} className="btn-primary px-6">
          <Save className="h-4 w-4" />
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
};

export default EventForm;
