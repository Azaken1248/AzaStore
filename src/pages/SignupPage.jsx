import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion as Motion } from 'motion/react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faArrowRight,
  faEnvelope,
  faLock,
  faUserPlus,
} from '@fortawesome/free-solid-svg-icons'
import { toast } from 'react-toastify'
import { useAuth } from '../context/useAuth.js'

function SignupPage() {
  const navigate = useNavigate()
  const { signup } = useAuth()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()

    if (password !== confirmPassword) {
      const mismatchMessage = 'Passwords do not match.'
      setError(mismatchMessage)
      toast.error(mismatchMessage, { toastId: 'signup-password-mismatch' })
      return
    }

    const result = signup({ fullName, email, password })

    if (!result.ok) {
      setError(result.error)
      toast.error(result.error, { toastId: 'signup-failed' })
      return
    }

    toast.success('Account created successfully. Welcome aboard.', {
      toastId: 'signup-success',
    })

    navigate('/profile', { replace: true })
  }

  return (
    <main className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:px-8">
      <Motion.section
        className="rounded-3xl border border-surface-0 bg-base p-6 shadow-soft"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.26, ease: 'easeOut' }}
      >
        <h1 className="inline-flex items-center gap-2 text-2xl font-extrabold text-text sm:text-3xl">
          <FontAwesomeIcon icon={faUserPlus} className="text-blue" />
          Create account
        </h1>
        <p className="mt-2 text-sm text-subtext-1">
          Build your profile to unlock checkout, order tracking, and support ticket history.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wide text-subtext-0">Full name</span>
            <input
              type="text"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              className="w-full rounded-xl border border-surface-1 bg-mantle px-3 py-2 text-sm text-text outline-none transition focus:border-blue/35"
              placeholder="Jane Doe"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-subtext-0">
              <FontAwesomeIcon icon={faEnvelope} className="text-overlay-1" />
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
              placeholder="Minimum 6 characters"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wide text-subtext-0">Confirm password</span>
            <input
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className="w-full rounded-xl border border-surface-1 bg-mantle px-3 py-2 text-sm text-text outline-none transition focus:border-blue/35"
              placeholder="Repeat password"
            />
          </label>

          {error && <p className="text-xs text-red">{error}</p>}

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue px-4 py-2.5 text-sm font-semibold text-crust transition hover:bg-lavender"
          >
            Create Account
            <FontAwesomeIcon icon={faArrowRight} className="text-xs" />
          </button>
        </form>

        <p className="mt-3 text-sm text-subtext-1">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-blue hover:text-lavender">
            Log in
          </Link>
        </p>
      </Motion.section>

      <Motion.section
        className="relative overflow-hidden rounded-3xl border border-surface-0 bg-linear-to-br from-crust via-mantle to-base p-6 shadow-soft"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.26, ease: 'easeOut', delay: 0.03 }}
      >
        <div className="pointer-events-none absolute -left-8 -top-14 h-52 w-52 rounded-full bg-lavender/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-14 -right-8 h-52 w-52 rounded-full bg-yellow/20 blur-3xl" />

        <div className="relative space-y-3">
          <h2 className="text-2xl font-extrabold text-text sm:text-3xl">Profile-powered shopping starts here.</h2>
          <p className="text-sm text-subtext-1 sm:text-base">
            We keep your mock order timeline, support tickets, and checkout-ready details neatly inside your profile.
          </p>

          <div className="mt-4 rounded-2xl border border-surface-1 bg-base/80 p-4 text-sm text-subtext-1">
            <p className="font-semibold text-text">What you get after signup:</p>
            <p className="mt-2">1. Checkout access for cart payment</p>
            <p>2. Orders and support tickets in one profile area</p>
            <p>3. Saved address reuse for faster future checkouts</p>
          </div>
        </div>
      </Motion.section>
    </main>
  )
}

export default SignupPage
