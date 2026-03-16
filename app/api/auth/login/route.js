import { kv } from "@vercel/kv";
import { simpleHash, generateToken } from "../../../lib/auth";

export async function POST(request) {
  const { username, password } = await request.json();

  if (!username || !password) {
    return Response.json({ error: "아이디와 비밀번호를 입력해주세요" }, { status: 400 });
  }

  const userId = username.toLowerCase().trim();
  const user = await kv.get(`user:${userId}`);

  if (!user || user.password !== simpleHash(password)) {
    return Response.json({ error: "아이디 또는 비밀번호가 틀려요" }, { status: 401 });
  }

  const token = generateToken();
  await kv.set(`session:${token}`, userId, { ex: 60 * 60 * 24 * 30 });

  const response = Response.json({ success: true, username: userId });
  response.headers.set(
    "Set-Cookie",
    `auth_token=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 24 * 30}`
  );
  return response;
}
