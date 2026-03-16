"use client";
import { useState, useEffect, useRef } from "react";

/* ─── constants ─── */
const CATEGORIES = {
  채소: { emoji: "🥬", color: "#4ade80" },
  과일: { emoji: "🍎", color: "#f87171" },
  육류: { emoji: "🥩", color: "#fb923c" },
  해산물: { emoji: "🐟", color: "#38bdf8" },
  유제품: { emoji: "🧀", color: "#fbbf24" },
  "소스/양념": { emoji: "🧂", color: "#a78bfa" },
  "면/밥": { emoji: "🍚", color: "#e2e8f0" },
  기타: { emoji: "📦", color: "#94a3b8" },
};

function getDday(dateStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exp = new Date(dateStr);
  exp.setHours(0, 0, 0, 0);
  return Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
}

function getUrgency(dday) {
  if (dday < 0)
    return { text: "#ef4444", label: "만료", border: "#ef444433" };
  if (dday === 0)
    return { text: "#f97316", label: "오늘!", border: "#f9731633" };
  if (dday <= 2)
    return { text: "#fb923c", label: `D-${dday}`, border: "#fb923c33" };
  if (dday <= 5)
    return { text: "#fbbf24", label: `D-${dday}`, border: "#fbbf2433" };
  return { text: "#4ade80", label: `D-${dday}`, border: "#2d4a2d" };
}

/* ─── storage helpers ─── */
function loadIngredients() {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem("fridge-ingredients");
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
function saveIngredients(items) {
  localStorage.setItem("fridge-ingredients", JSON.stringify(items));
}

/* ─── sub-components ─── */
function IngredientCard({ item, onRemove, isSelected, onSelect }) {
  const dday = getDday(item.expiry);
  const u = getUrgency(dday);
  const cat = CATEGORIES[item.category] || CATEGORIES["기타"];

  return (
    <div
      onClick={() => onSelect(item.id)}
      style={{
        background: isSelected
          ? "rgba(251,191,36,0.08)"
          : "rgba(255,255,255,0.025)",
        border: isSelected
          ? "1.5px solid #fbbf24"
          : `1.5px solid ${u.border}`,
        borderRadius: 14,
        padding: "14px 16px",
        cursor: "pointer",
        transition: "all 0.2s",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {dday <= 2 && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 2,
            background: `linear-gradient(90deg, ${u.text}, transparent)`,
          }}
        />
      )}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <span style={{ fontSize: 22 }}>{cat.emoji}</span>
          <div>
            <div
              style={{
                fontWeight: 600,
                fontSize: 15,
                color: "#f0ece4",
                letterSpacing: -0.3,
              }}
            >
              {item.name}
            </div>
            <div style={{ fontSize: 12, color: "#8a8578", marginTop: 2 }}>
              {item.qty} · {item.category}
            </div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: u.text,
              background: `${u.text}18`,
              padding: "3px 8px",
              borderRadius: 6,
            }}
          >
            {u.label}
          </span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onRemove(item.id);
            }}
            style={{
              background: "none",
              border: "none",
              color: "#5a5549",
              cursor: "pointer",
              fontSize: 16,
              padding: "2px 6px",
            }}
          >
            ×
          </button>
        </div>
      </div>
    </div>
  );
}

function AddModal({ onClose, onAdd }) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("채소");
  const [expiry, setExpiry] = useState("");
  const [qty, setQty] = useState("");
  const ref = useRef(null);
  useEffect(() => ref.current?.focus(), []);

  const submit = () => {
    if (!name || !expiry) return;
    onAdd({ name, category, expiry, qty: qty || "적당량" });
    onClose();
  };

  const inp = {
    padding: "10px 14px",
    borderRadius: 10,
    border: "1px solid #33312b",
    background: "#141310",
    color: "#f0ece4",
    fontSize: 14,
    outline: "none",
    width: "100%",
    fontFamily: "inherit",
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.7)",
        backdropFilter: "blur(8px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        padding: 20,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#1c1b18",
          border: "1px solid #33312b",
          borderRadius: 20,
          padding: 28,
          width: "100%",
          maxWidth: 400,
        }}
      >
        <h3
          style={{
            color: "#f0ece4",
            margin: "0 0 20px",
            fontSize: 18,
            fontWeight: 700,
          }}
        >
          재료 추가
        </h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <input
            ref={ref}
            placeholder="재료 이름"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={inp}
          />
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {Object.entries(CATEGORIES).map(([k, v]) => (
              <button
                key={k}
                onClick={() => setCategory(k)}
                style={{
                  padding: "6px 10px",
                  borderRadius: 8,
                  border: `1px solid ${category === k ? v.color : "#33312b"}`,
                  background: category === k ? `${v.color}18` : "transparent",
                  color: category === k ? v.color : "#8a8578",
                  cursor: "pointer",
                  fontSize: 13,
                  fontFamily: "inherit",
                }}
              >
                {v.emoji} {k}
              </button>
            ))}
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <input
              type="date"
              value={expiry}
              onChange={(e) => setExpiry(e.target.value)}
              style={{ ...inp, flex: 1 }}
            />
            <input
              placeholder="수량"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              style={{ ...inp, flex: 1 }}
            />
          </div>
          <button
            onClick={submit}
            style={{
              padding: 12,
              borderRadius: 10,
              border: "none",
              cursor: "pointer",
              background: "#fbbf24",
              color: "#1c1b18",
              fontWeight: 700,
              fontSize: 15,
              marginTop: 4,
              fontFamily: "inherit",
            }}
          >
            추가하기
          </button>
        </div>
      </div>
    </div>
  );
}

