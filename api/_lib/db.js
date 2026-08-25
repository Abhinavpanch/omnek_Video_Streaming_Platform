import mongoose from "mongoose";

let cached = null;

export default async function connectDB() {
  if (cached) return cached;
  cached = await mongoose.connect(process.env.MONGO_URL, {
    serverSelectionTimeoutMS: 5000,
  });
  return cached;
}
