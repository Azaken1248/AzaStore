import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons'

function OrdersEmptyState({ hasSearch }) {
  return (
    <div className="rounded-2xl border border-surface-1 bg-mantle/55 p-4 text-sm text-subtext-1">
      <p className="inline-flex items-center gap-2">
        <FontAwesomeIcon icon={faMagnifyingGlass} className="text-overlay-1" />
        {hasSearch ? 'No orders match this search yet.' : 'No transactions found yet.'}
      </p>
    </div>
  )
}

export default OrdersEmptyState
