import { useMemo, useState } from "react";
import { formatAisleLabel } from "../utils/labels";
import { findBetterSwap } from "../utils/ratios";

export function ShoppingListDrawer({
  staples,
  cart, // { [itemId]: { qty: number, checked: boolean } }
  onUpdateQty,
  onSetQty, // (itemId, nextQty) => void — remove item if <= 0
  onSwapItem, // (oldId, newId) => void
  onToggleCheck,
  onClearChecked,
  onClearAll,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [draftQtys, setDraftQtys] = useState({}); // { [itemId]: string }

  const summary = useMemo(() => {
    const entries = Object.entries(cart)
      .map(([id, state]) => {
        const item = staples.find((s) => String(s.id) === String(id));
        if (!item || state.qty <= 0) return null;
        const unitPrice = item.salePriceCad ?? item.priceCad;
        const regularSavings =
          item.salePriceCad != null && item.priceCad > item.salePriceCad
            ? (item.priceCad - item.salePriceCad) * state.qty
            : 0;
        const swap = onSwapItem ? findBetterSwap(item, staples) : null;
        return {
          ...item,
          qty: state.qty,
          checked: Boolean(state.checked),
          unitPrice,
          lineTotal: unitPrice * state.qty,
          lineSavings: regularSavings,
          swap,
        };
      })
      .filter(Boolean);

    const totalItems = entries.reduce((sum, e) => sum + e.qty, 0);
    const totalCost = entries.reduce((sum, e) => sum + e.lineTotal, 0);
    const totalSavings = entries.reduce((sum, e) => sum + e.lineSavings, 0);
    const checkedCount = entries.filter((e) => e.checked).length;

    const byAisle = entries.reduce((acc, entry) => {
      const aisle = entry.category || "other";
      if (!acc[aisle]) acc[aisle] = [];
      acc[aisle].push(entry);
      return acc;
    }, {});

    // Sort aisles alphabetically, and push checked items to the bottom of each aisle
    const sortedAisles = Object.entries(byAisle)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([aisle, items]) => [
        aisle,
        [...items].sort((a, b) => Number(a.checked) - Number(b.checked)),
      ]);

    return {
      entries,
      byAisle: sortedAisles,
      totalItems,
      totalCost,
      totalSavings,
      checkedCount,
    };
  }, [cart, staples, onSwapItem]);

  const commitDraftQty = (itemId, fallbackQty) => {
    const key = String(itemId);
    const raw = draftQtys[key];

    setDraftQtys((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });

    if (raw === undefined) return;
    const trimmed = raw.trim();
    if (trimmed === "") {
      onSetQty?.(itemId, fallbackQty);
      return;
    }

    const parsed = Math.floor(Number(trimmed));
    if (!Number.isFinite(parsed)) {
      onSetQty?.(itemId, fallbackQty);
      return;
    }

    onSetQty?.(itemId, Math.max(0, parsed));
  };

  if (summary.entries.length === 0) return null;

  return (
    <div
      className={`cart-drawer ${isOpen ? "is-open" : ""}`}
      onKeyDown={(e) => {
        if (e.key === "Escape" && isOpen) setIsOpen(false);
      }}
    >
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
            {summary.byAisle.map(([aisle, items]) => {
              const remainingInAisle = items.filter((i) => !i.checked).length;

              return (
                <div key={aisle} className="cart-aisle-group">
                  <div className="cart-aisle-title">
                    {formatAisleLabel(aisle)} ({remainingInAisle}/{items.length})
                  </div>
                  {items.map((item) => {
                    const key = String(item.id);
                    const inputValue = draftQtys[key] ?? String(item.qty);

                    return (
                      <div
                        key={item.id}
                        className={`cart-row ${item.checked ? "is-checked" : ""}`}
                        style={{ flexWrap: "wrap" }}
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
                            <input
                              type="number"
                              inputMode="numeric"
                              min={0}
                              step={1}
                              className="qty-input"
                              aria-label={`Quantity of ${item.name}`}
                              value={inputValue}
                              onFocus={(e) => e.target.select()}
                              onChange={(e) => {
                                const nextVal = e.target.value;
                                setDraftQtys((prev) => ({
                                  ...prev,
                                  [key]: nextVal,
                                }));
                                const parsed = Math.floor(Number(nextVal));
                                if (
                                  nextVal.trim() !== "" &&
                                  Number.isFinite(parsed) &&
                                  parsed > 0
                                ) {
                                  onSetQty?.(item.id, parsed);
                                }
                              }}
                              onBlur={() => commitDraftQty(item.id, item.qty)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.currentTarget.blur();
                                } else if (e.key === "Escape") {
                                  e.stopPropagation();
                                  setDraftQtys((prev) => {
                                    const next = { ...prev };
                                    delete next[key];
                                    return next;
                                  });
                                  e.currentTarget.blur();
                                }
                              }}
                            />
                            <button
                              type="button"
                              aria-label={`Increase quantity of ${item.name}`}
                              onClick={() => onUpdateQty(item.id, 1)}
                            >
                              +
                            </button>
                          </div>
                          <div style={{ textAlign: "right", minWidth: 54 }}>
                            <div className="cart-line-price">
                              ${item.lineTotal.toFixed(2)}
                            </div>
                            {item.lineSavings > 0 && (
                              <div
                                style={{
                                  fontSize: "0.7rem",
                                  color: "#14532d",
                                  fontWeight: 600,
                                }}
                              >
                                Save ${item.lineSavings.toFixed(2)}
                              </div>
                            )}
                          </div>
                        </div>

                        {item.swap && !item.checked && (
                          <div style={{ width: "100%", paddingLeft: 24, marginTop: 4 }}>
                            <button
                              type="button"
                              onClick={() => onSwapItem(item.id, item.swap.item.id)}
                              style={{
                                fontSize: "0.72rem",
                                background: "#ecfdf5",
                                color: "#14532d",
                                border: "1px solid #bbf7d0",
                                borderRadius: 999,
                                padding: "2px 8px",
                                cursor: "pointer",
                                fontWeight: 600,
                                textAlign: "left",
                              }}
                            >
                              Swap → {item.swap.item.brand} {item.swap.item.name} ({item.swap.label})
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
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
