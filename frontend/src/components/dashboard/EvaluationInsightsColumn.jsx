import { useCallback } from 'react'
import { Document, Packer, Paragraph, TextRun } from 'docx'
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
  const handleDownload = useCallback(async () => {
    if (!rewriteText) return

    const lines = rewriteText.split('\n').filter(Boolean)
    const children = []

    for (const line of lines) {
      const trimmed = line.trim()
      const isHeading = trimmed.length < 80 && /[A-Z]/.test(trimmed[0]) && !trimmed.endsWith('.') && !trimmed.endsWith(',')
      children.push(
        new Paragraph({
          spacing: { after: 120 },
          children: [
            new TextRun({
              text: trimmed,
              bold: isHeading,
              size: isHeading ? 28 : 22,
              font: 'Calibri',
            }),
          ],
        }),
      )
    }

    const doc = new Document({
      title: 'Rewritten Resume',
      description: 'JD-matched resume rewrite',
      styles: {
        default: {
          document: {
            run: { font: 'Calibri', size: 22 },
          },
        },
      },
      sections: [{ children }],
    })

    const blob = await Packer.toBlob(doc)
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'rewritten_resume.docx'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }, [rewriteText])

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
        <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
          <p className="text-sm font-bold text-slate-900 sm:text-base">JD-Matched Resume Rewrite</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onRewriteCopy}
              className="rounded-lg bg-gradient-to-r from-cyan-500 to-teal-500 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:brightness-110 sm:px-4 sm:py-2 sm:text-sm"
            >
              Copy
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={!rewriteText}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm transition hover:border-teal-300 hover:text-teal-700 disabled:opacity-40 sm:px-4 sm:py-2 sm:text-sm"
            >
              Download
            </button>
          </div>
        </div>
        <p className="mt-1.5 text-[10px] text-slate-500 sm:mt-2 sm:text-xs">
          Resume auto-rewritten for the Job Description. Copy or download the ready-to-use version.
        </p>
        <textarea
          readOnly
          rows={5}
          value={rewriteText}
          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 sm:mt-2 sm:text-sm"
          placeholder="Rewritten resume will appear here after analysis."
        />
        {rewriteCopyMessage ? <p className="mt-1.5 text-xs font-semibold text-teal-700 sm:mt-2 sm:text-sm">{rewriteCopyMessage}</p> : null}
      </div>
    </div>
  )
}

export default EvaluationInsightsColumn
