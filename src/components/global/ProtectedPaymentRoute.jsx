import { useEffect } from 'react'
import { toast } from 'react-toastify'
import { Navigate, useLocation } from 'react-router-dom'

function ProtectedPaymentRoute({ checkoutSessionId, children }) {
  const location = useLocation()
  const incomingSessionId = location.state?.checkoutSessionId
  const isInvalid = !checkoutSessionId || !incomingSessionId || checkoutSessionId !== incomingSessionId

  useEffect(() => {
    if (!isInvalid) return
    toast.warn('Please start checkout from the cart before opening payment.', {
      toastId: 'payment-route-guard',
    })
  }, [isInvalid])

  if (isInvalid) {
    return <Navigate to="/cart" replace />
  }

  return children
}

export default ProtectedPaymentRoute
