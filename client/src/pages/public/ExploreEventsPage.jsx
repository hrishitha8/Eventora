import { useEffect, useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { eventAPI } from '../../services/endpoints';
import { useDebounce } from '../../hooks/useDebounce';
import { useToast } from '../../context/ToastContext';
import { getApiError } from '../../utils/format';
import EventCard from '../../components/EventCard';
import FilterPanel from '../../components/FilterPanel';
import Pagination from '../../components/Pagination';
import EmptyState from '../../components/EmptyState';
import { SkeletonCard } from '../../components/Skeleton';

const ExploreEventsPage = () => {
  const toast = useToast();
  const [events, setEvents] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 350);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, category, dateFrom, dateTo]);

  useEffect(() => {
    let isMounted = true;
    const fetchEvents = async () => {
      setLoading(true);
      try {
        const { data } = await eventAPI.list({
          search: debouncedSearch || undefined,
          category: category !== 'All' ? category : undefined,
          dateFrom: dateFrom || undefined,
          dateTo: dateTo || undefined,
          page,
          limit: 9,
          sort: 'eventDate',
        });
        if (!isMounted) return;
        setEvents(data?.data?.events || []);
        setPagination(data?.data?.pagination || null);
      } catch (err) {
        if (!isMounted) return;
        setEvents([]);
        setPagination(null);
        toast.error(getApiError(err, 'Unable to load events.'));
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchEvents();
    return () => {
      isMounted = false;
    };
  }, [debouncedSearch, category, dateFrom, dateTo, page, toast]);

  const handleReset = () => {
    setSearch('');
    setCategory('All');
    setDateFrom('');
    setDateTo('');
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">Event Catalog</p>
        <h1 className="mt-1.5 font-display text-3xl font-extrabold text-white sm:text-4xl">
          Explore Events
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Discover workshops, summits, festivals, and social service drives accepting registrations and volunteers.
        </p>
      </div>

      <FilterPanel
        search={search}
        onSearchChange={setSearch}
        category={category}
        onCategoryChange={setCategory}
        dateFrom={dateFrom}
        onDateFromChange={setDateFrom}
        dateTo={dateTo}
        onDateToChange={setDateTo}
        onReset={handleReset}
      />

      {loading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : events.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="No matching events found"
          description="Try broadening your search keywords, category, or date range."
          action={
            <button type="button" onClick={handleReset} className="btn-secondary">
              Clear All Filters
            </button>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {events.map((ev) => (
              <EventCard key={ev._id} event={ev} />
            ))}
          </div>
          <Pagination pagination={pagination} onPageChange={setPage} />
        </>
      )}
    </div>
  );
};

export default ExploreEventsPage;
