import "../styles/theme.css";
import { formatAisleLabel } from "../utils/labels";

export function StaplesTable({
  items,
  getUnitPriceLabel,
  getProteinEfficiency,
  selectedIds = { a: null, b: null },
  onSelectItem,
}) {
  if (items.length === 0) {
    return <p className="muted">No staples match your current filters.</p>;
  }

  return (
    <div className="table-wrap">
      <table className="staples-table">
        <thead>
          <tr>
            <th>Compare</th>
            <th>Item</th>
            <th>Aisle</th>
            <th>Price</th>
            <th>Unit Ratio</th>
            <th>Protein Value</th>
            <th>Verified</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const effectivePrice = item.salePriceCad ?? item.priceCad;
            const proteinValue = getProteinEfficiency(item);
            const isA = selectedIds.a === item.id;
            const isB = selectedIds.b === item.id;

            return (
              <tr
                key={item.id}
                onClick={() => onSelectItem?.(item)}
                style={{
                  cursor: "pointer",
                  background: isA || isB ? "rgba(34, 197, 94, 0.12)" : undefined,
                }}
                title="Click to compare in Quick Aisle Compare"
              >
                <td style={{ width: 70, fontWeight: 600 }}>
                  {isA ? "Item A" : isB ? "Item B" : <span className="muted">Select</span>}
                </td>
                <td>
                  {item.emoji && (
                    <span aria-hidden="true" style={{ marginRight: 6 }}>
                      {item.emoji}
                    </span>
                  )}
                  <strong>{item.brand}</strong> {item.name}
                </td>
                <td>{formatAisleLabel(item.category)}</td>
                <td>
                  ${effectivePrice.toFixed(2)}
                  {item.salePriceCad != null && (
                    <>
                      <span className="badge-sale">Sale</span>
                      <span className="muted reg-price">
                        (reg ${item.priceCad.toFixed(2)})
                      </span>
                    </>
                  )}
                </td>
                <td>{getUnitPriceLabel(item)}</td>
                <td className={proteinValue == null ? "muted" : undefined}>
                  {proteinValue == null ? "—" : proteinValue}
                </td>
                <td className="muted">{item.lastVerified}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
