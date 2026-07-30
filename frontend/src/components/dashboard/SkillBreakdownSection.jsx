function SkillBreakdownSection({ sectionLabelClass, cardClass, requiredSkills, matchedSkills, missingSkills }) {
  const renderTagList = (items, emptyText, tone = 'default', prefix = 'tag') => {
    const toneClass = {
      default: 'border-slate-300 bg-white text-slate-700',
      success: 'border-emerald-200 bg-emerald-50 text-emerald-700',
      danger: 'border-rose-200 bg-rose-50 text-rose-700',
    }[tone]

    return (
      <div className="mt-2 flex flex-wrap gap-2 sm:mt-3 sm:gap-2.5">
        {items.length ? items.map((item, index) => (
          <span
            key={`${prefix}-${index}-${item}`}
            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold sm:px-3 sm:py-1 sm:text-sm ${toneClass}`}
          >
            {item}
          </span>
        )) : <span className="text-xs text-slate-500 sm:text-sm">{emptyText}</span>}
      </div>
    )
  }

  return (
    <div>
      <p className={sectionLabelClass}>Skill Breakdown</p>
      <div className={cardClass}>
        <p className="text-base font-bold text-slate-900">Required Skills</p>
        {renderTagList(requiredSkills, 'No skills extracted.', 'default', 'required')}
      </div>

      <div className={`${cardClass} mt-4`}>
        <p className="text-base font-bold text-slate-900">Matched With Resume</p>
        {renderTagList(matchedSkills, 'No matched skills found.', 'success', 'matched')}
      </div>

      <div className={`${cardClass} mt-4`}>
        <p className="text-base font-bold text-slate-900">Missing Skills</p>
        {renderTagList(missingSkills, 'No missing skills. Great fit!', 'danger', 'missing')}
      </div>
    </div>
  )
}

export default SkillBreakdownSection
