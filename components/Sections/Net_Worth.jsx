"use client";
import React, { useEffect, useRef, useState } from "react";
import "./Net_Worth.css";
import BarChartComponent from "../UI/Charts/BarChart";
import { auth, db } from "@/lib/firebase";
import { ASSETS, LIABILITIES, toNumber } from "@/lib/budgetConfig";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

const buildAssets = (value) =>
  Object.fromEntries(ASSETS.map((a) => [a.key, value]));

const buildAssLabels = () =>
  Object.fromEntries(ASSETS.map((a) => [a.key, a.label]));

const buildLiabilities = (value) =>
  Object.fromEntries(LIABILITIES.map((a) => [a.key, value]));

const buildLiaLabels = () =>
  Object.fromEntries(LIABILITIES.map((a) => [a.key, a.label]));

const Net_Worth = () => {
  const [assets, setAssets] = useState(buildAssets("0"));
  const [labels, setLabels] = useState(buildAssLabels());
  const [liabilities, setLiabilities] = useState(buildLiabilities("0"));
  const [liaLabels, setLiaLabels] = useState(buildLiaLabels());
  const [loaded, setLoaded] = useState(false);
  const saveAssTimer = useRef(null);
  const saveAssLabelTimer = useRef(null);
  const lastSaveAss = useRef(buildAssets("0"));
  const lastSaveAssLabel = useRef(buildAssLabels());
  const saveLiaTimer = useRef(null);
  const saveLiaLabelTimer = useRef(null);
  const lastSaveLia = useRef(buildLiabilities("0"));
  const lastSaveLiaLabel = useRef(buildLiaLabels());

  useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, async (user) => {
    if (!user) {
      setLoaded(false);
      return;
    }

    const [assResult, liaResult] = await Promise.allSettled([
      getDoc(doc(db, "assets", user.uid)),
      getDoc(doc(db, "liabilities", user.uid)),
    ]);

    if (assResult.status === "fulfilled" && assResult.value.exists()) {
      const data = assResult.value.data();
      const savedAssets = Object.fromEntries(
        ASSETS.map(({ key }) => [key, String(data.amounts?.[key] ?? 0)]),
      );
      const savedLabels = Object.fromEntries(
        ASSETS.map(({ key, label }) => [key, data.labels?.[key] ?? label]),
      );
      setAssets(savedAssets);
      setLabels(savedLabels);
      lastSaveAss.current = savedAssets;
      lastSaveAssLabel.current = savedLabels;
    } else if (assResult.status === "rejected") {
      console.error("Failed to load assets:", assResult.reason);
    }

    if (liaResult.status === "fulfilled" && liaResult.value.exists()) {
      const data = liaResult.value.data();
      const savedLiabilities = Object.fromEntries(
        LIABILITIES.map(({ key }) => [key, String(data.amounts?.[key] ?? 0)]),
      );
      const savedLiaLabels = Object.fromEntries(
        LIABILITIES.map(({ key, label }) => [key, data.labels?.[key] ?? label]),
      );
      setLiabilities(savedLiabilities);
      setLiaLabels(savedLiaLabels);
      lastSaveLia.current = savedLiabilities;
      lastSaveLiaLabel.current = savedLiaLabels;
    } else if (liaResult.status === "rejected") {
      console.error("Failed to load liabilities:", liaResult.reason);
    }

    setLoaded(true);
  });

  return () => {
    unsubscribe();
    clearTimeout(saveAssTimer.current);
    clearTimeout(saveAssLabelTimer.current);
    clearTimeout(saveLiaTimer.current);
    clearTimeout(saveLiaLabelTimer.current);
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
    if (JSON.stringify(data) === JSON.stringify(lastSaveAssLabel.current))
      return;
    try {
      const user = auth.currentUser;
      if (!user) return;
      await setDoc(
        doc(db, "assets", user.uid),
        { labels: data },
        { merge: true },
      );
      lastSaveAssLabel.current = data;
    } catch (error) {
      console.error(error);
    }
  };

  const handleLabelChange = (key, raw) => {
    const next = { ...labels, [key]: raw };
    setLabels(next);
    clearTimeout(saveAssLabelTimer.current);
    saveAssLabelTimer.current = setTimeout(() => saveLabel(next), 500);
  };

  const saveLiabilities = async (data) => {
    if (JSON.stringify(data) === JSON.stringify(lastSaveLia)) return;

    try {
      const user = auth.currentUser;
      if (!user) return;
      const numeric = Object.fromEntries(
        Object.entries(data).map(([k, v]) => [k, toNumber(v)]),
      );
      await setDoc(
        doc(db, "liabilities", user.uid),
        { amounts: numeric },
        { merge: true },
      );
      lastSaveLia.current = data;
    } catch (error) {
      console.error(error);
    }
  };

  const handleLiabilitiesChange = (k, raw) => {
    const next = { ...liabilities, [k]: raw };
    setLiabilities(next);
    clearTimeout(saveLiaTimer.current);
    saveLiaTimer.current = setTimeout(() => saveLiabilities(next), 500);
  };

  const saveLiaLabels = async (data) => {
    if (JSON.stringify(data) === JSON.stringify(lastSaveLiaLabel.current))
      return;

    try {
      const user = auth.currentUser;
      if (!user) return;
      await setDoc(
        doc(db, "liabilities", user.uid),
        { labels: data },
        { merge: true },
      );
      lastSaveLiaLabel.current = data;
    } catch (error) {
      console.error(error);
    }
  };

  const handleLiaLabelsChange = (k, raw) => {
    const next = { ...liaLabels, [k]: raw };
    setLiaLabels(next);
    clearTimeout(saveLiaLabelTimer.current);
    saveLiaLabelTimer.current = setTimeout(() => saveLiaLabels(next), 500);
  };

  const handleAssetsBlur = () => {
    clearTimeout(saveAssTimer.current);
    saveAssets(assets);
  };

  const handleLabelBlur = () => {
    clearTimeout(saveAssLabelTimer.current);
    saveLabel(labels);
  };

  const handleLiabilitiesBlur = () => {
    clearTimeout(saveLiaTimer.current);
    saveLiabilities(liabilities);
  };

  const handleLiaLabelBlur = () => {
    clearTimeout(saveLiaLabelTimer.current);
    saveLiaLabels(liaLabels);
  };

  const totalAssets = Object.values(assets).reduce(
    (sum, v) => sum + toNumber(v),
    0,
  );

  const totalLiabilities = Object.values(liabilities).reduce(
    (sum, v) => sum + toNumber(v),
    0,
  );

  const netWorth = totalAssets - totalLiabilities;

  return (
    <div className="mx-auto px-auto max-w-245 p-6">
      <div className="grid-net">
        <div className="left py-5 px-4.5">
          <p className="mb-1 text-xs tracking-[3px] light-text">Total Assets</p>
          <p className="font-black text-2xl accent">
            ₵{totalAssets.toLocaleString()}
          </p>
        </div>
        <div className="py-5 px-4.5 bg-gray-200 border-y border-gray-200">
          <p className="mb-1 text-xs tracking-[3px] light-text">
            Total Liabilities
          </p>
          <p className="font-black text-2xl text-red-700">
            ₵{totalLiabilities.toLocaleString()}
          </p>
        </div>
        <div className="right py-5 px-4.5">
          <p className="mb-1 text-xs tracking-[3px] light-text">Net Worth</p>
          <p
            className={`font-black text-2xl ${netWorth < 0 ? "text-red-700" : "text-[hsl(142,72%,29%)]"}`}
          >
            {netWorth < 0 ? "-" : "+"}₵{Math.abs(netWorth).toLocaleString()}
          </p>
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
                    outline-none shrink-0"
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
                      className="max-w-33.25 p-2 text-cyan-500 border border-cyan-500 rounded-md
                      outline-none shrink"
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
            <span className="font-black accent">
              ₵{totalAssets.toLocaleString()}
            </span>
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

          {LIABILITIES.map(({ key }) => (
            <div key={key} className="flex mb-3 gap-3">
              <span className="w-9 px-1.75 py-1 text-center bg-gray-200 border border-gray-300 rounded-md">
                {key}
              </span>
              <input
                className="w-41.5 px-2 text-xs tracking-widest border border-gray-300 rounded-md
                outline-none shrink-0"
                type="text"
                onBlur={handleLiaLabelBlur}
                value={liaLabels[key]}
                onChange={(e) => handleLiaLabelsChange(key, e.target.value)}
                autoComplete="off"
                disabled={!loaded}
              />
              <div className="flex gap-1 items-center text-xs">
                <span className="text-[11px] text-gray-600">₵</span>
                <input
                  className="max-w-33.25 p-2 text-red-700 border border-red-700 rounded-md
                  outline-none shrink"
                  type="number"
                  onBlur={handleLiabilitiesBlur}
                  value={liabilities[key]}
                  onChange={(e) => handleLiabilitiesChange(key, e.target.value)}
                  min="0"
                  autoComplete="off"
                  disabled={!loaded}
                />
              </div>
              <span className="flex items-center light-text">x</span>
            </div>
          ))}

          <div className="mt-4 py-2.5 flex justify-between border-t border-t-gray-300">
            <span className="text-[10px] tracking-widest light-text">
              TOTAL LIABILITIES
            </span>
            <span className="font-black text-red-700">
              ₵{totalLiabilities.toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Net_Worth;
