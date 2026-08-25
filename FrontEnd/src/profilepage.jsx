import API_BASE from "./api";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { User, Mail, AtSign, Hash, LogOut, ArrowLeft, Shield } from "lucide-react";
import { ClayPageWrapper, PageMotion, getAvatarColor } from "./components";

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch(`${API_BASE}/u/profile`, { credentials: "include" });
        if (!res.ok) throw new Error("Failed to fetch profile");
        const data = await res.json();
        setUser(data);
      } catch (err) {
        console.error(err);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleLogout = async () => {
    try {
      const res = await fetch(`${API_BASE}/u/logout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });
      if (res.ok) navigate("/u/login");
    } catch (err) {
      console.error("Error during logout:", err);
    }
  };

  if (loading) {
    return (
      <ClayPageWrapper>
        <PageMotion className="clay-page-centered w-full max-w-md">
          <div className="clay-card p-8 space-y-4">
            <div className="skeleton w-20 h-20 rounded-full mx-auto" />
            <div className="skeleton h-5 w-3/4 mx-auto" />
            <div className="skeleton h-4 w-1/2 mx-auto" />
            <div className="skeleton h-4 w-2/3 mx-auto" />
          </div>
        </PageMotion>
      </ClayPageWrapper>
    );
  }

  if (!user) {
    return (
      <ClayPageWrapper>
        <PageMotion className="clay-page-centered w-full max-w-md text-center">
          <div className="clay-card p-10">
            <p className="text-text-secondary font-medium mb-4">You are not logged in</p>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/u/login")}
              className="px-6 py-3 rounded-2xl text-white text-sm font-bold cursor-pointer border-none"
              style={{
                fontFamily: "var(--font-display)",
                background: "linear-gradient(135deg, var(--color-violet), #A855F7)",
                boxShadow: "0 4px 20px rgba(124,58,237,0.35)",
              }}
            >
              Go to Login
            </motion.button>
          </div>
        </PageMotion>
      </ClayPageWrapper>
    );
  }

  const infoItems = [
    { icon: User, label: "Full Name", value: user.fullName },
    { icon: Mail, label: "Email", value: user.email },
    { icon: AtSign, label: "Username", value: user.username },
    { icon: Hash, label: "User ID", value: user._id },
  ];

  return (
    <ClayPageWrapper>
      <PageMotion className="clay-page-centered w-full max-w-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 100, damping: 16 }}
          className="relative w-full overflow-hidden"
          style={{
            background: "rgba(255,255,255,0.85)",
            backdropFilter: "blur(24px) saturate(180%)",
            WebkitBackdropFilter: "blur(24px) saturate(180%)",
            borderRadius: "var(--radius-clay)",
            boxShadow: "var(--shadow-clay-xl)",
            border: "1px solid rgba(255,255,255,0.7)",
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

          {/* Header gradient strip */}
          <div
            className="h-28 relative"
            style={{
              background: "linear-gradient(135deg, #667EEA 0%, #764BA2 50%, #F093FB 100%)",
              borderRadius: "var(--radius-clay) var(--radius-clay) 0 0",
            }}
          >
            <div
              className="absolute inset-0"
              style={{
                background: "linear-gradient(180deg, rgba(255,255,255,0.2) 0%, transparent 60%)",
              }}
            />
            {/* Back button */}
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => navigate("/")}
              className="absolute top-4 left-4 w-10 h-10 rounded-2xl flex items-center justify-center cursor-pointer border-none"
              style={{
                background: "rgba(255,255,255,0.2)",
                backdropFilter: "blur(8px)",
                color: "white",
              }}
            >
              <ArrowLeft size={18} />
            </motion.button>
          </div>

          {/* Avatar */}
          <div className="relative z-10 flex flex-col items-center -mt-12">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 14, delay: 0.2 }}
              className={`w-24 h-24 rounded-full flex items-center justify-center text-white text-3xl font-extrabold border-4 border-white ${getAvatarColor(user.fullName)}`}
              style={{
                boxShadow: "0 8px 32px rgba(0,0,0,0.15), inset 0 2px 0 rgba(255,255,255,0.3)",
              }}
            >
              {user.fullName?.charAt(0) || "U"}
            </motion.div>

            <h1
              className="text-xl font-extrabold mt-4 mb-1"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {user.fullName}
            </h1>
            <p className="text-sm text-text-secondary font-medium mb-6">
              @{user.username}
            </p>
          </div>

          {/* Info cards */}
          <div className="relative z-10 px-6 pb-6 space-y-3">
            {infoItems.map(({ icon: Icon, label, value }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.25 + i * 0.08 }}
                className="flex items-center gap-4 p-4 rounded-2xl"
                style={{
                  background: "var(--color-canvas)",
                  boxShadow: "var(--shadow-clay-inset)",
                  border: "1px solid rgba(255,255,255,0.5)",
                }}
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    background: "var(--color-violet-soft)",
                  }}
                >
                  <Icon size={18} style={{ color: "var(--color-violet)" }} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-0.5">
                    {label}
                  </p>
                  <p className="text-sm font-bold text-text-primary truncate">{value}</p>
                </div>
              </motion.div>
            ))}

            {/* Action buttons */}
            <div className="flex gap-3 mt-6">
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate("/u/videos")}
                className="flex-1 flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl text-sm font-bold cursor-pointer border-none text-white"
                style={{
                  fontFamily: "var(--font-display)",
                  background: "linear-gradient(135deg, var(--color-violet), #A855F7)",
                  boxShadow: "0 4px 16px rgba(124,58,237,0.3)",
                }}
              >
                <Shield size={16} />
                My Videos
              </motion.button>

              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={handleLogout}
                className="flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl text-sm font-bold cursor-pointer border-none text-white"
                style={{
                  fontFamily: "var(--font-display)",
                  background: "linear-gradient(135deg, var(--color-accent), #FF6B6B)",
                  boxShadow: "0 4px 16px rgba(255,77,77,0.3)",
                }}
              >
                <LogOut size={16} />
                Logout
              </motion.button>
            </div>
          </div>
        </motion.div>
      </PageMotion>
    </ClayPageWrapper>
  );
}
