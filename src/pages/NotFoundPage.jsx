import { motion as Motion } from 'motion/react'
import { Link } from 'react-router-dom'

function NotFoundPage() {
  return (
    <Motion.main
      className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
    >
      <Motion.section
        className="rounded-3xl border border-surface-0 bg-base p-6 shadow-soft"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: 'easeOut', delay: 0.03 }}
      >
        <p className="text-sm font-semibold text-subtext-0">404</p>
        <h1 className="mt-1 text-2xl font-extrabold text-text sm:text-3xl">Page not found</h1>
        <p className="mt-2 text-subtext-1">This route does not exist yet.</p>
        <Link
          to="/"
          className="mt-4 inline-flex rounded-xl border border-surface-1 bg-mantle px-4 py-2 text-sm font-semibold text-subtext-1 transition hover:border-blue/35 hover:text-blue"
        >
          Back to Home
        </Link>
      </Motion.section>
    </Motion.main>
  )
}

export default NotFoundPage
