import { useEffect, useRef, useState } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import {
  MONTHS,
  toNumber,
  buildBudget,
  buildIrregularIncome,
  buildExpenses,
} from "@/lib/budgetConfig";

export const useBudgetData = () => {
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

      const months = buildBudget(raw);
      setIrregularIncome(months);
      lastSavedIrr.current = months;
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

  const incomeBase = irregular ? Math.round(averageIncome) : toNumber(income);

  const balance = incomeBase - totalExpenses;

  return {
    income,
    irregularIncome,
    expenses,
    irregular,
    loaded,

    handleBudgetChange,
    handleBlur,
    handleIrregularBudgetChange,
    handleBlurIrr,
    handleExpenseChange,
    handleBlurEx,
    handleIrregularChange,

    totalExpenses,
    yearlyincome,
    averageIncome,
    balance,
    incomeBase,
  };
};
