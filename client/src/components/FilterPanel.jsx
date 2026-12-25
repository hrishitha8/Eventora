import { Filter, RotateCcw } from 'lucide-react';
import { EVENT_CATEGORIES } from '../utils/constants';
import SearchBar from './SearchBar';

const FilterPanel = ({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  dateFrom,
  onDateFromChange,
  dateTo,
  onDateToChange,
  onReset,
}) => (
  <div className="glass-card mb-8 p-4 sm:p-5">
    <div className="mb-3 flex items-center justify-between gap-2">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
        <Filter className="h-3.5 w-3.5" /> Filter Events
      </div>
      {(search || (category && category !== 'All') || dateFrom || dateTo) && (
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 transition hover:text-emerald-300"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset
        </button>
      )}
    </div>
    <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
      <SearchBar
        value={search}
        onChange={onSearchChange}
        placeholder="Search title, venue, organizer..."
        className="md:col-span-5"
      />
      <select
        value={category}
        onChange={(e) => onCategoryChange(e.target.value)}
        className="input-field md:col-span-3"
        aria-label="Filter by category"
      >
        <option value="All">All Categories</option>
        {EVENT_CATEGORIES.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
      <input
        type="date"
        value={dateFrom}
        onChange={(e) => onDateFromChange(e.target.value)}
        className="input-field md:col-span-2"
        aria-label="Start date"
      />
      <input
        type="date"
        value={dateTo}
        onChange={(e) => onDateToChange(e.target.value)}
        className="input-field md:col-span-2"
        aria-label="End date"
      />
    </div>
  </div>
);

export default FilterPanel;
