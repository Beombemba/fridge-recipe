import { kv } from "@vercel/kv";
import { getCurrentUser } from "../../lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "로그인이 필요해요" }, { status: 401 });

  const ingredients = (await kv.get(`ingredients:${user.id}`)) || [];
  return Response.json({ ingredients });
}

export async function POST(request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "로그인이 필요해요" }, { status: 401 });

  const { action, ingredient, id } = await request.json();
  let ingredients = (await kv.get(`ingredients:${user.id}`)) || [];

  if (action === "add") {
    ingredients.push({ ...ingredient, id: Date.now() });
  } else if (action === "remove") {
    ingredients = ingredients.filter((i) => i.id !== id);
  }

  await kv.set(`ingredients:${user.id}`, ingredients);
  return Response.json({ ingredients });
}
