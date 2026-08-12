import { useState } from 'react'
import PageHeader from './PageHeader'

const inputClass = 'w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100 sm:px-4 sm:py-3'
const cardClass = 'rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 md:p-8'

function KeywordOptimizer({ apiBaseUrl }) {
  const [form, setForm] = useState({ jdText: '', resumeText: '' })
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')

    if (!form.jdText.trim() || !form.resumeText.trim()) {
      setError('Please provide both the job description and resume text.')
      return
    }

    try {
      setIsLoading(true)
      const response = await fetch(`${apiBaseUrl}/api/keywords/optimize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jdText: form.jdText, resumeText: form.resumeText }),
      })

      const payload = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(payload?.error || payload?.message || 'Keyword optimization failed.')
      }

      setResult(payload.data || {})
      setMessage('Keyword analysis complete.')
    } catch (err) {
      const text = String(err?.message || '')
      if (text.toLowerCase().includes('failed to fetch')) {
        setError(`Backend not reachable at ${apiBaseUrl}. Start the backend server and try again.`)
      } else {
        setError(text || 'Failed to analyze keywords.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const densityScore = Math.max(0, Math.min(100, Number(result?.densityScore || result?.keywordDensity || 0)))
  const keywords = Array.isArray(result?.keywords) ? result.keywords : []
  const missingKeywords = Array.isArray(result?.missingKeywords) ? result.missingKeywords : []
  const optimizationTips = Array.isArray(result?.optimizationTips) ? result.optimizationTips : []
  const densityColor = densityScore >= 80 ? 'bg-emerald-500' : densityScore >= 50 ? 'bg-amber-400' : 'bg-red-500'

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 to-teal-50/30 py-12 sm:py-14 md:py-20">
      <div className="mx-auto max-w-5xl px-3 sm:px-4">
        <PageHeader
          badge="Resume Keyword Optimizer"
          title="Boost Your ATS Keyword Match"
          subtitle="Paste a job description and your resume text. We highlight important keywords, show which are missing, and measure ATS keyword density."
        />

        <div className="mx-auto mt-8 max-w-4xl sm:mt-10">
          <div className={cardClass}>
            <div className="mb-5 flex flex-col items-start gap-2 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="font-display text-lg font-bold text-slate-900 sm:text-xl">Keyword Analyzer Input</h3>
              <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[10px] font-semibold text-slate-500 sm:text-xs">
                JD + Resume Text
              </span>
            </div>

            <form className="space-y-4 sm:space-y-5" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="kw-jd-input" className="mb-1 block text-sm font-semibold text-slate-700 sm:mb-1.5">
                  Job Description
                </label>
                <textarea
                  id="kw-jd-input"
                  name="jdText"
                  rows={6}
                  value={form.jdText}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Paste the job description here"
                />
              </div>

              <div>
                <label htmlFor="kw-resume-input" className="mb-1 block text-sm font-semibold text-slate-700 sm:mb-1.5">
                  Resume Text
                </label>
                <textarea
                  id="kw-resume-input"
                  name="resumeText"
                  rows={6}
                  value={form.resumeText}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Paste your resume text (or use a saved version from the Resume Versions tool)"
                />
              </div>

              {error ? <p className="text-sm font-semibold text-red-600">{error}</p> : null}
              {message ? <p className="text-sm font-semibold text-emerald-700">{message}</p> : null}

              <button
                type="submit"
                disabled={isLoading}
                className="h-11 w-full rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 text-sm font-bold text-white shadow-sm transition hover:brightness-110 disabled:opacity-60"
              >
                {isLoading ? 'Analyzing Keywords...' : 'Analyze Keywords'}
              </button>
            </form>
          </div>

          {result ? (
            <div className="mt-5 space-y-5 sm:mt-6 sm:space-y-6">
              <div className={cardClass}>
                <div className="mb-4 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">ATS Keyword Density</p>
                    <p className="mt-1 font-display text-3xl font-extrabold text-slate-900 sm:text-4xl">
                      {densityScore}%
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                      Present: {result.presentCount || 0}
                    </span>
                    <span className="rounded-full border border-amber-100 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                      Missing: {result.missingCount || 0}
                    </span>
                    <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600">
                      Total: {result.totalKeywords || 0}
                    </span>
                  </div>
                </div>

                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                  <div className={`h-full rounded-full ${densityColor} transition-all`} style={{ width: `${densityScore}%` }} />
                </div>
                <p className="mt-2 text-xs text-slate-500 sm:text-sm">
                  Density label: <span className="font-bold text-slate-700">{result.densityLabel || '—'}</span>
                </p>
              </div>

              <div className={cardClass}>
                <div className="mb-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Missing Keywords ({missingKeywords.length})</p>
                </div>
                {missingKeywords.length ? (
                  <div className="flex flex-wrap gap-2">
                    {missingKeywords.map((keyword, index) => (
                      <span
                        key={`missing-kw-${index}`}
                        className="rounded-full border border-red-100 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700"
                      >
                        {keyword}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 sm:text-sm">No missing keywords. Strong keyword coverage.</p>
                )}
              </div>

              {keywords.length ? (
                <div className={cardClass}>
                  <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Keyword Breakdown ({keywords.length})
                  </p>
                  <div className="grid gap-3">
                    {keywords.map((item, index) => (
                      <article
                        key={`kw-item-${index}`}
                        className={`rounded-xl border p-3 sm:p-3.5 ${
                          item.presentInResume ? 'border-emerald-100 bg-emerald-50/50' : 'border-amber-100 bg-amber-50/50'
                        }`}
                      >
                        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-slate-900 sm:text-base">{item.keyword}</span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                                item.importance === 'critical'
                                  ? 'bg-purple-100 text-purple-700'
                                  : item.importance === 'important'
                                    ? 'bg-blue-100 text-blue-700'
                                    : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {item.importance}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                                item.presentInResume ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                              }`}
                            >
                              {item.presentInResume ? `Present (${item.resumeOccurrences}x)` : 'Missing'}
                            </span>
                          </div>
                        </div>
                        {item.suggestions ? (
                          <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">{item.suggestions}</p>
                        ) : null}
                      </article>
                    ))}
                  </div>
                </div>
              ) : null}

              {optimizationTips.length ? (
                <div className={cardClass}>
                  <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Optimization Tips</p>
                  <ul className="space-y-2">
                    {optimizationTips.map((tip, index) => (
                      <li key={`tip-${index}`} className="flex gap-2 text-sm leading-relaxed text-slate-700 sm:text-base">
                        <span className="font-bold text-teal-700">{index + 1}.</span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}

export default KeywordOptimizer
