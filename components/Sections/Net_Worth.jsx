"use client";
import React, { useEffect, useRef, useState } from "react";
import "./Net_Worth.css";
import BarChartComponent from "../UI/Charts/BarChart";
import { auth, db } from "@/lib/firebase";
import { toNumber } from "@/lib/budgetConfig";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

const ASSETS = [
  { key: "💸", label: "Cash & Savings" },
  { key: "📱", label: "Mobile Money (Momo)" },
  { key: "📈", label: "Investments" },
  { key: "🚘", label: "Vehicle" },
  { key: "📦", label: "Other Assets" },
];

const buildAssets = (value) =>
  Object.fromEntries(ASSETS.map((a) => [a.key, value]));

const buildLabels = () =>
  Object.fromEntries(ASSETS.map((a) => [a.key, a.label]));

const Net_Worth = () => {
  const [assets, setAssets] = useState(buildAssets("0"));
  const [labels, setLabels] = useState(buildLabels());
  const [loaded, setLoaded] = useState(false);
  const saveAssTimer = useRef(null);
  const saveLabelTimer = useRef(null);
  const lastSaveAss = useRef(buildAssets("0"));
  const lastSaveLabel = useRef(buildLabels());

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setLoaded(false);
        return;
      }
      try {
        const snap = await getDoc(doc(db, "assets", user.uid));
        if (snap.exists()) {
          const data = snap.data();
          const savedAssets = Object.fromEntries(
            ASSETS.map(({ key }) => [key, String(data.amounts?.[key] ?? 0)]),
          );
          const savedLabels = Object.fromEntries(
            ASSETS.map(({ key, label }) => [key, data.labels?.[key] ?? label]),
          );
          setAssets(savedAssets);
          setLabels(savedLabels);
          lastSaveAss.current = savedAssets;
          lastSaveLabel.current = savedLabels;
        }
      } catch (error) {
        console.error(error);
      }
      setLoaded(true);
    });

    return () => {
      unsubscribe();
      clearTimeout(saveAssTimer.current);
      clearTimeout(saveLabelTimer.current);
    };
  }, []);

  const handleAssetsChange = (k, e) => {
    const raw = e.target.value;
    const next = { ...assets, [k]: raw };
    setAssets(next);
    clearTimeout(saveAssTimer.current);
    saveAssTimer.current = setTimeout(() => saveAssets(next), 500);
  };

  const saveAssets = async (data) => {
    if (JSON.stringify(data) === JSON.stringify(lastSaveAss.current)) return;
    const user = auth.currentUser;
    if (!user) return;

    try {
      const numeric = Object.fromEntries(
        Object.entries(data).map(([k, v]) => [k, toNumber(v)]),
      );
      await setDoc(
        doc(db, "assets", user.uid),
        { amounts: numeric },
        { merge: true },
      );
      lastSaveAss.current = data;
    } catch (error) {
      console.error(error);
    }
  };

  const saveLabel = async (data) => {
    if (JSON.stringify(data) === JSON.stringify(lastSaveLabel.current)) return;

    try {
      const user = auth.currentUser;
      if (!user) return;
      await setDoc(
        doc(db, "assets", user.uid),
        { labels: data },
        { merge: true },
      );
      lastSaveLabel.current = data;
    } catch (error) {
      console.error(error);
    }
  };

  const handleLabelChange = (key, raw) => {
    const next = { ...labels, [key]: raw };
    setLabels(next);
    clearTimeout(saveLabelTimer.current);
    saveLabelTimer.current = setTimeout(() => saveLabel(next), 500);
  };

  const handleAssetsBlur = () => {
    clearTimeout(saveAssTimer.current);
    saveAssets(assets);
  };

  const handleLabelBlur = () => {
    clearTimeout(saveLabelTimer.current);
    saveLabel(labels);
  };

  return (
    <div className="mx-auto px-auto max-w-245 p-6">
      <div className="grid-net">
        <div className="left py-5 px-4.5">
          <p className="mb-1 text-xs tracking-[3px] light-text">Total Assets</p>
          <p className="font-black text-2xl accent">₵1,100</p>
        </div>
        <div className="py-5 px-4.5 bg-gray-200 border-y border-gray-200">
          <p className="mb-1 text-xs tracking-[3px] light-text">
            Total Liabilities
          </p>
          <p className="font-black text-2xl text-red-700">₵2,500</p>
        </div>
        <div className="right py-5 px-4.5">
          <p className="mb-1 text-xs tracking-[3px] light-text">Net Worth</p>
          <p className="font-black text-2xl text-red-700">₵-1,400</p>
        </div>
      </div>

      <div className="w-full mt-6 p-7 mb-6 border border-gray-300 rounded-md">
        <div className="mb-5 font-extralight text-[10px] tracking-widest light-text">
          NET WORTH PROJECTION - 2025
        </div>
        <div className="w-full h-70">
          <BarChartComponent />
        </div>
      </div>

      <div className="flex gap-5">
        <div className="p-7 border border-cyan-200 rounded-md grow">
          <div className="mb-5 flex justify-between items-center">
            <div className="text-[10px] tracking-widest accent">📈 ASSETS</div>
            <div className="px-3.5 py-1 text-xs text-white bg-cyan-400 rounded-md">
              + Add
            </div>
          </div>

          <div>
            {ASSETS.map(({ key }) => {
              return (
                <div key={key} className="mb-3 flex gap-3">
                  <span className="w-9 px-1.75 py-1 text-center bg-gray-200 border border-gray-300 rounded-md">
                    {key}
                  </span>
                  <input
                    className="w-41.5 px-2 text-xs tracking-widest border border-gray-300 rounded-md
                 shrink-0"
                    type="text"
                    value={labels[key]}
                    onBlur={handleLabelBlur}
                    onChange={(e) => handleLabelChange(key, e.target.value)}
                    autoComplete="off"
                    disabled={!loaded}
                  />
                  <div className="flex gap-1 items-center text-xs">
                    <span className="text-[11px] text-gray-600">₵</span>
                    <input
                      className="max-w-33.25 p-2 text-cyan-500 border border-cyan-500 rounded-md shrink"
                      type="number"
                      value={assets[key]}
                      onBlur={handleAssetsBlur}
                      onChange={(e) => handleAssetsChange(key, e)}
                      disabled={!loaded}
                      min="0"
                    />
                  </div>
                  <span className="flex items-center light-text">x</span>
                </div>
              );
            })}
          </div>

          <div className="mt-4 py-2.5 flex justify-between border-t border-t-gray-300">
            <span className="text-[10px] tracking-widest light-text">
              TOTAL ASSETS
            </span>
            <span className="font-black accent">₵1,100</span>
          </div>
        </div>

        <div className="p-7 border border-red-300 rounded-md grow">
          <div className="mb-5 flex justify-between items-center">
            <div className="text-[10px] tracking-widest text-red-700">
              📉 LIABILITIES
            </div>
            <div className="px-3.5 py-1 text-xs text-white bg-red-700 rounded-md">
              + Add
            </div>
          </div>

          <div className="flex mb-3 gap-3">
            <span className="w-9 px-1.75 py-1 text-center bg-gray-200 border border-gray-300 rounded-md">
              🎓
            </span>
            <input
              className="w-41.5 px-2 text-xs tracking-widest border border-gray-300 rounded-md
                 shrink-0"
              type="text"
              defaultValue="Student Loan"
            />
            <div className="flex gap-1 items-center text-xs">
              <span className="text-[11px] text-gray-600">₵</span>
              <input
                className="max-w-33.25 p-2 text-red-700 border border-red-700 rounded-md shrink"
                type="number"
                defaultValue="0"
                min="0"
              />
            </div>
            <span className="flex items-center light-text">x</span>
          </div>

          <div className="flex mb-3 gap-3">
            <span className="w-9 px-1.75 py-1 text-center bg-gray-200 border border-gray-300 rounded-md">
              💳
            </span>
            <input
              className="w-41.5 px-2 text-xs tracking-widest border border-gray-300 rounded-md
                 shrink-0"
              type="text"
              defaultValue="Credit Card"
            />
            <div className="flex gap-1 items-center text-xs">
              <span className="text-[11px] text-gray-600">₵</span>
              <input
                className="max-w-33.25 p-2 text-red-700 border border-red-700 rounded-md shrink"
                type="number"
                defaultValue="0"
                min="0"
              />
            </div>
            <span className="flex items-center light-text">x</span>
          </div>

          <div className="flex mb-3 gap-3">
            <span className="w-9 px-1.75 py-1 text-center bg-gray-200 border border-gray-300 rounded-md">
              🏦
            </span>
            <input
              className="w-41.5 px-2 text-xs tracking-widest border border-gray-300 rounded-md
                 shrink-0"
              type="text"
              defaultValue="Personal Loan"
            />
            <div className="flex gap-1 items-center text-xs">
              <span className="text-[11px] text-gray-600">₵</span>
              <input
                className="max-w-33.25 p-2 text-red-700 border border-red-700 rounded-md shrink"
                type="number"
                defaultValue="0"
                min="0"
              />
            </div>
            <span className="flex items-center light-text">x</span>
          </div>

          <div className="flex mb-3 gap-3">
            <span className="w-9 px-1.75 py-1 text-center bg-gray-200 border border-gray-300 rounded-md">
              📋
            </span>
            <input
              className="w-41.5 px-2 text-xs tracking-widest border border-gray-300 rounded-md
                 shrink-0"
              type="text"
              defaultValue="Other Debts"
            />
            <div className="flex gap-1 items-center text-xs">
              <span className="text-[11px] text-gray-600">₵</span>
              <input
                className="max-w-33.25 p-2 text-red-700 border border-red-700 rounded-md shrink"
                type="number"
                defaultValue="0"
                min="0"
              />
            </div>
            <span className="flex items-center light-text">x</span>
          </div>

          <div className="mt-4 py-2.5 flex justify-between border-t border-t-gray-300">
            <span className="text-[10px] tracking-widest light-text">
              TOTAL LIABILITIES
            </span>
            <span className="font-black text-red-700">₵2,500</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Net_Worth;
