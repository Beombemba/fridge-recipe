import { kv } from "@vercel/kv";
import { simpleHash, generateToken } from "../../../lib/auth";

export async function POST(request) {
  const { username, password } = await request.json();

  if (!username || !password) {
    return Response.json({ error: "아이디와 비밀번호를 입력해주세요" }, { status: 400 });
  }
  if (username.length < 2 || username.length > 20) {
    return Response.json({ error: "아이디는 2~20자로 입력해주세요" }, { status: 400 });
  }
  if (password.length < 4) {
    return Response.json({ error: "비밀번호는 4자 이상으로 입력해주세요" }, { status: 400 });
  }

  const userId = username.toLowerCase().trim();
  const existing = await kv.get(`user:${userId}`);
  if (existing) {
    return Response.json({ error: "이미 사용중인 아이디예요" }, { status: 409 });
  }

  const hashedPw = simpleHash(password);
  await kv.set(`user:${userId}`, { username: userId, password: hashedPw });
  await kv.set(`ingredients:${userId}`, []);

  const token = generateToken();
  await kv.set(`session:${token}`, userId, { ex: 60 * 60 * 24 * 30 }); // 30 days

  const response = Response.json({ success: true, username: userId });
  response.headers.set(
    "Set-Cookie",
    `auth_token=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 24 * 30}`
  );
  return response;
}
