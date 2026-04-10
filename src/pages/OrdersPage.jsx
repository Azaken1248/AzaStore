import { useEffect, useMemo, useState } from 'react'
import { motion as Motion } from 'motion/react'
import { useLocation } from 'react-router-dom'
import { toast } from 'react-toastify'
import OrderSuccessModal from '../components/orders/OrderSuccessModal.jsx'
import OrdersEmptyState from '../components/orders/OrdersEmptyState.jsx'
import OrdersHeroCard from '../components/orders/OrdersHeroCard.jsx'
import OrderTransactionCard from '../components/orders/OrderTransactionCard.jsx'
import { useAuth } from '../context/useAuth.js'
import { cancelTransaction, getTransactions } from '../services/transactions.js'

function OrdersPage({ searchMeta }) {
  const { currentUser } = useAuth()
  const location = useLocation()
  const paymentSuccess = Boolean(location.state?.paymentSuccess)
  const paidAmount = Number(location.state?.paidAmount)
  const paymentMethod = location.state?.paymentMethod
  const transactionId = location.state?.transactionId

  const [transactions, setTransactions] = useState(() => getTransactions())
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(paymentSuccess)

  const successfulTransaction = useMemo(
    () => transactions.find((transaction) => transaction.id === transactionId),
    [transactionId, transactions],
  )

  const resolvedPaidAmount = Number.isFinite(paidAmount)
    ? paidAmount
    : Number(successfulTransaction?.amounts?.total)

  useEffect(() => {
    if (!paymentSuccess) return
    toast.success(
      `Payment captured${Number.isFinite(resolvedPaidAmount) ? ` for $${resolvedPaidAmount.toFixed(2)}` : ''}${paymentMethod ? ` via ${paymentMethod}` : ''}.`,
      { toastId: transactionId || 'orders-payment-success' },
    )
  }, [paymentMethod, paymentSuccess, resolvedPaidAmount, transactionId])

  const searchQuery = searchMeta?.context === 'orders'
    ? (searchMeta.query || '').trim().toLowerCase()
    : ''

  const userEmail = (currentUser?.email || '').toLowerCase()

  const userTransactions = useMemo(
    () => transactions.filter((transaction) => (transaction.customer?.email || '').toLowerCase() === userEmail),
    [transactions, userEmail],
  )

  const filteredTransactions = !searchQuery
    ? userTransactions
    : userTransactions.filter((transaction) => {
      const itemsText = Array.isArray(transaction.items)
        ? transaction.items.map((item) => item.title || '').join(' ')
        : ''
      const searchableText = [
        transaction.id,
        transaction.paymentMethod,
        transaction.paymentMethodLabel,
        transaction.customer?.fullName,
        transaction.customer?.email,
        itemsText,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return searchableText.includes(searchQuery)
    })

  const handleCancelOrder = (orderId, reason) => {
    const updated = cancelTransaction(orderId, reason)

    if (!updated) {
      toast.error('Unable to cancel this order right now.', {
        toastId: `cancel-failed-${orderId}`,
      })
      return
    }

    setTransactions((previous) => previous.map((transaction) => (
      transaction.id === orderId ? updated : transaction
    )))

    toast.info(`Order ${orderId} cancelled.${reason ? ` Reason: ${reason}.` : ''}`, {
      toastId: `cancelled-${orderId}`,
    })
  }

  return (
    <Motion.main
      className="mx-auto flex w-full max-w-6xl flex-col gap-4 overflow-x-hidden px-4 py-8 sm:px-6 lg:px-8"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.26, ease: 'easeOut' }}
    >
      <OrderSuccessModal
        isOpen={paymentSuccess && isSuccessModalOpen}
        onClose={() => setIsSuccessModalOpen(false)}
        paidAmount={resolvedPaidAmount}
        paymentMethod={paymentMethod}
        transactionId={transactionId}
      />

      {paymentSuccess && (
        <div className="rounded-2xl border border-green/25 bg-green/10 px-4 py-2 text-sm text-green">
          Payment successful{Number.isFinite(paidAmount) ? `: $${paidAmount.toFixed(2)}` : ''}
          {paymentMethod ? ` via ${paymentMethod}.` : ''}
          {transactionId ? ` Transaction ${transactionId}.` : '.'}
        </div>
      )}

      {searchMeta?.query && searchMeta.context === 'orders' && (
        <div className="rounded-2xl border border-blue/30 bg-blue/10 px-4 py-2 text-sm text-blue">
          Showing order results for "{searchMeta.query}" ({filteredTransactions.length} found).
        </div>
      )}

      <OrdersHeroCard totalRecords={filteredTransactions.length} />

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold text-text">Recent Transactions</h2>
          <p className="text-sm text-subtext-0">{filteredTransactions.length} records</p>
        </div>

        {filteredTransactions.length === 0 ? (
          <OrdersEmptyState hasSearch={Boolean(searchQuery)} />
        ) : (
          <div className="grid gap-3">
            {filteredTransactions.map((transaction, index) => (
              <OrderTransactionCard
                key={transaction.id}
                transaction={transaction}
                index={index}
                onCancelOrder={handleCancelOrder}
              />
            ))}
          </div>
        )}
      </section>
    </Motion.main>
  )
}

export default OrdersPage
