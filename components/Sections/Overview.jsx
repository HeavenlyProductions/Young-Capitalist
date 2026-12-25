import React from "react";
import BarChartComponent from "../UI/Charts/BarChart";
import { CATEGORIES, toNumber } from "@/lib/budgetConfig";
import { BudgetProvider, useBudget } from "@/context/BudgetContext";

const Overview = () => {
  const { expenses, totalExpenses } = useBudget();
  const maxExpense = Math.max(...Object.values(expenses).map(toNumber), 1);

  const barComponent = CATEGORIES.map((c) => {
    const amount = expenses[c.key];

    return {
      ...c,
      amount,
      percent: Math.round((amount / totalExpenses) * 100),
      barWidth: Math.round((amount / maxExpense) * 100),
    };
  });

  return (
    <div className="mx-auto px-auto max-w-245 p-6">
      <div className="mb-6 p-7 border border-gray-300 rounded-md">
        <div className="mb-5 font-extralight text-[10px] tracking-widest light-text">
          INCOME VS EXPENSES - MONTHLY
        </div>
        <div className="m-auto p-auto w-210 h-70">
          <BudgetProvider>
            <BarChartComponent />
          </BudgetProvider>
        </div>
      </div>

      <div className="mb-6 p-7 border border-gray-300 rounded-md">
        <div className="mb-5 font-extralight text-[10px] tracking-widest light-text">
          MONTHLY EXPENSE BREAKDOWN
        </div>

        <div className="flex flex-col gap-2.5">
          {barComponent.map(
            ({
              key,
              label,
              amount,
              percent,
              barWidth,
              labelClass = "bold-text",
              barClass = "bg-gray-800",
            }) => (
              <div key={key}>
                <div className="flex justify-between items-center py-1.5 font-extralight text-xs gap-1">
                  <div className={`tracking-wider ${labelClass}`}>
                    <span className="text-xs">{key}</span> {label.toLowerCase()}
                  </div>
                  <div className={`font-extrabold text-sm ${labelClass}`}>
                    ₵{amount}{" "}
                    <span className="font-extralight text-[8px] tracking-widest light-text">
                      ({percent}%)
                    </span>
                  </div>
                </div>
                <div className="h-1 w-full bg-gray-200 rounded-sm">
                  <div
                    className={`h-full ${barClass} rounded-sm transition-all duration-300`}
                    style={{ width: `${barWidth}%` }}
                  />
                </div>
              </div>
            ),
          )}
        </div>
      </div>
    </div>
  );
};

export default Overview;
