import FeatureRowList from './FeatureRowList'

const SectionHeader = ({ icon, title }) => (
  <div className="mb-3 flex items-center gap-2">
    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-500 to-teal-500 text-white shadow-sm">
      {icon}
    </span>
    <p className="text-sm font-bold text-slate-900 sm:text-base">{title}</p>
  </div>
)

function EvaluationInsightsColumn({
  sectionLabelClass,
  cardClass,
  atsFeatureItems,
  rejectionInsights,
}) {
  return (
    <div className="space-y-5 self-start">
      <div>
        <p className={sectionLabelClass}>Evaluation Insights</p>
        <div className={cardClass}>
          <SectionHeader
            title="ATS Score Explanation"
            icon={
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            }
          />
          {atsFeatureItems.length ? (
            <div className="grid gap-2 sm:gap-2.5">
              {atsFeatureItems.map((feature, index) => (
                <article
                  key={`ats-feature-${index}`}
                  className="flex gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3 transition hover:border-cyan-200 hover:bg-cyan-50/40 sm:p-3.5"
                >
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-500 to-teal-500 text-[11px] font-bold text-white shadow-sm">
                    {index + 1}
                  </span>
                  <p className="text-xs leading-relaxed text-slate-700 sm:text-sm">{feature}</p>
                </article>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500 sm:text-sm">No ATS explanation generated.</p>
          )}
        </div>

        <div className={`${cardClass} mt-3 sm:mt-4`}>
          <SectionHeader
            title="Why Rejected? Insights"
            icon={
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z" />
              </svg>
            }
          />
          <FeatureRowList
            items={rejectionInsights}
            emptyText="No rejection insights generated."
            prefix="reject"
            titlePrefix="Insight"
          />
        </div>
      </div>
    </div>
  )
}

export default EvaluationInsightsColumn