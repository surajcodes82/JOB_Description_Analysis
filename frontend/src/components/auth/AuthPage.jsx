
function AuthPage({
  authMode,
  setAuthMode,
  handleAuthSubmit,
  authForm,
  handleAuthInputChange,
  authError,
  authMessage,
  isAuthSubmitting,
}) {
  const isLogin = authMode === 'login'

  return (
    <section className="flex min-h-[80vh] items-center justify-center px-4 py-12 sm:px-6 md:px-12 lg:px-20">
      <article className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-lg sm:p-7">
        <p className="text-sm font-semibold uppercase tracking-wide text-teal-700 sm:text-base">
          {isLogin ? 'Welcome Back' : 'Create Account'}
        </p>
        <p className="mt-1 text-xs text-slate-500 sm:text-sm">
          Pehle signup karein. Agar account pehle se bana hai to direct login karein.
        </p>
        <h2 className="font-display mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">
          {isLogin ? 'Login to continue' : 'Sign up to get started'}
        </h2>

        <form className="mt-5 grid sm:mt-6" onSubmit={handleAuthSubmit}>
          {!isLogin ? (
            <>
              <label htmlFor="full-name" className="mb-1 mt-2 text-sm font-semibold text-slate-700 sm:mt-3 sm:text-base">Full Name</label>
              <input
                id="full-name"
                name="fullName"
                type="text"
                className="h-11 rounded-xl border border-slate-300 px-3 text-base sm:h-12 sm:text-lg"
                placeholder="Enter your full name"
                value={authForm.fullName}
                onChange={handleAuthInputChange}
              />
            </>
          ) : null}

          <label htmlFor="email" className="mb-1 mt-2 text-sm font-semibold text-slate-700 sm:mt-3 sm:text-base">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            className="h-11 rounded-xl border border-slate-300 px-3 text-base sm:h-12 sm:text-lg"
            placeholder="you@example.com"
            value={authForm.email}
            onChange={handleAuthInputChange}
          />

          <label htmlFor="password" className="mb-1 mt-2 text-sm font-semibold text-slate-700 sm:mt-3 sm:text-base">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            className="h-11 rounded-xl border border-slate-300 px-3 text-base sm:h-12 sm:text-lg"
            placeholder="Enter password"
            value={authForm.password}
            onChange={handleAuthInputChange}
          />

          {!isLogin ? (
            <>
              <label htmlFor="confirm-password" className="mb-1 mt-2 text-sm font-semibold text-slate-700 sm:mt-3 sm:text-base">Confirm Password</label>
              <input
                id="confirm-password"
                name="confirmPassword"
                type="password"
                className="h-11 rounded-xl border border-slate-300 px-3 text-base sm:h-12 sm:text-lg"
                placeholder="Confirm password"
                value={authForm.confirmPassword}
                onChange={handleAuthInputChange}
              />
            </>
          ) : null}

          {authError ? <p className="mt-2 text-sm font-semibold text-red-600 sm:mt-3">{authError}</p> : null}
          {authMessage ? <p className="mt-2 text-sm font-semibold text-emerald-700 sm:mt-3">{authMessage}</p> : null}

          <button
            type="submit"
            disabled={isAuthSubmitting}
            className="mt-4 h-11 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 text-base font-bold text-white transition hover:brightness-105 sm:mt-5 sm:h-12 sm:text-lg"
          >
            {isAuthSubmitting ? 'Please wait...' : isLogin ? 'Login' : 'Create Account'}
          </button>
        </form>

        <p className="mt-3 text-base leading-relaxed text-slate-600 sm:mt-4 sm:text-lg">
          {isLogin ? "Don't have an account? " : 'Already registered? '}
          <button
            type="button"
            className="text-base font-bold text-teal-700 sm:text-lg"
            onClick={() => setAuthMode(isLogin ? 'signup' : 'login')}
          >
            {isLogin ? 'Signup' : 'Login'}
          </button>
        </p>
      </article>
    </section>
  )
}

export default AuthPage
