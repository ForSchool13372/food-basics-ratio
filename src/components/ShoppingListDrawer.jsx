import { useMemo, useState } from "react";
import { formatAisleLabel } from "../utils/labels";

export function ShoppingListDrawer({
  staples,
  cart, // { [itemId]: { qty: number, checked: boolean } }
  onUpdateQty,
  onToggleCheck,
  onClearChecked,
  onClearAll,
}) {
  const [isOpen, setIsOpen] = useState(false);

  const summary = useMemo(() => {
    const entries = Object.entries(cart)
      .map(([id, state]) => {
        const item = staples.find((s) => String(s.id) === String(id));
        if (!item || state.qty <= 0) return null;
        const unitPrice = item.salePriceCad ?? item.priceCad;
        const regularSavings =
          item.salePriceCad != null ? (item.priceCad - item.salePriceCad) * state.qty : 0;
        return {
          ...item,
          qty: state.qty,
          checked: Boolean(state.checked),
          unitPrice,
          lineTotal: unitPrice * state.qty,
          lineSavings: regularSavings,
        };
      })
      .filter(Boolean);

    const totalItems = entries.reduce((sum, e) => sum + e.qty, 0);
    const totalCost = entries.reduce((sum, e) => sum + e.lineTotal, 0);
    const totalSavings = entries.reduce((sum, e) => sum + e.lineSavings, 0);
    const checkedCount = entries.filter((e) => e.checked).length;

    // Group by aisle for faster in-store walking
    const byAisle = entries.reduce((acc, entry) => {
      const aisle = entry.category || "other";
      if (!acc[aisle]) acc[aisle] = [];
      acc[aisle].push(entry);
      return acc;
    }, {});

    return {
      entries,
      byAisle: Object.entries(byAisle).sort(([a], [b]) => a.localeCompare(b)),
      totalItems,
      totalCost,
      totalSavings,
      checkedCount,
    };
  }, [cart, staples]);

  if (summary.entries.length === 0) return null;

  return (
    <div className={`cart-drawer ${isOpen ? "is-open" : ""}`}>
      {isOpen && (
        <div className="cart-panel" role="region" aria-label="Shopping list">
          <div className="cart-panel-header">
            <div>
              <strong>Shopping List</strong>
              <span className="muted" style={{ marginLeft: 8 }}>
                {summary.checkedCount}/{summary.entries.length} checked
              </span>
            </div>
            <div className="cart-panel-actions">
              {summary.checkedCount > 0 && (
                <button
                  type="button"
                  className="cart-link-btn"
                  onClick={onClearChecked}
                >
                  Remove checked
                </button>
              )}
              <button
                type="button"
                className="cart-link-btn danger"
                onClick={onClearAll}
              >
                Clear list
              </button>
            </div>
          </div>

          <div className="cart-groups">
            {summary.byAisle.map(([aisle, items]) => (
              <div key={aisle} className="cart-aisle-group">
                <div className="cart-aisle-title">{formatAisleLabel(aisle)}</div>
                {items.map((item) => (
                  <div
                    key={item.id}
                    className={`cart-row ${item.checked ? "is-checked" : ""}`}
                  >
                    <label className="cart-row-main">
                      <input
                        type="checkbox"
                        checked={item.checked}
                        onChange={() => onToggleCheck(item.id)}
                      />
                      <span className="cart-row-name">
                        {item.emoji && (
                          <span aria-hidden="true" style={{ marginRight: 5 }}>
                            {item.emoji}
                          </span>
                        )}
                        <strong>{item.brand}</strong> {item.name}
                      </span>
                    </label>

                    <div className="cart-row-controls">
                      <div className="qty-stepper">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${item.name}`}
                          onClick={() => onUpdateQty(item.id, -1)}
                        >
                          −
                        </button>
                        <span>{item.qty}</span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${item.name}`}
                          onClick={() => onUpdateQty(item.id, 1)}
                        >
                          +
                        </button>
                      </div>
                      <span className="cart-line-price">
                        ${item.lineTotal.toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        className="cart-bar"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
      >
        <div className="cart-bar-left">
          <span className="cart-count-pill">{summary.totalItems}</span>
          <span>{isOpen ? "Hide shopping list" : "View shopping list"}</span>
          {summary.totalSavings > 0 && (
            <span className="cart-savings-pill">
              Saving ${summary.totalSavings.toFixed(2)}
            </span>
          )}
        </div>
        <div className="cart-bar-right">
          <strong className="cart-total">${summary.totalCost.toFixed(2)}</strong>
          <span className="cart-chevron">{isOpen ? "▼" : "▲"}</span>
        </div>
      </button>
    </div>
  );
}
