import FeatureRowList from './FeatureRowList'

function EvaluationInsightsColumn({
  sectionLabelClass,
  cardClass,
  atsFeatureItems,
  rejectionInsights,
  rewriteText,
  rewriteCopyMessage,
  onRewriteCopy,
}) {
  return (
    <div className="space-y-5 self-start">
      <div>
        <p className={sectionLabelClass}>Evaluation Insights</p>
        <div className={cardClass}>
          <p className="text-base font-bold text-slate-900">ATS Score Explanation</p>
          {atsFeatureItems.length ? (
            <div className="mt-3 grid gap-3">
              {atsFeatureItems.map((feature, index) => (
                <article
                  key={`ats-feature-${index}`}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/80 p-3.5"
                >
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-cyan-700">Feature {index + 1}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{feature}</p>
                </article>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-sm text-slate-500">No ATS explanation generated.</p>
          )}
        </div>

        <div className={`${cardClass} mt-4`}>
          <p className="text-base font-bold text-slate-900">Why Rejected? Insights</p>
          <FeatureRowList
            items={rejectionInsights}
            emptyText="No rejection insights generated."
            prefix="reject"
            titlePrefix="Insight"
          />
        </div>
      </div>

      <div className={cardClass}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-base font-bold text-slate-900">One-click Resume Rewrite</p>
          <button
            type="button"
            onClick={onRewriteCopy}
            className="rounded-lg bg-gradient-to-r from-cyan-500 to-teal-500 px-4 py-2 text-sm font-bold text-white shadow-md shadow-cyan-200/60 transition duration-200 hover:-translate-y-0.5 hover:brightness-110"
          >
            Rewrite & Copy
          </button>
        </div>
        <textarea
          readOnly
          rows={7}
          value={rewriteText}
          className="mt-3 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700"
          placeholder="Rewritten resume will appear here after analysis."
        />
        {rewriteCopyMessage ? <p className="mt-2 text-sm font-semibold text-teal-700">{rewriteCopyMessage}</p> : null}
      </div>
    </div>
  )
}

export default EvaluationInsightsColumn
