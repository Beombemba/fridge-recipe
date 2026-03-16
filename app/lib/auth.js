import { kv } from "@vercel/kv";
import { cookies } from "next/headers";

// Simple hash function (not crypto-grade, but fine for this scale)
export function simpleHash(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  // Make it longer and more unique
  const h1 = Math.abs(hash).toString(36);
  let hash2 = 5381;
  for (let i = 0; i < str.length; i++) {
    hash2 = (hash2 * 33) ^ str.charCodeAt(i);
  }
  const h2 = Math.abs(hash2).toString(36);
  return h1 + h2;
}

export function generateToken() {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let token = "";
  for (let i = 0; i < 32; i++) {
    token += chars[Math.floor(Math.random() * chars.length)];
  }
  return token;
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;
  if (!token) return null;
  const userId = await kv.get(`session:${token}`);
  if (!userId) return null;
  const user = await kv.get(`user:${userId}`);
  return user ? { ...user, id: userId } : null;
}
