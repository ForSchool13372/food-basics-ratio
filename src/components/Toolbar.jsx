const AISLE_LABELS = {
  produce: "Produce",
  "dairy-eggs": "Dairy & Eggs",
  pantry: "Pantry",
};

export function Toolbar({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  categories,
  sortBy,
  onSortChange,
  onlyOnSale,
  onToggleSale,
}) {
  return (
    <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", marginBottom: 16 }}>
      <input
        type="search"
        placeholder="What are you shopping for? (eggs, oats, tuna...)"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #d4d4d8", minWidth: 240 }}
      />

      <select
        value={category}
        onChange={(e) => onCategoryChange(e.target.value)}
        style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #d4d4d8" }}
      >
        <option value="all">All aisles</option>
        {categories.map((cat) => (
          <option key={cat} value={cat}>
            {AISLE_LABELS[cat] ?? cat}
          </option>
        ))}
      </select>

      <button type="button" onClick={() => onSortChange("ratio")} aria-pressed={sortBy === "ratio"}>
        Best Value
      </button>
      <button type="button" onClick={() => onSortChange("price")} aria-pressed={sortBy === "price"}>
        Cheapest
      </button>
      <button type="button" onClick={() => onSortChange("protein")} aria-pressed={sortBy === "protein"}>
        Best Protein Deals
      </button>

      <label style={{ marginLeft: "auto", cursor: "pointer" }}>
        <input type="checkbox" checked={onlyOnSale} onChange={(e) => onToggleSale(e.target.checked)} />{" "}
        Deals only
      </label>
    </div>
  );
}
