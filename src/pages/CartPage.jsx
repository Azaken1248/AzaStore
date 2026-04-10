import { motion as Motion } from 'motion/react'
import { toast } from 'react-toastify'
import { useCart } from '../context/useCart.js'
import CartEmptyState from '../components/cart/CartEmptyState.jsx'
import CartItemCard from '../components/cart/CartItemCard.jsx'
import CartSummaryCard from '../components/cart/CartSummaryCard.jsx'

function CartPage({ onPayNow }) {
  const {
    items,
    cartItemCount,
    cartSubtotal,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart()

  const convenienceFee = items.length > 0 ? Number((cartSubtotal * 0.025).toFixed(2)) : 0
  const totalAmount = cartSubtotal + convenienceFee

  const handleDecrease = (item) => {
    const nextQuantity = item.quantity - 1
    if (nextQuantity <= 0) {
      removeFromCart(item.id)
      toast.info(`${item.title} removed from cart.`, {
        toastId: `remove-${item.id}`,
      })
      return
    }

    updateQuantity(item.id, nextQuantity)
    toast.info(`${item.title} quantity updated to ${nextQuantity}.`, {
      toastId: `qty-${item.id}`,
    })
  }

  const handleIncrease = (item) => {
    const cap = Number.isFinite(Number(item.stock)) && Number(item.stock) > 0
      ? Number(item.stock)
      : Number.POSITIVE_INFINITY

    if (item.quantity >= cap) {
      toast.warn(`Only ${cap} units available for ${item.title}.`, {
        toastId: `cap-${item.id}`,
      })
      return
    }

    const nextQuantity = item.quantity + 1
    updateQuantity(item.id, nextQuantity)
    toast.success(`${item.title} quantity updated to ${nextQuantity}.`, {
      toastId: `qty-${item.id}`,
    })
  }

  const handleRemove = (item) => {
    removeFromCart(item.id)
    toast.info(`${item.title} removed from cart.`, {
      toastId: `remove-${item.id}`,
    })
  }

  const handleClearCart = () => {
    if (items.length === 0) return
    clearCart()
    toast.info('Cart cleared.', { toastId: 'cart-cleared' })
  }

  const handlePay = () => {
    if (!onPayNow) return
    toast.info('Redirecting to secure payment...', { toastId: 'pay-start' })
    onPayNow({ totalAmount, convenienceFee })
  }

  return (
    <Motion.main
      className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      <Motion.header
        className="rounded-3xl border border-surface-0 bg-linear-to-br from-mantle to-base p-6 shadow-soft"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: 'easeOut', delay: 0.03 }}
      >
        <h1 className="text-2xl font-extrabold text-text sm:text-3xl">Your Cart</h1>
        <p className="mt-2 text-subtext-1">{cartItemCount} items ready for checkout.</p>
      </Motion.header>

      {items.length === 0 ? (
        <CartEmptyState />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
          <section className="space-y-3">
            {items.map((item) => (
              <CartItemCard
                key={item.id}
                item={item}
                onDecrease={() => handleDecrease(item)}
                onIncrease={() => handleIncrease(item)}
                onRemove={() => handleRemove(item)}
              />
            ))}
          </section>

          <Motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: 'easeOut', delay: 0.06 }}
          >
            <CartSummaryCard
              cartItemCount={cartItemCount}
              cartSubtotal={cartSubtotal}
              convenienceFee={convenienceFee}
              totalAmount={totalAmount}
              onClearCart={handleClearCart}
              onPay={handlePay}
              disablePay={items.length === 0}
            />
          </Motion.div>
        </div>
      )}
    </Motion.main>
  )
}

export default CartPage
