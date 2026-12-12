import React, { useEffect, useRef, useState } from "react";
import "./Bugdet.css";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const iMONTHS = [
  { key: "Jan" },
  { key: "Feb" },
  { key: "Mar" },
  { key: "Apr" },
  { key: "May" },
  { key: "Jun" },
  { key: "Jul" },
  { key: "Aug" },
  { key: "Sep" },
  { key: "Oct" },
  { key: "Nov" },
  { key: "Dec" },
];

const CATEGORIES = [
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
    inputClass:
      "accent font-medium border-2 border-[hsl(180,100%,39%)]",
  },
  { key: "🧾", label: "OTHER EXPENSES" },
];

const toNumber = (v) => Number(v) || 0;

const buildBudget = (value) =>
  Object.fromEntries(MONTHS.map((m) => [m, value]));

const buildIrregularIncome = (value) =>
  Object.fromEntries(iMONTHS.map((c) => [c.key, value]));

const buildExpenses = (value) =>
  Object.fromEntries(CATEGORIES.map((c) => [c.key, value]));

const Budget = () => {
  const [income, setIncome] = useState("1200");
  const [irregularIncome, setIrregularIncome] = useState(
    buildIrregularIncome("1200"),
  );
  const [expenses, setExpenses] = useState(buildExpenses("100"));
  const [loaded, setLoaded] = useState(false);
  const [irregular, setIrregular] = useState(false);
  const saveTimer = useRef(null);
  const lastSaved = useRef("1200");
  const saveIrrTimer = useRef(null);
  const lastSavedIrr = useRef(buildIrregularIncome("1200"));
  const saveTimerEx = useRef(null);
  const lastSavedEx = useRef(buildExpenses("100"));

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setLoaded(false);
        return;
      }
      try {
        const snap = await getDoc(doc(db, "budgets", user.uid));
        const exSnap = await getDoc(doc(db, "expenses", user.uid));
        if (exSnap.exists()) {
          const saved = Object.fromEntries(
            Object.entries(exSnap.data()).map(([k, v]) => [k, String(v)]),
          );
          const merged = { ...buildExpenses("100"), ...saved };
          setExpenses(merged);
          lastSavedEx.current = merged;
        }
        if (snap.exists()) {
          const data = snap.data();

          const savedIncome = String(data.Jan ?? 1200);
          setIncome(savedIncome);
          lastSaved.current = savedIncome;

          const months = Object.fromEntries(
            MONTHS.map((m) => [m, String(data[m] ?? 1200)]),
          );
          setIrregularIncome(months);
          lastSavedIrr.current = months;

          setIrregular(data.irregular ?? false);
        }
      } catch (err) {
        console.error("Failed to load budget:", err);
      }
      setLoaded(true);
    });

    return () => {
      unsubscribe();
      clearTimeout(saveTimer.current);
      clearTimeout(saveTimerEx.current);
      clearTimeout(saveIrrTimer.current);
    };
  }, []);

  const saveBudget = async (raw) => {
    if (raw === lastSaved.current) return;
    const user = auth.currentUser;
    if (!user) return;
    try {
      await setDoc(doc(db, "budgets", user.uid), buildBudget(toNumber(raw)), {
        merge: true,
      });
      lastSaved.current = raw;
    } catch (err) {
      console.error("Failed to save budget:", err);
    }
  };

  const handleBudgetChange = (e) => {
    const raw = e.target.value;
    setIncome(raw);
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => saveBudget(raw), 500);
  };

  const saveIrrBudget = async (data) => {
    if (JSON.stringify(data) === JSON.stringify(lastSavedIrr.current)) return;
    const user = auth.currentUser;
    if (!user) return;
    try {
      const numeric = Object.fromEntries(
        Object.entries(data).map(([k, v]) => [k, toNumber(v)]),
      );
      await setDoc(doc(db, "budgets", user.uid), numeric, { merge: true });
      lastSavedIrr.current = data;
    } catch (error) {
      console.error(error);
    }
  };

  const handleIrregularBudgetChange = (key, raw) => {
    const next = { ...irregularIncome, [key]: raw };
    setIrregularIncome(next);
    clearTimeout(saveIrrTimer.current);
    saveIrrTimer.current = setTimeout(() => saveIrrBudget(next), 500);
  };

  const handleBlur = () => {
    clearTimeout(saveTimer.current);
    saveBudget(income);
  };

  const saveExpenses = async (data) => {
    if (JSON.stringify(data) === JSON.stringify(lastSavedEx.current)) return;
    const user = auth.currentUser;
    if (!user) return;
    try {
      const numeric = Object.fromEntries(
        Object.entries(data).map(([k, v]) => [k, toNumber(v)]),
      );
      await setDoc(doc(db, "expenses", user.uid), numeric, { merge: true });
      lastSavedEx.current = data;
    } catch (error) {
      console.error(error);
    }
  };

  const handleExpenseChange = (key, raw) => {
    const next = { ...expenses, [key]: raw };
    setExpenses(next);
    clearTimeout(saveTimerEx.current);
    saveTimerEx.current = setTimeout(() => saveExpenses(next), 500);
  };

  const handleBlurEx = () => {
    clearTimeout(saveTimerEx.current);
    saveExpenses(expenses);
  };

  const handleBlurIrr = () => {
    clearTimeout(saveIrrTimer.current);
    saveIrrBudget(irregularIncome);
  };

  const handleIrregularChange = async () => {
    const user = auth.currentUser;
    if (!user) return;

    const next = !irregular;
    setIrregular(next);

    try {
      await setDoc(
        doc(db, "budgets", user.uid),
        { irregular: next },
        { merge: true },
      );
    } catch (error) {
      console.error(error);
    }
  };

  const totalExpenses = Object.values(expenses).reduce(
    (sum, v) => sum + toNumber(v),
    0,
  );

  const yearlyincome = Object.values(irregularIncome)
    .map(toNumber)
    .reduce((sum, v) => sum + v, 0);

  const averageIncome = yearlyincome / 12;

  const balance = toNumber(income) - totalExpenses;

  const irregularBalance = Math.round(averageIncome) - totalExpenses;

  return (
    <div className="mx-auto px-auto max-w-245 p-6">
      <div className="p-8 border border-gray-200 rounded-xl">
        <div className="mb-3.5 rounded-xl text-[8px] light-text tracking-[3px]">
          ADJUST YOUR MONTHLY BUDGET
        </div>

        <div
          className={`flex justify-between ${!irregular ? "mb-10 pb-8 border-b border-b-gray-300" : ""}
         max-sm:flex-col max-sm:gap-6`}
        >
          <div
            className={`${irregular ? "hidden transition-all duration-75" : ""}`}
          >
            <label
              className="text-[8px] text-[hsl(180,100%,39%)] tracking-[3px]"
              htmlFor="1"
            >
              💰 MONTHLY TAKE-HOME INCOME
            </label>
            <div>
              <span className="text-sm light-text">₵</span>
              <input
                onChange={handleBudgetChange}
                onBlur={handleBlur}
                id="1"
                className="ml-2 p-2 w-40 border-2 border-[hsl(180,100%,39%)] rounded-md font-medium text-xl 
              text-[hsl(180,100%,39%)] outline-0"
                type="number"
                value={income}
                disabled={!loaded}
                autoComplete="off"
                min={0}
                step={1}
              />
            </div>
          </div>
          <div
            className={`h-fit max-w-60 flex px-5 py-3 gap-2 ${irregular ? "bg-cyan-50 border border-cyan-300 rounded-md" : " border border-gray-300 rounded-md"}
           `}
          >
            <div
              onClick={handleIrregularChange}
              className={`relative w-9 h-5 p-1  cursor-pointer transition-all duration-75
                ${
                  irregular
                    ? "toggle-on bg-[hsl(180,100%,39%)] rounded-[10px]"
                    : "toggle-off bg-gray-300 rounded-[10px]"
                }`}
            ></div>
            <div
              className={`text-[10px] font-black tracking-[1px] ${irregular ? "accent" : "light-text"} cursor-default`}
            >
              IRREGULAR INCOME
              <div className="text-[9px] font-extralight tracking-[1px] light-text cursor-default">
                Set different income per month
              </div>
            </div>
          </div>
          {irregular && (
            <div className="flex py-1 px-3 border border-cyan-300 rounded-lg bg-cyan-50 text-gray-800">
              <div>
                <div className="flex flex-col py-2 px-4 border-r-2 border-gray-300">
                  <span className="text-[16px] ">Yearly Income:</span>
                  <span className="text-[14px] font-extrabold accent">
                    ₵{yearlyincome.toLocaleString()}
                  </span>
                </div>
              </div>
              <div className="flex flex-col py-2 px-4">
                <span className="text-[16px] ">Average income:</span>
                <span className="text-[14px] font-extrabold accent">
                  ₵{Math.round(averageIncome).toLocaleString()}
                </span>
              </div>
            </div>
          )}
        </div>
        <div
          className={`${!irregular ? "hidden" : ""} pt-5 mb-10 pb-8 border-b border-b-gray-300`}
        >
          <div className="mb-3.5 rounded-xl text-[8px] light-text tracking-[3px]">
            <span>📅</span> Monthly Income
          </div>
          <div className="grid-irr gap-4">
            {iMONTHS.map(({ key }) => (
              <div
                key={key}
                className="flex flex-col gap-1 items-start text-xs light-text"
              >
                <label htmlFor="">{key}</label>
                <div className="flex gap-1 items-center text-xs">
                  <span className="text-[11px] text-gray-600">₵</span>
                  <input
                    className="max-w-29.5 p-1.5 text-cyan-500 border border-cyan-500 rounded-md 
                    shrink outline-none"
                    type="number"
                    onChange={(e) => {
                      handleIrregularBudgetChange(key, e.target.value);
                    }}
                    onBlur={handleBlurIrr}
                    value={irregularIncome[key]}
                    min="0"
                    step={1}
                    autoComplete="off"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="grid-two">
          {CATEGORIES.map(
            ({
              key,
              label,
              inputClass = "bold-text border-gray-300",
              symbolClass = "light-text",
              labelClass = "light-text",
            }) => (
              <div key={key} className="flex flex-col gap-1">
                <label className={`flex gap-2 text-[9px] py-1 ${labelClass}`}>
                  <span>{key}</span> {label}
                </label>
                <div className="flex items-center gap-1.5">
                  <span className={`text-xs ${symbolClass}`}>₵</span>
                  <input
                    type="number"
                    value={expenses[key]}
                    onChange={(e) => handleExpenseChange(key, e.target.value)}
                    onBlur={handleBlurEx}
                    disabled={!loaded}
                    autoComplete="off"
                    min={0}
                    step={1}
                    className={`w-full px-3 py-2 border ${inputClass} rounded-lg outline-0 text-sm`}
                  />
                </div>
              </div>
            ),
          )}
        </div>

        <div
          className="flex justify-between items-center mt-8 px-5 py-4.5 border
           border-[hsl(180,100%,39%)] rounded-lg text-[9px] bg-[hsl(180,100%,97%)]
            light-text tracking-widest"
        >
          MONTHLY BALANCE
          {!irregular ? (
            <span
              className={`text-2xl font-extrabold ${balance < 0 ? "text-red-500" : "accent"}`}
            >
              {balance < 0 ? "-" : "+"}₵{Math.abs(balance).toLocaleString()}
            </span>
          ) : (
            <span
              className={`text-2xl font-extrabold ${irregularBalance < 0 ? "text-red-500" : "accent"}`}
            >
              {irregularBalance < 0 ? "-" : "+"}₵
              {Math.abs(irregularBalance).toLocaleString()}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
export default Budget;
