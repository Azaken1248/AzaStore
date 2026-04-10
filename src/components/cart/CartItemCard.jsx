import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { motion as Motion } from 'motion/react'
import { faMinus, faPlus, faTrashCan } from '@fortawesome/free-solid-svg-icons'

const usdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})

function formatUsd(value) {
  return usdFormatter.format(Number(value || 0))
}

function discountedUnitPrice(item) {
  const price = Number(item.price || 0)
  const discount = Number(item.discountPercentage || 0)

  if (!discount || discount <= 0) return price
  return price * (1 - discount / 100)
}

function CartItemCard({ item, onDecrease, onIncrease, onRemove }) {
  const unitPrice = discountedUnitPrice(item)
  const lineTotal = unitPrice * Number(item.quantity || 0)

  return (
    <Motion.article
      className="flex flex-col gap-4 rounded-2xl border border-surface-0 bg-base p-4 shadow-soft sm:flex-row sm:items-center"
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
    >
      <img
        src={item.thumbnail || '/favicon.svg'}
        alt={item.title}
        className="h-20 w-20 rounded-xl border border-surface-1 object-cover"
        loading="lazy"
      />

      <div className="min-w-0 flex-1">
        <h2 className="truncate text-[1rem] font-bold text-text">{item.title}</h2>
        <p className="text-sm text-subtext-0">{item.brand || item.category || 'General'}</p>
        <p className="mt-1 text-sm font-semibold text-mauve">{formatUsd(unitPrice)} each</p>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onDecrease}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-surface-1 bg-mantle text-subtext-1 transition hover:border-blue/35 hover:text-blue"
          aria-label="Decrease quantity"
        >
          <FontAwesomeIcon icon={faMinus} className="text-xs" />
        </button>

        <span className="min-w-8 text-center text-sm font-semibold text-text">{item.quantity}</span>

        <button
          type="button"
          onClick={onIncrease}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-surface-1 bg-mantle text-subtext-1 transition hover:border-blue/35 hover:text-blue"
          aria-label="Increase quantity"
        >
          <FontAwesomeIcon icon={faPlus} className="text-xs" />
        </button>
      </div>

      <div className="space-y-2 text-right sm:min-w-28">
        <p className="text-sm font-bold text-text">{formatUsd(lineTotal)}</p>
        <button
          type="button"
          onClick={onRemove}
          className="inline-flex items-center gap-1 rounded-lg border border-surface-1 bg-mantle px-2.5 py-1.5 text-xs font-semibold text-subtext-1 transition hover:border-red/30 hover:text-red"
        >
          <FontAwesomeIcon icon={faTrashCan} className="text-xs" />
          Remove
        </button>
      </div>
    </Motion.article>
  )
}

export default CartItemCard
