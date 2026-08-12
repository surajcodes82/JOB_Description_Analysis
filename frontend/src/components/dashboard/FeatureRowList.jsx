function FeatureRowList({ items, emptyText, prefix, titlePrefix = 'Point' }) {
  if (!items.length) {
    return (
      <p className="mt-2 flex items-center gap-2 rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-3 py-2.5 text-xs text-slate-500 sm:mt-3 sm:text-sm">
        <svg className="h-4 w-4 shrink-0 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        {emptyText}
      </p>
    )
  }

  return (
    <div className="mt-2 grid gap-2 sm:mt-3 sm:gap-2.5">
      {items.map((item, index) => (
        <article
          key={`${prefix}-${index}`}
          className="group flex gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3 transition hover:border-cyan-200 hover:bg-cyan-50/40 sm:p-3.5"
        >
          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-500 to-teal-500 text-[11px] font-bold text-white shadow-sm">
            {index + 1}
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-cyan-700 sm:text-[11px]">
              {titlePrefix} {index + 1}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-700 sm:mt-1.5 sm:text-sm">{item}</p>
          </div>
        </article>
      ))}
    </div>
  )
}

export default FeatureRowList