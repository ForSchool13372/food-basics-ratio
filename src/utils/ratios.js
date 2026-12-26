export function getUnitPriceLabel(item) {
  if (!item.quantity || item.quantity <= 0) return "N/A";

  if (item.unitType === "weight") {
    const per100g = (item.priceCad / item.quantity) * 100;
    return `$${per100g.toFixed(2)} / 100g`;
  }
  if (item.unitType === "volume") {
    const per100ml = (item.priceCad / item.quantity) * 100;
    return `$${per100ml.toFixed(2)} / 100ml`;
  }
  const perUnit = item.priceCad / item.quantity;
  return `$${perUnit.toFixed(2)} / ${item.unit || "item"}`;
}

export function getProteinEfficiency(item) {
  if (!item.proteinG || item.proteinG <= 0) return null;
  const costPer10gProtein = (item.priceCad / item.proteinG) * 10;
  return `$${costPer10gProtein.toFixed(2)} / 10g protein`;
}

export function getComparableScore(item) {
  if (!item.quantity || item.quantity <= 0) return Number.POSITIVE_INFINITY;
  if (item.unitType === "weight" || item.unitType === "volume") {
    return (item.priceCad / item.quantity) * 100;
  }
  return item.priceCad / item.quantity;
}

export function getProteinPerDollar(item) {
  const effectivePrice = item.salePriceCad ?? item.priceCad;
  if (
    item.proteinG == null ||
    item.proteinG <= 0 ||
    effectivePrice == null ||
    effectivePrice <= 0
  ) {
    return null;
  }
  return item.proteinG / effectivePrice;
}
