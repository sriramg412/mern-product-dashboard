export function formatCurrency(value) {
  const num = Number(value) || 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(num);
}

export function getStockMeta(stockValue) {
  const stock = stockValue === undefined || stockValue === null ? 15 : Number(stockValue);
  if (stock <= 0) {
    return {
      label: "Out of Stock",
      badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
      dotClass: "bg-rose-500",
      stock,
    };
  }
  if (stock <= 5) {
    return {
      label: `Low Stock (${stock})`,
      badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
      dotClass: "bg-amber-500",
      stock,
    };
  }
  return {
    label: `In Stock (${stock})`,
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dotClass: "bg-emerald-500",
    stock,
  };
}

const CATEGORY_PALETTE = [
  "bg-indigo-50 text-indigo-700 border-indigo-200/80",
  "bg-violet-50 text-violet-700 border-violet-200/80",
  "bg-sky-50 text-sky-700 border-sky-200/80",
  "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  "bg-amber-50 text-amber-700 border-amber-200/80",
  "bg-rose-50 text-rose-700 border-rose-200/80",
];

export function getCategoryBadgeClass(category = "") {
  let hash = 0;
  for (let i = 0; i < category.length; i += 1) {
    hash = category.charCodeAt(i) + ((hash << 5) - hash);
  }
  return CATEGORY_PALETTE[Math.abs(hash) % CATEGORY_PALETTE.length];
}
