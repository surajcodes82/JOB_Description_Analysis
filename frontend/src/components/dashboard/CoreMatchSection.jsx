function CoreMatchSection({ sectionLabelClass, safeScore }) {
  return (
    <div>
      <p className={sectionLabelClass}>Core Match</p>
      <div className="rounded-[18px] border border-slate-200 bg-gradient-to-r from-slate-50 to-cyan-50 p-5">
        <p className="text-sm font-semibold uppercase tracking-wide text-cyan-700">Role Match Score</p>
        <div className="mt-3 flex items-center gap-4">
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-200/90">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-teal-500"
              style={{ width: `${safeScore}%` }}
            />
          </div>
          <p className="font-display text-3xl font-bold text-slate-900">{safeScore}%</p>
        </div>
      </div>
    </div>
  )
}

export default CoreMatchSection
