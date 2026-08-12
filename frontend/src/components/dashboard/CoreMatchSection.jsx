function CoreMatchSection({ safeScore }) {
  const score = Math.max(0, Math.min(100, Number(safeScore) || 0))
  const radius = 54
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference - (score / 100) * circumference

  const tone =
    score >= 80
      ? { stroke: 'url(#gradStrong)', label: 'Excellent Match', badge: 'border-emerald-200 bg-emerald-50 text-emerald-700' }
      : score >= 50
        ? { stroke: 'url(#gradWarn)', label: 'Good Match', badge: 'border-amber-200 bg-amber-50 text-amber-700' }
        : { stroke: 'url(#gradWeak)', label: 'Needs Improvement', badge: 'border-rose-200 bg-rose-50 text-rose-700' }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-bold text-slate-900 sm:text-base">Role Match Score</p>
        <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${tone.badge}`}>
          {tone.label}
        </span>
      </div>

      <div className="mt-5 flex items-center gap-5">
        <div className="relative h-32 w-32 shrink-0 sm:h-36 sm:w-36">
          <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
            <defs>
              <linearGradient id="gradStrong" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="100%" stopColor="#14b8a6" />
              </linearGradient>
              <linearGradient id="gradWarn" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#f97316" />
              </linearGradient>
              <linearGradient id="gradWeak" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f43f5e" />
                <stop offset="100%" stopColor="#ef4444" />
              </linearGradient>
            </defs>
            <circle cx="64" cy="64" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="11" />
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke={tone.stroke}
              strokeWidth="11"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-all duration-700 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <p className="font-display text-3xl font-extrabold text-slate-900 sm:text-4xl">{score}%</p>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">match</p>
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-3">
          <div>
            <p className="text-xs font-semibold text-slate-500">Required Skills</p>
            <p className="font-display text-xl font-bold text-slate-900">{safeScore >= 0 ? score : '—'}</p>
          </div>
          <p className="text-xs leading-relaxed text-slate-500">
            Score is calculated from the overlap between JD requirements and your resume.
          </p>
        </div>
      </div>
    </div>
  )
}

export default CoreMatchSection
