import FeatureRowList from './FeatureRowList'

const SectionHeader = ({ icon, title }) => (
  <div className="mb-3 flex items-center gap-2">
    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-teal-500 to-emerald-500 text-white shadow-sm">
      {icon}
    </span>
    <p className="text-sm font-bold text-slate-900 sm:text-base">{title}</p>
  </div>
)

const ICONS = {
  project: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
    </svg>
  ),
  suggestions: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
    </svg>
  ),
  example: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
    </svg>
  ),
  internship: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
    </svg>
  ),
}

function CareerBoostColumn({
  sectionLabelClass,
  cardClass,
  projectIdeas,
  indiaFocusedSuggestions,
  realExamples,
  internshipGuidanceItems,
  showInternship = true,
}) {
  return (
    <div className="space-y-5 self-start">
      <div>
        <p className={sectionLabelClass}>Career Boost</p>
        <div className={cardClass}>
          <SectionHeader title="Real Project Ideas" icon={ICONS.project} />
          <FeatureRowList
            items={projectIdeas}
            emptyText="No project ideas generated."
            prefix="project"
            titlePrefix="Idea"
          />
        </div>

        <div className={`${cardClass} mt-3 sm:mt-4`}>
          <SectionHeader title="Suggestions" icon={ICONS.suggestions} />
          <FeatureRowList
            items={indiaFocusedSuggestions}
            emptyText="No suggestions generated."
            prefix="india"
            titlePrefix="Tip"
          />
        </div>

        <div className={`${cardClass} mt-3 sm:mt-4`}>
          <SectionHeader title="Real Examples (Not Generic)" icon={ICONS.example} />
          <FeatureRowList
            items={realExamples}
            emptyText="No real examples generated."
            prefix="example"
            titlePrefix="Example"
          />
        </div>

        {showInternship ? (
          <div className={`${cardClass} mt-3 sm:mt-4`}>
            <SectionHeader title="Internship-focused Guidance" icon={ICONS.internship} />
            <FeatureRowList
              items={internshipGuidanceItems}
              emptyText="No internship guidance generated."
              prefix="internship"
              titlePrefix="Guidance"
            />
          </div>
        ) : null}
      </div>
    </div>
  )
}

export default CareerBoostColumn