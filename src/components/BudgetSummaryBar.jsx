import { useMemo } from "react";

export function BudgetSummaryBar({ staples, cart }) {
  const summary = useMemo(() => {
    let totalItems = 0;
    let totalCost = 0;
    let totalRegular = 0;
    let totalProtein = 0;

    for (const [id, entry] of Object.entries(cart)) {
      if (!entry || entry.qty <= 0) continue;
      const item = staples.find((s) => String(s.id) === String(id));
      if (!item) continue;

      const qty = entry.qty;
      const effectivePrice = item.salePriceCad ?? item.priceCad;

      totalItems += qty;
      totalCost += effectivePrice * qty;
      totalRegular += item.priceCad * qty;

      // Uses proteinGrams if present on your staple objects
      if (item.proteinGrams) {
        totalProtein += item.proteinGrams * qty;
      }
    }

    const totalSavings = Math.max(0, totalRegular - totalCost);

    return { totalItems, totalCost, totalSavings, totalProtein };
  }, [staples, cart]);

  if (summary.totalItems === 0) return null;

  return (
    <aside className="budget-summary-bar" aria-label="Cart budget summary">
      <div className="budget-stat">
        <span className="budget-label">Items</span>
        <strong className="budget-value">{summary.totalItems}</strong>
      </div>

      <div className="budget-stat">
        <span className="budget-label">Total</span>
        <strong className="budget-value">${summary.totalCost.toFixed(2)}</strong>
      </div>

      {summary.totalSavings > 0 && (
        <div className="budget-stat savings">
          <span className="budget-label">You Save</span>
          <strong className="budget-value">
            −${summary.totalSavings.toFixed(2)}
          </strong>
        </div>
      )}

      {summary.totalProtein > 0 && (
        <div className="budget-stat">
          <span className="budget-label">Est. Protein</span>
          <strong className="budget-value">{Math.round(summary.totalProtein)}g</strong>
        </div>
      )}
    </aside>
  );
}
