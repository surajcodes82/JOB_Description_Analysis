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
        rewriteCopyMessage={rewriteCopyMessage}
        onInputChange={handleAnalysisInputChange}
        onFileChange={handleResumeFileChange}
        onSubmit={handleAnalyzeSubmit}
        onRewriteCopy={handleOneClickRewrite}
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
