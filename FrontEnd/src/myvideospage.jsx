import API_BASE from "./api";
import React, { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useMotionValue, useTransform, useSpring, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Play,
  Eye,
  Film,
  Upload,
  Sparkles,
} from "lucide-react";
import { ClayPageWrapper, PageMotion, FloatingBlob, getAvatarColor } from "./components";

/* ─── 3D Tilt Card ─── */
function TiltCard({ children, className = "", onClick }) {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [8, -8]), { stiffness: 200, damping: 20 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-8, 8]), { stiffness: 200, damping: 20 });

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

export default function MyVideosPage() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleUserVideos = async () => {
      try {
        const res = await fetch(`${API_BASE}/u/videos`, { credentials: "include" });
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const data = await res.json();
        setVideos(data.videos || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    handleUserVideos();
  }, []);

  return (
    <ClayPageWrapper className="!items-start !pt-6">
      <FloatingBlob className="top-[5%] left-[-60px]" size={200} color="linear-gradient(135deg, rgba(245,158,11,0.3), rgba(251,146,60,0.15))" delay={0} />
      <FloatingBlob className="bottom-[15%] right-[-80px]" size={180} color="linear-gradient(135deg, rgba(124,58,237,0.3), rgba(168,85,247,0.15))" delay={2.5} />

      <PageMotion className="w-full max-w-5xl mx-auto px-4 relative z-10 pb-12">
        {/* Back button */}
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 mb-5 px-4 py-2.5 rounded-2xl text-sm font-semibold cursor-pointer border-none"
          style={{
            fontFamily: "var(--font-display)",
            background: "rgba(255,255,255,0.7)",
            backdropFilter: "blur(12px)",
            boxShadow: "var(--shadow-clay)",
            border: "1px solid rgba(255,255,255,0.6)",
            color: "var(--color-text-secondary)",
          }}
        >
          <ArrowLeft size={16} />
          Back
        </motion.button>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-6"
        >
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Film size={20} style={{ color: "var(--color-violet)" }} />
              <h1
                className="text-2xl sm:text-3xl font-extrabold"
                style={{ fontFamily: "var(--font-display)" }}
              >
                My Videos
              </h1>
            </div>
            <p className="text-sm text-text-secondary font-medium">
              {videos.length} video{videos.length !== 1 ? "s" : ""} uploaded
            </p>
          </div>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate("/video/upload")}
            className="flex items-center gap-2 px-5 py-3 rounded-2xl text-white text-sm font-bold cursor-pointer border-none"
            style={{
              fontFamily: "var(--font-display)",
              background: "linear-gradient(135deg, var(--color-violet), #A855F7)",
              boxShadow: "0 4px 16px rgba(124,58,237,0.3), inset 0 1px 0 rgba(255,255,255,0.2)",
            }}
          >
            <Upload size={16} />
            <span className="hidden sm:inline">Upload New</span>
          </motion.button>
        </motion.div>

        {/* Loading */}
        {loading && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="clay-card overflow-hidden">
                <div className="skeleton w-full" style={{ aspectRatio: "16/9" }} />
                <div className="p-4 space-y-2.5">
                  <div className="skeleton h-4 w-3/4" />
                  <div className="skeleton h-3.5 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="clay-card p-10 text-center">
            <p className="text-accent font-bold">Error: {error}</p>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && videos.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="clay-card text-center py-16 px-8"
          >
            <div
              className="w-20 h-20 mx-auto mb-5 rounded-full flex items-center justify-center"
              style={{
                background: "var(--color-violet-soft)",
                boxShadow: "var(--shadow-clay-inset)",
              }}
            >
              <Sparkles size={32} style={{ color: "var(--color-violet)" }} />
            </div>
            <h3 className="font-bold text-lg text-text-primary mb-2">No videos yet</h3>
            <p className="text-sm text-text-secondary max-w-sm mx-auto mb-6">
              Start sharing your creativity with the world.
            </p>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/video/upload")}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-white text-sm font-bold cursor-pointer border-none"
              style={{
                fontFamily: "var(--font-display)",
                background: "linear-gradient(135deg, var(--color-violet), #A855F7)",
                boxShadow: "0 4px 16px rgba(124,58,237,0.3)",
              }}
            >
              <Upload size={16} />
              Upload Your First Video
            </motion.button>
          </motion.div>
        )}

        {/* Video Grid */}
        {!loading && !error && videos.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {videos.map((video) => (
                <TiltCard
                  key={video._id}
                  className="clay-card overflow-hidden cursor-pointer"
                  onClick={() => navigate(`/video/${video._id}`)}
                >
                  {/* Thumbnail */}
                  <div className="relative overflow-hidden group">
                    <img
                      src={
                        video.thumbnailURL ||
                        "https://via.placeholder.com/400x225?text=No+Thumbnail"
                      }
                      alt={video.title}
                      className="w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      style={{ aspectRatio: "16/9" }}
                      loading="lazy"
                    />
                    {/* Play overlay */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <motion.div
                        whileHover={{ scale: 1.1 }}
                        className="w-14 h-14 rounded-full flex items-center justify-center"
                        style={{
                          background: "rgba(124,58,237,0.9)",
                          boxShadow: "0 8px 32px rgba(124,58,237,0.45)",
                          backdropFilter: "blur(8px)",
                        }}
                      >
                        <Play size={24} className="text-white ml-1" fill="white" />
                      </motion.div>
                    </div>
                    {/* Duration */}
                    <div
                      className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-xl text-xs font-bold text-white"
                      style={{
                        background: "rgba(0,0,0,0.7)",
                        backdropFilter: "blur(8px)",
                      }}
                    >
                      {video.duration || "00:00"}
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="flex gap-3 p-4">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0 ${getAvatarColor(video.uploader?.fullName)}`}
                      style={{
                        boxShadow: "0 3px 10px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.2)",
                      }}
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
        )}
      </PageMotion>
    </ClayPageWrapper>
  );
}
