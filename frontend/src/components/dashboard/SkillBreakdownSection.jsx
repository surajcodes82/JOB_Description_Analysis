const TONE_STYLES = {
  default: {
    chip: 'border-slate-300 bg-white text-slate-700',
    badge: 'border-slate-100 bg-slate-50 text-slate-500',
  },
  success: {
    chip: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    badge: 'border-emerald-100 bg-emerald-100/70 text-emerald-700',
  },
  danger: {
    chip: 'border-rose-200 bg-rose-50 text-rose-800',
    badge: 'border-rose-100 bg-rose-100/70 text-rose-700',
  },
}

function SkillBreakdownSection({ sectionLabelClass, cardClass, requiredSkills, matchedSkills, missingSkills }) {
  const renderGroup = (title, items, tone, emptyText) => {
    const styles = TONE_STYLES[tone]

    return (
      <div className={`${cardClass} flex flex-col`}>
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-bold text-slate-900 sm:text-base">{title}</p>
          <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${styles.badge}`}>
            {items.length}
          </span>
        </div>
        <div className="mt-3 flex flex-wrap gap-2 sm:gap-2.5">
          {items.length ? (
            items.map((item, index) => (
              <span
                key={`${tone}-${index}-${item}`}
                className={`rounded-full border px-3 py-1 text-xs font-semibold shadow-sm sm:text-sm ${styles.chip}`}
              >
                {item}
              </span>
            ))
          ) : (
            <p className="text-xs text-slate-500 sm:text-sm">{emptyText}</p>
          )}
        </div>
      </div>
    )
  }

  return (
    <div>
      <p className={sectionLabelClass}>Skill Breakdown</p>
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-3">
        {renderGroup('Required Skills', requiredSkills, 'default', 'No skills extracted.')}
        {renderGroup('Matched With Resume', matchedSkills, 'success', 'No matched skills found.')}
        {renderGroup('Missing Skills', missingSkills, 'danger', 'No missing skills. Great fit!')}
      </div>
    </div>
  )
}

export default SkillBreakdownSection