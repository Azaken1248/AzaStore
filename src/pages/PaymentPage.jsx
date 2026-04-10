import { useMemo, useState } from 'react'
import { motion as Motion } from 'motion/react'
import { useLocation, useNavigate } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faArrowLeft,
  faBuildingColumns,
  faCircleCheck,
  faCreditCard,
  faLock,
  faLocationDot,
  faMobileScreen,
  faShieldHalved,
  faWallet,
} from '@fortawesome/free-solid-svg-icons'
import { toast } from 'react-toastify'
import { useCart } from '../context/useCart.js'
import { getTransactions, saveTransaction } from '../services/transactions.js'

const PAYMENT_METHODS = [
  { key: 'card', label: 'Card', icon: faCreditCard },
  { key: 'upi', label: 'UPI', icon: faMobileScreen },
  { key: 'netbanking', label: 'Net Banking', icon: faBuildingColumns },
  { key: 'wallet', label: 'Wallet', icon: faWallet },
]

const WALLET_OPTIONS = ['Paytm', 'PhonePe', 'Amazon Pay', 'Mobikwik']

const usdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})

function formatUsd(value) {
  return usdFormatter.format(Number(value || 0))
}

function titleCase(input) {
  if (!input) return ''
  return input.charAt(0).toUpperCase() + input.slice(1)
}

function getLatestSavedAddress() {
  const transactionWithAddress = getTransactions().find((transaction) => {
    const address = transaction?.deliveryAddress
    return address?.line1 && address?.city && address?.state && address?.postalCode
  })

  if (!transactionWithAddress?.deliveryAddress) return null

  const address = transactionWithAddress.deliveryAddress

  return {
    addressType: address.addressType || 'Home',
    addressLine1: address.line1 || '',
    addressLine2: address.line2 || '',
    city: address.city || '',
    state: address.state || '',
    postalCode: String(address.postalCode || ''),
  }
}

function isValidEmail(email) {
  return /^\S+@\S+\.\S+$/.test(email)
}

function isValidPhone(phone) {
  return /^\d{10}$/.test(phone)
}

function isValidPostalCode(postalCode) {
  return /^\d{5,6}$/.test(postalCode)
}

function isValidExpiry(expiry) {
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) return false

  const [monthString, yearString] = expiry.split('/')
  const month = Number(monthString)
  const year = 2000 + Number(yearString)

  const now = new Date()
  const currentMonth = now.getMonth() + 1
  const currentYear = now.getFullYear()

  if (year < currentYear) return false
  if (year === currentYear && month < currentMonth) return false
  return true
}

function validateForm(method, values) {
  const errors = {}

  if (!values.fullName.trim() || values.fullName.trim().length < 2) {
    errors.fullName = 'Enter your full name.'
  }

  if (!isValidEmail(values.email.trim())) {
    errors.email = 'Enter a valid email address.'
  }

  if (!isValidPhone(values.phone.trim())) {
    errors.phone = 'Phone number must be 10 digits.'
  }

  if (!values.addressLine1.trim() || values.addressLine1.trim().length < 5) {
    errors.addressLine1 = 'Enter your street address.'
  }

  if (!values.city.trim() || values.city.trim().length < 2) {
    errors.city = 'Enter a valid city.'
  }

  if (!values.state.trim() || values.state.trim().length < 2) {
    errors.state = 'Enter a valid state.'
  }

  if (!isValidPostalCode(values.postalCode.trim())) {
    errors.postalCode = 'Postal code must be 5 or 6 digits.'
  }

  if (method === 'card') {
    const normalizedCard = values.cardNumber.replace(/\s+/g, '')

    if (!/^\d{16}$/.test(normalizedCard)) {
      errors.cardNumber = 'Card number must be 16 digits.'
    }

    if (!values.cardName.trim()) {
      errors.cardName = 'Name on card is required.'
    }

    if (!isValidExpiry(values.expiry.trim())) {
      errors.expiry = 'Enter a valid future expiry date (MM/YY).'
    }

    if (!/^\d{3}$/.test(values.cvv.trim())) {
      errors.cvv = 'CVV must be 3 digits.'
    }
  }

  if (method === 'upi') {
    if (!/^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(values.upiId.trim())) {
      errors.upiId = 'Enter a valid UPI ID.'
    }
  }

  if (method === 'netbanking') {
    if (!values.bankName) {
      errors.bankName = 'Please choose a bank.'
    }
  }

  if (method === 'wallet') {
    if (!values.walletProvider) {
      errors.walletProvider = 'Choose a wallet provider.'
    }

    if (!isValidPhone(values.walletPhone.trim())) {
      errors.walletPhone = 'Wallet phone must be 10 digits.'
    }
  }

  return errors
}

