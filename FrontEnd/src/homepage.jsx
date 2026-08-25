import API_BASE from "./api";
import React, { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useMotionValue, useTransform, useSpring } from "framer-motion";
import {
  Search,
  Menu,
  LogOut,
  User,
  Upload,
  Film,
  Play,
  Eye,
  Sparkles,
  X,
} from "lucide-react";
import { FloatingBlob, SkeletonCard, getAvatarColor } from "./components";

/* ─── 3D Tilt Card ─── */
function TiltCard({ children, className = "", onClick }) {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [8, -8]), {
    stiffness: 200,
    damping: 20,
  });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-8, 8]), {
    stiffness: 200,
    damping: 20,
  });

  const handleMouseMove = useCallback((e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  }, [x, y]);

  const handleMouseLeave = useCallback(() => { x.set(0); y.set(0); }, [x, y]);

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      whileHover={{ y: -8, transition: { type: "spring", stiffness: 300, damping: 20 } }}
      whileTap={{ scale: 0.97 }}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 120, damping: 14 }}
    >
      {children}
    </motion.div>
  );
}

/* ─── NavButton ─── */
function NavButton({ onClick, tooltip, children }) {
  return (
    <motion.button
      whileTap={{ scale: 0.88 }}
      onClick={onClick}
      title={tooltip}
      className="flex items-center justify-center w-10 h-10 rounded-2xl cursor-pointer border-none"
      style={{
        background: "var(--color-canvas)",
        boxShadow: "var(--shadow-clay-inset)",
        border: "1px solid rgba(255,255,255,0.5)",
        color: "var(--color-text-secondary)",
        fontFamily: "var(--font-display)",
      }}
    >
      {children}
    </motion.button>
  );
}

