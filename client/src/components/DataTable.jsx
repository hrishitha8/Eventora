import EmptyState from './EmptyState';
import { SkeletonTableRows } from './Skeleton';

const DataTable = ({
  columns,
  rows,
  loading = false,
  keyField = '_id',
  emptyTitle = 'No records found',
  emptyDescription = 'Try adjusting your filters or search criteria.',
}) => {
  if (!loading && (!rows || rows.length === 0)) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className="glass-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 bg-white/[0.03] text-xs font-semibold uppercase tracking-wider text-slate-400">
              {columns.map((col) => (
                <th key={col.key} className={`px-4 py-3.5 ${col.headerClass || ''}`}>
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {loading ? (
              <SkeletonTableRows rows={5} cols={columns.length} />
            ) : (
              rows.map((row) => (
                <tr
                  key={row[keyField]}
                  className="transition-colors hover:bg-white/[0.03]"
                >
                  {columns.map((col) => (
                    <td key={col.key} className={`px-4 py-3.5 text-slate-200 ${col.className || ''}`}>
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DataTable;
