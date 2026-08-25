import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import connectDB from "./_lib/db.js";
import { User, Video } from "./_lib/models.js";
import { verifyToken } from "./_lib/auth.js";

const JWT_SECRET = process.env.SECRET_KEY || "omnek";

function getBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      try { resolve(JSON.parse(body)); } catch (e) { resolve({}); }
    });
    req.on("error", reject);
  });
}

function setCookie(res, name, value, maxAge) {
  res.setHeader("Set-Cookie", name + "=" + value + "; HttpOnly; Secure; SameSite=None; Path=/; Max-Age=" + (maxAge || 3600000));
}
function clearCookie(res, name) {
  res.setHeader("Set-Cookie", name + "=; HttpOnly; Secure; SameSite=None; Path=/; Max-Age=0");
}
function cors(res) {
  res.setHeader("Access-Control-Allow-Origin", process.env.FRONTEND_URL || "*");
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type,Authorization");
}

export default async function handler(req, res) {
  cors(res);
  if (req.method === "OPTIONS") return res.status(200).end();
  try { await connectDB(); } catch (err) { return res.status(500).json({ message: "Database connection failed" }); }
  const url = new URL(req.url, "http://localhost");
  const slug = url.pathname.replace(/^\/api\/?/, "").replace(/\/$/, "").split("/").filter(Boolean);
  try {
    if (slug.length === 0) { const user = verifyToken(req); const videos = await Video.find().sort({ createdAt: -1 }).populate("uploader", "fullName username email"); return res.status(200).json({ success: true, message: "Welcome to OMNEK", data: { videos, user: user || null } }); }
    if (slug[0] === "health") return res.status(200).json({ status: "ok" });
    if (slug[0] === "u" && slug[1] === "signup" && req.method === "POST") { const b = await getBody(req); if (!b.fullName || !b.email || !b.password || !b.username) return res.status(400).json({ message: "All fields are required" }); const ex = await User.findOne({ $or: [{ email: b.email }, { username: b.username }] }); if (ex) return res.status(400).json({ message: "User Already Exists!!" }); await User.create({ fullName: b.fullName, email: b.email, password: await bcrypt.hash(b.password, 10), username: b.username }); return res.status(201).json({ message: "User Created Successfully!!" }); }
    if (slug[0] === "u" && slug[1] === "login" && req.method === "POST") { const b = await getBody(req); const u = await User.findOne({ $or: [{ email: (b.email || "").toLowerCase() }, { username: (b.username || "").toLowerCase() }] }); if (!u || !(await bcrypt.compare(b.password, u.password))) return res.status(401).json({ message: "Invalid Credentials!!" }); const token = jwt.sign({ id: u._id, email: u.email, fullName: u.fullName, username: u.username }, JWT_SECRET, { expiresIn: "1d" }); setCookie(res, "token", token, 3600000); return res.status(200).json({ message: "Login Successful!!", token }); }
    if (slug[0] === "u" && slug[1] === "logout" && req.method === "POST") { clearCookie(res, "token"); return res.status(200).json({ message: "User LoggedOut Successfully!!" }); }
    if (slug[0] === "u" && slug[1] === "profile" && req.method === "GET") { const d = verifyToken(req); if (!d) return res.status(401).json({ message: "Not authenticated" }); const u = await User.findById(d.id).populate("subscribers", "fullName username").populate("subscriptions", "fullName username"); if (!u) return res.status(404).json({ message: "User not found" }); const vids = await Video.find({ uploader: d.id }).sort({ createdAt: -1 }); return res.json({ _id: u._id, fullName: u.fullName, username: u.username, email: u.email, subscribers: u.subscribers, subscriptions: u.subscriptions, uploadedVideos: vids }); }
    if (slug[0] === "u" && slug[1] === "videos" && req.method === "GET") { const d = verifyToken(req); if (!d) return res.status(401).json({ message: "Not authenticated" }); const vids = await Video.find({ uploader: d.id }).lean().populate("uploader", "fullName"); return res.json({ videos: vids }); }
    if (slug[0] === "video" && slug[1] === "metaData" && req.method === "POST") { const d = verifyToken(req); if (!d) return res.status(401).json({ message: "Not authenticated!" }); const b = await getBody(req); if (!b.title || !b.videoURL || !b.videoPublicId) return res.status(400).json({ message: "Title, videoURL and videoPublicId are required" }); const nv = await Video.create({ title: b.title, description: b.description, category: b.category, videoURL: b.videoURL, videoPublicId: b.videoPublicId, thumbnailURL: b.thumbnailURL || null, thumbnailPublicId: b.thumbnailPublicId || null, uploader: d.id }); return res.status(201).json({ message: "Video metadata saved successfully", video: nv }); }
    if (slug[0] === "video" && slug.length === 2 && req.method === "GET" && slug[1] !== "metaData") { const vid = slug[1]; const d = verifyToken(req); const ch = req.headers.cookie || ""; const vk = "viewed_" + vid; const viewed = ch.includes(vk); let v; if (viewed) { v = await Video.findById(vid).populate("uploader", "fullName subscribers username"); } else { v = await Video.findByIdAndUpdate(vid, { $inc: { views: 1 } }, { new: true }).populate("uploader", "fullName subscribers username"); res.setHeader("Set-Cookie", vk + "=1; Path=/; Max-Age=21600; SameSite=None; Secure"); } if (!v) return res.status(404).json({ message: "Video not found" }); const up = v.uploader; let sub = false; if (d) sub = up && up.subscribers ? up.subscribers.some(function(id) { return id.toString() === d.id; }) : false; return res.json({ video: Object.assign({}, v.toObject(), { uploader: Object.assign({}, up.toObject(), { subscribers: up.subscribers.length }), isSubscribed: sub }) }); }
    if (slug[0] === "video" && slug.length === 2 && req.method === "DELETE") { const d = verifyToken(req); if (!d) return res.status(401).json({ message: "Not authenticated" }); const v = await Video.findById(slug[1]); if (!v) return res.status(404).json({ message: "Video not found" }); if (v.uploader.toString() !== d.id) return res.status(403).json({ message: "Not authorized" }); await Video.findByIdAndDelete(slug[1]); return res.json({ message: "Video Deleted Successfully!!" }); }
    if (slug[0] === "video" && slug.length === 3 && slug[2] === "like" && req.method === "POST") { const d = verifyToken(req); if (!d) return res.status(401).json({ message: "Not authenticated" }); const v = await Video.findById(slug[1]); if (!v) return res.status(404).json({ message: "Video not found" }); v.dislikes = v.dislikes.filter(function(u) { return u.toString() !== d.id; }); if (!v.likes.includes(d.id)) v.likes.push(d.id); await v.save(); return res.json({ message: "Video liked", likes: v.likes, dislikes: v.dislikes }); }
    if (slug[0] === "video" && slug.length === 3 && slug[2] === "dislike" && req.method === "POST") { const d = verifyToken(req); if (!d) return res.status(401).json({ message: "Not authenticated" }); const v = await Video.findById(slug[1]); if (!v) return res.status(404).json({ message: "Video not found" }); v.likes = v.likes.filter(function(u) { return u.toString() !== d.id; }); if (!v.dislikes.includes(d.id)) v.dislikes.push(d.id); await v.save(); return res.json({ message: "Video disliked", likes: v.likes, dislikes: v.dislikes }); }
    if (slug[0] === "video" && slug.length === 3 && slug[2] === "subscribe" && req.method === "POST") { const d = verifyToken(req); if (!d) return res.status(401).json({ message: "Not authenticated" }); const cid = slug[1]; const uid = d.id; if (cid === uid) return res.status(400).json({ message: "You cannot subscribe to yourself" }); const ch = await User.findById(cid); const cu = await User.findById(uid); if (!ch || !cu) return res.status(404).json({ message: "User not found" }); const sub = ch.subscribers.includes(uid); if (sub) { ch.subscribers.pull(uid); cu.subscriptions.pull(cid); } else { ch.subscribers.push(uid); cu.subscrip
tions.push(cid); } await ch.save(); await cu.save(); return res.status(200).json({ message: sub ? "Unsubscribed" : "Subscribed", subscribed: !sub, channelSubscribers: ch.subscribers.length }); }
    return res.status(404).json({ message: "Route not found" });
  } catch (err) { console.error("API Error:", err); return res.status(500).json({ message: "Internal Server Error" }); }
}
