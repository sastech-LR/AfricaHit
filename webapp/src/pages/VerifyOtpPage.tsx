import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { authClient } from "@/lib/auth-client";

export default function VerifyOtpPage() {
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const email = (location.state as { email?: string } | null)?.email ?? "";

  if (!email) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-white mb-4">No email found. Please start over.</p>
          <Link to="/login" className="text-yellow-400 hover:underline">← Go to Sign In</Link>
        </div>
      </div>
    );
  }

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await authClient.signIn.emailOtp({
        email: email.trim(),
        otp: otp.trim(),
      });
      if (result.error) {
        setError(result.error.message || "Invalid verification code");
      } else {
        navigate("/");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center font-black text-black text-2xl mx-auto mb-4">AH</div>
          <h1 className="text-3xl font-black text-white">Africa<span className="text-yellow-400">Hit</span></h1>
          <p className="text-gray-400 mt-2">Check your email for the code</p>
        </div>

        <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800">
          <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 mb-6 text-center">
            <p className="text-yellow-400 text-sm">Code sent to</p>
            <p className="text-white font-semibold">{email}</p>
          </div>

          <form onSubmit={handleVerify} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Verification Code</label>
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="Enter 6-digit code"
                required
                maxLength={8}
                className="w-full bg-black border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-yellow-400 transition-colors text-center text-xl tracking-widest font-mono"
              />
            </div>

            {error ? <p className="text-red-400 text-sm bg-red-400/10 rounded-lg px-3 py-2">{error}</p> : null}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-yellow-400 text-black font-bold py-3 rounded-xl hover:bg-yellow-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Verifying..." : "Verify & Sign In"}
            </button>
          </form>

          <div className="text-center mt-4">
            <Link to="/login" className="text-gray-500 text-sm hover:text-gray-300">← Use different email</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
