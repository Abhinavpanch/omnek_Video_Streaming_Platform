import { motion } from "framer-motion";

/* ─── Floating 3D Blob — decorative background ─── */
export function FloatingBlob({ className = "", delay = 0, size = 180, color }) {
  return (
    <motion.div
      className={`absolute pointer-events-none ${className}`}
      style={{
        width: size,
        height: size,
        background: color,
        borderRadius: "60% 40% 30% 70% / 60% 30% 70% 40%",
        filter: "blur(60px)",
        opacity: 0.35,
      }}
      animate={{
        y: [0, -20, 0],
        x: [0, 10, -5, 0],
        borderRadius: [
          "60% 40% 30% 70% / 60% 30% 70% 40%",
          "30% 60% 70% 40% / 50% 60% 30% 60%",
          "50% 60% 30% 60% / 30% 40% 70% 50%",
          "60% 40% 30% 70% / 60% 30% 70% 40%",
        ],
      }}
      transition={{
        duration: 8,
        delay,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    />
  );
}

/* ─── Page wrapper with floating blobs ─── */
export function ClayPageWrapper({ children, className = "" }) {
  return (
    <div className={`clay-page ${className}`} style={{ background: "var(--color-canvas)" }}>
      <FloatingBlob
        className="top-[-80px] left-[-100px]"
        size={280}
        color="linear-gradient(135deg, rgba(124,58,237,0.4), rgba(168,85,247,0.2))"
        delay={0}
      />
      <FloatingBlob
        className="bottom-[-60px] right-[-80px]"
        size={220}
        color="linear-gradient(135deg, rgba(255,77,77,0.35), rgba(251,146,60,0.2))"
        delay={2.5}
      />
      <FloatingBlob
        className="top-[40%] right-[-40px]"
        size={140}
        color="linear-gradient(135deg, rgba(6,182,212,0.3), rgba(59,130,246,0.15))"
        delay={4}
      />
      {children}
    </div>
  );
}

/* ─── Page entrance animation wrapper ─── */
export function PageMotion({ children, className = "" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ type: "spring", stiffness: 100, damping: 16 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ─── Clay Button — primary ─── */
export function ClayButton({ children, onClick, type = "button", variant = "primary", className = "", disabled = false }) {
  const gradients = {
    primary: "linear-gradient(135deg, var(--color-violet), #A855F7)",
    danger: "linear-gradient(135deg, var(--color-accent), #FF6B6B)",
    ghost: "var(--color-canvas)",
  };
  const shadows = {
    primary: "0 4px 16px rgba(124,58,237,0.3), inset 0 1px 0 rgba(255,255,255,0.2)",
    danger: "0 4px 16px rgba(255,77,77,0.3), inset 0 1px 0 rgba(255,255,255,0.2)",
    ghost: "var(--shadow-clay-inset)",
  };
  const colors = {
    primary: "#fff",
    danger: "#fff",
    ghost: "var(--color-text-secondary)",
  };

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      whileTap={{ scale: 0.95 }}
      whileHover={{ scale: 1.01 }}
      className={`w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-bold cursor-pointer border-none ${disabled ? "opacity-50 cursor-not-allowed" : ""} ${className}`}
      style={{
        fontFamily: "var(--font-display)",
        background: gradients[variant],
        color: colors[variant],
        boxShadow: shadows[variant],
        border: variant === "ghost" ? "1px solid rgba(255,255,255,0.5)" : "none",
      }}
    >
      {children}
    </motion.button>
  );
}

/* ─── Skeleton loading card ─── */
export function SkeletonCard() {
  return (
    <div className="clay-card overflow-hidden">
      <div className="skeleton w-full" style={{ aspectRatio: "16/9" }} />
      <div className="p-4 flex gap-3">
        <div className="skeleton w-11 h-11 rounded-full shrink-0" />
        <div className="flex-1 space-y-2.5 pt-1">
          <div className="skeleton h-4 w-3/4" />
          <div className="skeleton h-3.5 w-1/2" />
          <div className="skeleton h-3 w-2/5" />
        </div>
      </div>
    </div>
  );
}

/* ─── Avatar colors ─── */
export const AVATAR_COLORS = [
  "bg-accent",
  "bg-violet",
  "bg-[#06B6D4]",
  "bg-[#10B981]",
  "bg-[#F59E0B]",
  "bg-[#EC4899]",
];
export function getAvatarColor(id) {
  return AVATAR_COLORS[id?.charCodeAt(0) % AVATAR_COLORS.length || 0];
}
