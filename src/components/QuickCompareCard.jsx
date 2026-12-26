import "../styles/theme.css";

export function QuickCompareCard({
  aPrice,
  aGrams,
  bPrice,
  bGrams,
  onChangeA,
  onChangeB,
}) {
  const numAPrice = Number(aPrice);
  const numAGrams = Number(aGrams);
  const numBPrice = Number(bPrice);
  const numBGrams = Number(bGrams);

  const aPer100g =
    Number.isFinite(numAPrice) && numAPrice > 0 && Number.isFinite(numAGrams) && numAGrams > 0
      ? (numAPrice / numAGrams) * 100
      : null;

  const bPer100g =
    Number.isFinite(numBPrice) && numBPrice > 0 && Number.isFinite(numBGrams) && numBGrams > 0
      ? (numBPrice / numBGrams) * 100
      : null;

  return (
    <section className="card">
      <h2 style={{ marginTop: 0, marginBottom: 12 }}>Quick Aisle Compare (per 100g)</h2>
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center" }}>
        <label className="muted" style={{ color: "var(--text)" }}>
          Item A Price ($):{" "}
          <input
            value={aPrice}
            onChange={(e) => onChangeA("price", e.target.value)}
            size={6}
            style={{
              background: "var(--bg)",
              border: "1px solid var(--border)",
              borderRadius: 8,
              padding: "6px 8px",
              color: "var(--text)",
            }}
          />
        </label>
        <label className="muted" style={{ color: "var(--text)" }}>
          Item A Size (g):{" "}
          <input
            value={aGrams}
            onChange={(e) => onChangeA("grams", e.target.value)}
            size={6}
            style={{
              background: "var(--bg)",
              border: "1px solid var(--border)",
              borderRadius: 8,
              padding: "6px 8px",
              color: "var(--text)",
            }}
          />
        </label>
        <label className="muted" style={{ color: "var(--text)" }}>
          Item B Price ($):{" "}
          <input
            value={bPrice}
            onChange={(e) => onChangeB("price", e.target.value)}
            size={6}
            style={{
              background: "var(--bg)",
              border: "1px solid var(--border)",
              borderRadius: 8,
              padding: "6px 8px",
              color: "var(--text)",
            }}
          />
        </label>
        <label className="muted" style={{ color: "var(--text)" }}>
          Item B Size (g):{" "}
          <input
            value={bGrams}
            onChange={(e) => onChangeB("grams", e.target.value)}
            size={6}
            style={{
              background: "var(--bg)",
              border: "1px solid var(--border)",
              borderRadius: 8,
              padding: "6px 8px",
              color: "var(--text)",
            }}
          />
        </label>
      </div>

      {aPer100g !== null && bPer100g !== null && (
        <p style={{ marginTop: 12, marginBottom: 0 }}>
          A: <strong>${aPer100g.toFixed(2)}/100g</strong> vs B:{" "}
          <strong>${bPer100g.toFixed(2)}/100g</strong> —{" "}
          <strong style={{ color: "var(--accent)" }}>
            {aPer100g <= bPer100g ? "Item A wins" : "Item B wins"}
          </strong>
        </p>
      )}
    </section>
  );
}
