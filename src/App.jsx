import { useState } from 'react'
import { AnimatePresence, motion as Motion } from 'motion/react'
import { toast, ToastContainer } from 'react-toastify'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import Navbar from './components/global/Navbar.jsx'
import ProtectedAuthRoute from './components/global/ProtectedAuthRoute.jsx'
import ProtectedPaymentRoute from './components/global/ProtectedPaymentRoute.jsx'
import { useAuth } from './context/useAuth.js'
import CartPage from './pages/CartPage.jsx'
import HelpPage from './pages/HelpPage.jsx'
import HomePage from './pages/HomePage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import OrdersPage from './pages/OrdersPage.jsx'
import PaymentPage from './pages/PaymentPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import SignupPage from './pages/SignupPage.jsx'
import SupportTicketsPage from './pages/SupportTicketsPage.jsx'

const usdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})

function formatUsd(value) {
  return usdFormatter.format(Number(value || 0))
}

function App() {
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated } = useAuth()
  const [checkoutSessionId, setCheckoutSessionId] = useState(null)
  const [searchMeta, setSearchMeta] = useState({
    query: '',
    context: 'products',
  })
  const productSearchKey = searchMeta.context === 'products' ? searchMeta.query : ''

  const handleSearch = (query, context) => {
    const cleanedQuery = query.trim()
    setSearchMeta({ query: cleanedQuery, context })

    if (context === 'products') {
      if (cleanedQuery) {
        toast.info(`Searching products for "${cleanedQuery}".`, {
          toastId: 'products-search',
        })
      } else {
        toast.info('Showing all products.', { toastId: 'products-search' })
      }

      navigate('/products')
      return
    }

    if (context === 'orders') {
      if (cleanedQuery) {
        toast.info(`Searching orders for "${cleanedQuery}".`, {
          toastId: 'orders-search',
        })
      } else {
        toast.info('Showing all orders.', { toastId: 'orders-search' })
      }

      navigate('/profile/orders')
    }
  }

  const handleStartCheckout = ({ totalAmount, convenienceFee }) => {
    if (!isAuthenticated) {
      toast.warn('Please log in before checkout.', { toastId: 'checkout-login-required' })
      navigate('/login', {
        state: {
          redirectTo: '/cart',
          message: 'Login is required before checkout.',
        },
      })
      return
    }

    const nextSessionId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    setCheckoutSessionId(nextSessionId)

    navigate('/payment', {
      state: {
        checkoutSessionId: nextSessionId,
        totalAmount,
        convenienceFee,
      },
    })

    toast.info(
      `Starting secure checkout for ${formatUsd(totalAmount)} (includes ${formatUsd(convenienceFee)} fee).`,
      { toastId: 'start-checkout' },
    )
  }

  const handlePaymentComplete = () => {
    setCheckoutSessionId(null)
  }

  return (
    <div className="min-h-screen pb-20 text-text md:pb-0">
      <Navbar onSearch={handleSearch} />

      <AnimatePresence mode="wait">
        <Motion.div
          key={`${location.pathname}${location.search}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.24, ease: 'easeOut' }}
        >
          <Routes location={location}>
            <Route path="/" element={<HomePage key={`home-${productSearchKey}`} searchMeta={searchMeta} />} />
            <Route path="/products" element={<HomePage key={`products-${productSearchKey}`} searchMeta={searchMeta} />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/cart" element={<CartPage onPayNow={handleStartCheckout} />} />
            <Route
              path="/profile"
              element={(
                <ProtectedAuthRoute>
                  <ProfilePage />
                </ProtectedAuthRoute>
              )}
            />
            <Route
              path="/profile/orders"
              element={(
                <ProtectedAuthRoute>
                  <OrdersPage searchMeta={searchMeta} />
                </ProtectedAuthRoute>
              )}
            />
            <Route
              path="/profile/tickets"
              element={(
                <ProtectedAuthRoute>
                  <SupportTicketsPage />
                </ProtectedAuthRoute>
              )}
            />
            <Route path="/orders" element={<Navigate to="/profile/orders" replace />} />
            <Route
              path="/payment"
              element={(
                <ProtectedAuthRoute>
                  <ProtectedPaymentRoute checkoutSessionId={checkoutSessionId}>
                    <PaymentPage onPaymentComplete={handlePaymentComplete} />
                  </ProtectedPaymentRoute>
                </ProtectedAuthRoute>
              )}
            />
            <Route path="/help" element={<HelpPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Motion.div>
      </AnimatePresence>

      <ToastContainer
        position="top-right"
        autoClose={2400}
        newestOnTop
        closeOnClick
        pauseOnFocusLoss={false}
        draggable
        pauseOnHover
        toastStyle={{
          background: '#eff1f5',
          color: '#4c4f69',
          border: '1px solid #ccd0da',
        }}
        progressStyle={{ background: '#1e66f5' }}
      />
    </div>
  )
}

export default App