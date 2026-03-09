import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSession, signOut } from "@/lib/auth-client";

export function Layout({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isAdmin = (session?.user as { role?: string } | undefined)?.role === "admin";

  const navLinks = [
    { to: "/", label: "Home", icon: "🏠" },
    { to: "/music", label: "Music", icon: "🎵" },
    { to: "/videos", label: "Videos", icon: "🎬" },
    { to: "/news", label: "News", icon: "📰" },
  ];

  const handleSignOut = async () => {
    await signOut();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Top Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/95 backdrop-blur border-b border-yellow-500/20">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center font-black text-black text-sm">AH</div>
            <span className="font-black text-xl text-yellow-400 tracking-tight">Africa<span className="text-white">Hit</span></span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname === link.to
                    ? "bg-yellow-500/20 text-yellow-400"
                    : "text-gray-300 hover:text-white hover:bg-white/5"
                }`}
              >
                {link.label}
              </Link>
            ))}
            {isAdmin ? (
              <Link
                to="/admin"
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname.startsWith("/admin")
                    ? "bg-yellow-500/20 text-yellow-400"
                    : "text-yellow-400/70 hover:text-yellow-400 hover:bg-yellow-500/10"
                }`}
              >
                Admin
              </Link>
            ) : null}
          </div>

          {/* Auth */}
          <div className="flex items-center gap-3">
            {session?.user ? (
              <div className="flex items-center gap-3">
                <span className="hidden md:block text-sm text-gray-400">{session.user.name || session.user.email}</span>
                <button
                  onClick={handleSignOut}
                  className="px-3 py-1.5 text-sm rounded-lg border border-gray-700 text-gray-300 hover:text-white hover:border-gray-500 transition-colors"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="px-4 py-2 bg-yellow-400 text-black font-semibold text-sm rounded-lg hover:bg-yellow-300 transition-colors"
              >
                Sign In
              </Link>
            )}
            {/* Mobile menu button */}
            <button
              className="md:hidden p-2 text-gray-400 hover:text-white"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              <div className="w-5 h-0.5 bg-current mb-1"></div>
              <div className="w-5 h-0.5 bg-current mb-1"></div>
              <div className="w-5 h-0.5 bg-current"></div>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen ? (
          <div className="md:hidden bg-black/98 border-t border-yellow-500/20 px-4 py-3 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-300 hover:text-white hover:bg-white/5"
                onClick={() => setMobileOpen(false)}
              >
                <span>{link.icon}</span>
                {link.label}
              </Link>
            ))}
            {isAdmin ? (
              <Link
                to="/admin"
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-yellow-400 hover:bg-yellow-500/10"
                onClick={() => setMobileOpen(false)}
              >
                <span>⚙️</span>Admin Dashboard
              </Link>
            ) : null}
          </div>
        ) : null}
      </nav>

      {/* Main Content */}
      <main className="pt-16">{children}</main>

      {/* Footer */}
      <footer className="border-t border-gray-800 mt-16 py-10 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <div className="font-black text-xl text-yellow-400 mb-1">Africa<span className="text-white">Hit</span></div>
              <p className="text-gray-500 text-sm">Your #1 destination for African music, videos & news</p>
            </div>
            <div className="text-center md:text-right">
              <p className="text-gray-400 text-sm font-medium">Built by <span className="text-yellow-400">SASTech</span></p>
              <p className="text-gray-500 text-xs">Founded by Akin S. Sokpah · Liberia 🇱🇷</p>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-6 pt-6 text-center text-gray-600 text-xs">
            © {new Date().getFullYear()} AfricaHit by SASTech. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
