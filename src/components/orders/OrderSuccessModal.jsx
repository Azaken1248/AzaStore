import { useEffect } from 'react'
import { AnimatePresence, motion as Motion } from 'motion/react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCircleCheck, faXmark } from '@fortawesome/free-solid-svg-icons'

const usdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})

function formatUsd(value) {
  return usdFormatter.format(Number(value || 0))
}

function OrderSuccessModal({ isOpen, onClose, paidAmount, paymentMethod, transactionId }) {
  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  return (
    <AnimatePresence>
      {isOpen && (
        <Motion.div
          className="fixed inset-0 z-70 flex items-center justify-center bg-overlay-0/35 p-4 backdrop-blur-[2px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          onClick={onClose}
        >
          <Motion.section
            role="dialog"
            aria-modal="true"
            aria-label="Order successfully placed"
            className="w-full max-w-md rounded-3xl border border-surface-0 bg-base p-5 shadow-soft"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-green/30 bg-green/12 text-green">
                <FontAwesomeIcon icon={faCircleCheck} className="text-lg" />
              </div>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-surface-1 bg-mantle text-subtext-1 transition hover:border-blue/35 hover:text-blue"
                aria-label="Close success popup"
              >
                <FontAwesomeIcon icon={faXmark} className="text-sm" />
              </button>
            </div>

            <h2 className="mt-3 text-xl font-extrabold text-text">Order placed successfully</h2>
            <p className="mt-1 text-sm text-subtext-1">
              Your payment is confirmed and your order has been added to recent transactions.
            </p>

            <div className="mt-4 space-y-2 rounded-2xl border border-surface-1 bg-mantle/70 p-3 text-sm">
              {Number.isFinite(paidAmount) && (
                <p className="flex items-center justify-between text-subtext-1">
                  <span>Paid Amount</span>
                  <span className="font-bold text-mauve">{formatUsd(paidAmount)}</span>
                </p>
              )}

              {paymentMethod && (
                <p className="flex items-center justify-between text-subtext-1">
                  <span>Method</span>
                  <span className="font-semibold text-text">{paymentMethod}</span>
                </p>
              )}

              {transactionId && (
                <p className="flex items-center justify-between gap-3 text-subtext-1">
                  <span>Transaction</span>
                  <span className="truncate font-semibold text-text">{transactionId}</span>
                </p>
              )}
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center rounded-xl bg-blue px-4 py-2 text-sm font-semibold text-crust transition hover:bg-lavender"
              >
                View Orders
              </button>
            </div>
          </Motion.section>
        </Motion.div>
      )}
    </AnimatePresence>
  )
}

export default OrderSuccessModal
