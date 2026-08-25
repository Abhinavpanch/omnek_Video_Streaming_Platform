import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.SECRET_KEY || "omnek";

export function verifyToken(req) {
  const cookieHeader = req.headers.get("cookie") || "";
  const cookies = Object.fromEntries(
    cookieHeader.split(";").map((c) => {
      const [key, ...val] = c.split("=");
      return [key.trim(), val.join("=").trim()];
    })
  );

  const token =
    cookies.token ||
    req.headers.get("authorization")?.split(" ")[1];

  if (!token) return null;

  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}
