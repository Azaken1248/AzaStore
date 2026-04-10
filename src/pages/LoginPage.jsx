import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion as Motion } from 'motion/react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faArrowRight,
  faCircleCheck,
  faLock,
  faRightToBracket,
  faShieldHalved,
  faUser,
} from '@fortawesome/free-solid-svg-icons'
import { toast } from 'react-toastify'
import { useAuth } from '../context/useAuth.js'

function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const redirectTo = location.state?.redirectTo || '/profile'
  const message = location.state?.message

  const handleSubmit = (event) => {
    event.preventDefault()

    const result = login({ email, password })

    if (!result.ok) {
      setError(result.error)
      toast.error(result.error, { toastId: 'login-failed' })
      return
    }

    toast.success('Welcome back. Login successful.', { toastId: 'login-success' })
    navigate(redirectTo, { replace: true })
  }

  return (
    <main className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
      <Motion.section
        className="relative overflow-hidden rounded-3xl border border-surface-0 bg-linear-to-br from-crust via-mantle to-base p-6 shadow-soft"
        initial={{ opacity: 0, x: -14 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        <div className="pointer-events-none absolute -right-10 -top-12 h-56 w-56 rounded-full bg-sky/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 -left-8 h-56 w-56 rounded-full bg-peach/20 blur-3xl" />

        <div className="relative">
          <p className="inline-flex items-center gap-2 rounded-full border border-surface-1 bg-base/80 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-subtext-0">
            <FontAwesomeIcon icon={faShieldHalved} className="text-sapphire" />
            Secure account area
          </p>

          <h1 className="mt-3 text-3xl font-extrabold leading-tight text-text sm:text-4xl">
            Sign in and unlock your profile hub.
          </h1>

          <p className="mt-2 text-sm text-subtext-1 sm:text-base">
            Access checkout, order history, and your support tickets from one place.
          </p>

          <div className="mt-5 space-y-2 text-sm">
            <p className="inline-flex items-center gap-2 text-subtext-1">
              <FontAwesomeIcon icon={faCircleCheck} className="text-green" />
              Checkout access after login
            </p>
            <p className="inline-flex items-center gap-2 text-subtext-1">
              <FontAwesomeIcon icon={faCircleCheck} className="text-green" />
              Profile dashboard with orders and tickets
            </p>
            <p className="inline-flex items-center gap-2 text-subtext-1">
              <FontAwesomeIcon icon={faCircleCheck} className="text-green" />
              Saved delivery details and quick support
            </p>
          </div>
        </div>
      </Motion.section>

      <Motion.section
        className="rounded-3xl border border-surface-0 bg-base p-6 shadow-soft"
        initial={{ opacity: 0, x: 14 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        <h2 className="inline-flex items-center gap-2 text-2xl font-extrabold text-text">
          <FontAwesomeIcon icon={faRightToBracket} className="text-blue" />
          Login
        </h2>

        {message && (
          <p className="mt-2 rounded-xl border border-blue/25 bg-blue/10 px-3 py-2 text-sm text-blue">
            {message}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <label className="block space-y-1.5">
            <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-subtext-0">
              <FontAwesomeIcon icon={faUser} className="text-overlay-1" />
              Email
            </span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-xl border border-surface-1 bg-mantle px-3 py-2 text-sm text-text outline-none transition focus:border-blue/35"
              placeholder="you@example.com"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-subtext-0">
              <FontAwesomeIcon icon={faLock} className="text-overlay-1" />
              Password
            </span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-xl border border-surface-1 bg-mantle px-3 py-2 text-sm text-text outline-none transition focus:border-blue/35"
              placeholder="Enter your password"
            />
          </label>

          {error && <p className="text-xs text-red">{error}</p>}

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue px-4 py-2.5 text-sm font-semibold text-crust transition hover:bg-lavender"
          >
            Continue
            <FontAwesomeIcon icon={faArrowRight} className="text-xs" />
          </button>
        </form>

        <p className="mt-3 text-sm text-subtext-1">
          New here?{' '}
          <Link to="/signup" className="font-semibold text-blue hover:text-lavender">
            Create an account
          </Link>
        </p>
      </Motion.section>
    </main>
  )
}

export default LoginPage
