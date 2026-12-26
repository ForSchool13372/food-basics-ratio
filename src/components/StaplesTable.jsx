import "../styles/theme.css";
import { formatAisleLabel } from "../utils/labels";

export function StaplesTable({ items, getUnitPriceLabel, getProteinEfficiency }) {
  if (items.length === 0) {
    return <p className="muted">No staples match your current filters.</p>;
  }

  return (
    <div className="table-wrap">
      <table className="staples-table">
        <thead>
          <tr>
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

            return (
              <tr key={item.id}>
                <td>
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
