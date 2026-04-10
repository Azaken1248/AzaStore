import { motion as Motion } from 'motion/react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBagShopping, faTruckFast } from '@fortawesome/free-solid-svg-icons'

function OrdersHeroCard({ totalRecords }) {
  return (
    <Motion.section
      className="rounded-3xl border border-surface-0 bg-linear-to-br from-base via-mantle to-crust p-6 shadow-soft"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut', delay: 0.03 }}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="inline-flex items-center gap-2 text-2xl font-extrabold text-text sm:text-3xl">
            <FontAwesomeIcon icon={faBagShopping} className="text-blue" />
            Orders
          </h1>
          <p className="mt-2 max-w-2xl text-subtext-1">
            Track status, monitor dummy shipping milestones, and review your latest purchases.
          </p>
        </div>

        <div className="w-full rounded-2xl border border-surface-1 bg-base/75 px-3 py-2 text-left sm:w-auto sm:text-right">
          <p className="text-xs font-semibold uppercase tracking-wide text-subtext-0">Records</p>
          <p className="mt-1 text-lg font-extrabold text-mauve">{totalRecords}</p>
          <p className="inline-flex items-center gap-1 text-xs text-subtext-0">
            <FontAwesomeIcon icon={faTruckFast} className="text-peach" />
            Live tracking preview
          </p>
        </div>
      </div>
    </Motion.section>
  )
}

export default OrdersHeroCard
