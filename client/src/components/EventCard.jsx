import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, Users, ArrowRight } from 'lucide-react';
import { CATEGORY_FALLBACK_IMAGES } from '../utils/constants';
import { formatDate, getAssetUrl, getSeatPercentage } from '../utils/format';

const EventCard = ({ event }) => {
  const imageSrc =
    getAssetUrl(event.imageUrl) ||
    CATEGORY_FALLBACK_IMAGES[event.category] ||
    CATEGORY_FALLBACK_IMAGES.Others;
  const fillPct = getSeatPercentage(event.availableSeats, event.totalSeats);
  const isFull = event.availableSeats <= 0;

  return (
    <article className="glass-card card-3d group flex h-full flex-col overflow-hidden">
      <div className="relative h-48 overflow-hidden bg-navy-800">
        <img
          src={imageSrc}
          alt={event.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            e.currentTarget.src = CATEGORY_FALLBACK_IMAGES.Others;
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/20 to-transparent" />
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          <span className="rounded-full border border-emerald-400/30 bg-navy-950/80 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 backdrop-blur-md">
            {event.category}
          </span>
          {event.isFeatured && (
            <span className="rounded-full border border-electric-400/40 bg-electric-500/20 px-2.5 py-1 text-[11px] font-semibold text-electric-200 backdrop-blur-md">
              Featured
            </span>
          )}
        </div>
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-slate-200">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-navy-950/75 px-2 py-1 backdrop-blur-md">
            <Calendar className="h-3.5 w-3.5 text-emerald-400" />
            {formatDate(event.eventDate)}
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg bg-navy-950/75 px-2 py-1 backdrop-blur-md">
            <Clock className="h-3.5 w-3.5 text-electric-400" />
            {event.startTime}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-1 text-lg font-bold text-white transition-colors group-hover:text-emerald-300">
          {event.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm text-slate-400">{event.description}</p>

        <div className="mt-4 space-y-2 text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-electric-400" />
            <span className="truncate">{event.venue}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2">
              <Users className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
              {isFull ? (
                <span className="font-semibold text-rose-300">Waitlist / Full</span>
              ) : (
                <span>
                  <strong className="text-white">{event.availableSeats}</strong> / {event.totalSeats} seats left
                </span>
              )}
            </span>
            <span className="text-[11px] text-slate-400">{fillPct}% filled</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                fillPct >= 90
                  ? 'bg-gradient-to-r from-rose-500 to-amber-400'
                  : 'bg-gradient-to-r from-emerald-500 to-electric-400'
              }`}
              style={{ width: `${fillPct}%` }}
            />
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
          <span className="truncate pr-2 text-xs text-slate-400">{event.organizer}</span>
          <Link
            to={`/events/${event._id}`}
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-emerald-300 transition hover:gap-2.5 hover:text-emerald-200"
          >
            Details <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  );
};

export default EventCard;
