import { useMemo, useState } from 'react'
import { AnimatePresence, motion as Motion } from 'motion/react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faBan,
  faCheck,
  faCreditCard,
  faHashtag,
  faLocationDot,
  faRotateLeft,
  faReceipt,
  faTruckFast,
  faUser,
} from '@fortawesome/free-solid-svg-icons'
import OrderTrackingTimeline from './OrderTrackingTimeline.jsx'
import { getDummyTracking } from './tracking.js'

const CANCEL_REASONS = [
  'Ordered by mistake',
  'Need to change delivery address',
  'Found a better deal',
  'Order is no longer required',
]

const usdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})

function formatUsd(value) {
  return usdFormatter.format(Number(value || 0))
}

function OrderTransactionCard({ transaction, index = 0, onCancelOrder }) {
  const tracking = useMemo(() => getDummyTracking(transaction), [transaction])
  const [isCancelPanelOpen, setIsCancelPanelOpen] = useState(false)
  const [cancelReason, setCancelReason] = useState(CANCEL_REASONS[0])

  const itemCount = Array.isArray(transaction.items) ? transaction.items.length : 0
  const isDelivered = tracking.currentStepIndex === tracking.steps.length - 1
  const isCancelled = transaction.status === 'Cancelled'
  const canCancel = !isCancelled && !isDelivered
  const deliveryAddress = transaction.deliveryAddress
  const deliverySummary = deliveryAddress
    ? [deliveryAddress.city, deliveryAddress.state, deliveryAddress.postalCode].filter(Boolean).join(', ')
    : ''
  const cancelledAt = transaction.cancellation?.cancelledAt

  const handleConfirmCancel = () => {
    if (!onCancelOrder) return
    onCancelOrder(transaction.id, cancelReason)
    setIsCancelPanelOpen(false)
  }

  return (
    <Motion.article
      className="min-w-0 rounded-2xl border border-surface-0 bg-linear-to-br from-base to-mantle p-4 shadow-soft"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut', delay: Math.min(index * 0.04, 0.2) }}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="inline-flex max-w-full items-center gap-2 text-sm font-bold text-text">
            <FontAwesomeIcon icon={faReceipt} className="text-mauve" />
            <span className="truncate">{transaction.id}</span>
          </p>
          <p className="mt-1 text-xs text-subtext-0">
            {transaction.createdAt ? new Date(transaction.createdAt).toLocaleString() : 'Unknown date'}
          </p>
        </div>

        <div className="w-full text-left sm:w-auto sm:text-right">
          <span
            className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
              isCancelled
                ? 'border-red/30 bg-red/12 text-red'
                : isDelivered
                  ? 'border-green/30 bg-green/12 text-green'
                  : 'border-blue/30 bg-blue/12 text-blue'
            }`}
          >
            {isCancelled ? 'Cancelled' : tracking.statusLabel}
          </span>
          <p className="mt-2 text-lg font-extrabold text-mauve">{formatUsd(transaction.amounts?.total)}</p>
        </div>
      </div>

      {canCancel && (
        <div className="mt-3">
          {!isCancelPanelOpen ? (
            <button
              type="button"
              onClick={() => setIsCancelPanelOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-red/25 bg-red/10 px-3 py-1.5 text-xs font-semibold text-red transition hover:bg-red/15"
            >
              <FontAwesomeIcon icon={faBan} className="text-[11px]" />
              Cancel Order
            </button>
          ) : (
            <AnimatePresence>
              <Motion.div
                className="rounded-xl border border-red/20 bg-red/8 p-3"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-red">Select cancel reason</p>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {CANCEL_REASONS.map((reason) => (
                    <label key={reason} className="flex items-center gap-2 rounded-lg border border-surface-1 bg-base px-2 py-1.5 text-xs text-subtext-1">
                      <input
                        type="radio"
                        name={`cancel-reason-${transaction.id}`}
                        value={reason}
                        checked={cancelReason === reason}
                        onChange={() => setCancelReason(reason)}
                        className="h-3.5 w-3.5 accent-red"
                      />
                      <span>{reason}</span>
                    </label>
                  ))}
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleConfirmCancel}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-red px-3 py-1.5 text-xs font-semibold text-base transition hover:opacity-90"
                  >
                    <FontAwesomeIcon icon={faCheck} className="text-[10px]" />
                    Confirm Cancel
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsCancelPanelOpen(false)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-surface-1 bg-mantle px-3 py-1.5 text-xs font-semibold text-subtext-1 transition hover:border-blue/35 hover:text-blue"
                  >
                    <FontAwesomeIcon icon={faRotateLeft} className="text-[10px]" />
                    Keep Order
                  </button>
                </div>
              </Motion.div>
            </AnimatePresence>
          )}
        </div>
      )}

      {isCancelled && (
        <div className="mt-3 rounded-xl border border-red/20 bg-red/10 px-3 py-2 text-xs text-red">
          <p className="font-semibold">This order was cancelled.</p>
          {transaction.cancellation?.reason && <p className="mt-0.5">Reason: {transaction.cancellation.reason}</p>}
          {cancelledAt && <p className="mt-0.5 text-red/80">Cancelled at: {new Date(cancelledAt).toLocaleString()}</p>}
        </div>
      )}

      <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-5">
        <p className="inline-flex min-w-0 items-center gap-2 text-subtext-1">
          <FontAwesomeIcon icon={faCreditCard} className="text-sapphire" />
          <span className="truncate">{transaction.paymentMethodLabel || transaction.paymentMethod || 'Payment'}</span>
        </p>

        <p className="inline-flex min-w-0 items-center gap-2 text-subtext-1">
          <FontAwesomeIcon icon={faHashtag} className="text-teal" />
          <span className="truncate">{itemCount} item(s)</span>
        </p>

        <p className="inline-flex min-w-0 items-center gap-2 text-subtext-1">
          <FontAwesomeIcon icon={faUser} className="text-lavender" />
          <span className="truncate">{transaction.customer?.fullName || 'Guest'}</span>
        </p>

        <p className="inline-flex min-w-0 items-center gap-2 text-subtext-1">
          <FontAwesomeIcon icon={faTruckFast} className="text-peach" />
          <span className="truncate">{tracking.carrier}</span>
        </p>

        <p className="inline-flex min-w-0 items-center gap-2 text-subtext-1">
          <FontAwesomeIcon icon={faLocationDot} className="text-red" />
          <span className="truncate">{deliverySummary || 'Address not provided'}</span>
        </p>
      </div>

      <div className="mt-3 min-w-0 rounded-xl border border-surface-1 bg-base p-3 text-xs text-subtext-1">
        <p className="min-w-0 truncate font-semibold text-text">Tracking Code: {tracking.trackingCode}</p>
        {Array.isArray(transaction.items) && transaction.items.length > 0 ? (
          <div className="mt-2 space-y-1">
            {transaction.items.slice(0, 3).map((item) => (
              <p key={`${transaction.id}-${item.id}`} className="truncate">
                {item.title} x {item.quantity}
              </p>
            ))}
            {transaction.items.length > 3 && (
              <p className="text-overlay-1">+{transaction.items.length - 3} more items</p>
            )}
          </div>
        ) : (
          <p className="mt-2 text-overlay-1">No item details available.</p>
        )}

        {deliveryAddress?.line1 && (
          <p className="mt-2 wrap-break-word text-subtext-0">
            Deliver to: {deliveryAddress.line1}
            {deliveryAddress.line2 ? `, ${deliveryAddress.line2}` : ''}
          </p>
        )}
      </div>

      {!isCancelled && <OrderTrackingTimeline tracking={tracking} />}
    </Motion.article>
  )
}

export default OrderTransactionCard
