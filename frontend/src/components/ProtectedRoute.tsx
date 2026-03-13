import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

export function ProtectedRoute({ children, requireAdmin = false }: { children: React.ReactNode; requireAdmin?: boolean }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to={requireAdmin ? "/admin/login" : "/login"} replace />;
  }

  if (requireAdmin && user.role !== "super_admin") {
    return <Navigate to="/login" replace />;
  }

  if (!requireAdmin && user.role === "super_admin") {
    return <Navigate to="/admin" replace />;
  }

  return <>{children}</>;
}
