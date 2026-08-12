import { useCallback, useState } from 'react'
import FeatureRowList from './FeatureRowList'

function EvaluationInsightsColumn({
  sectionLabelClass,
  cardClass,
  atsFeatureItems,
  rejectionInsights,
  fileId,
  apiBaseUrl,
  atsScoreBefore,
  atsScoreAfter,
  keywordsAdded,
  skillsAdded,
  sectionsUpdated,
  missingKeywords,
  missingTechnologies,
  missingSkills,
}) {
  const [isDownloadingDocx, setIsDownloadingDocx] = useState(false)
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false)
  const [showPreview, setShowPreview] = useState(false)

  const handleDownload = useCallback(async (format) => {
    if (!fileId) return

    const setLoading = format === 'docx' ? setIsDownloadingDocx : setIsDownloadingPdf

    try {
      setLoading(true)

      const endpoint = format === 'docx' ? '/api/resume/download/docx' : '/api/resume/download/pdf'
      const ext = format === 'docx' ? 'docx' : 'pdf'

      const response = await fetch(`${apiBaseUrl}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileId }),
      })

      if (!response.ok) {
        const err = await response.json().catch(() => ({ message: 'Download failed' }))
        throw new Error(err.message || 'Download failed')
      }

      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `Updated_Resume.${ext}`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (error) {
      alert('Download failed: ' + (error.message || 'Unknown error'))
    } finally {
      setLoading(false)
    }
  }, [fileId, apiBaseUrl])

  const hasUpdateData = Number.isFinite(atsScoreBefore)

  const statItemClass = 'rounded-lg border border-slate-100 bg-slate-50/80 p-2.5 sm:p-3'
  const statLabelClass = 'text-[10px] font-semibold uppercase tracking-wider text-slate-500'
  const statValueClass = 'mt-0.5 text-sm font-bold text-slate-900 sm:text-base'

  return (
    <div className="space-y-5 self-start">
      <div>
        <p className={sectionLabelClass}>Evaluation Insights</p>
        <div className={cardClass}>
          <p className="text-sm font-bold text-slate-900 sm:text-base">ATS Score Explanation</p>
          {atsFeatureItems.length ? (
            <div className="mt-2 grid gap-2 sm:mt-3 sm:gap-3">
              {atsFeatureItems.map((feature, index) => (
                <article
                  key={`ats-feature-${index}`}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/80 p-3 sm:p-3.5"
                >
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-cyan-700 sm:text-[11px]">Feature {index + 1}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700 sm:mt-1.5 sm:text-sm">{feature}</p>
                </article>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-xs text-slate-500 sm:text-sm">No ATS explanation generated.</p>
          )}
        </div>

        <div className={`${cardClass} mt-3 sm:mt-4`}>
          <p className="text-sm font-bold text-slate-900 sm:text-base">Why Rejected? Insights</p>
          <FeatureRowList
            items={rejectionInsights}
            emptyText="No rejection insights generated."
            prefix="reject"
            titlePrefix="Insight"
          />
        </div>
      </div>

      <div className={cardClass}>
        <div className="flex flex-col gap-3">
          <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-bold text-slate-900 sm:text-base">Auto Updated Resume</p>
            {hasUpdateData ? (
              <span className="rounded-full border border-cyan-100 bg-cyan-50 px-2.5 py-0.5 text-[10px] font-semibold text-cyan-700 sm:text-xs">
                Ready
              </span>
            ) : null}
          </div>

          {hasUpdateData ? (
            <>
              <div className="grid grid-cols-2 gap-2 sm:gap-3">
                <div className={statItemClass}>
                  <p className={statLabelClass}>ATS Score Before</p>
                  <p className={statValueClass}>{atsScoreBefore}%</p>
                </div>
                <div className={statItemClass}>
                  <p className={statLabelClass}>ATS Score After</p>
                  <p className={`${statValueClass} ${atsScoreAfter > atsScoreBefore ? 'text-emerald-700' : ''}`}>
                    {atsScoreAfter}%
                    {atsScoreAfter > atsScoreBefore ? (
                      <span className="ml-1 text-[10px] text-emerald-500">(+{atsScoreAfter - atsScoreBefore})</span>
                    ) : null}
                  </p>
                </div>
                <div className={statItemClass}>
                  <p className={statLabelClass}>Keywords Added</p>
                  <p className={statValueClass}>{keywordsAdded || 0}</p>
                </div>
                <div className={statItemClass}>
                  <p className={statLabelClass}>Skills Added</p>
                  <p className={statValueClass}>{skillsAdded || 0}</p>
                </div>
              </div>

              {sectionsUpdated && sectionsUpdated.length > 0 ? (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Sections:</span>
                  {sectionsUpdated.map((sec, i) => (
                    <span
                      key={`sec-${i}`}
                      className="rounded-full border border-teal-100 bg-teal-50 px-2 py-0.5 text-[10px] font-semibold text-teal-700"
                    >
                      {sec}
                    </span>
                  ))}
                </div>
              ) : null}

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setShowPreview(true)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm transition hover:border-cyan-300 hover:text-cyan-700 sm:px-4 sm:py-2 sm:text-sm"
                >
                  Preview
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload('docx')}
                  disabled={isDownloadingDocx}
                  className="rounded-lg bg-gradient-to-r from-cyan-500 to-teal-500 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:brightness-110 disabled:opacity-40 sm:px-4 sm:py-2 sm:text-sm"
                >
                  {isDownloadingDocx ? 'Downloading...' : 'Download DOCX'}
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload('pdf')}
                  disabled={isDownloadingPdf}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm transition hover:border-teal-300 hover:text-teal-700 disabled:opacity-40 sm:px-4 sm:py-2 sm:text-sm"
                >
                  {isDownloadingPdf ? 'Downloading...' : 'Download PDF'}
                </button>
              </div>

              <p className="text-[10px] text-slate-400 sm:text-xs">
                The original resume template is preserved. Content is updated for ATS optimization.
              </p>
            </>
          ) : (
            <p className="text-xs text-slate-500 sm:text-sm">
              Run analysis to generate an auto-updated resume.
            </p>
          )}
        </div>
      </div>

      {showPreview ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-xl sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 sm:text-lg">Update Preview</h3>
              <button
                type="button"
                onClick={() => setShowPreview(false)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">ATS Score</p>
                <p className="mt-1 text-lg font-bold text-slate-900">
                  {atsScoreBefore}% → {atsScoreAfter}%
                </p>
              </div>

              {sectionsUpdated && sectionsUpdated.length > 0 ? (
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Sections Being Updated</p>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {sectionsUpdated.map((sec, i) => (
                      <span key={`pv-sec-${i}`} className="rounded-full bg-cyan-50 px-2.5 py-1 text-xs font-semibold text-cyan-700">
                        {sec}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}

              {missingSkills && missingSkills.length > 0 ? (
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Skills to Add ({missingSkills.length})</p>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {missingSkills.map((s, i) => (
                      <span key={`pv-sk-${i}`} className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}

              {missingKeywords && missingKeywords.length > 0 ? (
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Keywords to Add ({missingKeywords.length})</p>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {missingKeywords.map((k, i) => (
                      <span key={`pv-kw-${i}`} className="rounded-full bg-purple-50 px-2.5 py-1 text-xs font-semibold text-purple-700">
                        {k}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}

              {missingTechnologies && missingTechnologies.length > 0 ? (
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Technologies to Add ({missingTechnologies.length})</p>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {missingTechnologies.map((t, i) => (
                      <span key={`pv-t-${i}`} className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => { setShowPreview(false); handleDownload('docx') }}
                className="flex-1 rounded-lg bg-gradient-to-r from-cyan-500 to-teal-500 px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:brightness-110"
              >
                Download DOCX
              </button>
              <button
                type="button"
                onClick={() => { setShowPreview(false); handleDownload('pdf') }}
                className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 shadow-sm transition hover:border-teal-300 hover:text-teal-700"
              >
                Download PDF
              </button>
            </div>
          </div>
        </div>
       ) : null}
     </div>
   )
}

export default EvaluationInsightsColumn