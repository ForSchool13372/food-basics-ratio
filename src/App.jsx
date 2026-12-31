import { useEffect, useMemo, useState } from "react";
import staples from "./data/staples.json";
import {
  getComparableScore,
  getProteinEfficiency,
  getUnitPriceLabel,
} from "./utils/ratios";
import { QuickCompareCard } from "./components/QuickCompareCard";
import { Toolbar } from "./components/Toolbar";
import { StaplesTable } from "./components/StaplesTable";
import { ShoppingListDrawer } from "./components/ShoppingListDrawer";
import { BudgetSummaryBar } from "./components/BudgetSummaryBar";
import "./styles/index.css";

const CART_STORAGE_KEY = "food_basics_cart_v1";

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export default function App() {
  const [sortBy, setSortBy] = useState("ratio");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [onlyOnSale, setOnlyOnSale] = useState(false);

  const [compareA, setCompareA] = useState({ price: "", grams: "", unit: "g", label: "" });
  const [compareB, setCompareB] = useState({ price: "", grams: "", unit: "g", label: "" });
  const [selectedIds, setSelectedIds] = useState({ a: null, b: null });
  const [nextSlot, setNextSlot] = useState("a");

  const [cart, setCart] = useState(loadCart);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [cart]);

  const handleUpdateQty = (id, delta) => {
    setCart((prev) => {
      const existing = prev[id] || { qty: 0, checked: false };
      const nextQty = existing.qty + delta;
      if (nextQty <= 0) {
        const next = { ...prev };
        delete next[id];
        return next;
      }
      return {
        ...prev,
        [id]: { ...existing, qty: nextQty },
      };
    });
  };

  const handleToggleCheck = (id) => {
    setCart((prev) => {
      if (!prev[id]) return prev;
      return {
        ...prev,
        [id]: { ...prev[id], checked: !prev[id].checked },
      };
    });
  };

  const handleClearChecked = () => {
    setCart((prev) => {
      const next = {};
      for (const [id, entry] of Object.entries(prev)) {
        if (!entry.checked) next[id] = entry;
      }
      return next;
    });
  };

  const handleSetQty = (id, nextQty) => {
    setCart((prev) => {
      const existing = prev[id];
      if (!existing) return prev;
      if (nextQty <= 0) {
        const next = { ...prev };
        delete next[id];
        return next;
      }
      return {
        ...prev,
        [id]: { ...existing, qty: nextQty },
      };
    });
  };

  const handleSwapItem = (oldId, newId) => {
    const oldKey = String(oldId);
    const newKey = String(newId);
    if (oldKey === newKey) return;

    setCart((prev) => {
      const existing = prev[oldKey];
      if (!existing) return prev;
      const next = { ...prev };
      delete next[oldKey];
      const target = next[newKey] || { qty: 0, checked: false };
      next[newKey] = {
        qty: target.qty + existing.qty,
        checked: target.checked && existing.checked,
      };
      return next;
    });
  };

  const handleClearAll = () => setCart({});

  // Only show protein efficiency column when relevant to the user's sort
  const showProtein = sortBy === "protein";

  const categories = useMemo(
    () => [...new Set(staples.map((item) => item.category))].sort(),
    []
  );

  // Pull the latest verified date once for the header instead of repeating per row
  const latestVerified = useMemo(() => {
    const dates = staples.map((item) => item.verifiedDate).filter(Boolean).sort();
    return dates.length ? dates[dates.length - 1] : null;
  }, []);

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

  const hasAnyCompare = Boolean(
    compareA.price || compareA.grams || compareB.price || compareB.grams
  );

  return (
    <main className="app-shell">
      <header className="hero">
        <div>
          <h1>Food Basics Unit-Price Check</h1>
          <p>Toronto staples · regular & promo prices at a glance</p>
        </div>
        <div className="hero-meta">
          <span>
            Showing {visibleItems.length} of {staples.length} staples
          </span>
          {latestVerified && <span>Verified {latestVerified}</span>}
        </div>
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
        hasAnyCompare={hasAnyCompare}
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

      <BudgetSummaryBar staples={staples} cart={cart} />

      <StaplesTable
        items={visibleItems}
        getUnitPriceLabel={getUnitPriceLabel}
        getProteinEfficiency={getProteinEfficiency}
        selectedIds={selectedIds}
        onSelectItem={handleSelectItem}
        showProtein={showProtein}
        cart={cart}
        onUpdateQty={handleUpdateQty}
      />

      <ShoppingListDrawer
        staples={staples}
        cart={cart}
        onUpdateQty={handleUpdateQty}
        onSetQty={handleSetQty}
        onSwapItem={handleSwapItem}
        onToggleCheck={handleToggleCheck}
        onClearChecked={handleClearChecked}
        onClearAll={handleClearAll}
      />
    </main>
  );
}
