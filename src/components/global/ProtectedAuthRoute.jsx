import { useEffect } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { toast } from 'react-toastify'
import { useAuth } from '../../context/useAuth.js'

function ProtectedAuthRoute({ children }) {
  const { isAuthenticated } = useAuth()
  const location = useLocation()

  useEffect(() => {
    if (isAuthenticated) return

    toast.warn('Please log in to access this page.', {
      toastId: 'auth-route-guard',
    })
  }, [isAuthenticated])

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          redirectTo: `${location.pathname}${location.search}`,
          message: 'Please log in to continue.',
        }}
      />
    )
  }

  return children
}

export default ProtectedAuthRoute
