export const SkeletonCard = () => (
  <div className="glass-card overflow-hidden p-4">
    <div className="skeleton-shimmer mb-4 h-44 w-full rounded-xl" />
    <div className="skeleton-shimmer mb-2 h-4 w-24 rounded-full" />
    <div className="skeleton-shimmer mb-2 h-6 w-3/4 rounded-lg" />
    <div className="skeleton-shimmer mb-4 h-4 w-full rounded-lg" />
    <div className="flex items-center justify-between pt-2">
      <div className="skeleton-shimmer h-4 w-28 rounded-lg" />
      <div className="skeleton-shimmer h-9 w-24 rounded-xl" />
    </div>
  </div>
);

export const SkeletonStat = () => (
  <div className="glass-card p-5">
    <div className="flex items-start justify-between">
      <div className="space-y-2">
        <div className="skeleton-shimmer h-3 w-24 rounded-full" />
        <div className="skeleton-shimmer h-8 w-16 rounded-lg" />
      </div>
      <div className="skeleton-shimmer h-11 w-11 rounded-xl" />
    </div>
    <div className="skeleton-shimmer mt-4 h-3 w-32 rounded-full" />
  </div>
);

export const SkeletonTableRows = ({ rows = 5, cols = 5 }) => (
  <>
    {Array.from({ length: rows }).map((_, rIdx) => (
      <tr key={rIdx} className="border-b border-white/5">
        {Array.from({ length: cols }).map((__, cIdx) => (
          <td key={cIdx} className="px-4 py-4">
            <div className="skeleton-shimmer h-4 w-full max-w-[160px] rounded-md" />
          </td>
        ))}
      </tr>
    ))}
  </>
);
