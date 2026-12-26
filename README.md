# Food Basics Unit-Price Comparator

**Live Demo:** https://forschool13372.github.io/food-basics-ratio/

A React + Vite web app for comparing grocery staples at Food Basics by normalized unit cost (`g`, `ml`, or `ea`), regular vs. sale pricing, and protein-per-dollar efficiency.

## Features

- **Quick Aisle Compare**: Side-by-side per-100g calculator for quick shelf checks.
- **Search, Filter & Sort**: Search by brand or item, filter by aisle (`Produce`, `Dairy & Eggs`, `Pantry`), toggle **Deals only**, and sort by best unit ratio, lowest price, or protein efficiency.
- **Grocery-Aisle Theme**: Forest-green and cream styling with human-readable aisle labels, strikethrough regular prices, and sale badges.

## Project Structure

```text
src/
├── components/
│   ├── QuickCompareCard.jsx
│   ├── Toolbar.jsx
│   └── StaplesTable.jsx
├── data/
│   └── staples.json
├── styles/
│   └── theme.css
├── utils/
│   ├── labels.js
│   └── ratios.js
└── App.jsx
```

## Run Locally

```bash
npm install
npm run dev
npm run lint
npm run build
```

## Example Screenshot

<img width="748" height="938" alt="image" src="https://github.com/user-attachments/assets/e71c7d62-978f-415f-944e-dac7b6733904" />

## Note on Data

Prices, promo tags, and verification dates reflect local Toronto snapshots and can change in-store.
