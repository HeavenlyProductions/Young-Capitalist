"use client";
import React from "react";
import "./Sections.css";
import Budget from "./Sections/Budget";
import Bills from "./Sections/Bills";
import Savings from "./Sections/Savings";
import Goal from "./Sections/Goal";
import Overview from "./Sections/Overview";
import Net_Worth from "./Sections/Net_Worth";
import { useBudgetData } from "@/hooks/useBudgetData";

const Sections = ({ tab }) => {
  const budget = useBudgetData();

  const renderSection = (tab) => {
    switch (tab) {
      case "Bills":
        return <Bills />;

      case "Savings":
        return <Savings />;

      case "Goal":
        return <Goal />;

      case "Overview":
        return <Overview {...budget} />;

      case "Net_Worth":
        return <Net_Worth />;
      case "Budget":
      default:
        return <Budget {...budget} />;
    }
  };

  return <div className="container">{renderSection(tab)}</div>;
};

export default Sections;
