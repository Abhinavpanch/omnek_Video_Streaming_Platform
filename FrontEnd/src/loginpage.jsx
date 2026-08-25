import API_BASE from "./api";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Mail, Lock, LogIn, ArrowRight, Eye, EyeOff } from "lucide-react";
import { ClayPageWrapper, PageMotion, ClayButton, FloatingBlob } from "./components";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const res = await fetch(`${API_BASE}/u/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
        credentials: "include",
      });

      const data = await res.json();
      if (res.ok) {
        setMessage("✅ Login Successful!");
        setTimeout(() => navigate("/"), 400);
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
        {/* ── Card ── */}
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
          {/* Inner light reflection */}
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
                background: "linear-gradient(135deg, var(--color-violet), #A855F7)",
                boxShadow: "0 8px 32px rgba(124,58,237,0.35), inset 0 1px 0 rgba(255,255,255,0.3)",
              }}
            >
              <LogIn size={28} className="text-white" />
            </motion.div>

            {/* Title */}
            <h1
              className="text-2xl font-extrabold text-center mb-2"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Welcome Back
            </h1>
            <p className="text-sm text-text-secondary text-center mb-8 font-medium">
              Sign in to continue to Omnek
            </p>

            {/* Form */}
            <form onSubmit={handleLogin} className="space-y-5">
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
                    placeholder="Enter your password"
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
                className="w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl text-white text-sm font-bold cursor-pointer border-none disabled:opacity-50 disabled:cursor-not-allowed"
                style={{
                  fontFamily: "var(--font-display)",
                  background: "linear-gradient(135deg, var(--color-violet), #A855F7)",
                  boxShadow: "0 4px 20px rgba(124,58,237,0.35), inset 0 1px 0 rgba(255,255,255,0.2)",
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
                    Sign In
                    <ArrowRight size={16} />
                  </>
                )}
              </motion.button>
            </form>

            {/* Message */}
            {message && (
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-sm text-center mt-5 font-medium"
              >
                {message}
              </motion.p>
            )}

            {/* Footer link */}
            <p className="text-sm text-text-secondary text-center mt-7 font-medium">
              Don&apos;t have an account?{" "}
              <span
                className="font-bold cursor-pointer"
                style={{ color: "var(--color-violet)" }}
                onClick={() => navigate("/u/signup")}
              >
                Sign Up
              </span>
            </p>
          </div>
        </motion.div>
      </PageMotion>
    </ClayPageWrapper>
  );
}
