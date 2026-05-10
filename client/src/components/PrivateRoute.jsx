import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function PrivateRoute({ children }) {
  const { isAuth, loading } = useAuth();
  if (loading) return <div className="loading-page"><div className="ring" /></div>;
  return isAuth ? children : <Navigate to="/login" replace />;
}
