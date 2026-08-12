const STAT_TONES = {
  required: {
    label: 'Required',
    icon: (
      <svg className="h-4 w-4 sm:h-5 sm:w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.5v11M7.5 12h9M9 3.5h6M9 20.5h6" />
      </svg>
    ),
    box: 'border-slate-200 bg-white',
    accent: 'bg-slate-100 text-slate-700',
    value: 'text-slate-900',
  },
  matched: {
    label: 'Matched',
    icon: (
      <svg className="h-4 w-4 sm:h-5 sm:w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
      </svg>
    ),
    box: 'border-emerald-200 bg-gradient-to-b from-emerald-50 to-white',
    accent: 'bg-emerald-100 text-emerald-700',
    value: 'text-emerald-700',
  },
  missing: {
    label: 'Missing',
    icon: (
      <svg className="h-4 w-4 sm:h-5 sm:w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
      </svg>
    ),
    box: 'border-rose-200 bg-gradient-to-b from-rose-50 to-white',
    accent: 'bg-rose-100 text-rose-700',
    value: 'text-rose-700',
  },
}

function SummaryStatsRow({ requiredCount, matchedCount, missingCount }) {
  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-3">
      {(['required', 'matched', 'missing']).map((key) => {
        const tone = STAT_TONES[key]
        const count = key === 'required' ? requiredCount : key === 'matched' ? matchedCount : missingCount
        return (
          <div key={key} className={`rounded-xl border p-3 shadow-sm sm:rounded-2xl sm:p-4 ${tone.box}`}>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className={`inline-flex h-7 w-7 items-center justify-center rounded-lg sm:h-8 sm:w-8 ${tone.accent}`}>
                {tone.icon}
              </span>
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 sm:text-xs">{tone.label}</p>
            </div>
            <p className={`mt-2 font-display text-2xl font-bold sm:mt-2.5 sm:text-3xl ${tone.value}`}>{count}</p>
          </div>
        )
      })}
    </div>
  )
}

export default SummaryStatsRow