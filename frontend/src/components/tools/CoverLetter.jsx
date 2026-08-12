import { useState } from 'react'
import PageHeader from './PageHeader'

const inputClass = 'w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100 sm:px-4 sm:py-3'
const cardClass = 'rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 md:p-8'

function CoverLetter({ apiBaseUrl }) {
  const [form, setForm] = useState({ jdText: '', candidateName: '', extraContext: '' })
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')
    setCopied(false)

    if (!form.jdText.trim()) {
      setError('Please provide the job description.')
      return
    }

    try {
      setIsLoading(true)
      const response = await fetch(`${apiBaseUrl}/api/cover-letter/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })

      const payload = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(payload?.error || payload?.message || 'Cover letter generation failed.')
      }

      setResult(payload.data || {})
      setMessage('Cover letter generated.')
    } catch (err) {
      const text = String(err?.message || '')
      if (text.toLowerCase().includes('failed to fetch')) {
        setError(`Backend not reachable at ${apiBaseUrl}. Start the backend server and try again.`)
      } else {
        setError(text || 'Failed to generate cover letter.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleCopy = async () => {
    const letter = result?.coverLetter || ''
    if (!letter) return
    try {
      await navigator.clipboard.writeText(letter)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  const handleDownload = () => {
    const letter = result?.coverLetter || ''
    if (!letter) return
    const blob = new Blob([letter], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `Cover_Letter.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 to-teal-50/30 py-12 sm:py-14 md:py-20">
      <div className="mx-auto max-w-5xl px-3 sm:px-4">
        <PageHeader
          badge="Cover Letter Generator"
          title="AI Cover Letters in Seconds"
          subtitle="Paste the job description and get a tailored, professional cover letter. Copy it to your clipboard or download it as a text file."
        />

        <div className="mx-auto mt-8 max-w-4xl sm:mt-10">
          <div className={cardClass}>
            <div className="mb-5 flex flex-col items-start gap-2 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="font-display text-lg font-bold text-slate-900 sm:text-xl">Cover Letter Input</h3>
              <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[10px] font-semibold text-slate-500 sm:text-xs">
                Tailored to JD
              </span>
            </div>

            <form className="space-y-4 sm:space-y-5" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="cl-jd-input" className="mb-1 block text-sm font-semibold text-slate-700 sm:mb-1.5">
                  Job Description
                </label>
                <textarea
                  id="cl-jd-input"
                  name="jdText"
                  rows={6}
                  value={form.jdText}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Paste the job description here"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="cl-name" className="mb-1 block text-sm font-semibold text-slate-700 sm:mb-1.5">
                    Your Name
                  </label>
                  <input
                    id="cl-name"
                    name="candidateName"
                    type="text"
                    value={form.candidateName}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Suraj Kumar"
                  />
                </div>
                <div>
                  <label htmlFor="cl-context" className="mb-1 block text-sm font-semibold text-slate-700 sm:mb-1.5">
                    Your Background (optional)
                  </label>
                  <input
                    id="cl-context"
                    name="extraContext"
                    type="text"
                    value={form.extraContext}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="e.g. 2 years MERN stack, 3 projects"
                  />
                </div>
              </div>

              {error ? <p className="text-sm font-semibold text-red-600">{error}</p> : null}
              {message ? <p className="text-sm font-semibold text-emerald-700">{message}</p> : null}

              <button
                type="submit"
                disabled={isLoading}
                className="h-11 w-full rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 text-sm font-bold text-white shadow-sm transition hover:brightness-110 disabled:opacity-60"
              >
                {isLoading ? 'Generating Cover Letter...' : 'Generate Cover Letter'}
              </button>
            </form>
          </div>

          {result?.coverLetter ? (
            <div className={`${cardClass} mt-5 sm:mt-6`}>
              <div className="mb-4 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                <h3 className="font-display text-lg font-bold text-slate-900 sm:text-xl">Your Cover Letter</h3>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700 sm:px-4 sm:py-2 sm:text-sm"
                  >
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="rounded-lg bg-gradient-to-r from-cyan-500 to-teal-500 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:brightness-110 sm:px-4 sm:py-2 sm:text-sm"
                  >
                    Download .txt
                  </button>
                </div>
              </div>

              {result.subjectLine ? (
                <p className="mb-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-700">
                  Subject: {result.subjectLine}
                </p>
              ) : null}

              <pre className="whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50/80 p-4 text-sm leading-relaxed text-slate-800 sm:text-base">
                {result.coverLetter}
              </pre>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}

export default CoverLetter
