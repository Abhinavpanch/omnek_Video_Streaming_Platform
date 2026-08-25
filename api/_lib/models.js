import mongoose from "mongoose";

/* ── User Schema ── */
const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  profilePic: { type: String, default: "" },
  subscribers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  subscriptions: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
}, { timestamps: true });

/* ── Video Schema ── */
const videoSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  videoURL: { type: String, required: true },
  videoPublicId: { type: String },
  thumbnailURL: { type: String },
  thumbnailPublicId: { type: String },
  views: { type: Number, default: 0 },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  dislikes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  category: { type: String, required: true },
  uploader: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model("User", userSchema);
const Video = mongoose.models.Video || mongoose.model("Video", videoSchema);

export { User, Video };
