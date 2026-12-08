export function KpiGridSkeleton({ count = 3 }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6 shrink-0">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex items-center justify-between animate-pulse"
        >
          <div className="space-y-2.5 flex-1">
            <div className="h-3 w-32 bg-slate-200 rounded" />
            <div className="h-8 w-40 bg-slate-200 rounded" />
          </div>
          <div className="w-12 h-12 bg-slate-200 rounded-xl shrink-0" />
        </div>
      ))}
    </div>
  )
}

export function TableRowsSkeleton({ rows = 6, cols = 6 }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, rIdx) => (
        <tr key={rIdx} className="border-b border-slate-100 animate-pulse">
          {Array.from({ length: cols }).map((__, cIdx) => (
            <td key={cIdx} className="p-4">
              <div
                className={`h-4 bg-slate-200 rounded ${
                  cIdx === 0 ? 'w-24' : cIdx === cols - 1 ? 'w-20 mx-auto' : 'w-full max-w-[140px]'
                }`}
              />
            </td>
          ))}
        </tr>
      ))}
    </>
  )
}

export function PageDashboardSkeleton({ showKpis = true, cols = 6 }) {
  return (
    <div className="flex flex-col h-full bg-slate-100 p-5 lg:p-6 overflow-hidden">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4 animate-pulse">
        <div className="space-y-2">
          <div className="h-8 w-64 bg-slate-200 rounded-lg" />
          <div className="h-4 w-80 bg-slate-200 rounded" />
        </div>
        <div className="h-11 w-56 bg-slate-200 rounded-xl" />
      </div>

      {showKpis && <KpiGridSkeleton />}

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex-1 overflow-hidden">
        <div className="p-4 border-b bg-slate-50 animate-pulse">
          <div className="h-5 w-48 bg-slate-200 rounded" />
        </div>
        <table className="w-full">
          <tbody>
            <TableRowsSkeleton rows={7} cols={cols} />
          </tbody>
        </table>
      </div>
    </div>
  )
}
