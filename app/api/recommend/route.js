import { getCurrentUser } from "../../lib/auth";

export async function POST(request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "로그인이 필요해요" }, { status: 401 });

  const { ingredients } = await request.json();
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return Response.json({ error: "API key not configured" }, { status: 500 });

  const ingredientList = ingredients
    .map((i) => `${i.name} (${i.qty}, 유통기한까지 ${i.dday}일)`)
    .join(", ");

  const prompt = `당신은 한국의 가정식 요리 전문가입니다. 냉장고에 있는 재료로 오늘 해먹을 수 있는 요리를 추천해주세요.

현재 냉장고 재료: ${ingredientList}

유통기한이 임박한 재료를 우선적으로 사용하는 레시피 2~3개를 추천해주세요.

각 레시피는 다음 JSON 형식으로만 응답해주세요 (다른 텍스트 없이 JSON만):
[
  {
    "name": "요리 이름",
    "emoji": "요리 이모지",
    "difficulty": "쉬움/보통/어려움",
    "time": "조리시간 (예: 15분)",
    "usedIngredients": ["사용 재료1", "사용 재료2"],
    "urgentIngredients": ["유통기한 임박 재료"],
    "steps": ["단계1", "단계2", "단계3"],
    "tip": "한 줄 팁"
  }
]`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.8, maxOutputTokens: 2048 },
        }),
      }
    );
    const data = await res.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const clean = text.replace(/```json|```/g, "").trim();
    const recipes = JSON.parse(clean);
    return Response.json({ recipes });
  } catch (err) {
    console.error("Gemini API error:", err);
    return Response.json({ error: "레시피 생성에 실패했어요" }, { status: 500 });
  }
}
