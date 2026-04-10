import { Link } from 'react-router-dom'
import { motion as Motion } from 'motion/react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'

function ProfileOptionCard({ to, icon, title, description, countLabel, accentClass = 'text-blue', index = 0 }) {
  return (
    <Motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.24, ease: 'easeOut', delay: index * 0.05 }}
    >
      <Link
        to={to}
        className="group block rounded-2xl border border-surface-0 bg-base p-4 shadow-soft transition hover:-translate-y-0.5 hover:border-blue/35"
      >
        <p className={`inline-flex items-center gap-2 text-sm font-extrabold ${accentClass}`}>
          <FontAwesomeIcon icon={icon} />
          {title}
        </p>

        <p className="mt-2 text-sm text-subtext-1">{description}</p>

        {countLabel && (
          <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-subtext-0">
            {countLabel}
          </p>
        )}
      </Link>
    </Motion.div>
  )
}

export default ProfileOptionCard
