"use client";
import { useBudgetData } from "@/hooks/useBudgetData";
import { createContext, useContext } from "react";

const BudgetContext = createContext(null);

export const BudgetProvider = ({ children }) => {
  const budget = useBudgetData();
  return (
    <BudgetContext.Provider value={budget}>{children}</BudgetContext.Provider>
  );
};

export const useBudget = () => {
  const ctx = useContext(BudgetContext);
  if (!ctx) throw new Error("useBudget must be used inside <BudgetProvider>");
  return ctx;
};
