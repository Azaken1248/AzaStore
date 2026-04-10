import { motion as Motion } from 'motion/react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faBolt,
  faHeadset,
  faShieldHalved,
} from '@fortawesome/free-solid-svg-icons'

const SUPPORT_HIGHLIGHTS = [
  {
    icon: faHeadset,
    title: 'Human-Style Support',
    description: 'Our mock team reviews every ticket with clear next-step updates.',
    color: 'text-blue',
  },
  {
    icon: faBolt,
    title: 'Fast First Response',
    description: 'Typical response time is within 2-6 hours for standard priority tickets.',
    color: 'text-peach',
  },
  {
    icon: faShieldHalved,
    title: 'Secure Details',
    description: 'Your account-linked tickets stay visible in your profile support section.',
    color: 'text-teal',
  },
]

function SupportTicketInfoPanel() {
  return (
    <Motion.aside
      className="rounded-3xl border border-surface-0 bg-linear-to-br from-base via-mantle to-crust p-5 shadow-soft"
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
    >
      <h2 className="text-lg font-extrabold text-text">Support Promise</h2>
      <p className="mt-1 text-sm text-subtext-1">
        Raise a ticket and track all conversations from your profile.
      </p>

      <div className="mt-4 space-y-3">
        {SUPPORT_HIGHLIGHTS.map((highlight, index) => (
          <Motion.div
            key={highlight.title}
            className="rounded-2xl border border-surface-1 bg-base/75 p-3"
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.22, ease: 'easeOut', delay: index * 0.05 }}
          >
            <p className={`inline-flex items-center gap-2 text-sm font-bold ${highlight.color}`}>
              <FontAwesomeIcon icon={highlight.icon} />
              {highlight.title}
            </p>
            <p className="mt-1 text-xs text-subtext-1">{highlight.description}</p>
          </Motion.div>
        ))}
      </div>
    </Motion.aside>
  )
}

export default SupportTicketInfoPanel
