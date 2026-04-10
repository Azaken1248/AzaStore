const TRANSACTION_STORAGE_KEY = 'eshoppingapp-transactions-v1'

function readTransactions() {
  if (typeof window === 'undefined') return []

  try {
    const raw = window.localStorage.getItem(TRANSACTION_STORAGE_KEY)
    if (!raw) return []

    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeTransactions(transactions) {
  if (typeof window === 'undefined') return

  try {
    window.localStorage.setItem(TRANSACTION_STORAGE_KEY, JSON.stringify(transactions))
  } catch {
    // Ignore local storage write errors.
  }
}

export function getTransactions() {
  return readTransactions().sort((left, right) => {
    const leftTime = new Date(left.createdAt || 0).getTime()
    const rightTime = new Date(right.createdAt || 0).getTime()
    return rightTime - leftTime
  })
}

export function saveTransaction(transaction) {
  if (!transaction || typeof transaction !== 'object') return null

  const existingTransactions = getTransactions()
  const nextTransactions = [transaction, ...existingTransactions]
  writeTransactions(nextTransactions)
  return transaction
}

export function cancelTransaction(transactionId, reason = '') {
  if (!transactionId) return null

  const existingTransactions = getTransactions()
  let updatedTransaction = null

  const nextTransactions = existingTransactions.map((transaction) => {
    if (transaction.id !== transactionId) return transaction

    updatedTransaction = {
      ...transaction,
      status: 'Cancelled',
      cancellation: {
        reason: reason || 'No reason provided',
        cancelledAt: new Date().toISOString(),
      },
    }

    return updatedTransaction
  })

  if (!updatedTransaction) return null

  writeTransactions(nextTransactions)
  return updatedTransaction
}

export function clearTransactions() {
  writeTransactions([])
}
