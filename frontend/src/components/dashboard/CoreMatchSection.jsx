function CoreMatchSection({ sectionLabelClass, safeScore }) {
  return (
    <div>
      <p className={sectionLabelClass}>Core Match</p>
      <div className="rounded-xl border border-slate-200 bg-gradient-to-r from-slate-50 to-cyan-50 p-4 sm:rounded-[18px] sm:p-5">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-cyan-700 sm:text-sm">Role Match Score</p>
        <div className="mt-2 flex items-center gap-3 sm:mt-3 sm:gap-4">
          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-200/90 sm:h-3">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-teal-500"
              style={{ width: `${safeScore}%` }}
            />
          </div>
          <p className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">{safeScore}%</p>
        </div>
      </div>
    </div>
  )
}

export default CoreMatchSection
