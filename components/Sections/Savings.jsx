import React from "react";
import "./Savings.css";
import LineChartComponent from "../UI/Charts/LineChart";
import { MONTHS, toNumber } from "@/lib/budgetConfig";
import { useBudget } from "@/context/BudgetContext";

const Savings = () => {
  const {
    irregularIncome,
    averageIncome,
    incomeBase,
    income,
    totalExpenses,
    expenses,
  } = useBudget();

  const monthly = MONTHS.map((c, index) => {
    const amount =
      incomeBase === Math.round(averageIncome)
        ? irregularIncome[c]
        : toNumber(income);
    const month = c.toUpperCase();
    const savings = expenses["💸"];

    return {
      month,
      amount,
      totalExpenses,
      expenses,
      savings,
      index,
    };
  });

  return (
    <div className="mx-auto px-auto max-w-245 p-6">
      <div className="border border-gray-300 rounded-md p-7 mb-6">
        <div className="mb-5 font-extralight text-[10px] tracking-widest light-text">
          CUMULATIVE SAVINGS GROWTH
        </div>
        <div className="m-auto p-auto w-210 h-70">
          <LineChartComponent />
        </div>
      </div>
      <div className="mx-auto px-auto max-w-245 p-6 border border-gray-300 rounded-md">
        <div className="mb-5 font-extralight text-[10px] tracking-widest light-text">
          MONTH-BY-MONTH BREAKDOWN
        </div>
        <div
          className="grid-four px-3 py-1.5 font-extralight text-[10px] tracking-widest 
          border-b-2 border-b-gray-950 light-text"
        >
          <p>MONTH</p>
          <p>INCOME</p>
          <p>EXPENSES</p>
          <p>SAVED</p>
          <p>CUMULATIVE</p>
        </div>
        {monthly.map(({ month, amount, totalExpenses, savings, index }) => {
          const isEven = index % 2 === 1;
          const isDec = index === 11;
          return (
            <div
              key={month}
              className={`grid-four p-3 ${
                isEven && !isDec ? "bg-gray-100 border-y border-y-gray-200" : ""
              } ${isDec ? "bg-gray-100 border-t border-t-gray-200 border-b-2" : ""}`}
            >
              <p className="font-extrabold text-[11px] tracking-widest bold-text">
                {month}
              </p>
              <p className="font-bold text-xs tracking-wider accent">
                ₵{amount}
              </p>
              <p className="font-medium text-xs text-gray-800 tracking-wider">
                ₵{totalExpenses}
              </p>
              <p className="font-bold text-xs tracking-wider accent">
                ₵{savings}
              </p>
              <p className="font-black text-xs tracking-wider">
                ₵{savings * (index + 1)}
              </p>
            </div>
          );
        })}

        <div className="grid-four p-3 text-xs tracking-wider">
          <span className="font-extralight text-[10px] tracking-widest light-text">
            YEAR TOTAL
          </span>
          <span className="font-bold accent">₵{incomeBase * 12}</span>
          <span className="font-semibold">₵{totalExpenses * 12}</span>
          <span className="font-black accent">
            ₵{expenses["💸"] * 12} SAVED
          </span>
          <span></span>
        </div>
      </div>
    </div>
  );
};

export default Savings;