function PaymentPage({ onPaymentComplete }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { items, cartItemCount, cartSubtotal, clearCart } = useCart()
  const lastSavedAddress = useMemo(() => getLatestSavedAddress(), [])
  const [useSameAddress, setUseSameAddress] = useState(false)

  const [method, setMethod] = useState('card')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState({})
  const [values, setValues] = useState({
    fullName: '',
    email: '',
    phone: '',
    addressType: 'Home',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    postalCode: '',
    cardName: '',
    cardNumber: '',
    expiry: '',
    cvv: '',
    upiId: '',
    bankName: '',
    walletProvider: 'Paytm',
    walletPhone: '',
  })

  const convenienceFee = useMemo(() => {
    const incomingFee = Number(location.state?.convenienceFee)
    if (Number.isFinite(incomingFee) && incomingFee >= 0) return incomingFee
    return items.length > 0 ? Number((cartSubtotal * 0.025).toFixed(2)) : 0
  }, [cartSubtotal, items.length, location.state?.convenienceFee])

  const totalAmount = useMemo(() => {
    const incomingTotal = Number(location.state?.totalAmount)
    if (Number.isFinite(incomingTotal) && incomingTotal > 0) return incomingTotal
    return cartSubtotal + convenienceFee
  }, [cartSubtotal, convenienceFee, location.state?.totalAmount])

  const lastSavedAddressSummary = useMemo(() => {
    if (!lastSavedAddress) return ''

    return [
      lastSavedAddress.addressLine1,
      lastSavedAddress.city,
      lastSavedAddress.state,
      lastSavedAddress.postalCode,
    ]
      .filter(Boolean)
      .join(', ')
  }, [lastSavedAddress])

  const handleChange = (field, value) => {
    setValues((previous) => ({ ...previous, [field]: value }))
    if (errors[field]) {
      setErrors((previous) => {
        const next = { ...previous }
        delete next[field]
        return next
      })
    }
  }

  const handleSameAddressToggle = (shouldUseSameAddress) => {
    setUseSameAddress(shouldUseSameAddress)
    if (!shouldUseSameAddress || !lastSavedAddress) return

    setValues((previous) => ({
      ...previous,
      ...lastSavedAddress,
    }))

    setErrors((previous) => {
      const next = { ...previous }
      delete next.addressLine1
      delete next.city
      delete next.state
      delete next.postalCode
      return next
    })

    toast.info('Delivery address pre-filled from your last successful order.', {
      toastId: 'prefill-last-address',
    })
  }

  const handlePay = (event) => {
    event.preventDefault()

    const nextErrors = validateForm(method, values)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      toast.error('Please complete required delivery and payment details.', {
        toastId: 'payment-validation',
      })
      return
    }

    setIsSubmitting(true)
    toast.info(`Processing ${titleCase(method)} payment...`, {
      toastId: 'payment-processing',
    })

    window.setTimeout(() => {
      const transaction = {
        id: `txn_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
        createdAt: new Date().toISOString(),
        status: 'Paid',
        paymentMethod: method,
        paymentMethodLabel: titleCase(method),
        amounts: {
          subtotal: cartSubtotal,
          convenienceFee,
          total: totalAmount,
        },
        customer: {
          fullName: values.fullName.trim(),
          email: values.email.trim(),
          phone: values.phone.trim(),
        },
        deliveryAddress: {
          addressType: values.addressType,
          line1: values.addressLine1.trim(),
          line2: values.addressLine2.trim(),
          city: values.city.trim(),
          state: values.state.trim(),
          postalCode: values.postalCode.trim(),
        },
        items: items.map((item) => ({
          id: item.id,
          title: item.title,
          quantity: item.quantity,
          thumbnail: item.thumbnail,
          unitPrice: Number(item.price || 0),
          discountPercentage: Number(item.discountPercentage || 0),
        })),
      }

      saveTransaction(transaction)
      clearCart()
      if (onPaymentComplete) onPaymentComplete()
      toast.success('Payment successful. Transaction saved to your orders.', {
        toastId: transaction.id,
      })

      navigate('/profile/orders', {
        replace: true,
        state: {
          paymentSuccess: true,
          transactionId: transaction.id,
          paidAmount: totalAmount,
          paymentMethod: method,
        },
      })
    }, 900)
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <section className="rounded-3xl border border-surface-0 bg-base p-6 shadow-soft">
          <h1 className="text-2xl font-extrabold text-text">Payment</h1>
          <p className="mt-2 text-subtext-1">Your cart is empty. Add products before checking out.</p>
          <button
            type="button"
            onClick={() => navigate('/cart')}
            className="mt-4 inline-flex items-center gap-2 rounded-xl border border-surface-1 bg-mantle px-4 py-2 text-sm font-semibold text-subtext-1 transition hover:border-blue/35 hover:text-blue"
          >
            <FontAwesomeIcon icon={faArrowLeft} className="text-xs" />
            Back to Cart
          </button>
        </section>
      </main>
    )
  }

  return (
    <Motion.main
      className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 pb-28 sm:px-6 md:pb-10 lg:px-8"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
    >
      <Motion.header
        className="rounded-3xl border border-surface-0 bg-linear-to-br from-crust via-mantle to-base p-6 shadow-soft"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.26, ease: 'easeOut' }}
      >
        <p className="inline-flex items-center gap-2 rounded-full border border-teal/25 bg-teal/10 px-3 py-1 text-xs font-semibold text-teal">
          <FontAwesomeIcon icon={faShieldHalved} className="text-teal" />
          Mock Razorpay Checkout
        </p>
        <h1 className="mt-3 text-2xl font-extrabold text-text sm:text-3xl">Complete your secure payment</h1>
        <p className="mt-1 text-subtext-1">Pick a payment method and confirm your order details below.</p>
      </Motion.header>

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
        <Motion.section
          className="min-w-0 overflow-hidden rounded-2xl border border-surface-0 bg-linear-to-b from-base to-mantle p-4 shadow-soft"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: 'easeOut', delay: 0.03 }}
        >
          <h2 className="text-lg font-extrabold text-mauve">Payment Methods</h2>

          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
            {PAYMENT_METHODS.map((paymentMethod) => {
              const isActive = paymentMethod.key === method
              return (
                <button
                  key={paymentMethod.key}
                  type="button"
                  onClick={() => setMethod(paymentMethod.key)}
                  className={`inline-flex min-h-11 w-full items-center justify-between rounded-xl border px-3 py-2 text-sm font-semibold transition ${
                    isActive
                      ? 'border-blue/35 bg-blue/12 text-blue'
                      : 'border-surface-1 bg-base text-subtext-1 hover:border-lavender/35 hover:text-lavender'
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <FontAwesomeIcon icon={paymentMethod.icon} className="text-xs" />
                    {paymentMethod.label}
                  </span>
                  {isActive && <FontAwesomeIcon icon={faCircleCheck} className="text-sm" />}
                </button>
              )
            })}
          </div>

          <div className="mt-4 rounded-xl border border-surface-1 bg-base/85 p-3 text-sm text-subtext-1">
            <p>{cartItemCount} item(s) in order</p>
            <p className="mt-1 font-semibold text-mauve">Total: {formatUsd(totalAmount)}</p>
          </div>
        </Motion.section>

        <Motion.section
          className="min-w-0 overflow-hidden rounded-2xl border border-surface-0 bg-linear-to-b from-base to-crust p-4 shadow-soft"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: 'easeOut', delay: 0.06 }}
        >
          <h2 className="text-lg font-extrabold text-text">Payment Details</h2>

          <form onSubmit={handlePay} className="mt-4 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-wide text-subtext-0">Full Name</span>
                <input
                  type="text"
                  value={values.fullName}
                  onChange={(event) => handleChange('fullName', event.target.value)}
                  className="w-full rounded-xl border border-surface-1 bg-mantle px-3 py-2 text-sm text-text outline-none transition focus:border-blue/35"
                  placeholder="John Doe"
                />
                {errors.fullName && <p className="text-xs text-red">{errors.fullName}</p>}
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-wide text-subtext-0">Phone</span>
                <input
                  type="tel"
                  value={values.phone}
                  onChange={(event) => handleChange('phone', event.target.value.replace(/\D/g, '').slice(0, 10))}
                  className="w-full rounded-xl border border-surface-1 bg-mantle px-3 py-2 text-sm text-text outline-none transition focus:border-blue/35"
                  placeholder="9876543210"
                />
                {errors.phone && <p className="text-xs text-red">{errors.phone}</p>}
              </label>
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-wide text-subtext-0">Email</span>
              <input
                type="email"
                value={values.email}
                onChange={(event) => handleChange('email', event.target.value)}
                className="w-full rounded-xl border border-surface-1 bg-mantle px-3 py-2 text-sm text-text outline-none transition focus:border-blue/35"
                placeholder="you@example.com"
              />
              {errors.email && <p className="text-xs text-red">{errors.email}</p>}
            </label>

            <div className="space-y-3 rounded-xl border border-surface-1 bg-mantle p-3">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-subtext-0">
                <FontAwesomeIcon icon={faLocationDot} className="text-peach" />
                Delivery Address
              </p>

              {lastSavedAddress && (
                <div className="rounded-xl border border-surface-1 bg-base p-2.5">
                  <label className="flex cursor-pointer items-start gap-2">
                    <input
                      type="checkbox"
                      checked={useSameAddress}
                      onChange={(event) => handleSameAddressToggle(event.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-surface-1 bg-base accent-blue"
                    />
                    <span className="text-xs text-subtext-1">
                      Use same address next time
                      {lastSavedAddressSummary ? (
                        <span className="mt-0.5 block text-[11px] text-overlay-1">Last order: {lastSavedAddressSummary}</span>
                      ) : null}
                    </span>
                  </label>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block space-y-1.5 sm:col-span-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-subtext-0">Address Line 1</span>
                  <input
                    type="text"
                    value={values.addressLine1}
                    onChange={(event) => handleChange('addressLine1', event.target.value)}
                    className="w-full rounded-xl border border-surface-1 bg-base px-3 py-2 text-sm text-text outline-none transition focus:border-blue/35"
                    placeholder="Flat / House No, Street, Area"
                  />
                  {errors.addressLine1 && <p className="text-xs text-red">{errors.addressLine1}</p>}
                </label>

                <label className="block space-y-1.5 sm:col-span-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-subtext-0">Address Line 2 (Optional)</span>
                  <input
                    type="text"
                    value={values.addressLine2}
                    onChange={(event) => handleChange('addressLine2', event.target.value)}
                    className="w-full rounded-xl border border-surface-1 bg-base px-3 py-2 text-sm text-text outline-none transition focus:border-blue/35"
                    placeholder="Landmark, building, apartment"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold uppercase tracking-wide text-subtext-0">City</span>
                  <input
                    type="text"
                    value={values.city}
                    onChange={(event) => handleChange('city', event.target.value)}
                    className="w-full rounded-xl border border-surface-1 bg-base px-3 py-2 text-sm text-text outline-none transition focus:border-blue/35"
                    placeholder="Bengaluru"
                  />
                  {errors.city && <p className="text-xs text-red">{errors.city}</p>}
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold uppercase tracking-wide text-subtext-0">State</span>
                  <input
                    type="text"
                    value={values.state}
                    onChange={(event) => handleChange('state', event.target.value)}
                    className="w-full rounded-xl border border-surface-1 bg-base px-3 py-2 text-sm text-text outline-none transition focus:border-blue/35"
                    placeholder="Karnataka"
                  />
                  {errors.state && <p className="text-xs text-red">{errors.state}</p>}
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold uppercase tracking-wide text-subtext-0">Postal Code</span>
                  <input
                    type="text"
                    value={values.postalCode}
                    onChange={(event) => handleChange('postalCode', event.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="w-full rounded-xl border border-surface-1 bg-base px-3 py-2 text-sm text-text outline-none transition focus:border-blue/35"
                    placeholder="560001"
                  />
                  {errors.postalCode && <p className="text-xs text-red">{errors.postalCode}</p>}
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold uppercase tracking-wide text-subtext-0">Address Type</span>
                  <select
                    value={values.addressType}
                    onChange={(event) => handleChange('addressType', event.target.value)}
                    className="w-full rounded-xl border border-surface-1 bg-base px-3 py-2 text-sm text-text outline-none transition focus:border-blue/35"
                  >
                    <option value="Home">Home</option>
                    <option value="Work">Work</option>
                    <option value="Other">Other</option>
                  </select>
                </label>
              </div>
            </div>

            {method === 'card' && (
              <div className="space-y-3 rounded-xl border border-surface-1 bg-mantle p-3">
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold uppercase tracking-wide text-subtext-0">Name on Card</span>
                  <input
                    type="text"
                    value={values.cardName}
                    onChange={(event) => handleChange('cardName', event.target.value)}
                    className="w-full rounded-xl border border-surface-1 bg-base px-3 py-2 text-sm text-text outline-none transition focus:border-blue/35"
                    placeholder="John Doe"
                  />
                  {errors.cardName && <p className="text-xs text-red">{errors.cardName}</p>}
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold uppercase tracking-wide text-subtext-0">Card Number</span>
                  <input
                    type="text"
                    value={values.cardNumber}
                    onChange={(event) => {
                      const digits = event.target.value.replace(/\D/g, '').slice(0, 16)
                      const formatted = digits.replace(/(.{4})/g, '$1 ').trim()
                      handleChange('cardNumber', formatted)
                    }}
                    className="w-full rounded-xl border border-surface-1 bg-base px-3 py-2 text-sm text-text outline-none transition focus:border-blue/35"
                    placeholder="1234 5678 9012 3456"
                  />
                  {errors.cardNumber && <p className="text-xs text-red">{errors.cardNumber}</p>}
                </label>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold uppercase tracking-wide text-subtext-0">Expiry (MM/YY)</span>
                    <input
                      type="text"
                      value={values.expiry}
                      onChange={(event) => handleChange('expiry', event.target.value.slice(0, 5))}
                      className="w-full rounded-xl border border-surface-1 bg-base px-3 py-2 text-sm text-text outline-none transition focus:border-blue/35"
                      placeholder="08/29"
                    />
                    {errors.expiry && <p className="text-xs text-red">{errors.expiry}</p>}
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold uppercase tracking-wide text-subtext-0">CVV</span>
                    <input
                      type="password"
                      value={values.cvv}
                      onChange={(event) => handleChange('cvv', event.target.value.replace(/\D/g, '').slice(0, 3))}
                      className="w-full rounded-xl border border-surface-1 bg-base px-3 py-2 text-sm text-text outline-none transition focus:border-blue/35"
                      placeholder="123"
                    />
                    {errors.cvv && <p className="text-xs text-red">{errors.cvv}</p>}
                  </label>
                </div>
              </div>
            )}

            {method === 'upi' && (
              <div className="rounded-xl border border-surface-1 bg-mantle p-3">
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold uppercase tracking-wide text-subtext-0">UPI ID</span>
                  <input
                    type="text"
                    value={values.upiId}
                    onChange={(event) => handleChange('upiId', event.target.value)}
                    className="w-full rounded-xl border border-surface-1 bg-base px-3 py-2 text-sm text-text outline-none transition focus:border-blue/35"
                    placeholder="name@upi"
                  />
                  {errors.upiId && <p className="text-xs text-red">{errors.upiId}</p>}
                </label>
              </div>
            )}

            {method === 'netbanking' && (
              <div className="rounded-xl border border-surface-1 bg-mantle p-3">
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold uppercase tracking-wide text-subtext-0">Choose Bank</span>
                  <select
                    value={values.bankName}
                    onChange={(event) => handleChange('bankName', event.target.value)}
                    className="w-full rounded-xl border border-surface-1 bg-base px-3 py-2 text-sm text-text outline-none transition focus:border-blue/35"
                  >
                    <option value="">Select a bank</option>
                    <option value="hdfc">HDFC Bank</option>
                    <option value="icici">ICICI Bank</option>
                    <option value="sbi">SBI</option>
                    <option value="axis">Axis Bank</option>
                  </select>
                  {errors.bankName && <p className="text-xs text-red">{errors.bankName}</p>}
                </label>
              </div>
            )}

            {method === 'wallet' && (
              <div className="space-y-3 rounded-xl border border-surface-1 bg-mantle p-3">
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold uppercase tracking-wide text-subtext-0">Wallet Provider</span>
                  <select
                    value={values.walletProvider}
                    onChange={(event) => handleChange('walletProvider', event.target.value)}
                    className="w-full rounded-xl border border-surface-1 bg-base px-3 py-2 text-sm text-text outline-none transition focus:border-blue/35"
                  >
                    {WALLET_OPTIONS.map((wallet) => (
                      <option key={wallet} value={wallet}>
                        {wallet}
                      </option>
                    ))}
                  </select>
                  {errors.walletProvider && <p className="text-xs text-red">{errors.walletProvider}</p>}
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold uppercase tracking-wide text-subtext-0">Wallet Phone</span>
                  <input
                    type="tel"
                    value={values.walletPhone}
                    onChange={(event) => handleChange('walletPhone', event.target.value.replace(/\D/g, '').slice(0, 10))}
                    className="w-full rounded-xl border border-surface-1 bg-base px-3 py-2 text-sm text-text outline-none transition focus:border-blue/35"
                    placeholder="9876543210"
                  />
                  {errors.walletPhone && <p className="text-xs text-red">{errors.walletPhone}</p>}
                </label>
              </div>
            )}

            <div className="rounded-xl border border-surface-1 bg-mantle p-3 text-sm text-subtext-1">
              <div className="flex items-center justify-between">
                <span>Subtotal</span>
                <span>{formatUsd(cartSubtotal)}</span>
              </div>
              <div className="mt-1 flex items-center justify-between">
                <span>Convenience fee</span>
                <span className="text-peach">{formatUsd(convenienceFee)}</span>
              </div>
              <div className="mt-2 flex items-center justify-between border-t border-surface-1 pt-2 font-bold text-text">
                <span>Total payable</span>
                <span className="text-mauve">{formatUsd(totalAmount)}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/cart')}
                className="inline-flex items-center gap-2 rounded-xl border border-surface-1 bg-mantle px-4 py-2.5 text-sm font-semibold text-subtext-1 transition hover:border-blue/35 hover:text-blue"
              >
                <FontAwesomeIcon icon={faArrowLeft} className="text-xs" />
                Back to Cart
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 rounded-xl bg-blue px-4 py-2.5 text-sm font-semibold text-crust transition hover:bg-lavender disabled:cursor-not-allowed disabled:opacity-70"
              >
                <FontAwesomeIcon icon={faLock} className="text-xs" />
                {isSubmitting ? 'Processing...' : `Pay ${formatUsd(totalAmount)}`}
              </button>
            </div>
          </form>
        </Motion.section>
      </div>
    </Motion.main>
  )
}

export default PaymentPage
