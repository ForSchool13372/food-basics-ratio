import { formatAisleLabel } from "../utils/labels";

function formatSize(item) {
  if (!item.quantity || !item.unit) return null;
  if (item.unit === "eggs") return `${item.quantity} eggs`;
  return `${item.quantity} ${item.unit}`;
}

export function StaplesTable({
  items,
  getUnitPriceLabel,
  getProteinEfficiency,
  selectedIds = { a: null, b: null },
  onSelectItem,
  showProtein = false,
  cart = {},
  onUpdateQty,
}) {
  if (items.length === 0) {
    return <p className="muted">No staples match your current filters.</p>;
  }

  const handleRowKeyDown = (e, item) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelectItem?.(item);
    }
  };

  return (
    <div className="table-wrap">
      <table className="staples-table">
        <thead>
          <tr>
            <th>List</th>
            <th>Compare</th>
            <th>Item</th>
            <th>Aisle</th>
            <th>Price</th>
            <th>Unit Ratio</th>
            {showProtein && <th>Protein Value</th>}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const effectivePrice = item.salePriceCad ?? item.priceCad;
            const isOnSale =
              item.salePriceCad != null && item.priceCad > item.salePriceCad;
            const pctOff = isOnSale
              ? Math.round(
                  ((item.priceCad - item.salePriceCad) / item.priceCad) * 100
                )
              : 0;
            const sizeLabel = formatSize(item);
            const proteinValue = showProtein ? getProteinEfficiency(item) : null;
            const isA = selectedIds.a === item.id;
            const isB = selectedIds.b === item.id;
            const qtyInList = cart[item.id]?.qty ?? 0;

            return (
              <tr
                key={item.id}
                onClick={() => onSelectItem?.(item)}
                onKeyDown={(e) => handleRowKeyDown(e, item)}
                tabIndex={0}
                aria-selected={isA || isB}
                style={{
                  cursor: "pointer",
                  background: isA
                    ? "rgba(34, 197, 94, 0.14)"
                    : isB
                    ? "rgba(59, 130, 246, 0.14)"
                    : undefined,
                }}
                title="Click row to compare in Quick Compare"
              >
                <td
                  style={{ width: 92 }}
                  onClick={(e) => e.stopPropagation()}
                  onKeyDown={(e) => e.stopPropagation()}
                >
                  {qtyInList > 0 ? (
                    <div
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                      }}
                    >
                      <button
                        type="button"
                        className="list-add-btn"
                        style={{ padding: "2px 7px", minWidth: 24 }}
                        onClick={() => onUpdateQty?.(item.id, -1)}
                        aria-label={`Remove one ${item.name} from shopping list`}
                      >
                        −
                      </button>
                      <span
                        style={{
                          minWidth: 18,
                          textAlign: "center",
                          fontWeight: 600,
                          fontSize: "0.85rem",
                        }}
                      >
                        {qtyInList}
                      </span>
                      <button
                        type="button"
                        className="list-add-btn is-added"
                        style={{ padding: "2px 7px", minWidth: 24 }}
                        onClick={() => onUpdateQty?.(item.id, 1)}
                        aria-label={`Add another ${item.name} to shopping list`}
                      >
                        +
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="list-add-btn"
                      onClick={() => onUpdateQty?.(item.id, 1)}
                      aria-label={`Add ${item.name} to shopping list`}
                    >
                      + List
                    </button>
                  )}
                </td>

                <td style={{ width: 78, fontWeight: 600 }}>
                  {isA ? (
                    <span style={{ color: "var(--accent)" }}>Item A</span>
                  ) : isB ? (
                    <span style={{ color: "#60a5fa" }}>Item B</span>
                  ) : (
                    <span className="muted">+ Compare</span>
                  )}
                </td>

                <td>
                  <div>
                    {item.emoji && (
                      <span aria-hidden="true" style={{ marginRight: 6 }}>
                        {item.emoji}
                      </span>
                    )}
                    <strong>{item.brand}</strong> {item.name}
                  </div>
                  {sizeLabel && (
                    <div className="muted" style={{ fontSize: "0.78rem" }}>
                      {sizeLabel}
                    </div>
                  )}
                </td>

                <td className="muted">{formatAisleLabel(item.category)}</td>

                <td>
                  <span className="price-cell">
                    <span>${effectivePrice.toFixed(2)}</span>
                    {isOnSale && (
                      <>
                        <span className="badge-sale">
                          {pctOff > 0 ? `-${pctOff}%` : "Sale"}
                        </span>
                        <span className="muted reg-price">
                          ${item.priceCad.toFixed(2)}
                        </span>
                      </>
                    )}
                  </span>
                </td>

                <td>
                  <strong>{getUnitPriceLabel(item)}</strong>
                </td>

                {showProtein && (
                  <td className={proteinValue == null ? "muted" : undefined}>
                    {proteinValue == null ? "—" : proteinValue}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
