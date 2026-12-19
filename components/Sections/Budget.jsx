import { useBudget } from "@/context/BudgetContext";
import "./Bugdet.css";
import { CATEGORIES, iMONTHS } from "@/lib/budgetConfig";

const Budget = () => {
const {
    income, irregularIncome, expenses, irregular, loaded,
    handleBudgetChange, handleBlur,
    handleIrregularBudgetChange, handleBlurIrr,
    handleExpenseChange, handleBlurEx, handleIrregularChange,
    yearlyincome, averageIncome, balance,
  } = useBudget();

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
                  <span className="text-[16px] font-semibold">
                    Yearly Income:
                  </span>
                  <span className="text-[14px] font-extrabold accent">
                    ₵{yearlyincome.toLocaleString()}
                  </span>
                </div>
              </div>
              <div className="flex flex-col py-2 px-4">
                <span className="text-[16px] font-semibold">
                  Average income:
                </span>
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
                    disabled={!loaded}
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
          <span
            className={`text-2xl font-extrabold ${balance < 0 ? "text-red-500" : "accent"}`}
          >
            {balance < 0 ? "-" : "+"}₵{Math.abs(balance).toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
};
export default Budget;
