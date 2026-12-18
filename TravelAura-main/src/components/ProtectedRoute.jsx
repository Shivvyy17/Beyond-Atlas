
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, admin = false }) {
  const { user, initializing } = useAuth();
  const location = useLocation();

  // Wait until Firebase restores the login session
  if (initializing) {
    return (
      <section className="section">
        <p role="status">Restoring your session...</p>
      </section>
    );
  }

  // Redirect users who are not logged in
  if (!user || user.active === false) {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    );
  }

  // Only administrators can access admin pages
  if (admin && user.role !== 'admin') {
    return <Navigate to="/my-bookings" replace />;
  }

  return children;
}
