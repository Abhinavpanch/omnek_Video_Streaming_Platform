import API_BASE from "./api";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Mail, Lock, User, AtSign, UserPlus, ArrowRight, Eye, EyeOff } from "lucide-react";
import { ClayPageWrapper, PageMotion } from "./components";

export default function SignupPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const res = await fetch(`${API_BASE}/u/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, password, username }),
        credentials: "include",
      });

      const data = await res.json();
      if (res.ok) {
        setMessage("✅ Signup Successful! Redirecting to login…");
        setTimeout(() => navigate("/u/login"), 800);
        setFullName("");
        setEmail("");
        setPassword("");
        setUsername("");
      } else {
        setMessage(`❌ ${data.message}`);
      }
    } catch (err) {
      console.error("Error:", err);
      setMessage("⚠️ Something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ClayPageWrapper>
      <PageMotion className="clay-page-centered w-full max-w-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 100, damping: 16 }}
          className="relative w-full"
          style={{
            background: "rgba(255,255,255,0.85)",
            backdropFilter: "blur(24px) saturate(180%)",
            WebkitBackdropFilter: "blur(24px) saturate(180%)",
            borderRadius: "var(--radius-clay)",
            boxShadow: "var(--shadow-clay-xl)",
            border: "1px solid rgba(255,255,255,0.7)",
            padding: "40px 36px",
          }}
        >
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: "linear-gradient(180deg, rgba(255,255,255,0.5) 0%, transparent 40%)",
              borderRadius: "inherit",
            }}
          />

          <div className="relative z-10">
            {/* Icon */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 14, delay: 0.15 }}
              className="w-16 h-16 mx-auto mb-6 rounded-3xl flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg, #10B981, #059669)",
                boxShadow: "0 8px 32px rgba(16,185,129,0.35), inset 0 1px 0 rgba(255,255,255,0.3)",
              }}
            >
              <UserPlus size={28} className="text-white" />
            </motion.div>

            <h1
              className="text-2xl font-extrabold text-center mb-2"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Create Account
            </h1>
            <p className="text-sm text-text-secondary text-center mb-8 font-medium">
              Join the Omnek community today
            </p>

            <form onSubmit={handleSignup} className="space-y-4">
              {/* Full Name */}
              <div>
                <label className="clay-label">Full Name</label>
                <div className="relative">
                  <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    placeholder="John Doe"
                    className="clay-input pl-12"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="clay-label">Email</label>
                <div className="relative">
                  <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="you@example.com"
                    className="clay-input pl-12"
                  />
                </div>
              </div>

              {/* Username */}
              <div>
                <label className="clay-label">Username</label>
                <div className="relative">
                  <AtSign size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    placeholder="johndoe"
                    className="clay-input pl-12"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="clay-label">Password</label>
                <div className="relative">
                  <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="Create a strong password"
                    className="clay-input pl-12 pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary transition-colors bg-transparent border-none cursor-pointer p-0"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <motion.button
                type="submit"
                disabled={loading}
                whileTap={{ scale: 0.95 }}
                whileHover={{ scale: 1.01 }}
                className="w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl text-white text-sm font-bold cursor-pointer border-none disabled:opacity-50 disabled:cursor-not-allowed mt-6"
                style={{
                  fontFamily: "var(--font-display)",
                  background: "linear-gradient(135deg, #10B981, #059669)",
                  boxShadow: "0 4px 20px rgba(16,185,129,0.35), inset 0 1px 0 rgba(255,255,255,0.2)",
                }}
              >
                {loading ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                  />
                ) : (
                  <>
                    Create Account
                    <ArrowRight size={16} />
                  </>
                )}
              </motion.button>
            </form>

            {message && (
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-sm text-center mt-5 font-medium"
              >
                {message}
              </motion.p>
            )}

            <p className="text-sm text-text-secondary text-center mt-7 font-medium">
              Already have an account?{" "}
              <span
                className="font-bold cursor-pointer"
                style={{ color: "var(--color-violet)" }}
                onClick={() => navigate("/u/login")}
              >
                Sign In
              </span>
            </p>
          </div>
        </motion.div>
      </PageMotion>
    </ClayPageWrapper>
  );
}
