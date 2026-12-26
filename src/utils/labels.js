export const AISLE_LABELS = {
  produce: "Produce",
  "dairy-eggs": "Dairy & Eggs",
  pantry: "Pantry",
};

export function formatAisleLabel(category) {
  if (AISLE_LABELS[category]) return AISLE_LABELS[category];
  return category
    .split("-")
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ""))
    .join(" ");
}
