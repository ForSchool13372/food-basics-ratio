import { useState } from "react";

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
  hasAnyCompare = false,
  onChangeA,
  onChangeB,
  onClearA,
  onClearB,
}) {
  const [showManual, setShowManual] = useState(false);

  const ratioA = getUnitRatio(aPrice, aGrams, aUnit);
  const ratioB = getUnitRatio(bPrice, bGrams, bUnit);
  const sameUnit = aUnit === bUnit;
  const isTie =
    ratioA !== null &&
    ratioB !== null &&
    sameUnit &&
    Math.abs(ratioA.value - ratioB.value) < 0.005;

  const inputStyle = {
    background: "var(--bg)",
    border: "1px solid var(--border)",
    borderRadius: 8,
    padding: "5px 8px",
    color: "var(--text)",
    fontSize: "0.88rem",
  };

  return (
    <section className="card">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <h2 style={{ margin: 0, fontSize: "1rem" }}>Quick Compare</h2>

          {!hasAnyCompare && !showManual && (
            <span className="muted">Click any two rows below to compare</span>
          )}

          {hasAnyCompare && (
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", fontSize: "0.88rem" }}>
              <span>
                <strong>A:</strong> {aLabel || (ratioA ? `$${aPrice}` : "—")}
                {aLabel && (
                  <button
                    type="button"
                    onClick={onClearA}
                    aria-label="Clear Item A"
                    style={{ marginLeft: 4, padding: "0 5px", fontSize: "0.75rem", cursor: "pointer" }}
                  >
                    ×
                  </button>
                )}
              </span>
              <span className="muted">vs</span>
              <span>
                <strong>B:</strong> {bLabel || (ratioB ? `$${bPrice}` : "—")}
                {bLabel && (
                  <button
                    type="button"
                    onClick={onClearB}
                    aria-label="Clear Item B"
                    style={{ marginLeft: 4, padding: "0 5px", fontSize: "0.75rem", cursor: "pointer" }}
                  >
                    ×
                  </button>
                )}
              </span>
            </div>
          )}
        </div>

        <button
          type="button"
          className="pill-btn"
          onClick={() => setShowManual((prev) => !prev)}
          aria-pressed={showManual}
        >
          {showManual ? "Hide inputs" : "Custom / Edit"}
        </button>
      </div>

      {ratioA !== null && ratioB !== null && (
        <p style={{ marginTop: 8, marginBottom: 0, fontSize: "0.9rem" }}>
          <strong>${ratioA.value.toFixed(2)}{ratioA.suffix}</strong> vs{" "}
          <strong>${ratioB.value.toFixed(2)}{ratioB.suffix}</strong> —{" "}
          {!sameUnit ? (
            <span className="muted">Different units ({aUnit} vs {bUnit})</span>
          ) : isTie ? (
            <strong style={{ color: "var(--muted)" }}>Tie (same unit price)</strong>
          ) : (
            <strong style={{ color: "var(--accent)" }}>
              {ratioA.value < ratioB.value ? "Item A wins" : "Item B wins"}
            </strong>
          )}
        </p>
      )}

      {showManual && (
        <div
          style={{
            display: "flex",
            gap: 14,
            flexWrap: "wrap",
            alignItems: "center",
            marginTop: 12,
            paddingTop: 12,
            borderTop: "1px solid var(--border)",
          }}
        >
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <strong style={{ minWidth: 46, fontSize: "0.88rem" }}>Item A</strong>
            <label className="muted" style={{ color: "var(--text)" }}>
              $
              <input
                value={aPrice}
                onChange={(e) => onChangeA("price", e.target.value)}
                size={6}
                placeholder="Price"
                style={{ ...inputStyle, marginLeft: 4 }}
              />
            </label>
            <label className="muted" style={{ color: "var(--text)" }}>
              {aUnit}:
              <input
                value={aGrams}
                onChange={(e) => onChangeA("grams", e.target.value)}
                size={6}
                placeholder="Size"
                style={{ ...inputStyle, marginLeft: 4 }}
              />
            </label>
          </div>

          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <strong style={{ minWidth: 46, fontSize: "0.88rem" }}>Item B</strong>
            <label className="muted" style={{ color: "var(--text)" }}>
              $
              <input
                value={bPrice}
                onChange={(e) => onChangeB("price", e.target.value)}
                size={6}
                placeholder="Price"
                style={{ ...inputStyle, marginLeft: 4 }}
              />
            </label>
            <label className="muted" style={{ color: "var(--text)" }}>
              {bUnit}:
              <input
                value={bGrams}
                onChange={(e) => onChangeB("grams", e.target.value)}
                size={6}
                placeholder="Size"
                style={{ ...inputStyle, marginLeft: 4 }}
              />
            </label>
          </div>
        </div>
      )}
    </section>
  );
}
