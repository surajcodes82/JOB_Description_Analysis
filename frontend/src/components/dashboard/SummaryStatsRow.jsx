function SummaryStatsRow({ requiredCount, matchedCount, missingCount }) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Required</p>
        <p className="mt-1 font-display text-3xl font-bold text-slate-900">{requiredCount}</p>
      </div>
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-700">Matched</p>
        <p className="mt-1 font-display text-3xl font-bold text-emerald-700">{matchedCount}</p>
      </div>
      <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-rose-700">Missing</p>
        <p className="mt-1 font-display text-3xl font-bold text-rose-700">{missingCount}</p>
      </div>
    </div>
  )
}

export default SummaryStatsRow
