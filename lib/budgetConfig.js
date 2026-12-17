export const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

export const iMONTHS = MONTHS.map((key) => ({ key }));

export const CATEGORIES = [
  { key: "🍲", label: "FOOD & GROCERIES" },
  { key: "🏡", label: "RENT & HOUSING" },
  { key: "🚘", label: "TRANSPORT" },
  { key: "💡", label: "UTILITIES" },
  { key: "🩹", label: "HEALTHCARE" },
  { key: "🎮", label: "ENTERTAINMENT" },
  { key: "🧥", label: "CLOTHING" },
  {
    key: "💸",
    label: "SAVINGS & INVESTMENTS",
    labelClass: "accent",
    symbolClass: "accent",
    inputClass: "accent font-medium border-2 border-[hsl(180,100%,39%)]",
    barClass: "bg-cyan-400"
  },
  { key: "🧾", label: "OTHER EXPENSES" },
];

export const toNumber = (v) => Number(v) || 0;

export const buildBudget = (value) =>
  Object.fromEntries(MONTHS.map((m) => [m, value]));

export const buildIrregularIncome = (value) =>
  Object.fromEntries(iMONTHS.map((c) => [c.key, value]));

export const buildExpenses = (value) =>
  Object.fromEntries(CATEGORIES.map((c) => [c.key, value]));