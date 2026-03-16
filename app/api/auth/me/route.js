import { getCurrentUser } from "../../../lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ user: null }, { status: 401 });
  }
  return Response.json({ user: { username: user.id } });
}

export async function DELETE() {
  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;

  const response = Response.json({ success: true });
  if (token) {
    const { kv } = await import("@vercel/kv");
    await kv.del(`session:${token}`);
  }
  response.headers.set(
    "Set-Cookie",
    `auth_token=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`
  );
  return response;
}
