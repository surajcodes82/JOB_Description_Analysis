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
import CandidateDashboard from './components/dashboard/CandidateDashboard'
import HomePage from './components/home/HomePage'
import AuthPage from './components/auth/AuthPage'
import KeywordOptimizer from './components/tools/KeywordOptimizer'
import ResumeVersions from './components/tools/ResumeVersions'
import CoverLetter from './components/tools/CoverLetter'
import InterviewQuestions from './components/tools/InterviewQuestions'

function App() {
  const [activePage, setActivePage] = useState('home')
  const [authMode, setAuthMode] = useState('signup')
  const [isMoreOpen, setIsMoreOpen] = useState(false)
  const [isToolsOpen, setIsToolsOpen] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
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
  const [atsScoreBefore, setAtsScoreBefore] = useState(null)
  const [atsScoreAfter, setAtsScoreAfter] = useState(null)
  const [keywordsAdded, setKeywordsAdded] = useState(0)
  const [skillsAdded, setSkillsAdded] = useState(0)
  const [sectionsUpdated, setSectionsUpdated] = useState([])
  const [lastAnalyzedJdText, setLastAnalyzedJdText] = useState('')
  const [lastAnalyzedResumeText, setLastAnalyzedResumeText] = useState('')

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

      const atsBefore = Number(result.atsScoreBefore) || Number(result.matchScore) || 0
      const atsAfter = Number(result.atsScoreAfter) || atsBefore
      setAtsScoreBefore(atsBefore)
      setAtsScoreAfter(atsAfter)
      setKeywordsAdded(Number(result.keywordsAdded) || 0)
      setSkillsAdded(Number(result.skillsAdded) || 0)
      setSectionsUpdated(Array.isArray(result.sectionsUpdated) ? result.sectionsUpdated : [])

      setAnalysisResult({
        ...result,
        requiredSkills,
        rewrittenResume: '',
        projectIdeas: Array.isArray(result.projectIdeas) ? result.projectIdeas : [],
        atsScoreExplanation: result.atsScoreExplanation || '',
        rejectionInsights: Array.isArray(result.rejectionInsights) ? result.rejectionInsights : [],
        indiaFocusedSuggestions: Array.isArray(result.indiaFocusedSuggestions) ? result.indiaFocusedSuggestions : [],
        realExamples: Array.isArray(result.realExamples) ? result.realExamples : [],
        internshipGuidance: result.internshipGuidance || '',
      })
      setLastAnalyzedJdText(jdText)
      setLastAnalyzedResumeText(result.resumeText || '')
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
      setIsToolsOpen(false)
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
    if (!authUser) {
      return (
        <section className="flex min-h-[60vh] items-center justify-center bg-gradient-to-b from-slate-50 to-teal-50/30 py-14 md:py-20">
          <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <p className="text-slate-600">Core analyzer use karne ke liye pehle account login/signup karein.</p>
            <button
              type="button"
              className="mt-4 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 px-6 py-3 text-sm font-bold text-white"
              onClick={() => {
                setAuthMode('signup')
                setActivePage('auth')
              }}
            >
              Login / Signup to Continue
            </button>
          </div>
        </section>
      )
    }

    return (
      <CandidateDashboard
        analysisResult={analysisResult}
        analysisForm={analysisForm}
        isAnalyzing={isAnalyzing}
        analysisError={analysisError}
        analysisMessage={analysisMessage}
        onInputChange={handleAnalysisInputChange}
        onFileChange={handleResumeFileChange}
        onSubmit={handleAnalyzeSubmit}
        apiBaseUrl={apiBaseUrl}
        originalResumeText={lastAnalyzedResumeText}
        jdText={lastAnalyzedJdText}
      />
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

  const renderLoginRequired = () => (
    <section className="flex min-h-[60vh] items-center justify-center bg-gradient-to-b from-slate-50 to-teal-50/30 py-14 md:py-20">
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <p className="text-slate-600">Yeh feature use karne ke liye pehle login/signup karein.</p>
        <button
          type="button"
          className="mt-4 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 px-6 py-3 text-sm font-bold text-white"
          onClick={() => {
            setAuthMode('signup')
            setActivePage('auth')
          }}
        >
          Login / Signup to Continue
        </button>
      </div>
    </section>
  )

  const renderToolPage = (page) => {
    if (!authUser) {
      return renderLoginRequired()
    }

    if (page === 'keywords') {
      return <KeywordOptimizer apiBaseUrl={apiBaseUrl} />
    }

    if (page === 'resumes') {
      return <ResumeVersions apiBaseUrl={apiBaseUrl} />
    }

    if (page === 'coverletter') {
      return <CoverLetter apiBaseUrl={apiBaseUrl} />
    }

    if (page === 'interview') {
      return <InterviewQuestions apiBaseUrl={apiBaseUrl} />
    }

    return renderLoginRequired()
  }

  return (
    <main className="relative overflow-x-hidden text-sm leading-relaxed sm:text-base md:text-lg">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="flex w-full items-center justify-between px-4 py-3 sm:px-6 sm:py-4 md:px-12 lg:px-20">
          <div
            className="inline-flex cursor-pointer items-center gap-2 sm:gap-3"
            onClick={() => { setActivePage('home'); setIsMobileMenuOpen(false); setIsToolsOpen(false) }}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                setActivePage('home')
                setIsMobileMenuOpen(false)
              }
            }}
            role="button"
            tabIndex={0}
          >
            <span className="h-3 w-3 rounded-full bg-gradient-to-r from-teal-500 to-cyan-500 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
            <strong className="font-display text-xl font-bold text-slate-900 sm:text-2xl md:text-3xl">JD Analyzer</strong>
          </div>

          <button
            type="button"
            className="inline-flex items-center justify-center rounded-lg p-2 text-slate-700 hover:bg-teal-50 hover:text-teal-700 md:hidden"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? (
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>

          {activePage !== 'auth' ? (
            <>
              <nav className="hidden md:flex md:flex-wrap md:items-center md:justify-end md:gap-4 lg:gap-6" aria-label="Primary navigation">
                <button type="button" className="whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-700 lg:px-4 lg:text-base" onClick={() => scrollToSection('home')}>Home</button>
                {authUser ? (
                  <button type="button" className="whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-700 lg:px-4 lg:text-base" onClick={() => setActivePage('dashboard')}>Core Features</button>
                ) : null}
                {authUser ? (
                  <div
                    className="relative"
                    onBlur={(event) => {
                      if (!event.currentTarget.contains(event.relatedTarget)) {
                        setIsToolsOpen(false)
                      }
                    }}
                    onKeyDown={(event) => {
                      if (event.key === 'Escape') {
                        setIsToolsOpen(false)
                      }
                    }}
                  >
                    <button
                      type="button"
                      aria-haspopup="menu"
                      aria-expanded={isToolsOpen}
                      className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold lg:px-4 lg:text-base ${
                        ['keywords', 'resumes', 'coverletter', 'interview'].includes(activePage)
                          ? 'bg-teal-50 text-teal-700'
                          : 'text-slate-700 hover:bg-teal-50 hover:text-teal-700'
                      }`}
                      onClick={() => setIsToolsOpen((prev) => !prev)}
                    >
                      Tools
                    </button>

                    {isToolsOpen ? (
                      <div
                        role="menu"
                        className="absolute right-0 top-10 z-40 min-w-52 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl"
                      >
                        <button
                          type="button"
                          role="menuitem"
                          className="block w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-700"
                          onClick={() => { setActivePage('keywords'); setIsToolsOpen(false) }}
                        >
                          Keyword Optimizer
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          className="block w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-700"
                          onClick={() => { setActivePage('resumes'); setIsToolsOpen(false) }}
                        >
                          Resume Versions
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          className="block w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-700"
                          onClick={() => { setActivePage('coverletter'); setIsToolsOpen(false) }}
                        >
                          Cover Letter
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          className="block w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-700"
                          onClick={() => { setActivePage('interview'); setIsToolsOpen(false) }}
                        >
                          Interview Questions
                        </button>
                      </div>
                    ) : null}
                  </div>
                ) : null}
                <button type="button" className="whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-700 lg:px-4 lg:text-base" onClick={() => scrollToSection('services')}>Services</button>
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
                    className="whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-700 lg:px-4 lg:text-base"
                    onClick={() => setIsMoreOpen((prev) => !prev)}
                  >
                    More
                  </button>

                  {isMoreOpen ? (
                    <div
                      role="menu"
                      className="absolute right-0 top-10 z-40 min-w-40 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl"
                    >
                      <button
                        type="button"
                        role="menuitem"
                        className="block w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-700"
                        onClick={() => handleMoreItemClick('about')}
                      >
                        About
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className="block w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-700"
                        onClick={() => handleMoreItemClick('process')}
                      >
                        Process
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className="block w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-700"
                        onClick={() => handleMoreItemClick('testimonials')}
                      >
                        Testimonials
                      </button>
                    </div>
                  ) : null}
                </div>
                <button
                  type="button"
                  className="whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700 lg:px-5 lg:text-base"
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
                <button type="button" className="whitespace-nowrap rounded-lg bg-gradient-to-r from-teal-500 to-cyan-500 px-4 py-2 text-sm font-bold text-white lg:px-5 lg:text-base" onClick={() => scrollToSection('contact')}>Contact</button>
              </nav>

              {isMobileMenuOpen ? (
                <div className="absolute left-0 right-0 top-full z-50 border-b border-slate-200 bg-white px-4 pb-5 pt-3 shadow-lg md:hidden">
                  <div className="flex flex-col gap-1">
                    <button type="button" className="w-full rounded-lg px-3 py-2.5 text-left text-base font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-700" onClick={() => { scrollToSection('home'); setIsMobileMenuOpen(false) }}>Home</button>
                    {authUser ? (
                      <button type="button" className="w-full rounded-lg px-3 py-2.5 text-left text-base font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-700" onClick={() => { setActivePage('dashboard'); setIsMobileMenuOpen(false) }}>Core Features</button>
                    ) : null}
                    {authUser ? (
                      <>
                        <button type="button" className="w-full rounded-lg px-3 py-2.5 text-left text-base font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-700" onClick={() => { setActivePage('keywords'); setIsMobileMenuOpen(false) }}>Keyword Optimizer</button>
                        <button type="button" className="w-full rounded-lg px-3 py-2.5 text-left text-base font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-700" onClick={() => { setActivePage('resumes'); setIsMobileMenuOpen(false) }}>Resume Versions</button>
                        <button type="button" className="w-full rounded-lg px-3 py-2.5 text-left text-base font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-700" onClick={() => { setActivePage('coverletter'); setIsMobileMenuOpen(false) }}>Cover Letter</button>
                        <button type="button" className="w-full rounded-lg px-3 py-2.5 text-left text-base font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-700" onClick={() => { setActivePage('interview'); setIsMobileMenuOpen(false) }}>Interview Questions</button>
                      </>
                    ) : null}
                    <button type="button" className="w-full rounded-lg px-3 py-2.5 text-left text-base font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-700" onClick={() => { scrollToSection('services'); setIsMobileMenuOpen(false) }}>Services</button>
                    <button type="button" className="w-full rounded-lg px-3 py-2.5 text-left text-base font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-700" onClick={() => { handleMoreItemClick('about'); setIsMobileMenuOpen(false) }}>About</button>
                    <button type="button" className="w-full rounded-lg px-3 py-2.5 text-left text-base font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-700" onClick={() => { handleMoreItemClick('process'); setIsMobileMenuOpen(false) }}>Process</button>
                    <button type="button" className="w-full rounded-lg px-3 py-2.5 text-left text-base font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-700" onClick={() => { handleMoreItemClick('testimonials'); setIsMobileMenuOpen(false) }}>Testimonials</button>
                    <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3">
                      <button
                        type="button"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-center text-base font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700"
                        onClick={
                          authUser
                            ? () => { handleLogout(); setIsMobileMenuOpen(false) }
                            : () => { setAuthMode('signup'); setActivePage('auth'); setIsMobileMenuOpen(false) }
                        }
                      >
                        {authUser ? 'Logout' : 'Login / Signup'}
                      </button>
                      <button type="button" className="w-full rounded-lg bg-gradient-to-r from-teal-500 to-cyan-500 px-3 py-2.5 text-center text-base font-bold text-white" onClick={() => { scrollToSection('contact'); setIsMobileMenuOpen(false) }}>Contact</button>
                    </div>
                  </div>
                </div>
              ) : null}
            </>
          ) : (
            <>
              <nav className="hidden md:flex md:items-center md:gap-4 lg:gap-6" aria-label="Auth navigation">
                <button type="button" className="whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-700 lg:px-4 lg:text-base" onClick={() => setActivePage('home')}>Home</button>
                <button
                  type="button"
                  className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold lg:px-4 lg:text-base ${authMode === 'login' ? 'bg-teal-50 text-teal-700' : 'text-slate-700 hover:bg-teal-50 hover:text-teal-700'}`}
                  onClick={() => setAuthMode('login')}
                >
                  Login
                </button>
                <button
                  type="button"
                  className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold lg:px-4 lg:text-base ${authMode === 'signup' ? 'bg-teal-50 text-teal-700' : 'text-slate-700 hover:bg-teal-50 hover:text-teal-700'}`}
                  onClick={() => setAuthMode('signup')}
                >
                  Signup
                </button>
                {authUser ? (
                  <button
                    type="button"
                    className="whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:border-teal-300 hover:text-teal-700 lg:px-4 lg:text-base"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                ) : null}
              </nav>

              {isMobileMenuOpen ? (
                <div className="absolute left-0 right-0 top-full z-50 border-b border-slate-200 bg-white px-4 pb-5 pt-3 shadow-lg md:hidden">
                  <div className="flex flex-col gap-1">
                    <button type="button" className="w-full rounded-lg px-3 py-2.5 text-left text-base font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-700" onClick={() => { setActivePage('home'); setIsMobileMenuOpen(false) }}>Home</button>
                    <button
                      type="button"
                      className={`w-full rounded-lg px-3 py-2.5 text-left text-base font-semibold ${authMode === 'login' ? 'bg-teal-50 text-teal-700' : 'text-slate-700 hover:bg-teal-50 hover:text-teal-700'}`}
                      onClick={() => { setAuthMode('login'); setIsMobileMenuOpen(false) }}
                    >
                      Login
                    </button>
                    <button
                      type="button"
                      className={`w-full rounded-lg px-3 py-2.5 text-left text-base font-semibold ${authMode === 'signup' ? 'bg-teal-50 text-teal-700' : 'text-slate-700 hover:bg-teal-50 hover:text-teal-700'}`}
                      onClick={() => { setAuthMode('signup'); setIsMobileMenuOpen(false) }}
                    >
                      Signup
                    </button>
                    {authUser ? (
                      <button
                        type="button"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-left text-base font-semibold text-slate-700 hover:border-teal-300 hover:text-teal-700"
                        onClick={() => { handleLogout(); setIsMobileMenuOpen(false) }}
                      >
                        Logout
                      </button>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </>
          )}
        </div>
      </header>

      {activePage === 'home' ? renderHome()
        : activePage === 'dashboard' ? renderDashboard()
        : activePage === 'keywords' ? renderToolPage('keywords')
        : activePage === 'resumes' ? renderToolPage('resumes')
        : activePage === 'coverletter' ? renderToolPage('coverletter')
        : activePage === 'interview' ? renderToolPage('interview')
        : renderAuthPage()}

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-[1400px] flex-col items-center justify-between gap-1 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:gap-2 sm:px-6 sm:text-sm md:px-12 lg:px-20">
          <p>Copyright 2026 JD Analyzer. All rights reserved.</p>
          <p>Made by Suraj</p>
        </div>
      </footer>
    </main>
  )
}

export default App
