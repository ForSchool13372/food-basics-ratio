export function getEffectivePrice(item) {
  return item.salePriceCad ?? item.priceCad;
}

export function getUnitPriceLabel(item) {
  const price = getEffectivePrice(item);
  if (!item.quantity || item.quantity <= 0 || price == null) return "N/A";

  if (item.unitType === "weight") {
    const per100g = (price / item.quantity) * 100;
    return `$${per100g.toFixed(2)} / 100g`;
  }
  if (item.unitType === "volume") {
    const per100ml = (price / item.quantity) * 100;
    return `$${per100ml.toFixed(2)} / 100ml`;
  }
  const perUnit = price / item.quantity;
  return `$${perUnit.toFixed(2)} / ${item.unit || "item"}`;
}

export function getProteinEfficiency(item) {
  const price = getEffectivePrice(item);
  if (!item.proteinG || item.proteinG <= 0 || price == null) return null;
  const costPer10gProtein = (price / item.proteinG) * 10;
  return `$${costPer10gProtein.toFixed(2)} / 10g protein`;
}

export function getComparableScore(item) {
  const price = getEffectivePrice(item);
  if (!item.quantity || item.quantity <= 0 || price == null) {
    return Number.POSITIVE_INFINITY;
  }
  if (item.unitType === "weight" || item.unitType === "volume") {
    return (price / item.quantity) * 100;
  }
  return price / item.quantity;
}

export function getProteinPerDollar(item) {
  const effectivePrice = getEffectivePrice(item);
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

export function findBetterSwap(item, staples, { minSavingsPct = 5 } = {}) {
  if (!item || !Array.isArray(staples)) return null;

  const currentScore = getComparableScore(item);
  if (!Number.isFinite(currentScore)) return null;

  const currentPrice = getEffectivePrice(item);
  if (currentPrice == null) return null;

  let best = null;

  for (const candidate of staples) {
    if (!candidate || candidate.id === item.id) continue;
    if (candidate.category !== item.category) continue;
    if (candidate.unitType !== item.unitType) continue;
    if (!item.subCategory || candidate.subCategory !== item.subCategory) continue;

    const candidateScore = getComparableScore(candidate);
    if (!Number.isFinite(candidateScore) || candidateScore >= currentScore) {
      continue;
    }

    const savingsPct = ((currentScore - candidateScore) / currentScore) * 100;
    if (savingsPct < minSavingsPct) continue;

    const candidatePrice = getEffectivePrice(candidate);
    if (candidatePrice == null) continue;

    const unitDelta = currentPrice - candidatePrice;

    if (!best || candidateScore < best.candidateScore) {
      best = {
        item: candidate,
        candidateScore,
        savingsPct,
        unitDelta,
      };
    }
  }

  if (!best) return null;

  return {
    item: best.item,
    savingsPct: Number(best.savingsPct.toFixed(1)),
    unitDelta: Number(best.unitDelta.toFixed(2)),
    label:
      best.unitDelta > 0
        ? `Save $${best.unitDelta.toFixed(2)} (${best.savingsPct.toFixed(0)}% unit)`
        : `${best.savingsPct.toFixed(0)}% cheaper unit`,
  };
}
