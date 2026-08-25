import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Play,
  ThumbsUp,
  ThumbsDown,
  Trash2,
  Eye,
  Tag,
  UserMinus,
  UserPlus,
} from "lucide-react";
import { ClayPageWrapper, PageMotion, FloatingBlob, getAvatarColor } from "./components";

function VideoViewerPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [video, setVideo] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch("http://localhost:9999/u/profile", { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => { if (data) setCurrentUser(data); })
      .catch((err) => console.error("Error fetching current user:", err));
  }, []);

  useEffect(() => {
    async function fetchVideo() {
      try {
        setLoading(true);
        const res = await fetch(`http://localhost:9999/video/${id}`, { credentials: "include" });
        if (!res.ok) throw new Error("Failed to fetch video");
        const data = await res.json();
        setVideo(data.video);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchVideo();
  }, [id]);

  const handleVideoDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this video?")) return;
    try {
      const res = await fetch(`http://localhost:9999/video/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete video");
      alert("Video deleted successfully!");
      navigate("/");
    } catch (err) {
      alert("Error deleting video: " + err.message);
    }
  };

  const handleLikeVideo = async () => {
    if (!currentUser) return alert("Please log in first to like this video.");
    try {
      const res = await fetch(`http://localhost:9999/video/${id}/like`, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to like video");
      const updated = await res.json();
      setVideo((prev) => ({ ...prev, likes: updated.likes, dislikes: updated.dislikes }));
    } catch (err) { console.error(err); }
  };

  const handleDislikeVideo = async () => {
    if (!currentUser) return alert("Please log in first to dislike this video.");
    try {
      const res = await fetch(`http://localhost:9999/video/${id}/dislike`, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to dislike video");
      const updated = await res.json();
      setVideo((prev) => ({ ...prev, likes: updated.likes, dislikes: updated.dislikes }));
    } catch (err) { console.error(err); }
  };

  const handleToggleSubscribe = async () => {
    if (!currentUser) return alert("Please log in first to subscribe.");
    try {
      const res = await fetch(`http://localhost:9999/video/${video.uploader._id}/subscribe`, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to subscribe");
      const updated = await res.json();
      setVideo((prev) => ({
        ...prev,
        uploader: { ...prev.uploader, subscribers: updated.channelSubscribers },
        isSubscribed: updated.subscribed,
      }));
    } catch (err) { console.error("Subscribe error:", err); }
  };

  /* ── Loading ── */
  if (loading) {
    return (
      <ClayPageWrapper className="!items-start !pt-8">
        <PageMotion className="w-full max-w-4xl mx-auto px-4">
          <div className="clay-card overflow-hidden">
            <div className="skeleton w-full" style={{ aspectRatio: "16/9" }} />
            <div className="p-6 space-y-4">
              <div className="skeleton h-6 w-3/4" />
              <div className="skeleton h-4 w-1/2" />
              <div className="skeleton h-20 w-full" />
            </div>
          </div>
        </PageMotion>
      </ClayPageWrapper>
    );
  }

  if (error) return <ClayPageWrapper><PageMotion className="clay-card p-10 text-center text-accent font-bold">Error: {error}</PageMotion></ClayPageWrapper>;
  if (!video) return <ClayPageWrapper><PageMotion className="clay-card p-10 text-center text-text-secondary font-medium">Video not found</PageMotion></ClayPageWrapper>;

  const isOwner = currentUser?._id === video?.uploader?._id;
  const likedCount = video.likes?.length || 0;
  const dislikedCount = video.dislikes?.length || 0;

  return (
    <ClayPageWrapper className="!items-start !pt-6">
      {/* Decorative blobs */}
      <FloatingBlob className="top-[10%] left-[-80px]" size={200} color="linear-gradient(135deg, rgba(124,58,237,0.35), rgba(168,85,247,0.15))" delay={0} />
      <FloatingBlob className="bottom-[20%] right-[-60px]" size={180} color="linear-gradient(135deg, rgba(255,77,77,0.3), rgba(251,146,60,0.15))" delay={3} />

      <PageMotion className="w-full max-w-4xl mx-auto px-4 relative z-10 pb-12">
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

        {/* Video Player Container */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden mb-6"
          style={{
            borderRadius: "var(--radius-clay)",
            boxShadow: "var(--shadow-clay-xl)",
            border: "1px solid rgba(255,255,255,0.6)",
          }}
        >
          <video
            src={video.videoURL}
            controls
            className="w-full block"
            style={{
              maxHeight: 520,
              borderRadius: "var(--radius-clay)",
              background: "#000",
            }}
          />
        </motion.div>

        {/* Info Section */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="relative overflow-hidden"
          style={{
            background: "rgba(255,255,255,0.85)",
            backdropFilter: "blur(24px)",
            borderRadius: "var(--radius-clay)",
            boxShadow: "var(--shadow-clay-lg)",
            border: "1px solid rgba(255,255,255,0.7)",
            padding: "28px 32px",
          }}
        >
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: "linear-gradient(180deg, rgba(255,255,255,0.4) 0%, transparent 40%)",
              borderRadius: "inherit",
            }}
          />

          <div className="relative z-10">
            <h1
              className="text-xl sm:text-2xl font-extrabold mb-4 leading-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {video.title}
            </h1>

            {/* Meta chips */}
            <div className="flex flex-wrap items-center gap-3 mb-5">
              <span
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold"
                style={{
                  background: "var(--color-canvas)",
                  boxShadow: "var(--shadow-clay-inset)",
                  border: "1px solid rgba(255,255,255,0.5)",
                  color: "var(--color-text-secondary)",
                }}
              >
                <Eye size={13} />
                {video.views || 0} views
              </span>
              <span
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold"
                style={{
                  background: "var(--color-violet-soft)",
                  color: "var(--color-violet)",
                  border: "1px solid rgba(124,58,237,0.1)",
                }}
              >
                <Tag size={13} />
                {video.category || "General"}
              </span>
            </div>

            {/* Description */}
            {video.description && (
              <p className="text-sm text-text-secondary leading-relaxed mb-5 whitespace-pre-line">
                {video.description}
              </p>
            )}

            {/* Uploader */}
            {video.uploader && (
              <div
                className="flex items-center gap-3 p-4 rounded-2xl mb-5"
                style={{
                  background: "var(--color-canvas)",
                  boxShadow: "var(--shadow-clay-inset)",
                  border: "1px solid rgba(255,255,255,0.5)",
                }}
              >
                <div
                  className={`w-11 h-11 rounded-full flex items-center justify-center text-white font-bold text-sm ${getAvatarColor(video.uploader.fullName)}`}
                  style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.25)" }}
                >
                  {(video.uploader.fullName || "U").charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold truncate">{video.uploader.fullName}</p>
                  <p className="text-xs text-text-muted font-medium">
                    {video.uploader.subscribers || 0} subscribers
                  </p>
                </div>

                {/* Subscribe button */}
                {!isOwner && currentUser && (
                  <motion.button
                    whileTap={{ scale: 0.93 }}
                    onClick={handleToggleSubscribe}
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer border-none text-white"
                    style={{
                      fontFamily: "var(--font-display)",
                      background: video.isSubscribed
                        ? "linear-gradient(135deg, var(--color-accent), #FF6B6B)"
                        : "linear-gradient(135deg, #10B981, #059669)",
                      boxShadow: video.isSubscribed
                        ? "0 4px 12px rgba(255,77,77,0.3)"
                        : "0 4px 12px rgba(16,185,129,0.3)",
                    }}
                  >
                    {video.isSubscribed ? <UserMinus size={14} /> : <UserPlus size={14} />}
                    {video.isSubscribed ? "Unsubscribe" : "Subscribe"}
                    <span className="opacity-70">({video.uploader.subscribers})</span>
                  </motion.button>
                )}
              </div>
            )}

            {/* Action buttons */}
            <div className="flex flex-wrap items-center gap-3">
              <motion.button
                whileTap={{ scale: 0.93 }}
                onClick={handleLikeVideo}
                className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold cursor-pointer border-none text-white"
                style={{
                  fontFamily: "var(--font-display)",
                  background: "var(--color-canvas)",
                  boxShadow: "var(--shadow-clay-inset)",
                  border: "1px solid rgba(255,255,255,0.5)",
                  color: "var(--color-text-primary)",
                }}
              >
                <ThumbsUp size={16} />
                {likedCount}
              </motion.button>

              <motion.button
                whileTap={{ scale: 0.93 }}
                onClick={handleDislikeVideo}
                className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold cursor-pointer border-none"
                style={{
                  fontFamily: "var(--font-display)",
                  background: "var(--color-canvas)",
                  boxShadow: "var(--shadow-clay-inset)",
                  border: "1px solid rgba(255,255,255,0.5)",
                  color: "var(--color-text-primary)",
                }}
              >
                <ThumbsDown size={16} />
                {dislikedCount}
              </motion.button>

              {isOwner && (
                <motion.button
                  whileTap={{ scale: 0.93 }}
                  onClick={handleVideoDelete}
                  className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold cursor-pointer border-none text-white ml-auto"
                  style={{
                    fontFamily: "var(--font-display)",
                    background: "linear-gradient(135deg, var(--color-accent), #FF6B6B)",
                    boxShadow: "0 4px 14px rgba(255,77,77,0.3)",
                  }}
                >
                  <Trash2 size={16} />
                  Delete
                </motion.button>
              )}
            </div>
          </div>
        </motion.div>
      </PageMotion>
    </ClayPageWrapper>
  );
}

export default VideoViewerPage;
