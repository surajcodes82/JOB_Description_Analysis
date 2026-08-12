import { useState } from 'react'
import PageHeader from './PageHeader'

const inputClass = 'w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100 sm:px-4 sm:py-3'
const cardClass = 'rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 md:p-8'

const CATEGORY_OPTIONS = [
  { value: 'all', label: 'All Categories' },
  { value: 'hr', label: 'HR Questions' },
  { value: 'technical', label: 'Technical Questions' },
  { value: 'dsa', label: 'DSA Questions' },
  { value: 'react', label: 'React Questions' },
  { value: 'java', label: 'Java Questions' },
]

const CATEGORY_COLORS = {
  hr: 'bg-pink-100 text-pink-700',
  technical: 'bg-blue-100 text-blue-700',
  dsa: 'bg-purple-100 text-purple-700',
  react: 'bg-cyan-100 text-cyan-700',
  java: 'bg-amber-100 text-amber-700',
}

function InterviewQuestions({ apiBaseUrl }) {
  const [form, setForm] = useState({ jdText: '', category: 'all' })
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

    if (!form.jdText.trim()) {
      setError('Please provide the job description.')
      return
    }

    try {
      setIsLoading(true)
      const response = await fetch(`${apiBaseUrl}/api/interview/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jdText: form.jdText, category: form.category }),
      })

      const payload = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(payload?.error || payload?.message || 'Interview question generation failed.')
      }

      setResult(payload.data || {})
      setMessage('Interview questions generated.')
    } catch (err) {
      const text = String(err?.message || '')
      if (text.toLowerCase().includes('failed to fetch')) {
        setError(`Backend not reachable at ${apiBaseUrl}. Start the backend server and try again.`)
      } else {
        setError(text || 'Failed to generate interview questions.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const questions = Array.isArray(result?.questions) ? result.questions : []
  const grouped = questions.reduce((acc, q) => {
    const cat = q.category || 'technical'
    if (!acc[cat]) acc[cat] = []
    acc[cat].push(q)
    return acc
  }, {})

  const groupOrder = ['hr', 'technical', 'dsa', 'react', 'java']

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 to-teal-50/30 py-12 sm:py-14 md:py-20">
      <div className="mx-auto max-w-5xl px-3 sm:px-4">
        <PageHeader
          badge="Interview Questions Generator"
          title="Practice with Role-Specific Questions"
          subtitle="Get HR, Technical, DSA, React, and Java interview questions generated from the job description."
        />

        <div className="mx-auto mt-8 max-w-4xl sm:mt-10">
          <div className={cardClass}>
            <div className="mb-5 flex flex-col items-start gap-2 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="font-display text-lg font-bold text-slate-900 sm:text-xl">Interview Prep Input</h3>
              <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[10px] font-semibold text-slate-500 sm:text-xs">
                Powered by JD
              </span>
            </div>

            <form className="space-y-4 sm:space-y-5" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="iq-jd-input" className="mb-1 block text-sm font-semibold text-slate-700 sm:mb-1.5">
                  Job Description
                </label>
                <textarea
                  id="iq-jd-input"
                  name="jdText"
                  rows={6}
                  value={form.jdText}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Paste the job description here"
                />
              </div>

              <div>
                <label htmlFor="iq-category" className="mb-1 block text-sm font-semibold text-slate-700 sm:mb-1.5">
                  Question Category
                </label>
                <select
                  id="iq-category"
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  className={inputClass}
                >
                  {CATEGORY_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {error ? <p className="text-sm font-semibold text-red-600">{error}</p> : null}
              {message ? <p className="text-sm font-semibold text-emerald-700">{message}</p> : null}

              <button
                type="submit"
                disabled={isLoading}
                className="h-11 w-full rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 text-sm font-bold text-white shadow-sm transition hover:brightness-110 disabled:opacity-60"
              >
                {isLoading ? 'Generating Questions...' : 'Generate Interview Questions'}
              </button>
            </form>
          </div>

          {questions.length ? (
            <div className="mt-5 space-y-5 sm:mt-6 sm:space-y-6">
              {groupOrder.map((cat) => {
                const items = grouped[cat]
                if (!items || !items.length) return null
                return (
                  <div key={cat} className={cardClass}>
                    <div className="mb-4 flex items-center justify-between">
                      <h3 className="font-display text-lg font-bold text-slate-900 capitalize sm:text-xl">
                        {cat === 'dsa' ? 'DSA' : cat} Questions
                      </h3>
                      <span className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wide ${CATEGORY_COLORS[cat] || 'bg-slate-100 text-slate-600'}`}>
                        {items.length} questions
                      </span>
                    </div>
                    <div className="grid gap-3">
                      {items.map((q, index) => (
                        <article key={`${cat}-${index}`} className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 sm:p-4">
                          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                            <p className="text-sm leading-relaxed text-slate-800 sm:text-base">
                              <span className="mr-1.5 font-bold text-teal-700">Q{index + 1}.</span>
                              {q.question}
                            </p>
                            <span
                              className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                                q.difficulty === 'hard'
                                  ? 'bg-red-100 text-red-700'
                                  : q.difficulty === 'easy'
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : 'bg-amber-100 text-amber-700'
                              }`}
                            >
                              {q.difficulty || 'medium'}
                            </span>
                          </div>
                          {q.followUps && q.followUps.length ? (
                            <div className="mt-2 border-t border-slate-200 pt-2">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Follow-ups</p>
                              <ul className="mt-1 space-y-1">
                                {q.followUps.map((followUp, fIndex) => (
                                  <li key={`${cat}-${index}-f-${fIndex}`} className="text-xs text-slate-600 sm:text-sm">
                                    • {followUp}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ) : null}
                        </article>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}

export default InterviewQuestions