/* ─── PAGE ─── */
export default function HomePage() {
  const navigate = useNavigate();
  const [videos, setVideos] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        const res = await fetch(`${API_BASE}/`, { credentials: "include" });
        const data = await res.json();
        if (res.ok) {
          setVideos(data.data.videos);
          setUser(data.data.user);
        }
      } catch (err) {
        console.error("Error fetching videos:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchVideos();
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

  const categories = [
    "All",
    ...Array.from(new Set(videos.map((v) => v.category || "General"))).slice(0, 8),
  ];

  const filteredVideos = videos.filter((video) => {
    const matchesSearch =
      video.title.toLowerCase().includes(searchText.toLowerCase()) ||
      video.category.toLowerCase().includes(searchText.toLowerCase()) ||
      video.uploader?.fullName?.toLowerCase().includes(searchText.toLowerCase());
    const matchesCategory =
      activeCategory === "All" || (video.category || "General") === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="relative min-h-screen overflow-hidden" style={{ background: "var(--color-canvas)" }}>
      {/* Floating 3D Decorative Blobs */}
      <FloatingBlob className="top-[-60px] left-[-80px]" size={260} color="linear-gradient(135deg, rgba(124,58,237,0.4), rgba(168,85,247,0.2))" delay={0} />
      <FloatingBlob className="top-[200px] right-[-100px]" size={200} color="linear-gradient(135deg, rgba(255,77,77,0.35), rgba(251,146,60,0.2))" delay={2} />
      <FloatingBlob className="bottom-[100px] left-[30%]" size={160} color="linear-gradient(135deg, rgba(6,182,212,0.3), rgba(59,130,246,0.15))" delay={4} />

      <div className="relative z-10 mx-auto px-4 sm:px-6 lg:px-8 pb-16" style={{ maxWidth: 1280 }}>
        {/* ═══ CLAY NAVBAR ═══ */}
        <motion.nav
          initial={{ y: -30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 100, damping: 16 }}
          className="sticky top-4 z-50 mx-auto flex items-center gap-4 px-5 py-3.5"
          style={{
            maxWidth: 1180,
            background: "rgba(255,255,255,0.82)",
            backdropFilter: "blur(18px) saturate(180%)",
            WebkitBackdropFilter: "blur(18px) saturate(180%)",
            borderRadius: "var(--radius-clay)",
            boxShadow: "var(--shadow-clay-nav)",
            border: "1px solid rgba(255,255,255,0.75)",
          }}
        >
          {/* Left */}
          <div className="flex items-center gap-3 shrink-0">
            <motion.button
              whileTap={{ scale: 0.9 }}
              className="flex items-center justify-center w-10 h-10 rounded-2xl"
              style={{
                background: "var(--color-canvas)",
                boxShadow: "var(--shadow-clay-inset)",
                border: "1px solid rgba(255,255,255,0.6)",
              }}
              aria-label="Menu"
            >
              <Menu size={18} strokeWidth={2.5} className="text-text-primary" />
            </motion.button>

            <div className="flex items-center gap-2.5 cursor-pointer select-none" onClick={() => navigate("/")}>
              <div
                className="w-10 h-10 rounded-2xl flex items-center justify-center font-extrabold text-white text-sm"
                style={{
                  background: "linear-gradient(135deg, var(--color-accent), #FF6B6B)",
                  boxShadow: "0 4px 14px rgba(255,77,77,0.35)",
                }}
              >
                OM
              </div>
              <span className="font-extrabold text-base tracking-tight hidden sm:inline">OMNEK</span>
            </div>
          </div>

          {/* Center: Search */}
          <div className="flex-1 flex justify-center max-w-xl mx-4">
            <motion.div
              className="flex items-center w-full gap-2 px-4"
              animate={{
                boxShadow: searchFocused
                  ? "inset 0 2px 8px rgba(124,58,237,0.12), 0 0 0 3px rgba(124,58,237,0.15)"
                  : "var(--shadow-clay-inset)",
              }}
              transition={{ duration: 0.3 }}
              style={{
                background: "var(--color-canvas)",
                borderRadius: "var(--radius-pill)",
                border: searchFocused
                  ? "1.5px solid rgba(124,58,237,0.25)"
                  : "1.5px solid rgba(255,255,255,0.5)",
              }}
            >
              <Search size={18} className="text-text-muted shrink-0" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                placeholder="Search videos, creators, categories…"
                className="flex-1 bg-transparent border-none outline-none py-3 text-sm font-medium placeholder:text-text-muted"
                style={{ fontFamily: "var(--font-display)" }}
              />
              {searchText && (
                <motion.button
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  whileTap={{ scale: 0.85 }}
                  onClick={() => setSearchText("")}
                  className="w-6 h-6 rounded-full flex items-center justify-center bg-text-primary/10 hover:bg-text-primary/20 transition-colors cursor-pointer border-none"
                >
                  <X size={13} />
                </motion.button>
              )}
            </motion.div>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2 shrink-0">
            {user ? (
              <>
                <span className="text-sm font-medium text-text-secondary hidden lg:inline mr-1 truncate max-w-[140px]">
                  {user.fullName}
                </span>
                <NavButton onClick={() => navigate("/video/upload")} tooltip="Upload">
                  <Upload size={17} />
                </NavButton>
                <NavButton onClick={() => navigate("/u/videos")} tooltip="My Videos">
                  <Film size={17} />
                </NavButton>
                <NavButton onClick={() => navigate("/u/profile")} tooltip="Profile">
                  <User size={17} />
                </NavButton>
                <motion.button
                  whileTap={{ scale: 0.92 }}
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-white text-sm font-semibold cursor-pointer border-none"
                  style={{
                    background: "linear-gradient(135deg, var(--color-accent), #FF6B6B)",
                    boxShadow: "0 4px 14px rgba(255,77,77,0.3)",
                    fontFamily: "var(--font-display)",
                  }}
                >
                  <LogOut size={15} />
                  <span className="hidden sm:inline">Logout</span>
                </motion.button>
              </>
            ) : (
              <motion.button
                whileTap={{ scale: 0.92 }}
                onClick={() => navigate("/u/login")}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-2xl text-white text-sm font-semibold cursor-pointer border-none"
                style={{
                  background: "linear-gradient(135deg, var(--color-violet), #A855F7)",
                  boxShadow: "0 4px 14px rgba(124,58,237,0.3)",
                  fontFamily: "var(--font-display)",
                }}
              >
                <User size={15} />
                Login
              </motion.button>
            )}
          </div>
        </motion.nav>

        {/* ═══ HERO HEADER ═══ */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, type: "spring", stiffness: 80, damping: 16 }}
          className="relative mt-6 overflow-hidden"
          style={{
            borderRadius: "var(--radius-clay)",
            boxShadow: "var(--shadow-clay-xl)",
            border: "1px solid rgba(255,255,255,0.65)",
          }}
        >
          <div
            className="absolute inset-0"
            style={{ background: "linear-gradient(135deg, #667EEA 0%, #764BA2 40%, #F093FB 100%)" }}
          />
          <div
            className="absolute inset-0"
            style={{
              background: "linear-gradient(180deg, rgba(255,255,255,0.25) 0%, transparent 50%)",
              borderRadius: "inherit",
            }}
          />
          <motion.div
            className="absolute -top-6 -right-6 w-32 h-32 rounded-full"
            style={{ background: "rgba(255,255,255,0.12)", backdropFilter: "blur(4px)" }}
            animate={{ y: [0, -10, 0], rotate: [0, 5, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute bottom-4 right-16 w-16 h-16 rounded-2xl"
            style={{ background: "rgba(255,255,255,0.1)", transform: "rotate(20deg)" }}
            animate={{ y: [0, 8, 0], rotate: [20, 25, 20] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          />
          <div className="relative z-10 px-8 py-10 sm:px-12 sm:py-14">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles size={20} className="text-white/80" />
              <span className="text-white/70 text-sm font-semibold uppercase tracking-widest">Curated for you</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-tight mb-3" style={{ fontFamily: "var(--font-display)" }}>
              Recommended Videos
            </h1>
            <p className="text-white/75 text-base sm:text-lg max-w-xl leading-relaxed">
              Explore trending content, creator uploads, and the latest from your community.
            </p>
          </div>
        </motion.section>

        {/* ═══ CATEGORY STRIP ═══ */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="flex flex-wrap gap-2.5 mt-6 mb-8"
        >
          {categories.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <motion.button
                key={cat}
                whileTap={{ scale: 0.93 }}
                onClick={() => setActiveCategory(cat)}
                className="relative px-5 py-2.5 rounded-full text-sm font-semibold cursor-pointer border-none"
                style={{
                  fontFamily: "var(--font-display)",
                  background: isActive
                    ? "linear-gradient(135deg, var(--color-violet), #A855F7)"
                    : "var(--color-surface)",
                  color: isActive ? "#fff" : "var(--color-text-secondary)",
                  boxShadow: isActive
                    ? "0 4px 16px rgba(124,58,237,0.3), inset 0 1px 0 rgba(255,255,255,0.2)"
                    : "var(--shadow-clay)",
                  border: isActive ? "none" : "1px solid rgba(255,255,255,0.6)",
                }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
              >
                {cat}
              </motion.button>
            );
          })}
        </motion.div>

        {/* ═══ VIDEO GRID ═══ */}
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : filteredVideos.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <AnimatePresence mode="popLayout">
              {filteredVideos.map((video) => (
                <TiltCard
                  key={video._id}
                  className="clay-card overflow-hidden cursor-pointer"
                  onClick={() => navigate(`/video/${video._id}`)}
                >
                  <div className="relative overflow-hidden group">
                    <img
                      src={video.thumbnailURL || "https://via.placeholder.com/400x225?text=No+Thumbnail"}
                      alt={video.title}
                      className="w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      style={{ aspectRatio: "16/9" }}
                      loading="lazy"
                    />
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <motion.div
                        whileHover={{ scale: 1.1 }}
                        className="w-14 h-14 rounded-full flex items-center justify-center"
                        style={{
                          background: "rgba(255,77,77,0.9)",
                          boxShadow: "0 8px 32px rgba(255,77,77,0.45)",
                          backdropFilter: "blur(8px)",
                        }}
                      >
                        <Play size={24} className="text-white ml-1" fill="white" />
                      </motion.div>
                    </div>
                    <div
                      className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-xl text-xs font-bold text-white"
                      style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }}
                    >
                      {video.duration || "00:00"}
                    </div>
                  </div>
                  <div className="flex gap-3 p-4">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0 ${getAvatarColor(video.uploader?.fullName)}`}
                      style={{ boxShadow: "0 3px 10px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.2)" }}
                    >
                      {(video.uploader?.fullName || "U").charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3
                        className="font-bold text-sm leading-snug mb-1 line-clamp-2 text-text-primary"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {video.title}
                      </h3>
                      <p className="text-xs text-text-secondary font-medium truncate mb-0.5">
                        {video.uploader?.fullName || "Unknown creator"}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-text-muted font-medium">
                        <span className="flex items-center gap-1">
                          <Eye size={12} />
                          {video.views || 0} views
                        </span>
                        <span>•</span>
                        <span>{video.category || "General"}</span>
                      </div>
                    </div>
                  </div>
                </TiltCard>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="clay-card text-center py-20 px-8"
          >
            <div
              className="w-20 h-20 mx-auto mb-5 rounded-full flex items-center justify-center"
              style={{
                background: "var(--color-accent-soft)",
                boxShadow: "var(--shadow-clay-inset)",
              }}
            >
              <Search size={32} className="text-accent" />
            </div>
            <h3 className="font-bold text-lg text-text-primary mb-2">No videos found</h3>
            <p className="text-sm text-text-secondary max-w-sm mx-auto">
              Try adjusting your search or switching categories to discover new content.
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
