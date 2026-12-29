# Food Basics Unit-Price Comparator

[![Live Demo](https://img.shields.io/badge/Live_Demo-Visit_App-1f4e3d?style=for-the-badge)](https://forschool13372.github.io/food-basics-ratio/)
![React](https://img.shields.io/badge/React-Vite-61DAFB?style=for-the-badge&logo=react&logoColor=black)

A lightweight **React + Vite** web app for comparing grocery staples at Food Basics by normalized unit cost (`g`, `ml`, or `ea`), regular vs. sale pricing, and protein-per-dollar efficiency.

---

## Features

- **Quick Aisle Compare:** Side-by-side per-100g calculator for fast shelf checks while shopping.
- **Search, Filter & Sort:** Search by brand or item name, filter by aisle (`Produce`, `Dairy & Eggs`, `Pantry`), toggle **Deals only**, and sort by best unit ratio, lowest price, or protein efficiency.
- **Grocery-Aisle Theme:** Forest-green and cream UI with readable aisle labels, strikethrough regular prices, and clear sale badges.

## Preview

<p align="center">
  <img width="748" alt="Food Basics Unit-Price Comparator screenshot" src="[https://github.com/user-attachments/assets/e71c7d62-978f-415f-944e-dac7b6733904](https://github.com/user-attachments/assets/e71c7d62-978f-415f-944e-dac7b6733904)" />
</p>

## Project Structure

```text
src/
├── components/
│   ├── QuickCompareCard.jsx   # Side-by-side per-100g shelf calculator
│   ├── Toolbar.jsx            # Search, aisle filters, deals toggle & sorting
│   └── StaplesTable.jsx       # Main unit-price comparison table
├── data/
│   └── staples.json           # Local Food Basics price snapshots
├── styles/
│   └── theme.css              # Forest-green & cream styling
├── utils/
│   ├── labels.js              # Human-readable label formatters
│   └── ratios.js              # Unit cost & protein-per-dollar calculations
└── App.jsx
```

## Getting Started

Clone the repo and run it locally:

```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```

Other useful scripts:

```bash
npm run lint    # Check code style and linting
npm run build   # Build for production
```

## Data Disclaimer

Prices, promo tags, and verification dates reflect local Toronto snapshots stored in `src/data/staples.json` and may change in-store.
