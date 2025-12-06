import { Navigate, useLocation } from 'react-router-dom'
import { getAuthToken } from '../lib/https'

interface ProtectedRouteProps {
    children: React.ReactNode
}

export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
    const location = useLocation()
    const isAuthenticated = !!getAuthToken()

    if (!isAuthenticated) {
        // Redirect to auth page but save the attempted URL
        return <Navigate to="/auth" state={{ from: location }} replace />
    }

    return <>{children}</>
}

export default ProtectedRoute
