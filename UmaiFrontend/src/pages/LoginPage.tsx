import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'

import { ApiError } from '../api/client'
import { useAuth } from '../auth/useAuth'
import { TextField } from '../components/ui/Field'
import { Icon } from '../components/ui/Icon'
import { Mascot } from '../components/ui/Mascot'
import { useLanguage } from '../i18n/useLanguage'

type Mode = 'login' | 'register'

/** ログイン / 新規登録 — one screen with two modes. */
export function LoginPage() {
  const [mode, setMode] = useState<Mode>('login')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  // Mochi politely closes its eyes while a password is being typed.
  const [passwordFocused, setPasswordFocused] = useState(false)

  const { t } = useLanguage()
  const { login, register, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  // Where the user was heading before being redirected here.
  const redirectTo = (location.state as { from?: { pathname: string } } | null)?.from?.pathname ?? '/'

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      if (mode === 'login') {
        await login({ email, password })
      } else {
        await register({ username, email, password })
      }
      navigate(redirectTo, { replace: true })
    } catch (cause) {
      // The backend's messages are already user-facing Japanese; fall back only if
      // the failure came from somewhere else (e.g. the network).
      setError(
        cause instanceof ApiError
          ? cause.message
          : t.auth.networkError,
      )
    } finally {
      setSubmitting(false)
    }
  }

  function switchMode(next: Mode) {
    setMode(next)
    setError(null)
  }

  return (
    <div className="mx-auto max-w-md px-4 pt-10 sm:pt-14">
      {/* Mochi peeks over the top edge of the card. */}
      <Mascot
        mood={passwordFocused ? 'sleepy' : 'happy'}
        size={104}
        className="relative mx-auto -mb-5 block"
      />
      <div className="card relative p-6 sm:p-8">
        <h1 className="font-display text-center text-3xl text-bark-800">
          {mode === 'login' ? t.auth.login : t.auth.register}
        </h1>
        <p className="mt-1 text-balance text-center text-sm text-bark-600">
          {mode === 'login' ? t.auth.loginIntro : t.auth.registerIntro}
        </p>

        {/* Mode switch */}
        <div
          role="tablist"
          aria-label={t.auth.tabsLabel}
          className="mt-6 grid grid-cols-2 gap-1 rounded-pill bg-cream-200 p-1"
        >
          {(['login', 'register'] as const).map((value) => (
            <button
              key={value}
              role="tab"
              type="button"
              aria-selected={mode === value}
              onClick={() => switchMode(value)}
              className={`cursor-pointer rounded-pill py-1.5 text-sm font-medium transition-colors ${
                mode === value ? 'bg-white text-leaf-700 shadow-sticker' : 'text-bark-600 hover:text-bark-800'
              }`}
            >
              {t.auth[value]}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === 'register' && (
            <TextField
              id="username"
              label={t.auth.username}
              value={username}
              onChange={setUsername}
              autoComplete="username"
              required
              minLength={2}
              maxLength={50}
              hint={t.auth.usernameHint}
            />
          )}

          <TextField
            id="email"
            label={t.auth.email}
            type="email"
            value={email}
            onChange={setEmail}
            autoComplete="email"
            required
          />

          <TextField
            id="password"
            label={t.auth.password}
            type="password"
            value={password}
            onChange={setPassword}
            onFocus={() => setPasswordFocused(true)}
            onBlur={() => setPasswordFocused(false)}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            required
            minLength={mode === 'register' ? 8 : undefined}
            hint={mode === 'register' ? t.auth.passwordHint : undefined}
          />

          {error && (
            <p role="alert" className="hand-drawn bg-apricot-100 px-4 py-3 text-sm text-bark-800">
              {error}
            </p>
          )}

          <button type="submit" disabled={submitting} className="btn btn-primary !mt-6 w-full text-lg">
            {submitting ? t.auth.submitting : mode === 'login' ? t.auth.login : t.auth.createAccount}
          </button>
        </form>
      </div>

      <Link
        to="/"
        className="mx-auto mt-6 flex w-fit items-center gap-1 text-sm text-bark-500 transition-colors hover:text-leaf-600"
      >
        <Icon name="arrow-right" className="size-3.5 rotate-180" />
        {t.auth.backHome}
      </Link>
    </div>
  )
}
