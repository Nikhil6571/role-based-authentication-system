import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Wraps routes that require a specific role (default: admin)
export default function RoleRoute({ children, role = "admin" }) {
  const { user, isAuth, loading } = useAuth();

  // ⏳ Still loading user
  if (loading) return <div>Loading...</div>;

  // ❌ Not logged in
  if (!isAuth) {
    return <Navigate to="/login" replace />;
  }

  // ❌ No user or no role (safety check)
  if (!user || !user.role) {
    return <Navigate to="/login" replace />;
  }

  // ❌ Role mismatch
  if (role && user.role !== role) {
    return <Navigate to="/dashboard" replace />;
  }

  // ✅ Allowed
  return children;
}
