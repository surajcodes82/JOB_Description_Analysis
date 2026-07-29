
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
    <section className="flex min-h-[80vh] items-center justify-center px-6 py-16 md:px-12 lg:px-20">
      <article className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-lg">
        <p className="text-base font-semibold uppercase tracking-wide text-teal-700">
          {isLogin ? 'Welcome Back' : 'Create Account'}
        </p>
        <p className="mt-1 text-sm text-slate-500">
          Pehle signup karein. Agar account pehle se bana hai to direct login karein.
        </p>
        <h2 className="font-display mt-2 text-4xl font-extrabold text-slate-900">
          {isLogin ? 'Login to continue' : 'Sign up to get started'}
        </h2>

        <form className="mt-6 grid" onSubmit={handleAuthSubmit}>
          {!isLogin ? (
            <>
              <label htmlFor="full-name" className="mb-1 mt-3 text-base font-semibold text-slate-700">Full Name</label>
              <input
                id="full-name"
                name="fullName"
                type="text"
                className="h-12 rounded-xl border border-slate-300 px-3 text-lg"
                placeholder="Enter your full name"
                value={authForm.fullName}
                onChange={handleAuthInputChange}
              />
            </>
          ) : null}

          <label htmlFor="email" className="mb-1 mt-3 text-base font-semibold text-slate-700">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            className="h-12 rounded-xl border border-slate-300 px-3 text-lg"
            placeholder="you@example.com"
            value={authForm.email}
            onChange={handleAuthInputChange}
          />

          <label htmlFor="password" className="mb-1 mt-3 text-base font-semibold text-slate-700">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            className="h-12 rounded-xl border border-slate-300 px-3 text-lg"
            placeholder="Enter password"
            value={authForm.password}
            onChange={handleAuthInputChange}
          />

          {!isLogin ? (
            <>
              <label htmlFor="confirm-password" className="mb-1 mt-3 text-base font-semibold text-slate-700">Confirm Password</label>
              <input
                id="confirm-password"
                name="confirmPassword"
                type="password"
                className="h-12 rounded-xl border border-slate-300 px-3 text-lg"
                placeholder="Confirm password"
                value={authForm.confirmPassword}
                onChange={handleAuthInputChange}
              />
            </>
          ) : null}

          {authError ? <p className="mt-3 text-sm font-semibold text-red-600">{authError}</p> : null}
          {authMessage ? <p className="mt-3 text-sm font-semibold text-emerald-700">{authMessage}</p> : null}

          <button
            type="submit"
            disabled={isAuthSubmitting}
            className="mt-5 h-12 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 text-lg font-bold text-white transition hover:brightness-105"
          >
            {isAuthSubmitting ? 'Please wait...' : isLogin ? 'Login' : 'Create Account'}
          </button>
        </form>

        <p className="mt-4 text-lg leading-relaxed text-slate-600">
          {isLogin ? "Don't have an account? " : 'Already registered? '}
          <button
            type="button"
            className="text-lg font-bold text-teal-700"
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
