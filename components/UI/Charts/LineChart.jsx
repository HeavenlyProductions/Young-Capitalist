"use client";

import { useBudget } from "@/context/BudgetContext";
import {
  LineChart,
  Line,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  Tooltip,
} from "recharts";

const LineChartComponent = () => {
  const {expenses} = useBudget();
  const Savings = [
    {
      name: "Jan",
      savings: expenses["💸"],
    },
    {
      name: "Feb",
      savings: expenses["💸"] * 2,
    },
    {
      name: "Mar",
      savings: expenses["💸"] * 3,
    },
    {
      name: "Apr",
      savings: expenses["💸"] * 4,
    },
    {
      name: "May",
      savings: expenses["💸"] * 5,
    },
    {
      name: "June",
      savings: expenses["💸"] * 6,
    },
    {
      name: "July",
      savings: expenses["💸"] * 7,
    },
    {
      name: "Aug",
      savings: expenses["💸"] * 8,
    },
    {
      name: "Sep",
      savings: expenses["💸"] * 9,
    },
    {
      name: "Oct",
      savings: expenses["💸"] * 10,
    },
    {
      name: "Nov",
      savings: expenses["💸"] * 11,
    },
    {
      name: "Dec",
      savings: expenses["💸"] * 12,
    },
  ];

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart width={840} height={280} data={Savings} margin={{ right: 30 }}>
        <YAxis
          tickFormatter={(value) => `₵${value}`}
          tick={{
            fill: "#6b6b6b",
            fontSize: 10,
          }}
          axisLine={{ stroke: "#d1d5dc" }}
          strokeDasharray="5 5"
        />
        <XAxis
          dataKey="name"
          stroke="#d1d5dc"
          tick={{
            fill: "#6b6b6b",
            fontSize: 10,
          }}
          axisLine={{ stroke: "#d1d5dc" }}
          strokeDasharray="5 5"
        />
        <CartesianGrid strokeDasharray="5 5" />
        <Tooltip content={<CustomToolTip />} />

        <Line
          type="monotone"
          dataKey="savings"
          stroke="#00c7c7"
          strokeWidth={3}
          fill="#00c7c7"
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

const CustomToolTip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div
        className="p-4 bg-[hsl(0,0%,100%)] border border-gray-300 
      rounded-sm shadow-md"
      >
        <p className="font-extrabold text-[12px] bold-text tracking-wide">
          {label}
        </p>
        <p className="text-[12px] accent">Savings: ₵{payload[0].value}</p>
      </div>
    );
  }
};

export default LineChartComponent;
