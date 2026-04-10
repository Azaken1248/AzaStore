const TRACKING_STEPS = [
  {
    key: 'placed',
    label: 'Order Placed',
    helperText: 'Payment confirmed',
  },
  {
    key: 'packed',
    label: 'Packed',
    helperText: 'Items being prepared',
  },
  {
    key: 'shipped',
    label: 'Shipped',
    helperText: 'Package in transit',
  },
  {
    key: 'out-for-delivery',
    label: 'Out for Delivery',
    helperText: 'Courier is nearby',
  },
  {
    key: 'delivered',
    label: 'Delivered',
    helperText: 'Successfully delivered',
  },
]

const DUMMY_CARRIERS = ['Latte Express', 'BlueCart Courier', 'CloudNine Logistics']

function hashSeed(value = '') {
  let hash = 0

  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) % 100000
  }

  return Math.abs(hash)
}

export function getDummyTracking(transaction) {
  const seedSource = `${transaction?.id || ''}-${transaction?.createdAt || ''}`
  const seed = hashSeed(seedSource)
  const maxStepIndex = TRACKING_STEPS.length - 1
  const currentStepIndex = seed % TRACKING_STEPS.length
  const etaDays = 1 + ((seed >> 3) % 4)

  return {
    steps: TRACKING_STEPS,
    currentStepIndex,
    progressPercent: Math.round((currentStepIndex / maxStepIndex) * 100),
    statusLabel: TRACKING_STEPS[currentStepIndex].label,
    etaText: currentStepIndex === maxStepIndex
      ? 'Delivered'
      : `Estimated delivery in ${etaDays} day${etaDays === 1 ? '' : 's'}`,
    carrier: DUMMY_CARRIERS[seed % DUMMY_CARRIERS.length],
    trackingCode: `TRK-${String(seed).padStart(5, '0')}`,
  }
}
