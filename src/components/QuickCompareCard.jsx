import "../styles/theme.css";

function getUnitRatio(priceStr, qtyStr, unit) {
  const price = Number(priceStr);
  const qty = Number(qtyStr);
  if (!Number.isFinite(price) || price <= 0 || !Number.isFinite(qty) || qty <= 0) {
    return null;
  }
  if (unit === "eggs") {
    return { value: price / qty, suffix: "/egg" };
  }
  if (unit === "ml") {
    return { value: (price / qty) * 100, suffix: "/100ml" };
  }
  return { value: (price / qty) * 100, suffix: "/100g" };
}

export function QuickCompareCard({
  aPrice,
  aGrams,
  aUnit = "g",
  aLabel = "",
  bPrice,
  bGrams,
  bUnit = "g",
  bLabel = "",
  onChangeA,
  onChangeB,
  onClearA,
  onClearB,
}) {
  const ratioA = getUnitRatio(aPrice, aGrams, aUnit);
  const ratioB = getUnitRatio(bPrice, bGrams, bUnit);
  const sameUnit = aUnit === bUnit;

  const inputStyle = {
    background: "var(--bg)",
    border: "1px solid var(--border)",
    borderRadius: 8,
    padding: "6px 8px",
    color: "var(--text)",
  };

  return (
    <section className="card">
      <h2 style={{ marginTop: 0, marginBottom: 8 }}>Quick Aisle Compare</h2>
      <p className="muted" style={{ marginTop: 0, marginBottom: 12, fontSize: "0.9rem" }}>
        Click any two rows in the table below to compare, or type values manually.
      </p>

      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center" }}>
        {/* Item A */}
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <strong style={{ minWidth: 52 }}>Item A</strong>
          {aLabel && (
            <span className="muted" style={{ fontSize: "0.85rem" }}>
              ({aLabel}){" "}
              <button
                type="button"
                onClick={onClearA}
                style={{ padding: "2px 6px", fontSize: "0.75rem", cursor: "pointer" }}
              >
                ×
              </button>
            </span>
          )}
          <label className="muted" style={{ color: "var(--text)" }}>
            Price ($):{" "}
            <input
              value={aPrice}
              onChange={(e) => onChangeA("price", e.target.value)}
              size={6}
              style={inputStyle}
            />
          </label>
          <label className="muted" style={{ color: "var(--text)" }}>
            Size ({aUnit}):{" "}
            <input
              value={aGrams}
              onChange={(e) => onChangeA("grams", e.target.value)}
              size={6}
              style={inputStyle}
            />
          </label>
        </div>

        {/* Item B */}
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <strong style={{ minWidth: 52 }}>Item B</strong>
          {bLabel && (
            <span className="muted" style={{ fontSize: "0.85rem" }}>
              ({bLabel}){" "}
              <button
                type="button"
                onClick={onClearB}
                style={{ padding: "2px 6px", fontSize: "0.75rem", cursor: "pointer" }}
              >
                ×
              </button>
            </span>
          )}
          <label className="muted" style={{ color: "var(--text)" }}>
            Price ($):{" "}
            <input
              value={bPrice}
              onChange={(e) => onChangeB("price", e.target.value)}
              size={6}
              style={inputStyle}
            />
          </label>
          <label className="muted" style={{ color: "var(--text)" }}>
            Size ({bUnit}):{" "}
            <input
              value={bGrams}
              onChange={(e) => onChangeB("grams", e.target.value)}
              size={6}
              style={inputStyle}
            />
          </label>
        </div>
      </div>

      {ratioA !== null && ratioB !== null && (
        <p style={{ marginTop: 12, marginBottom: 0 }}>
          A: <strong>${ratioA.value.toFixed(2)}{ratioA.suffix}</strong> vs B:{" "}
          <strong>${ratioB.value.toFixed(2)}{ratioB.suffix}</strong> —{" "}
          {sameUnit ? (
            <strong style={{ color: "var(--accent)" }}>
              {ratioA.value <= ratioB.value ? "Item A wins" : "Item B wins"}
            </strong>
          ) : (
            <span className="muted">Different units ({aUnit} vs {bUnit})</span>
          )}
        </p>
      )}
    </section>
  );
}
