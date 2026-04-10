import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { motion as Motion } from 'motion/react'
import { faLock, faTrash } from '@fortawesome/free-solid-svg-icons'

const usdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})

function formatUsd(value) {
  return usdFormatter.format(Number(value || 0))
}

function CartSummaryCard({
  cartItemCount,
  cartSubtotal,
  convenienceFee,
  totalAmount,
  onClearCart,
  onPay,
  disablePay,
}) {
  return (
    <Motion.aside
      className="h-fit rounded-2xl border border-surface-0 bg-base p-4 shadow-soft lg:sticky lg:top-24"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
    >
      <h3 className="text-lg font-extrabold text-text">Order Summary</h3>

      <div className="mt-4 space-y-2 text-sm text-subtext-1">
        <div className="flex items-center justify-between">
          <span>Items</span>
          <span>{cartItemCount}</span>
        </div>
        <div className="flex items-center justify-between">
          <span>Subtotal</span>
          <span>{formatUsd(cartSubtotal)}</span>
        </div>
        <div className="flex items-center justify-between">
          <span>Convenience fee</span>
          <span>{formatUsd(convenienceFee)}</span>
        </div>
        <div className="flex items-center justify-between border-t border-surface-0 pt-2 text-[1rem] font-bold text-text">
          <span>Total</span>
          <span>{formatUsd(totalAmount)}</span>
        </div>
      </div>

      <button
        type="button"
        onClick={onPay}
        disabled={disablePay}
        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue px-4 py-2.5 text-sm font-semibold text-crust transition hover:bg-lavender disabled:cursor-not-allowed disabled:opacity-60"
      >
        <FontAwesomeIcon icon={faLock} className="text-xs" />
        Pay Securely
      </button>

      <button
        type="button"
        onClick={onClearCart}
        className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-surface-1 bg-mantle px-4 py-2.5 text-sm font-semibold text-subtext-1 transition hover:border-red/30 hover:text-red"
      >
        <FontAwesomeIcon icon={faTrash} className="text-xs" />
        Clear Cart
      </button>
    </Motion.aside>
  )
}

export default CartSummaryCard
