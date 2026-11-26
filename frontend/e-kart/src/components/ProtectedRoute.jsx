import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'

const ProtectedRoute = ({ allowedRoles }) => {
  const location = useLocation()
  const { user, accessToken } = useSelector((state) => state.auth)

  if (!user || !accessToken) return <Navigate to="/login" replace state={{ from: location }} />
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" replace />

  return <Outlet />
}

export default ProtectedRoute
