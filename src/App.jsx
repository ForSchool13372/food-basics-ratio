import { useMemo, useState } from "react";
import staples from "./data/staples.json";
import {
  getComparableScore,
  getProteinEfficiency,
  getUnitPriceLabel,
} from "./utils/ratios";

export default function App() {
  const [sortBy, setSortBy] = useState("ratio");
  const [aPrice, setAPrice] = useState("5.99");
  const [aGrams, setAGrams] = useState("450");
  const [bPrice, setBPrice] = useState("10.49");
  const [bGrams, setBGrams] = useState("900");

  const sortedItems = useMemo(() => {
    const copy = [...staples];
    if (sortBy === "price") {
      return copy.sort((a, b) => a.priceCad - b.priceCad);
    }
    return copy.sort((a, b) => getComparableScore(a) - getComparableScore(b));
  }, [sortBy]);

  const aPer100g = Number(aGrams) > 0 ? (Number(aPrice) / Number(aGrams)) * 100 : null;
  const bPer100g = Number(bGrams) > 0 ? (Number(bPrice) / Number(bGrams)) * 100 : null;

  return (
    <main style={{ maxWidth: 820, margin: "2rem auto", fontFamily: "system-ui, sans-serif" }}>
      <h1>Food Basics Unit-Price Check</h1>

      <section style={{ border: "1px solid #ddd", padding: 16, borderRadius: 8, marginBottom: 24 }}>
        <h2>Quick Aisle Compare (per 100g)</h2>
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
          <label>
            Item A Price ($):{" "}
            <input value={aPrice} onChange={(e) => setAPrice(e.target.value)} size={6} />
          </label>
          <label>
            Item A Size (g):{" "}
            <input value={aGrams} onChange={(e) => setAGrams(e.target.value)} size={6} />
          </label>
          <label>
            Item B Price ($):{" "}
            <input value={bPrice} onChange={(e) => setBPrice(e.target.value)} size={6} />
          </label>
          <label>
            Item B Size (g):{" "}
            <input value={bGrams} onChange={(e) => setBGrams(e.target.value)} size={6} />
          </label>
        </div>
        {aPer100g !== null && bPer100g !== null && (
          <p style={{ marginTop: 12 }}>
            A: <strong>${aPer100g.toFixed(2)}/100g</strong> vs B:{" "}
            <strong>${bPer100g.toFixed(2)}/100g</strong> —{" "}
            <strong>{aPer100g <= bPer100g ? "Item A wins" : "Item B wins"}</strong>
          </p>
        )}
      </section>

      <div style={{ marginBottom: 12 }}>
        <button onClick={() => setSortBy("ratio")}>Sort: Best Unit Ratio</button>{" "}
        <button onClick={() => setSortBy("price")}>Sort: Lowest Sticker Price</button>
      </div>

      <table width="100%" cellPadding={8} style={{ borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ borderBottom: "2px solid #ccc", textAlign: "left" }}>
            <th>Item</th>
            <th>Price</th>
            <th>Unit Ratio</th>
            <th>Protein Value</th>
            <th>Verified</th>
          </tr>
        </thead>
        <tbody>
          {sortedItems.map((item) => (
            <tr key={item.id} style={{ borderBottom: "1px solid #eee" }}>
              <td>{item.brand} {item.name}</td>
              <td>${item.priceCad.toFixed(2)}</td>
              <td>{getUnitPriceLabel(item)}</td>
              <td>{getProteinEfficiency(item) ?? "—"}</td>
              <td>{item.lastVerified}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
