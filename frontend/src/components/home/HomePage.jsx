import { useState } from 'react'

function HomePage({ scrollToSection, setAuthMode, setActivePage }) {
  const [contactEmail, setContactEmail] = useState('')
  const [contactStatus, setContactStatus] = useState('')
  const [contactMessage, setContactMessage] = useState('')
  const [isContactSubmitting, setIsContactSubmitting] = useState(false)

  const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || 'https://job-description-analysis-qe02.onrender.com').replace(/\/$/, '')

  const handleContactSubmit = async (event) => {
    event.preventDefault()
    setContactStatus('')
    setContactMessage('')

    const email = contactEmail.trim()
    if (!email || !email.includes('@')) {
      setContactStatus('error')
      setContactMessage('Please enter a valid email address.')
      return
    }

    setIsContactSubmitting(true)

    try {
      const response = await fetch(`${apiBaseUrl}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.message || 'Failed to submit')
      }
    } catch {
      const existing = JSON.parse(localStorage.getItem('jd_contact_emails') || '[]')
      if (!existing.includes(email)) {
        existing.push(email)
        localStorage.setItem('jd_contact_emails', JSON.stringify(existing))
      }
    } finally {
      setContactStatus('success')
      setContactMessage('Thank you! We will reach out shortly.')
      setContactEmail('')
      setIsContactSubmitting(false)
    }
  }

  return (
    <>
      <section id="home" className="relative min-h-screen overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-24 top-20 h-72 w-72 rounded-full bg-teal-200/45 blur-3xl" />
          <div className="absolute right-0 top-8 h-80 w-80 rounded-full bg-cyan-200/40 blur-3xl" />
          <div className="absolute bottom-12 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-slate-200/50 blur-3xl" />
        </div>

        <div className="mx-auto flex w-full max-w-[1400px] min-h-screen items-center px-4 py-20 sm:px-6 md:px-12 lg:px-20">
          <div className="grid w-full items-center gap-10 md:gap-14 lg:grid-cols-2">
            <div className="space-y-6 sm:space-y-8">
              <span className="inline-flex rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-sm font-semibold text-teal-700 sm:px-4 sm:py-1.5 sm:text-base">
                AI Resume Matching Platform
              </span>
              <h1 className="font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-900 sm:text-5xl md:text-6xl xl:text-7xl">
                Build Better Resume-To-Job Fit Before You Apply
              </h1>
              <p className="max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg md:text-xl">
                JD Analyzer helps candidates paste a Job Description, upload resume,
                and instantly get match score, missing skills, and an improved resume draft.
                It removes guesswork and gives role-focused insights in seconds.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => scrollToSection('process')}
                  className="rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-teal-500/25 transition hover:translate-y-[-2px] hover:shadow-xl hover:shadow-teal-500/30 sm:px-7 sm:py-3.5 sm:text-base"
                >
                  Explore Process
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('signup')
                    setActivePage('auth')
                  }}
                  className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-700 transition hover:border-teal-300 hover:text-teal-700 sm:px-7 sm:py-3.5 sm:text-base"
                >
                  Start Free
                </button>
              </div>
            </div>

            <div className="grid gap-3 sm:gap-4">
              <article className="rounded-2xl border border-slate-200 bg-white/95 p-5 shadow-lg shadow-slate-200/60 transition hover:-translate-y-1 hover:shadow-xl sm:p-7">
                <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 sm:text-sm">Live Analysis</p>
                <h3 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">Match Score</h3>
                <p className="mt-2 text-base leading-relaxed text-slate-600 sm:mt-3 sm:text-lg">Role fit percentage based on JD and resume content overlap.</p>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white/95 p-5 shadow-lg shadow-slate-200/60 transition hover:-translate-y-1 hover:shadow-xl sm:p-7 lg:ml-10">
                <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 sm:text-sm">Gap Detection</p>
                <h3 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">Missing Skills</h3>
                <p className="mt-2 text-base leading-relaxed text-slate-600 sm:mt-3 sm:text-lg">See exactly what is missing before submitting applications.</p>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white/95 p-5 shadow-lg shadow-slate-200/60 transition hover:-translate-y-1 hover:shadow-xl sm:p-7 lg:mr-10">
                <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 sm:text-sm">Instant Upgrade</p>
                <h3 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">Improved Resume Draft</h3>
                <p className="mt-2 text-base leading-relaxed text-slate-600 sm:mt-3 sm:text-lg">Generate stronger, role-focused resume content automatically.</p>
              </article>
            </div>
          </div>
        </div>
      </section>

      <section id="process" className="bg-white py-16 sm:py-20">
        <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 md:px-12 lg:px-20">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="font-display text-3xl font-extrabold text-slate-900 sm:text-4xl md:text-5xl">Our Process</h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600 sm:mt-4 sm:text-lg md:text-xl">Simple 3-step workflow for better interview conversion.</p>
          </div>

          <div className="mt-10 grid gap-4 sm:gap-6 sm:grid-cols-2 md:grid-cols-3">
            {[
              {
                n: '01',
                t: 'Input',
                d: 'Candidate pastes job description and uploads resume in PDF, DOCX, or text format.',
              },
              {
                n: '02',
                t: 'Analyze',
                d: 'System evaluates skill overlap, keyword relevance, and profile-job alignment score.',
              },
              {
                n: '03',
                t: 'Improve',
                d: 'Candidate receives missing skill report and improved resume draft instantly.',
              },
            ].map((item) => (
              <article
                key={item.n}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-xl sm:p-6"
              >
                <span className="text-sm font-bold tracking-wide text-teal-700 sm:text-base">{item.n}</span>
                <h3 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">{item.t}</h3>
                <p className="mt-2 text-base leading-relaxed text-slate-600 sm:mt-3 sm:text-lg">{item.d}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="py-16 sm:py-20">
        <div className="mx-auto grid w-full max-w-[1400px] items-center gap-8 px-4 sm:px-6 md:gap-10 md:px-12 lg:grid-cols-2 lg:px-20">
          <div className="relative overflow-hidden rounded-2xl border border-teal-100 bg-gradient-to-br from-teal-100/40 to-cyan-100/20 p-6 shadow-md sm:rounded-3xl sm:p-8">
            <div className="absolute -left-12 -top-12 h-40 w-40 rounded-full bg-teal-300/40 blur-2xl" />
            <div className="absolute -bottom-10 right-0 h-36 w-36 rounded-full bg-cyan-300/35 blur-2xl" />
            <div className="relative space-y-3">
              <p className="text-sm font-bold uppercase tracking-wide text-teal-700 sm:text-base">Why JD Analyzer</p>
              <h3 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl md:text-4xl">Built for Practical Resume Decisions</h3>
              <p className="text-base leading-relaxed text-slate-600 sm:text-lg">We convert hiring expectations into actionable guidance so users can upgrade resume quality before applying.</p>
            </div>
          </div>

          <div className="space-y-3 sm:space-y-4">
            <h2 className="font-display text-3xl font-extrabold text-slate-900 sm:text-4xl md:text-5xl">About Us</h2>
            <p className="text-base leading-relaxed text-slate-600 sm:text-lg md:text-xl">
              JD Analyzer is a focused career-tech project that helps job seekers validate resume quality against real job descriptions.
              It highlights missing skills, quantifies role fit, and generates role-targeted draft improvements.
            </p>
            <p className="text-base leading-relaxed text-slate-600 sm:text-lg">
              Our goal is to make resume preparation data-driven, faster, and more reliable for every candidate.
            </p>
          </div>
        </div>
      </section>

      <section id="services" className="bg-white py-16 sm:py-20">
        <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 md:px-12 lg:px-20">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="font-display text-3xl font-extrabold text-slate-900 sm:text-4xl md:text-5xl">Services We Offer</h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600 sm:mt-4 sm:text-lg md:text-xl">Everything needed to improve application quality with confidence.</p>
          </div>

          <div className="mt-10 grid gap-4 sm:gap-6 sm:grid-cols-2">
            {[
              'Resume vs JD Match Score Calculation',
              'Skill Gap and Keyword Deficiency Reporting',
              'Role-targeted Improved Resume Draft Generation',
              'Upload Support for PDF, DOCX, and Text Resume Files',
            ].map((service) => (
              <article
                key={service}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-xl sm:p-6"
              >
                <h3 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">{service}</h3>
                <p className="mt-2 text-base leading-relaxed text-slate-600 sm:mt-3 sm:text-lg">
                  Designed to make resume optimization faster and more role-specific for better outcomes.
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="testimonials" className="py-16 sm:py-20">
        <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 md:px-12 lg:px-20">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="font-display text-3xl font-extrabold text-slate-900 sm:text-4xl md:text-5xl">Testimonials</h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600 sm:mt-4 sm:text-lg md:text-xl">What users say after using JD Analyzer.</p>
          </div>

          <div className="mt-10 grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                quote:
                  'JD Analyzer helped me understand exactly what was missing in my resume. I started getting interview calls quickly.',
                by: 'Frontend Developer Candidate',
              },
              {
                quote:
                  'The improved draft and skill-gap report made my resume role-specific and much stronger in less time.',
                by: 'Full Stack Aspirant',
              },
              {
                quote:
                  'Simple interface, instant outputs, and practical suggestions. Great before applying to product companies.',
                by: 'Software Engineer Applicant',
              },
            ].map((item, index) => (
              <article
                key={item.by}
                className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-teal-200 hover:shadow-xl sm:p-6"
              >
                <div className="mb-4 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 font-display font-bold text-teal-700 sm:mb-5 sm:h-10 sm:w-10">
                  {index + 1}
                </div>
                <p className="text-base leading-relaxed text-slate-600 sm:text-lg">"{item.quote}"</p>
                <h4 className="mt-4 font-display text-lg font-bold text-slate-900 sm:mt-5 sm:text-xl">- {item.by}</h4>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="contact" className="bg-gradient-to-b from-white to-slate-100 py-16 sm:py-20">
        <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 md:px-12 lg:px-20">
          <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-lg sm:rounded-3xl sm:p-8 md:p-10">
            <h2 className="font-display text-3xl font-extrabold text-slate-900 sm:text-4xl md:text-5xl">Need More Info?</h2>
            <p className="mt-2 text-base leading-relaxed text-slate-600 sm:mt-3 sm:text-lg md:text-xl">Share your email and we will reach out with product details.</p>

            <form
              className="mx-auto mt-6 flex w-full max-w-xl flex-col gap-3 sm:flex-row sm:mt-8"
              onSubmit={handleContactSubmit}
            >
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="Insert your email"
                className="h-12 w-full rounded-xl border border-slate-300 px-4 text-base text-slate-700 outline-none transition focus:border-teal-400 sm:h-14 sm:text-lg"
              />
              <button
                type="submit"
                disabled={isContactSubmitting}
                className="h-12 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 px-6 text-base font-bold text-white transition hover:brightness-105 disabled:opacity-60 sm:h-14 sm:px-8 sm:text-lg"
              >
                {isContactSubmitting ? 'Sending...' : 'Send'}
              </button>
            </form>
            {contactMessage ? (
              <p className={`mt-3 text-sm font-semibold sm:mt-4 ${contactStatus === 'success' ? 'text-emerald-700' : 'text-red-600'}`}>
                {contactMessage}
              </p>
            ) : null}
          </div>
        </div>
      </section>
    </>
  )
}

export default HomePage
