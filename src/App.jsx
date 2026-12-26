import { useMemo, useState } from "react";
import staples from "./data/staples.json";
import {
  getComparableScore,
  getProteinEfficiency,
  getUnitPriceLabel,
} from "./utils/ratios";
import { QuickCompareCard } from "./components/QuickCompareCard";
import { Toolbar } from "./components/Toolbar";
import { StaplesTable } from "./components/StaplesTable";
import "./styles/theme.css";

export default function App() {
  const [sortBy, setSortBy] = useState("ratio");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [onlyOnSale, setOnlyOnSale] = useState(false);

  const [compareA, setCompareA] = useState({ price: "5.99", grams: "450", unit: "g", label: "" });
  const [compareB, setCompareB] = useState({ price: "10.49", grams: "900", unit: "g", label: "" });
  const [selectedIds, setSelectedIds] = useState({ a: null, b: null });
  const [nextSlot, setNextSlot] = useState("a");

  const categories = useMemo(
    () => [...new Set(staples.map((item) => item.category))].sort(),
    []
  );

  const visibleItems = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = staples.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (onlyOnSale && item.salePriceCad == null) return false;
      if (!query) return true;
      return `${item.brand} ${item.name} ${item.category}`.toLowerCase().includes(query);
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "price") {
        const priceA = a.salePriceCad ?? a.priceCad;
        const priceB = b.salePriceCad ?? b.priceCad;
        return priceA - priceB;
      }
      if (sortBy === "protein") {
        const pA = getProteinEfficiency(a);
        const pB = getProteinEfficiency(b);
        if (pA == null && pB == null) return 0;
        if (pA == null) return 1;
        if (pB == null) return -1;
        return pB - pA;
      }
      return getComparableScore(a) - getComparableScore(b);
    });
  }, [search, category, onlyOnSale, sortBy]);

  const updateSide = (side) => (field, value) => {
    const setter = side === "a" ? setCompareA : setCompareB;
    setter((prev) => ({ ...prev, [field]: value, label: "" }));
    setSelectedIds((prev) => ({ ...prev, [side]: null }));
  };

  const handleSelectItem = (item) => {
    // Clicking an already-selected item removes it from that slot
    if (selectedIds.a === item.id) {
      setSelectedIds((prev) => ({ ...prev, a: null }));
      setCompareA({ price: "", grams: "", unit: "g", label: "" });
      setNextSlot("a");
      return;
    }
    if (selectedIds.b === item.id) {
      setSelectedIds((prev) => ({ ...prev, b: null }));
      setCompareB({ price: "", grams: "", unit: "g", label: "" });
      setNextSlot("b");
      return;
    }

    const effectivePrice = item.salePriceCad ?? item.priceCad;
    const payload = {
      price: effectivePrice.toFixed(2),
      grams: String(item.quantity),
      unit: item.unit,
      label: `${item.brand} ${item.name}`,
    };

    if (nextSlot === "a") {
      setCompareA(payload);
      setSelectedIds((prev) => ({ ...prev, a: item.id }));
      setNextSlot("b");
    } else {
      setCompareB(payload);
      setSelectedIds((prev) => ({ ...prev, b: item.id }));
      setNextSlot("a");
    }
  };

  const handleClearSlot = (side) => {
    setSelectedIds((prev) => ({ ...prev, [side]: null }));
    if (side === "a") {
      setCompareA({ price: "", grams: "", unit: "g", label: "" });
    } else {
      setCompareB({ price: "", grams: "", unit: "g", label: "" });
    }
    setNextSlot(side);
  };

  return (
    <main className="app-shell">
      <header className="hero">
        <div>
          <h1>Food Basics Unit-Price Check</h1>
          <p>Toronto staples · regular & promo prices at a glance</p>
        </div>
        <p className="muted" style={{ color: "rgba(247, 251, 248, 0.9)" }}>
          Showing {visibleItems.length} of {staples.length} verified staples
        </p>
      </header>

      <QuickCompareCard
        aPrice={compareA.price}
        aGrams={compareA.grams}
        aUnit={compareA.unit}
        aLabel={compareA.label}
        bPrice={compareB.price}
        bGrams={compareB.grams}
        bUnit={compareB.unit}
        bLabel={compareB.label}
        onChangeA={updateSide("a")}
        onChangeB={updateSide("b")}
        onClearA={() => handleClearSlot("a")}
        onClearB={() => handleClearSlot("b")}
      />

      <Toolbar
        search={search}
        onSearchChange={setSearch}
        category={category}
        onCategoryChange={setCategory}
        categories={categories}
        sortBy={sortBy}
        onSortChange={setSortBy}
        onlyOnSale={onlyOnSale}
        onToggleSale={setOnlyOnSale}
      />

      <StaplesTable
        items={visibleItems}
        getUnitPriceLabel={getUnitPriceLabel}
        getProteinEfficiency={getProteinEfficiency}
        selectedIds={selectedIds}
        onSelectItem={handleSelectItem}
      />
    </main>
  );
}
