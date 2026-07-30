function FeatureRowList({ items, emptyText, prefix, titlePrefix = 'Point' }) {
  if (!items.length) {
    return <p className="mt-2 text-xs text-slate-500 sm:mt-3 sm:text-sm">{emptyText}</p>
  }

  return (
    <div className="mt-2 grid gap-2 sm:mt-3 sm:gap-3">
      {items.map((item, index) => (
        <article
          key={`${prefix}-${index}`}
          className="w-full rounded-xl border border-slate-200 bg-slate-50/80 p-3 sm:p-3.5"
        >
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-cyan-700 sm:text-[11px]">{titlePrefix} {index + 1}</p>
          <p className="mt-1 text-xs leading-relaxed text-slate-700 sm:mt-1.5 sm:text-sm">{item}</p>
        </article>
      ))}
    </div>
  )
}

export default FeatureRowList