function RecipeCard({ recipe, index }) {
  const [open, setOpen] = useState(false);
  const dc = { 쉬움: "#4ade80", 보통: "#fbbf24", 어려움: "#f87171" };

  return (
    <div
      style={{
        background: "rgba(255,255,255,0.025)",
        border: "1px solid #33312b",
        borderRadius: 16,
        overflow: "hidden",
        animation: `fadeSlide 0.4s ease ${index * 0.12}s both`,
      }}
    >
      <div
        onClick={() => setOpen(!open)}
        style={{
          padding: "18px 20px",
          cursor: "pointer",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <span style={{ fontSize: 28 }}>{recipe.emoji}</span>
          <div>
            <div
              style={{
                fontWeight: 700,
                fontSize: 17,
                color: "#f0ece4",
                letterSpacing: -0.3,
              }}
            >
              {recipe.name}
            </div>
            <div
              style={{
                display: "flex",
                gap: 8,
                marginTop: 4,
                alignItems: "center",
              }}
            >
              <span
                style={{
                  fontSize: 11,
                  color: dc[recipe.difficulty] || "#8a8578",
                  background: `${dc[recipe.difficulty] || "#8a8578"}18`,
                  padding: "2px 7px",
                  borderRadius: 5,
                  fontWeight: 600,
                }}
              >
                {recipe.difficulty}
              </span>
              <span style={{ fontSize: 12, color: "#8a8578" }}>
                ⏱ {recipe.time}
              </span>
            </div>
          </div>
        </div>
        <span
          style={{
            color: "#5a5549",
            fontSize: 18,
            transition: "transform 0.2s",
            transform: open ? "rotate(180deg)" : "rotate(0)",
          }}
        >
          ▾
        </span>
      </div>
      {open && (
        <div
          style={{
            padding: "0 20px 18px",
            borderTop: "1px solid #33312b22",
          }}
        >
          {recipe.urgentIngredients?.length > 0 && (
            <div
              style={{
                margin: "12px 0",
                padding: "8px 12px",
                borderRadius: 8,
                background: "rgba(251,146,60,0.08)",
                border: "1px solid rgba(251,146,60,0.2)",
              }}
            >
              <span style={{ fontSize: 12, color: "#fb923c" }}>
                🔥 유통기한 임박 재료 사용:{" "}
                {recipe.urgentIngredients.join(", ")}
              </span>
            </div>
          )}
          <div
            style={{ margin: "12px 0 8px", fontSize: 13, color: "#8a8578" }}
          >
            사용 재료:{" "}
            <span style={{ color: "#c4bfb4" }}>
              {recipe.usedIngredients?.join(", ")}
            </span>
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 10,
              marginTop: 14,
            }}
          >
            {recipe.steps?.map((step, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  gap: 12,
                  alignItems: "flex-start",
                }}
              >
                <span
                  style={{
                    minWidth: 22,
                    height: 22,
                    borderRadius: "50%",
                    background: "#fbbf2418",
                    color: "#fbbf24",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 11,
                    fontWeight: 700,
                    marginTop: 1,
                  }}
                >
                  {i + 1}
                </span>
                <span
                  style={{ fontSize: 14, color: "#c4bfb4", lineHeight: 1.5 }}
                >
                  {step}
                </span>
              </div>
            ))}
          </div>
          {recipe.tip && (
            <div
              style={{
                marginTop: 14,
                padding: "10px 12px",
                borderRadius: 8,
                background: "rgba(74,222,128,0.06)",
                border: "1px solid rgba(74,222,128,0.15)",
                fontSize: 13,
                color: "#4ade80",
              }}
            >
              💡 {recipe.tip}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ─── main page ─── */
export default function Home() {
  const [ingredients, setIngredients] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [selected, setSelected] = useState(new Set());
  const [recipes, setRecipes] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState("fridge");
  const [sortBy, setSortBy] = useState("expiry");
  const [mounted, setMounted] = useState(false);

  // load from localStorage on mount
  useEffect(() => {
    setIngredients(loadIngredients());
    setMounted(true);
  }, []);

  // save on change
  useEffect(() => {
    if (mounted) saveIngredients(ingredients);
  }, [ingredients, mounted]);

  const sorted = [...ingredients].sort((a, b) => {
    if (sortBy === "expiry") return new Date(a.expiry) - new Date(b.expiry);
    if (sortBy === "category") return a.category.localeCompare(b.category);
    return a.name.localeCompare(b.name);
  });

  const urgentCount = ingredients.filter((i) => getDday(i.expiry) <= 2).length;

  const handleAdd = (item) =>
    setIngredients((p) => [...p, { ...item, id: Date.now() }]);
  const handleRemove = (id) => {
    setIngredients((p) => p.filter((i) => i.id !== id));
    setSelected((p) => {
      const n = new Set(p);
      n.delete(id);
      return n;
    });
  };
  const handleSelect = (id) =>
    setSelected((p) => {
      const n = new Set(p);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });

  const handleRecommend = async () => {
    setLoading(true);
    setError(null);
    setTab("recipe");
    const toUse =
      selected.size > 0
        ? ingredients.filter((i) => selected.has(i.id))
        : ingredients;

    const payload = toUse.map((i) => ({
      name: i.name,
      qty: i.qty,
      category: i.category,
      dday: getDday(i.expiry),
    }));

    try {
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ingredients: payload }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setRecipes(data.recipes);
    } catch (e) {
      setError(e.message || "레시피 생성에 실패했어요");
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) return null;

  return (
    <div style={{ minHeight: "100vh" }}>
      {/* header */}
      <div style={{ padding: "24px 20px 0", maxWidth: 520, margin: "0 auto" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
          }}
        >
          <div>
            <h1
              style={{
                fontSize: 26,
                fontWeight: 800,
                letterSpacing: -1,
                lineHeight: 1.2,
              }}
            >
              오늘 뭐 해먹지? 🍳
            </h1>
            <p style={{ fontSize: 13, color: "#6b6560", marginTop: 6 }}>
              냉장고 재료로 AI가 레시피를 추천해드려요
            </p>
          </div>
          {urgentCount > 0 && (
            <div
              style={{
                background: "rgba(251,146,60,0.1)",
                border: "1px solid rgba(251,146,60,0.25)",
                borderRadius: 10,
                padding: "6px 12px",
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <span style={{ fontSize: 14 }}>⚠️</span>
              <span
                style={{ fontSize: 12, color: "#fb923c", fontWeight: 600 }}
              >
                {urgentCount}개 임박
              </span>
            </div>
          )}
        </div>

        {/* tabs */}
        <div
          style={{
            display: "flex",
            gap: 4,
            marginTop: 20,
            background: "#1c1b18",
            borderRadius: 12,
            padding: 4,
          }}
        >
          {[
            ["fridge", "🧊 냉장고"],
            ["recipe", "🍽 레시피"],
          ].map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              style={{
                flex: 1,
                padding: 10,
                borderRadius: 9,
                border: "none",
                cursor: "pointer",
                background: tab === key ? "#2a2824" : "transparent",
                color: tab === key ? "#f0ece4" : "#6b6560",
                fontWeight: 600,
                fontSize: 14,
                fontFamily: "inherit",
                transition: "all 0.2s",
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* body */}
      <div
        style={{ maxWidth: 520, margin: "0 auto", padding: "16px 20px 120px" }}
      >
        {tab === "fridge" && (
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 14,
              }}
            >
              <div style={{ display: "flex", gap: 6 }}>
                {[
                  ["expiry", "유통기한순"],
                  ["category", "분류순"],
                  ["name", "이름순"],
                ].map(([k, l]) => (
                  <button
                    key={k}
                    onClick={() => setSortBy(k)}
                    style={{
                      padding: "5px 10px",
                      borderRadius: 7,
                      border: `1px solid ${sortBy === k ? "#fbbf24" : "#33312b"}`,
                      background:
                        sortBy === k ? "#fbbf2412" : "transparent",
                      color: sortBy === k ? "#fbbf24" : "#6b6560",
                      cursor: "pointer",
                      fontSize: 12,
                      fontWeight: 500,
                      fontFamily: "inherit",
                    }}
                  >
                    {l}
                  </button>
                ))}
              </div>
              <span style={{ fontSize: 12, color: "#5a5549" }}>
                {ingredients.length}개
              </span>
            </div>

            <div
              style={{ display: "flex", flexDirection: "column", gap: 8 }}
            >
              {sorted.map((item) => (
                <IngredientCard
                  key={item.id}
                  item={item}
                  onRemove={handleRemove}
                  isSelected={selected.has(item.id)}
                  onSelect={handleSelect}
                />
              ))}
            </div>

            {ingredients.length === 0 && (
              <div
                style={{
                  textAlign: "center",
                  padding: "60px 20px",
                  color: "#5a5549",
                }}
              >
                <div style={{ fontSize: 40, marginBottom: 12 }}>🧊</div>
                <div style={{ fontSize: 15, color: "#8a8578" }}>
                  냉장고가 비어있어요
                </div>
                <div style={{ fontSize: 13, marginTop: 4 }}>
                  아래에서 재료를 추가해보세요!
                </div>
              </div>
            )}

            <button
              onClick={() => setShowAdd(true)}
              style={{
                width: "100%",
                padding: 14,
                borderRadius: 12,
                border: "1.5px dashed #33312b",
                background: "transparent",
                color: "#6b6560",
                fontSize: 14,
                cursor: "pointer",
                marginTop: 12,
                fontFamily: "inherit",
              }}
            >
              + 재료 추가
            </button>
          </>
        )}

        {tab === "recipe" && (
          <>
            {loading && (
              <div style={{ textAlign: "center", padding: "60px 20px" }}>
                <div
                  style={{
                    width: 36,
                    height: 36,
                    border: "3px solid #33312b",
                    borderTopColor: "#fbbf24",
                    borderRadius: "50%",
                    animation: "spin 0.8s linear infinite",
                    margin: "0 auto 16px",
                  }}
                />
                <div style={{ color: "#8a8578", fontSize: 14 }}>
                  AI가 레시피를 구상하고 있어요...
                </div>
              </div>
            )}

            {error && (
              <div
                style={{
                  textAlign: "center",
                  padding: "40px 20px",
                  color: "#ef4444",
                }}
              >
                <div style={{ fontSize: 30, marginBottom: 8 }}>😥</div>
                <div style={{ fontSize: 14 }}>{error}</div>
                <button
                  onClick={handleRecommend}
                  style={{
                    marginTop: 16,
                    padding: "8px 20px",
                    borderRadius: 8,
                    border: "1px solid #33312b",
                    background: "transparent",
                    color: "#8a8578",
                    cursor: "pointer",
                    fontFamily: "inherit",
                  }}
                >
                  다시 시도
                </button>
              </div>
            )}

            {!loading && !error && recipes && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                <div
                  style={{
                    fontSize: 12,
                    color: "#6b6560",
                    marginBottom: 4,
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <span
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: "50%",
                      background: "#4ade80",
                    }}
                  />
                  AI가 {recipes.length}개의 레시피를 추천했어요
                </div>
                {recipes.map((r, i) => (
                  <RecipeCard key={i} recipe={r} index={i} />
                ))}
              </div>
            )}

            {!loading && !error && !recipes && (
              <div
                style={{
                  textAlign: "center",
                  padding: "60px 20px",
                  color: "#5a5549",
                }}
              >
                <div style={{ fontSize: 40, marginBottom: 12 }}>🍽</div>
                <div style={{ fontSize: 15, color: "#8a8578" }}>
                  아직 추천된 레시피가 없어요
                </div>
                <div style={{ fontSize: 13, marginTop: 4 }}>
                  아래 버튼을 눌러 추천받아보세요
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* floating CTA */}
      <div
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          padding: "16px 20px 28px",
          background: "linear-gradient(transparent, #121110 30%)",
          display: "flex",
          justifyContent: "center",
        }}
      >
        <button
          onClick={handleRecommend}
          disabled={loading || ingredients.length === 0}
          style={{
            width: "100%",
            maxWidth: 520,
            padding: 16,
            borderRadius: 14,
            border: "none",
            cursor:
              ingredients.length === 0 || loading
                ? "not-allowed"
                : "pointer",
            background:
              loading || ingredients.length === 0
                ? "#33312b"
                : "linear-gradient(135deg, #fbbf24, #f59e0b)",
            color:
              loading || ingredients.length === 0 ? "#6b6560" : "#1c1b18",
            fontWeight: 700,
            fontSize: 16,
            fontFamily: "inherit",
            boxShadow:
              loading || ingredients.length === 0
                ? "none"
                : "0 4px 20px rgba(251,191,36,0.3)",
          }}
        >
          {loading
            ? "레시피 생성 중..."
            : selected.size > 0
              ? `선택한 ${selected.size}개 재료로 추천받기 ✨`
              : "전체 재료로 레시피 추천받기 ✨"}
        </button>
      </div>

      {showAdd && (
        <AddModal onClose={() => setShowAdd(false)} onAdd={handleAdd} />
      )}
    </div>
  );
}
