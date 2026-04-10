import { Link } from 'react-router-dom'
import { motion as Motion } from 'motion/react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCartShopping } from '@fortawesome/free-solid-svg-icons'

function CartEmptyState() {
  return (
    <Motion.section
      className="rounded-3xl border border-surface-0 bg-base p-6 text-center shadow-soft"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.26, ease: 'easeOut' }}
    >
      <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-mantle text-subtext-1">
        <FontAwesomeIcon icon={faCartShopping} className="text-lg" />
      </div>
      <h2 className="mt-3 text-xl font-extrabold text-text">Your cart is empty</h2>
      <p className="mt-1 text-subtext-1">Add products from the store and they will appear here.</p>

      <Link
        to="/products"
        className="mt-4 inline-flex rounded-xl bg-blue px-4 py-2 text-sm font-semibold text-crust transition hover:bg-lavender"
      >
        Browse Products
      </Link>
    </Motion.section>
  )
}

export default CartEmptyState
