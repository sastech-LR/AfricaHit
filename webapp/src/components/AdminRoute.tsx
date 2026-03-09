import { Navigate } from "react-router-dom";
import { useSession } from "@/lib/auth-client";

export function AdminRoute({ children }: { children: React.ReactNode }) {
  const { data: session, isPending } = useSession();
  if (isPending) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-black">
        <div className="w-12 h-12 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  if (!session?.user) return <Navigate to="/login" replace />;
  if ((session.user as { role?: string }).role !== "admin") return <Navigate to="/" replace />;
  return <>{children}</>;
}
