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

export const ASSETS = [
  { key: "💸", label: "Cash & Savings" },
  { key: "📱", label: "Mobile Money (Momo)" },
  { key: "📈", label: "Investments" },
  { key: "🚘", label: "Vehicle" },
  { key: "📦", label: "Other Assets" },
];

export const buildDefaultAssets = () => ({
  amounts: Object.fromEntries(ASSETS.map((a) => [a.key, 0])),
  labels: Object.fromEntries(ASSETS.map((a) => [a.key, a.label])),
});

export const LIABILITIES = [
  { key: "🎓", label: "Student Loan" },
  { key: "💳", label: "Credit Card" },
  { key: "🏦", label: "Personal Loan" },
  { key: "📋", label: "Other Debts" },
];

export const buildDefaultLiabilities = () => (
  {
    amounts: Object.fromEntries(LIABILITIES.map(({key})=>([key, 0]))),
    labels: Object.fromEntries(LIABILITIES.map(({key, label})=>([key, label])))
  }
)

