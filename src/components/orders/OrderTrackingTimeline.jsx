import { motion as Motion } from 'motion/react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faBoxOpen,
  faCircleCheck,
  faReceipt,
  faRoute,
  faTruckFast,
} from '@fortawesome/free-solid-svg-icons'

const STEP_ICONS = {
  placed: faReceipt,
  packed: faBoxOpen,
  shipped: faTruckFast,
  'out-for-delivery': faRoute,
  delivered: faCircleCheck,
}

function getStepStyles(index, currentStepIndex) {
  if (index < currentStepIndex) {
    return {
      badge: 'border-green/30 bg-green/12 text-green',
      label: 'text-text',
      helper: 'text-subtext-0',
      line: 'bg-green/40',
    }
  }

  if (index === currentStepIndex) {
    return {
      badge: 'border-blue/35 bg-blue/15 text-blue',
      label: 'text-blue',
      helper: 'text-subtext-0',
      line: 'bg-blue/45',
    }
  }

  return {
    badge: 'border-surface-1 bg-mantle text-overlay-1',
    label: 'text-subtext-1',
    helper: 'text-overlay-1',
    line: 'bg-surface-1',
  }
}

function OrderTrackingTimeline({ tracking }) {
  if (!tracking) return null

  const { steps, currentStepIndex, progressPercent, etaText } = tracking

  return (
    <section className="mt-4 min-w-0 rounded-2xl border border-surface-1 bg-base/80 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-subtext-0">
          Tracking Progress
        </p>
        <p className="max-w-full wrap-break-word text-right text-xs font-semibold text-mauve">{etaText}</p>
      </div>

      <div className="mt-3 hidden md:block">
        <div className="relative pb-8">
          <div className="absolute left-0 right-0 top-3 h-1 rounded-full bg-surface-1" />
          <Motion.div
            className="absolute left-0 top-3 h-1 rounded-full bg-blue"
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          />

          <ol className="relative grid grid-cols-5 gap-2">
            {steps.map((step, index) => {
              const styles = getStepStyles(index, currentStepIndex)
              const stepIcon = STEP_ICONS[step.key]

              return (
                <li key={step.key} className="text-center">
                  <span
                    className={`mx-auto inline-flex h-7 w-7 items-center justify-center rounded-full border text-xs ${styles.badge}`}
                  >
                    <FontAwesomeIcon icon={stepIcon} className="text-[11px]" />
                  </span>
                  <p className={`mt-2 text-[11px] font-semibold ${styles.label}`}>{step.label}</p>
                </li>
              )
            })}
          </ol>
        </div>
      </div>

      <ol className="mt-2 space-y-2 md:hidden">
        {steps.map((step, index) => {
          const styles = getStepStyles(index, currentStepIndex)
          const stepIcon = STEP_ICONS[step.key]
          const isLast = index === steps.length - 1

          return (
            <Motion.li
              key={step.key}
              className="flex gap-3"
              initial={{ opacity: 0, x: -8 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.22, ease: 'easeOut', delay: index * 0.04 }}
            >
              <div className="flex flex-col items-center">
                <span
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-full border text-xs ${styles.badge}`}
                >
                  <FontAwesomeIcon icon={stepIcon} className="text-[11px]" />
                </span>

                {!isLast && <span className={`mt-1 h-5 w-px ${styles.line}`} />}
              </div>

              <div className="pb-2">
                <p className={`text-xs font-semibold ${styles.label}`}>{step.label}</p>
                <p className={`text-[11px] ${styles.helper}`}>{step.helperText}</p>
              </div>
            </Motion.li>
          )
        })}
      </ol>
    </section>
  )
}

export default OrderTrackingTimeline
