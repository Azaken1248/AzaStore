import { motion as Motion } from 'motion/react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faBolt,
  faCircleCheck,
  faHeadset,
  faTicket,
} from '@fortawesome/free-solid-svg-icons'

function priorityStyles(priority = 'Medium') {
  if (priority === 'High') {
    return 'border-red/30 bg-red/12 text-red'
  }

  if (priority === 'Low') {
    return 'border-green/30 bg-green/12 text-green'
  }

  return 'border-blue/30 bg-blue/12 text-blue'
}

function statusStyles(status = 'Open') {
  if (status === 'Resolved') return 'text-green'
  if (status === 'In Progress') return 'text-blue'
  return 'text-mauve'
}

function SupportTicketCard({ ticket, index = 0 }) {
  return (
    <Motion.article
      className="rounded-2xl border border-surface-0 bg-linear-to-br from-base to-mantle p-4 shadow-soft"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: 'easeOut', delay: Math.min(index * 0.04, 0.2) }}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-2 text-sm font-bold text-text">
            <FontAwesomeIcon icon={faTicket} className="text-blue" />
            {ticket.id}
          </p>
          <p className="mt-1 text-xs text-subtext-0">
            {ticket.createdAt ? new Date(ticket.createdAt).toLocaleString() : 'Unknown date'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <span className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-semibold ${priorityStyles(ticket.priority)}`}>
            <FontAwesomeIcon icon={faBolt} className="mr-1 text-[10px]" />
            {ticket.priority || 'Medium'}
          </span>
          <span className={`inline-flex rounded-full border border-surface-1 bg-base px-2 py-0.5 text-[11px] font-semibold ${statusStyles(ticket.status)}`}>
            <FontAwesomeIcon icon={ticket.status === 'Resolved' ? faCircleCheck : faHeadset} className="mr-1 text-[10px]" />
            {ticket.status || 'Open'}
          </span>
        </div>
      </div>

      <h3 className="mt-3 font-extrabold text-text">{ticket.subject || 'Support Request'}</h3>

      <p className="mt-1 text-sm text-subtext-1">{ticket.message || 'No details provided.'}</p>

      <div className="mt-3 grid gap-2 text-xs text-subtext-0 sm:grid-cols-2 lg:grid-cols-3">
        <p>Category: <span className="font-semibold text-subtext-1">{ticket.category || 'General'}</span></p>
        <p>Contact: <span className="font-semibold text-subtext-1">{ticket.contactName || 'Unknown'}</span></p>
        <p className="truncate">Email: <span className="font-semibold text-subtext-1">{ticket.contactEmail || '-'}</span></p>
      </div>
    </Motion.article>
  )
}

export default SupportTicketCard
