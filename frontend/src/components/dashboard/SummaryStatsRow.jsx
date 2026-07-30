function SummaryStatsRow({ requiredCount, matchedCount, missingCount }) {
  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-3">
      <div className="rounded-xl border border-slate-200 bg-white p-3 sm:rounded-2xl sm:p-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 sm:text-xs">Required</p>
        <p className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">{requiredCount}</p>
      </div>
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 sm:rounded-2xl sm:p-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-700 sm:text-xs">Matched</p>
        <p className="mt-1 font-display text-2xl font-bold text-emerald-700 sm:text-3xl">{matchedCount}</p>
      </div>
      <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3 sm:rounded-2xl sm:p-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-rose-700 sm:text-xs">Missing</p>
        <p className="mt-1 font-display text-2xl font-bold text-rose-700 sm:text-3xl">{missingCount}</p>
      </div>
    </div>
  )
}

export default SummaryStatsRow
