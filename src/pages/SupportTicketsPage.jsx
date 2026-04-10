import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion as Motion } from 'motion/react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faHeadset,
  faMagnifyingGlass,
  faTicket,
} from '@fortawesome/free-solid-svg-icons'
import { useAuth } from '../context/useAuth.js'
import SupportTicketCard from '../components/help/SupportTicketCard.jsx'
import { getSupportTicketsByOwner } from '../services/support-tickets.js'

function SupportTicketsPage() {
  const { currentUser } = useAuth()
  const [searchValue, setSearchValue] = useState('')
  const userEmail = currentUser?.email || ''

  const tickets = useMemo(() => {
    if (!userEmail) return []
    return getSupportTicketsByOwner(userEmail)
  }, [userEmail])

  const normalizedQuery = searchValue.trim().toLowerCase()

  const filteredTickets = useMemo(() => {
    if (!normalizedQuery) return tickets

    return tickets.filter((ticket) => {
      const searchable = [
        ticket.id,
        ticket.subject,
        ticket.message,
        ticket.category,
        ticket.priority,
        ticket.status,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return searchable.includes(normalizedQuery)
    })
  }, [normalizedQuery, tickets])

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-8 sm:px-6 lg:px-8">
      <Motion.section
        className="rounded-3xl border border-surface-0 bg-linear-to-br from-base via-mantle to-crust p-6 shadow-soft"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.26, ease: 'easeOut' }}
      >
        <h1 className="inline-flex items-center gap-2 text-2xl font-extrabold text-text sm:text-3xl">
          <FontAwesomeIcon icon={faHeadset} className="text-mauve" />
          My Support Tickets
        </h1>
        <p className="mt-2 text-subtext-1">
          Track updates on issues you raised from the Help Center.
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-subtext-0">{filteredTickets.length} ticket(s) found</p>

          <label className="inline-flex items-center gap-2 rounded-xl border border-surface-1 bg-base px-3 py-1.5">
            <FontAwesomeIcon icon={faMagnifyingGlass} className="text-overlay-1" />
            <input
              type="search"
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              placeholder="Search tickets..."
              className="w-52 bg-transparent text-sm text-text outline-none placeholder:text-overlay-1"
            />
          </label>
        </div>
      </Motion.section>

      {filteredTickets.length === 0 ? (
        <section className="rounded-2xl border border-surface-1 bg-base p-5 text-center text-subtext-1 shadow-soft">
          <p className="inline-flex items-center gap-2 text-sm">
            <FontAwesomeIcon icon={faTicket} className="text-overlay-1" />
            No support tickets found.
          </p>
          <Link
            to="/help"
            className="mt-3 inline-flex rounded-xl bg-blue px-4 py-2 text-sm font-semibold text-crust transition hover:bg-lavender"
          >
            Raise a Ticket
          </Link>
        </section>
      ) : (
        <section className="grid gap-3">
          {filteredTickets.map((ticket, index) => (
            <SupportTicketCard key={ticket.id} ticket={ticket} index={index} />
          ))}
        </section>
      )}
    </main>
  )
}

export default SupportTicketsPage
