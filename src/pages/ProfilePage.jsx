import { useMemo } from 'react'
import { motion as Motion } from 'motion/react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faArrowRightFromBracket,
  faHeadset,
  faReceipt,
  faUser,
} from '@fortawesome/free-solid-svg-icons'
import { toast } from 'react-toastify'
import { useAuth } from '../context/useAuth.js'
import ProfileOptionCard from '../components/profile/ProfileOptionCard.jsx'
import { getSupportTicketsByOwner } from '../services/support-tickets.js'
import { getTransactions } from '../services/transactions.js'

function ProfilePage() {
  const { currentUser, logout } = useAuth()

  const userEmail = (currentUser?.email || '').toLowerCase()

  const userOrdersCount = useMemo(() => {
    const email = userEmail
    if (!email) return 0

    return getTransactions().filter((transaction) => (
      (transaction.customer?.email || '').toLowerCase() === email
    )).length
  }, [userEmail])

  const userTicketsCount = useMemo(() => {
    if (!userEmail) return 0
    return getSupportTicketsByOwner(userEmail).length
  }, [userEmail])

  const handleLogout = () => {
    logout()
    toast.info('You have been logged out.', { toastId: 'logout-success' })
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Motion.section
        className="rounded-3xl border border-surface-0 bg-linear-to-br from-crust via-mantle to-base p-6 shadow-soft"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.26, ease: 'easeOut' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-subtext-0">
              <FontAwesomeIcon icon={faUser} className="text-lavender" />
              Signed in profile
            </p>
            <h1 className="mt-2 text-2xl font-extrabold text-text sm:text-3xl">Hi, {currentUser?.fullName || 'User'}</h1>
            <p className="mt-1 text-sm text-subtext-1">{currentUser?.email}</p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-xl border border-surface-1 bg-base px-3 py-2 text-sm font-semibold text-subtext-1 transition hover:border-red/30 hover:text-red"
          >
            <FontAwesomeIcon icon={faArrowRightFromBracket} className="text-xs" />
            Logout
          </button>
        </div>
      </Motion.section>

      <section className="grid gap-4 md:grid-cols-2">
        <ProfileOptionCard
          to="/profile/orders"
          icon={faReceipt}
          title="My Orders"
          description="Check delivery progress, review transactions, and manage order actions."
          countLabel={`${userOrdersCount} order record(s)`}
          accentClass="text-blue"
          index={0}
        />

        <ProfileOptionCard
          to="/profile/tickets"
          icon={faHeadset}
          title="My Support Tickets"
          description="View all tickets raised from Help and track their current status."
          countLabel={`${userTicketsCount} support ticket(s)`}
          accentClass="text-mauve"
          index={1}
        />
      </section>
    </main>
  )
}

export default ProfilePage
