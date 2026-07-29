import { useEffect, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  getIdToken,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth'
import { auth } from './firebase'
import SummaryStatsRow from './components/dashboard/SummaryStatsRow'
import CoreMatchSection from './components/dashboard/CoreMatchSection'
import SkillBreakdownSection from './components/dashboard/SkillBreakdownSection'
import EvaluationInsightsColumn from './components/dashboard/EvaluationInsightsColumn'
import CareerBoostColumn from './components/dashboard/CareerBoostColumn'
import FeatureRowList from './components/dashboard/FeatureRowList'
import HomePage from './components/home/HomePage'
import AuthPage from './components/auth/AuthPage'

function App() {
  const [activePage, setActivePage] = useState('home')
  const [authMode, setAuthMode] = useState('signup')
  const [isMoreOpen, setIsMoreOpen] = useState(false)
  const [authUser, setAuthUser] = useState(null)
  const [authMessage, setAuthMessage] = useState('')
  const [authError, setAuthError] = useState('')
  const [isAuthSubmitting, setIsAuthSubmitting] = useState(false)
  const [authForm, setAuthForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [analysisForm, setAnalysisForm] = useState({
    jdText: '',
    resumeFile: null,
  })
  const [analysisResult, setAnalysisResult] = useState(null)
  const [analysisError, setAnalysisError] = useState('')
  const [analysisMessage, setAnalysisMessage] = useState('')
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [rewriteCopyMessage, setRewriteCopyMessage] = useState('')

  const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || 'https://job-description-analysis-qe02.onrender.com').replace(/\/$/, '')

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        setAuthUser(null)
        return
      }

      setAuthUser({
        email: user.email || '',
        displayName: user.displayName || '',
      })
    })

    return () => unsubscribe()
  }, [])

  const scrollToSection = (sectionId) => {
    if (activePage !== 'home') {
      setActivePage('home')
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 80)
      return
    }

    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleMoreItemClick = (sectionId) => {
    setIsMoreOpen(false)
    scrollToSection(sectionId)
  }

  const handleAnalysisInputChange = (event) => {
    const { name, value } = event.target
    setAnalysisForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleResumeFileChange = (event) => {
    const selectedFile = event.target.files?.[0] || null
    setAnalysisForm((prev) => ({ ...prev, resumeFile: selectedFile }))
  }

  const handleAnalyzeSubmit = async (event) => {
    event.preventDefault()
    setAnalysisError('')
    setAnalysisMessage('')
    setRewriteCopyMessage('')

    if (!authUser) {
      setAnalysisError('Please login/signup to use core features.')
      setActivePage('auth')
      return
    }

    const jdText = analysisForm.jdText.trim()
    const resumeFile = analysisForm.resumeFile

    if (!jdText || !resumeFile) {
      setAnalysisError('Please add Job Description and upload your resume file.')
      return
    }

    try {
      setIsAnalyzing(true)

      const formData = new FormData()
      formData.append('jdText', jdText)
      formData.append('resume', resumeFile)

      const response = await fetch(`${apiBaseUrl}/api/analyze`, {
        method: 'POST',
        body: formData,
      })

      let payload = null
      try {
        payload = await response.json()
      } catch {
        payload = null
      }

      if (!response.ok) {
        throw new Error(payload.error || payload.message || 'Analysis failed.')
      }

      const result = payload.data || {}
      const requiredSkills = Array.from(
        new Set([...(result.matchedSkills || []), ...(result.missingSkills || [])]),
      )

      setAnalysisResult({
        ...result,
        requiredSkills,
        rewrittenResume: result.rewrittenResume || result.improvedResume || '',
        projectIdeas: Array.isArray(result.projectIdeas) ? result.projectIdeas : [],
        atsScoreExplanation: result.atsScoreExplanation || '',
        rejectionInsights: Array.isArray(result.rejectionInsights) ? result.rejectionInsights : [],
        indiaFocusedSuggestions: Array.isArray(result.indiaFocusedSuggestions) ? result.indiaFocusedSuggestions : [],
        realExamples: Array.isArray(result.realExamples) ? result.realExamples : [],
        internshipGuidance: result.internshipGuidance || '',
      })
      setAnalysisMessage('Analysis complete. India-focused advanced report is ready.')
    } catch (error) {
      const message = String(error?.message || '')
      if (message.toLowerCase().includes('failed to fetch')) {
        setAnalysisError(`Backend not reachable at ${apiBaseUrl}. Start server with: npm --prefix backend run dev (or from project root: npm run dev), then try again.`)
      } else {
        setAnalysisError(error.message || 'Failed to analyze JD and resume.')
      }
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleOneClickRewrite = async () => {
    setRewriteCopyMessage('')

    const rewriteText = String(analysisResult?.rewrittenResume || analysisResult?.improvedResume || '').trim()
    if (!rewriteText) {
      setRewriteCopyMessage('Rewrite content is not available yet.')
      return
    }

    try {
      await navigator.clipboard.writeText(rewriteText)
      setRewriteCopyMessage('Resume rewrite copied. Paste and use directly.')
    } catch {
      setRewriteCopyMessage('Could not copy automatically. Please copy from the rewrite box.')
    }
  }

  const syncSession = async (idToken) => {
    const response = await fetch(`${apiBaseUrl}/api/auth/session`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ idToken }),
    })

    const payload = await response.json()

    if (!response.ok) {
      throw new Error(payload.message || 'Failed to sync session with backend.')
    }

    return payload.user
  }

  const handleAuthInputChange = (event) => {
    const { name, value } = event.target
    setAuthForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleAuthSubmit = async (event) => {
    event.preventDefault()
    setAuthMessage('')
    setAuthError('')

    const email = authForm.email.trim()
    const password = authForm.password
    const fullName = authForm.fullName.trim()

    if (!email || !password) {
      setAuthError('Email and password are required.')
      return
    }

    if (authMode === 'signup') {
      if (!fullName) {
        setAuthError('Full name is required for signup.')
        return
      }

      if (password !== authForm.confirmPassword) {
        setAuthError('Password and confirm password must match.')
        return
      }
    }

    try {
      setIsAuthSubmitting(true)

      let credential = null

      if (authMode === 'signup') {
        credential = await createUserWithEmailAndPassword(auth, email, password)

        if (fullName) {
          await updateProfile(credential.user, { displayName: fullName })
        }
      } else {
        credential = await signInWithEmailAndPassword(auth, email, password)
      }

      const idToken = await getIdToken(credential.user, true)
      let resolvedUser = {
        email: credential.user.email || email,
        displayName: credential.user.displayName || fullName,
      }
      let successMessage = authMode === 'signup' ? 'Signup successful. You are now logged in.' : 'Login successful.'

      try {
        const backendUser = await syncSession(idToken)
        resolvedUser = {
          email: backendUser.email,
          displayName: backendUser.displayName,
        }
      } catch {
        successMessage = 'Firebase auth successful. Backend sync is pending configuration.'
      }

      setAuthUser(resolvedUser)
      setAuthMessage(successMessage)
      setAuthForm((prev) => ({
        ...prev,
        password: '',
        confirmPassword: '',
      }))
      setActivePage('dashboard')
    } catch (error) {
      setAuthError(error.message || 'Authentication failed.')
    } finally {
      setIsAuthSubmitting(false)
    }
  }

  const handleLogout = async () => {
    setAuthMessage('')
    setAuthError('')

    try {
      await signOut(auth)
      setAuthUser(null)
      setAuthMode('login')
      setActivePage('home')
      setAnalysisResult(null)
      setAnalysisMessage('')
      setAnalysisError('')
    } catch (error) {
      setAuthError(error.message || 'Logout failed.')
    }
  }

  const renderHome = () => (
    <HomePage
      scrollToSection={scrollToSection}
      setAuthMode={setAuthMode}
      setActivePage={setActivePage}
    />
  )

  const renderDashboard = () => {
    const safeScore = Math.max(0, Math.min(100, Number(analysisResult?.matchScore || 0)))
    const rewriteText = String(analysisResult?.rewrittenResume || analysisResult?.improvedResume || '').trim()
    const projectIdeas = Array.isArray(analysisResult?.projectIdeas) ? analysisResult.projectIdeas : []
    const rejectionInsights = Array.isArray(analysisResult?.rejectionInsights) ? analysisResult.rejectionInsights : []
    const atsScoreExplanation = String(analysisResult?.atsScoreExplanation || '').trim()
    const indiaFocusedSuggestions = Array.isArray(analysisResult?.indiaFocusedSuggestions)
      ? analysisResult.indiaFocusedSuggestions
      : []
    const realExamples = Array.isArray(analysisResult?.realExamples) ? analysisResult.realExamples : []
    const internshipGuidance = String(analysisResult?.internshipGuidance || '').trim()
    const requiredSkills = Array.isArray(analysisResult?.requiredSkills) ? analysisResult.requiredSkills : []
    const matchedSkills = Array.isArray(analysisResult?.matchedSkills) ? analysisResult.matchedSkills : []
    const missingSkills = Array.isArray(analysisResult?.missingSkills) ? analysisResult.missingSkills : []
    const internshipGuidanceItems = (() => {
      if (!internshipGuidance) {
        return []
      }

      return internshipGuidance
        .split(/[\r\n,]+/)
        .map((line) => line.trim())
        .map((line) => line.replace(/^[\-\u2022*]\s*/, '').replace(/^\d+[).:\-\s]+/, '').trim())
        .filter(Boolean)
    })()

    const atsFeatureItems = (() => {
      if (!atsScoreExplanation) {
        return []
      }

      let items = atsScoreExplanation
        .split(/\r?\n+/)
        .map((line) => line.trim())
        .filter(Boolean)

      if (items.length === 1) {
        items = atsScoreExplanation
          .split(/(?<=[.!?])\s+(?=[A-Z0-9])/)
          .map((line) => line.trim())
          .filter(Boolean)
      }

      return items
        .map((line) => line.replace(/^[\-\u2022*]\s*/, '').replace(/^\d+[).:\-\s]+/, '').trim())
        .filter(Boolean)
    })()

    const panelClass = 'relative overflow-hidden rounded-[26px] border border-white/60 bg-white/80 p-6 shadow-[0_28px_65px_-34px_rgba(15,23,42,0.45)] ring-1 ring-teal-100/50 backdrop-blur-xl md:p-8'
    const cardClass = 'rounded-[18px] border border-slate-200/90 bg-white/95 p-5 shadow-[0_16px_30px_-24px_rgba(15,23,42,0.55)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_20px_40px_-24px_rgba(15,23,42,0.45)]'
    const sectionLabelClass = 'mb-3 inline-flex rounded-full border border-cyan-100 bg-cyan-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-cyan-700'

    return (
      <section className="relative overflow-hidden bg-[radial-gradient(circle_at_10%_20%,rgba(20,184,166,0.2),transparent_35%),radial-gradient(circle_at_90%_10%,rgba(14,165,233,0.2),transparent_36%),radial-gradient(circle_at_55%_90%,rgba(148,163,184,0.16),transparent_36%),linear-gradient(180deg,#f6fbff_0%,#eef7fb_42%,#f2f5fb_100%)] py-14 md:py-20">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-20 top-12 h-72 w-72 rounded-full bg-teal-200/55 blur-3xl" />
          <div className="absolute right-0 top-8 h-80 w-80 rounded-full bg-cyan-200/45 blur-3xl" />
          <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-slate-200/45 blur-3xl" />
        </div>

        <div className="relative w-full px-2 sm:px-4 lg:px-6">
          <div className="mx-auto max-w-5xl text-center">
            <p className="inline-flex rounded-full border border-cyan-200 bg-cyan-50/90 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-cyan-700 md:text-sm">
              Resume Intelligence Workspace
            </p>
            <h2 className="mt-4 font-display text-4xl font-extrabold leading-tight text-slate-900 md:text-6xl">
              Candidate Dashboard
            </h2>
            <p className="mx-auto mt-4 max-w-3xl text-base leading-relaxed text-slate-600 md:text-xl">
              Simple mode: only 2 inputs (JD + Resume) and output with India-focused career guidance.
            </p>
          </div>

          <div className="mx-auto mt-8 grid max-w-4xl gap-3 sm:grid-cols-3">
            {[
              { title: 'Step 1', desc: 'Paste JD details clearly' },
              { title: 'Step 2', desc: 'Upload latest resume file' },
              { title: 'Step 3', desc: 'Run analysis and improve' },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-white/70 bg-white/70 px-4 py-3 text-left shadow-[0_14px_30px_-28px_rgba(15,23,42,0.9)] backdrop-blur"
              >
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-700">{item.title}</p>
                <p className="mt-1 text-sm font-semibold text-slate-700">{item.desc}</p>
              </div>
            ))}
          </div>

          {authUser ? (
            <div className="mt-10 w-full space-y-6">
              <div className="grid w-full items-start gap-6 lg:grid-cols-2">
                <article className={`${panelClass} h-fit`}>
                <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-r from-cyan-100/50 via-teal-100/40 to-transparent" />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="relative font-display text-2xl font-bold text-slate-900 md:text-3xl">Analyze New Resume</h3>
                  <span className="relative rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-600 md:text-sm">
                    Supported: PDF, DOC, DOCX, TXT
                  </span>
                </div>

                <p className="relative mt-3 text-sm text-slate-500">
                  Step 1: Paste JD. Step 2: Upload resume. Step 3: Run and review structured output cards.
                </p>

                <form className="relative mt-6 grid gap-6" onSubmit={handleAnalyzeSubmit}>
                  <div>
                    <label htmlFor="jd-input" className="mb-2 block text-base font-semibold text-slate-700">Job Description</label>
                    <textarea
                      id="jd-input"
                      name="jdText"
                      rows={8}
                      value={analysisForm.jdText}
                      onChange={handleAnalysisInputChange}
                      className="w-full rounded-[16px] border border-slate-300 bg-white px-4 py-3 text-base text-slate-700 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100"
                      placeholder="Paste complete job description here"
                    />
                  </div>

                  <div>
                    <label htmlFor="resume-upload" className="mb-2 block text-base font-semibold text-slate-700">Upload Resume</label>
                    <label
                      htmlFor="resume-upload"
                      className="flex cursor-pointer flex-col items-center justify-center rounded-[16px] border-2 border-dashed border-slate-300 bg-white px-6 py-9 text-center transition hover:border-cyan-400 hover:bg-cyan-50/50"
                    >
                      <p className="text-base font-semibold text-slate-700">Click to upload your resume</p>
                      <p className="mt-1 text-sm text-slate-500">One file only, max size based on backend limits</p>
                      <p className="mt-3 rounded-full border border-cyan-100 bg-cyan-50 px-3 py-1 text-sm font-semibold text-cyan-700">
                        {analysisForm.resumeFile ? analysisForm.resumeFile.name : 'No file selected'}
                      </p>
                    </label>
                    <input
                      id="resume-upload"
                      name="resume"
                      type="file"
                      accept=".pdf,.doc,.docx,.txt"
                      className="sr-only"
                      onChange={handleResumeFileChange}
                    />
                  </div>

                  {analysisError ? <p className="text-sm font-semibold text-red-600">{analysisError}</p> : null}
                  {analysisMessage ? <p className="text-sm font-semibold text-emerald-700">{analysisMessage}</p> : null}

                  <button
                    type="submit"
                    disabled={isAnalyzing}
                    className="h-12 w-full rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 px-6 text-lg font-bold text-white shadow-lg shadow-cyan-200/70 transition duration-200 hover:-translate-y-0.5 hover:brightness-110"
                  >
                    {isAnalyzing ? 'Analyzing...' : 'Run Core Analysis'}
                  </button>
                </form>

                <div className="mt-6 rounded-2xl border border-cyan-100 bg-gradient-to-r from-cyan-50 to-teal-50 p-4">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-cyan-700">Pro Tip</p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    JD mein exact role, required tech stack, years of experience, aur must-have skills mention honge to output aur accurate milega.
                  </p>
                </div>
                </article>

                <article className={`${panelClass} flex h-fit w-full flex-col overflow-hidden`}>
                <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-r from-teal-100/45 via-cyan-100/40 to-transparent" />
                <div className="mb-5 flex items-center justify-between">
                  <h3 className="relative font-display text-2xl font-bold text-slate-900 md:text-3xl">Analysis Output</h3>
                  <span className="relative rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Structured View
                  </span>
                </div>

                {!analysisResult ? (
                  <div className="flex items-center justify-center">
                    <div className="w-full rounded-[18px] border border-slate-200 bg-white p-7 text-center">
                      <div className="mx-auto mb-4 h-14 w-14 rounded-2xl bg-gradient-to-r from-cyan-100 to-teal-100 p-0.5">
                        <div className="flex h-full w-full items-center justify-center rounded-[13px] bg-white text-2xl">+</div>
                      </div>
                      <p className="text-lg leading-relaxed text-slate-600">
                        Submit JD and resume file to view extracted skills, matched keywords, missing skills, and fit score.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="w-full space-y-5 md:space-y-6">
                    <SummaryStatsRow
                      requiredCount={requiredSkills.length}
                      matchedCount={matchedSkills.length}
                      missingCount={missingSkills.length}
                    />

                    <CoreMatchSection sectionLabelClass={sectionLabelClass} safeScore={safeScore} />

                    <SkillBreakdownSection
                      sectionLabelClass={sectionLabelClass}
                      cardClass={cardClass}
                      requiredSkills={requiredSkills}
                      matchedSkills={matchedSkills}
                      missingSkills={missingSkills}
                    />
                  </div>
                )}
                </article>
              </div>

              {analysisResult ? (
                <>
                  <div className="grid w-full items-start gap-6 lg:grid-cols-2">
                    <EvaluationInsightsColumn
                      sectionLabelClass={sectionLabelClass}
                      cardClass={cardClass}
                      atsFeatureItems={atsFeatureItems}
                      rejectionInsights={rejectionInsights}
                      rewriteText={rewriteText}
                      rewriteCopyMessage={rewriteCopyMessage}
                      onRewriteCopy={handleOneClickRewrite}
                    />

                    <CareerBoostColumn
                      sectionLabelClass={sectionLabelClass}
                      cardClass={cardClass}
                      projectIdeas={projectIdeas}
                      indiaFocusedSuggestions={indiaFocusedSuggestions}
                      realExamples={realExamples}
                      internshipGuidanceItems={internshipGuidanceItems}
                      showInternship={false}
                    />
                  </div>

                  <div className={cardClass}>
                    <p className="text-base font-bold text-slate-900">Internship-focused Guidance</p>
                    <FeatureRowList
                      items={internshipGuidanceItems}
                      emptyText="No internship guidance generated."
                      prefix="internship"
                      titlePrefix="Guidance"
                    />
                  </div>
                </>
              ) : null}
            </div>
          ) : (
            <div className="mx-auto mt-10 max-w-3xl rounded-3xl border border-slate-200 bg-white/90 p-8 text-center shadow-lg shadow-slate-200/40 backdrop-blur">
              <p className="text-lg leading-relaxed text-slate-600">Core analyzer use karne ke liye pehle account login/signup karein.</p>
              <button
                type="button"
                className="mt-4 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 px-6 py-3 text-base font-bold text-white"
                onClick={() => {
                  setAuthMode('signup')
                  setActivePage('auth')
                }}
              >
                Login / Signup to Continue
              </button>
            </div>
          )}
        </div>
      </section>
    )
  }

  const renderAuthPage = () => (
    <AuthPage
      authMode={authMode}
      setAuthMode={setAuthMode}
      handleAuthSubmit={handleAuthSubmit}
      authForm={authForm}
      handleAuthInputChange={handleAuthInputChange}
      authError={authError}
      authMessage={authMessage}
      isAuthSubmitting={isAuthSubmitting}
    />
  )

  return (
    <main className="relative overflow-x-hidden text-base leading-relaxed md:text-lg">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="flex w-full items-center justify-between px-6 py-5 md:px-12 lg:px-20">
          <div
            className="inline-flex cursor-pointer items-center gap-3"
            onClick={() => setActivePage('home')}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                setActivePage('home')
              }
            }}
            role="button"
            tabIndex={0}
          >
            <span className="h-3.5 w-3.5 rounded-full bg-gradient-to-r from-teal-500 to-cyan-500" aria-hidden="true" />
            <strong className="font-display text-2xl font-bold text-slate-900 md:text-3xl">JD Analyzer</strong>
          </div>

          {activePage === 'home' || activePage === 'dashboard' ? (
            <nav className="flex flex-wrap items-center justify-end gap-4 md:gap-6 lg:gap-8" aria-label="Primary navigation">
              <button type="button" className="whitespace-nowrap rounded-lg px-5 py-2.5 text-lg font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-700" onClick={() => scrollToSection('home')}>Home</button>
              {authUser ? (
                <button type="button" className="whitespace-nowrap rounded-lg px-5 py-2.5 text-lg font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-700" onClick={() => setActivePage('dashboard')}>Core Features</button>
              ) : null}
              <button type="button" className="whitespace-nowrap rounded-lg px-5 py-2.5 text-lg font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-700" onClick={() => scrollToSection('services')}>Services</button>
              <div
                className="relative"
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget)) {
                    setIsMoreOpen(false)
                  }
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') {
                    setIsMoreOpen(false)
                  }
                }}
              >
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={isMoreOpen}
                  className="whitespace-nowrap rounded-lg px-5 py-2.5 text-lg font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-700"
                  onClick={() => setIsMoreOpen((prev) => !prev)}
                >
                  More
                </button>

                {isMoreOpen ? (
                  <div
                    role="menu"
                    className="absolute right-0 top-12 z-40 min-w-44 rounded-xl border border-slate-200 bg-white p-2 shadow-xl"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      className="block w-full rounded-lg px-4 py-2 text-left text-base font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-700"
                      onClick={() => handleMoreItemClick('about')}
                    >
                      About
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className="block w-full rounded-lg px-4 py-2 text-left text-base font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-700"
                      onClick={() => handleMoreItemClick('process')}
                    >
                      Process
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className="block w-full rounded-lg px-4 py-2 text-left text-base font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-700"
                      onClick={() => handleMoreItemClick('testimonials')}
                    >
                      Testimonials
                    </button>
                  </div>
                ) : null}
              </div>
              <button
                type="button"
                className="whitespace-nowrap rounded-lg border border-slate-300 bg-white px-6 py-3 text-lg font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700"
                onClick={
                  authUser
                    ? handleLogout
                    : () => {
                        setAuthMode('signup')
                        setActivePage('auth')
                      }
                }
              >
                {authUser ? 'Logout' : 'Login / Signup'}
              </button>
              <button type="button" className="whitespace-nowrap rounded-lg bg-gradient-to-r from-teal-500 to-cyan-500 px-6 py-3 text-lg font-bold text-white" onClick={() => scrollToSection('contact')}>Contact</button>
            </nav>
          ) : (
            <nav className="flex items-center gap-4 md:gap-6 lg:gap-8" aria-label="Auth navigation">
              <button type="button" className="whitespace-nowrap rounded-lg px-5 py-2.5 text-lg font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-700" onClick={() => setActivePage('home')}>Home</button>
              <button
                type="button"
                className={`whitespace-nowrap rounded-lg px-5 py-2.5 text-lg font-semibold ${authMode === 'login' ? 'bg-teal-50 text-teal-700' : 'text-slate-700 hover:bg-teal-50 hover:text-teal-700'}`}
                onClick={() => setAuthMode('login')}
              >
                Login
              </button>
              <button
                type="button"
                className={`whitespace-nowrap rounded-lg px-5 py-2.5 text-lg font-semibold ${authMode === 'signup' ? 'bg-teal-50 text-teal-700' : 'text-slate-700 hover:bg-teal-50 hover:text-teal-700'}`}
                onClick={() => setAuthMode('signup')}
              >
                Signup
              </button>
              {authUser ? (
                <button
                  type="button"
                  className="whitespace-nowrap rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-lg font-semibold text-slate-700 hover:border-teal-300 hover:text-teal-700"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              ) : null}
            </nav>
          )}
        </div>
      </header>

      {activePage === 'home' ? renderHome() : activePage === 'dashboard' ? renderDashboard() : renderAuthPage()}

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-[1400px] flex-col items-center justify-between gap-2 px-6 py-6 text-sm text-slate-500 md:flex-row md:px-12 lg:px-20">
          <p>Copyright 2026 JD Analyzer. All rights reserved.</p>
          <p>Built for smarter resume-to-job matching.</p>
        </div>
      </footer>
    </main>
  )
}

export default App
