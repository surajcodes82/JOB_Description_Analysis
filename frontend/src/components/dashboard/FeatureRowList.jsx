function FeatureRowList({ items, emptyText, prefix, titlePrefix = 'Point' }) {
  if (!items.length) {
    return <p className="mt-3 text-sm text-slate-500">{emptyText}</p>
  }

  return (
    <div className="mt-3 grid gap-3">
      {items.map((item, index) => (
        <article
          key={`${prefix}-${index}`}
          className="w-full rounded-xl border border-slate-200 bg-slate-50/80 p-3.5"
        >
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-cyan-700">{titlePrefix} {index + 1}</p>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{item}</p>
        </article>
      ))}
    </div>
  )
}

export default FeatureRowList
