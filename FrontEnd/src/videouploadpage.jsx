import API_BASE from "./api";
import { useState, useRef } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Upload,
  Film,
  Image as ImageIcon,
  FileText,
  Tag,
  ArrowRight,
  CheckCircle,
} from "lucide-react";
import { ClayPageWrapper, PageMotion, FloatingBlob } from "./components";

export default function VideoUploadPage() {
  const [video, setVideo] = useState(null);
  const [thumbnail, setThumbnail] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const navigate = useNavigate();

  const videoInputRef = useRef(null);
  const thumbInputRef = useRef(null);

  const handleVideoChange = (e) => setVideo(e.target.files[0]);
  const handleThumbnailChange = (e) => setThumbnail(e.target.files[0]);

  const handleUpload = async () => {
    if (!title || !video) {
      alert("Title and video are required!");
      return;
    }

    setLoading(true);
    setProgress(0);

    try {
      const videoForm = new FormData();
      videoForm.append("file", video);
      videoForm.append("upload_preset", "uploads");
      videoForm.append("folder", "omnek/videos");

      const videoRes = await axios.post(
        "https://api.cloudinary.com/v1_1/dv4hrlvk8/video/upload",
        videoForm,
        {
          onUploadProgress: (e) => {
            setProgress(Math.round((e.loaded * 100) / e.total));
          },
        }
      );

      let thumbRes = null;
      if (thumbnail) {
        const thumbForm = new FormData();
        thumbForm.append("file", thumbnail);
        thumbForm.append("upload_preset", "uploads");
        thumbForm.append("folder", "omnek/thumbnails");
        thumbRes = await axios.post(
          "https://api.cloudinary.com/v1_1/dv4hrlvk8/image/upload",
          thumbForm
        );
      }

      await axios.post(
        `${API_BASE}/video/metaData`,
        {
          title,
          description,
          category,
          videoURL: videoRes.data.secure_url,
          videoPublicId: videoRes.data.public_id,
          thumbnailURL: thumbRes?.data?.secure_url || null,
          thumbnailPublicId: thumbRes?.data?.public_id || null,
        },
        { withCredentials: true }
      );

      setTitle("");
      setDescription("");
      setCategory("");
      setVideo(null);
      setThumbnail(null);
      if (videoInputRef.current) videoInputRef.current.value = "";
      if (thumbInputRef.current) thumbInputRef.current.value = "";
      navigate("/");
    } catch (err) {
      console.error("Upload error:", err);
      alert("❌ Upload failed.");
    } finally {
      setLoading(false);
      setProgress(0);
    }
  };

  return (
    <ClayPageWrapper className="!items-start !pt-6">
      <FloatingBlob className="top-[5%] left-[-60px]" size={200} color="linear-gradient(135deg, rgba(6,182,212,0.35), rgba(59,130,246,0.15))" delay={0} />
      <FloatingBlob className="bottom-[10%] right-[-80px]" size={180} color="linear-gradient(135deg, rgba(124,58,237,0.3), rgba(168,85,247,0.15))" delay={2} />

      <PageMotion className="w-full max-w-xl mx-auto px-4 relative z-10 pb-12">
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

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 100, damping: 16 }}
          className="relative overflow-hidden"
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
                background: "linear-gradient(135deg, #06B6D4, #0891B2)",
                boxShadow: "0 8px 32px rgba(6,182,212,0.35), inset 0 1px 0 rgba(255,255,255,0.3)",
              }}
            >
              <Upload size={28} className="text-white" />
            </motion.div>

            <h1
              className="text-2xl font-extrabold text-center mb-2"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Upload Video
            </h1>
            <p className="text-sm text-text-secondary text-center mb-8 font-medium">
              Share your content with the world
            </p>

            <div className="space-y-5">
              {/* Title */}
              <div>
                <label className="clay-label">Title</label>
                <div className="relative">
                  <FileText size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Give your video a title"
                    className="clay-input pl-12"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="clay-label">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your video..."
                  rows={4}
                  className="clay-input resize-none"
                />
              </div>

              {/* Category */}
              <div>
                <label className="clay-label">Category</label>
                <div className="relative">
                  <Tag size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="e.g. Gaming, Music, Education"
                    className="clay-input pl-12"
                  />
                </div>
              </div>

              {/* Video file */}
              <div>
                <label className="clay-label">Video File</label>
                <motion.div
                  whileTap={{ scale: 0.98 }}
                  onClick={() => videoInputRef.current?.click()}
                  className="flex items-center gap-3 p-4 rounded-2xl cursor-pointer transition-all"
                  style={{
                    background: video ? "rgba(124,58,237,0.06)" : "var(--color-canvas)",
                    boxShadow: "var(--shadow-clay-inset)",
                    border: video
                      ? "2px dashed rgba(124,58,237,0.3)"
                      : "2px dashed rgba(255,255,255,0.5)",
                  }}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: "var(--color-violet-soft)" }}
                  >
                    <Film size={18} style={{ color: "var(--color-violet)" }} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-text-primary truncate">
                      {video ? video.name : "Select video file"}
                    </p>
                    <p className="text-xs text-text-muted font-medium">
                      {video ? `${(video.size / (1024 * 1024)).toFixed(1)} MB` : "MP4, MOV, AVI — max 500MB"}
                    </p>
                  </div>
                  {video && <CheckCircle size={18} className="text-[#10B981] shrink-0" />}
                </motion.div>
                <input
                  ref={videoInputRef}
                  type="file"
                  accept="video/*"
                  onChange={handleVideoChange}
                  className="hidden"
                />
              </div>

              {/* Thumbnail file */}
              <div>
                <label className="clay-label">Thumbnail (optional)</label>
                <motion.div
                  whileTap={{ scale: 0.98 }}
                  onClick={() => thumbInputRef.current?.click()}
                  className="flex items-center gap-3 p-4 rounded-2xl cursor-pointer transition-all"
                  style={{
                    background: thumbnail ? "rgba(124,58,237,0.06)" : "var(--color-canvas)",
                    boxShadow: "var(--shadow-clay-inset)",
                    border: thumbnail
                      ? "2px dashed rgba(124,58,237,0.3)"
                      : "2px dashed rgba(255,255,255,0.5)",
                  }}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: "var(--color-accent-soft)" }}
                  >
                    <ImageIcon size={18} style={{ color: "var(--color-accent)" }} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-text-primary truncate">
                      {thumbnail ? thumbnail.name : "Select thumbnail image"}
                    </p>
                    <p className="text-xs text-text-muted font-medium">
                      {thumbnail ? `${(thumbnail.size / (1024 * 1024)).toFixed(1)} MB` : "JPG, PNG — 16:9 ratio recommended"}
                    </p>
                  </div>
                  {thumbnail && <CheckCircle size={18} className="text-[#10B981] shrink-0" />}
                </motion.div>
                <input
                  ref={thumbInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleThumbnailChange}
                  className="hidden"
                />
              </div>

              {/* Progress bar */}
              {loading && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="space-y-2"
                >
                  <div
                    className="w-full h-3 rounded-full overflow-hidden"
                    style={{
                      background: "var(--color-canvas)",
                      boxShadow: "var(--shadow-clay-inset)",
                    }}
                  >
                    <motion.div
                      className="h-full rounded-full"
                      style={{
                        background: "linear-gradient(90deg, #06B6D4, #0891B2, #22D3EE)",
                      }}
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                  <p className="text-xs font-bold text-text-secondary text-center">
                    Uploading… {progress}%
                  </p>
                </motion.div>
              )}

              {/* Upload button */}
              <motion.button
                onClick={handleUpload}
                disabled={loading}
                whileTap={{ scale: 0.95 }}
                whileHover={{ scale: 1.01 }}
                className="w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl text-white text-sm font-bold cursor-pointer border-none disabled:opacity-50 disabled:cursor-not-allowed"
                style={{
                  fontFamily: "var(--font-display)",
                  background: "linear-gradient(135deg, #06B6D4, #0891B2)",
                  boxShadow: "0 4px 20px rgba(6,182,212,0.35), inset 0 1px 0 rgba(255,255,255,0.2)",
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
                    Upload Video
                    <ArrowRight size={16} />
                  </>
                )}
              </motion.button>
            </div>
          </div>
        </motion.div>
      </PageMotion>
    </ClayPageWrapper>
  );
}
