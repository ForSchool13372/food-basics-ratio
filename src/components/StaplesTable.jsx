import { formatAisleLabel } from "../utils/labels";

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
            const proteinValue = showProtein ? getProteinEfficiency(item) : null;
            const isA = selectedIds.a === item.id;
            const isB = selectedIds.b === item.id;
            const qtyInList = cart[item.id]?.qty ?? 0;

            return (
              <tr
                key={item.id}
                onClick={() => onSelectItem?.(item)}
                style={{
                  cursor: "pointer",
                  background: isA || isB ? "rgba(34, 197, 94, 0.12)" : undefined,
                }}
                title="Click row to compare in Quick Aisle Compare"
              >
                <td
                  style={{ width: 68 }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    className={`list-add-btn ${qtyInList > 0 ? "is-added" : ""}`}
                    onClick={() => onUpdateQty?.(item.id, 1)}
                    title={
                      qtyInList > 0
                        ? `${qtyInList} in list — click to add another`
                        : "Add to shopping list"
                    }
                    aria-label={`Add ${item.name} to shopping list`}
                  >
                    {qtyInList > 0 ? `+${qtyInList}` : "+ List"}
                  </button>
                </td>
                <td style={{ width: 78, fontWeight: 600 }}>
                  {isA ? (
                    <span style={{ color: "var(--accent)" }}>Item A</span>
                  ) : isB ? (
                    <span style={{ color: "var(--accent)" }}>Item B</span>
                  ) : (
                    <span className="muted">+ Compare</span>
                  )}
                </td>
                <td>
                  {item.emoji && (
                    <span aria-hidden="true" style={{ marginRight: 6 }}>
                      {item.emoji}
                    </span>
                  )}
                  <strong>{item.brand}</strong> {item.name}
                </td>
                <td className="muted">{formatAisleLabel(item.category)}</td>
                <td>
                  <span className="price-cell">
                    <span>${effectivePrice.toFixed(2)}</span>
                    {item.salePriceCad != null && (
                      <>
                        <span className="badge-sale">Sale</span>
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
