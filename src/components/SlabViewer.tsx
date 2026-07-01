import React, { useState } from "react";
import { RefreshCw, Search, CheckCircle2, ChevronRight, Info, AlertTriangle, HelpCircle, FileText } from "lucide-react";
import { motion } from "motion/react";
import { TaxConfig } from "../types";
import { DEFAULT_TAX_CONFIG } from "../utils/taxCalc";

interface SlabViewerProps {
  currentConfig: TaxConfig;
  onConfigChange: (config: TaxConfig) => void;
}

export default function SlabViewer({ currentConfig, onConfigChange }: SlabViewerProps) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [citations, setCitations] = useState<Array<{ title: string; uri: string }>>([]);
  const [error, setError] = useState<string | null>(null);

  const fetchLiveSlabs = async () => {
    setLoading(true);
    setSuccess(false);
    setError(null);
    try {
      const response = await fetch("/api/tax-updates", {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      if (!response.ok) {
        throw new Error("Failed to connect to NBR real-time system.");
      }
      const resData = await response.json();
      if (resData.success && resData.data) {
        onConfigChange(resData.data);
        setCitations(resData.citations || []);
        setSuccess(true);
      } else {
        throw new Error(resData.message || "Invalid response format.");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred while fetching live updates.");
    } finally {
      setLoading(false);
    }
  };

  const resetToDefault = () => {
    onConfigChange(DEFAULT_TAX_CONFIG);
    setSuccess(false);
    setCitations([]);
    setError(null);
  };

  return (
    <div className="bg-white border border-slate-200 rounded p-4 shadow-xs space-y-4" id="slab-viewer">
      {/* Top action block */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-slate-50 p-3 rounded border border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[9px] bg-emerald-100 text-emerald-800 font-extrabold px-1.5 py-0.5 rounded uppercase tracking-widest animate-pulse">
              Active Config
            </span>
            <span className="text-xs font-bold text-slate-800 font-mono">{currentConfig.fiscalYear}</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5 leading-tight">
            Official rules from the National Board of Revenue (NBR), Bangladesh.
          </p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
          <button
            onClick={fetchLiveSlabs}
            disabled={loading}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-3 py-1.5 rounded transition-all shadow-xs cursor-pointer disabled:bg-emerald-400"
          >
            {loading ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Search className="w-3.5 h-3.5" />
            )}
            <span>Sync Live Slabs via AI</span>
          </button>
          {currentConfig.fiscalYear !== DEFAULT_TAX_CONFIG.fiscalYear && (
            <button
              onClick={resetToDefault}
              className="text-xs text-slate-500 hover:text-slate-800 hover:bg-slate-100 px-2.5 py-1.5 rounded font-bold transition-all cursor-pointer"
            >
              Reset Slabs
            </button>
          )}
        </div>
      </div>

      {/* Sync State Feedback */}
      {success && (
        <motion.div
          initial={{ opacity: 0, y: -3 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-emerald-50 text-emerald-900 border border-emerald-100 rounded p-3 flex gap-2.5 text-xs"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold">Tax Slabs Successfully Synced!</p>
            <p className="text-[11px] text-emerald-800 leading-normal">
              Gemini searched and matched the active Bangladesh Finance Act parameters. The tax calculator below is now using these live rules.
            </p>
            {citations.length > 0 && (
              <div className="pt-1.5 border-t border-emerald-100 flex flex-wrap gap-1.5 items-center">
                <span className="text-[10px] text-emerald-700 font-bold uppercase tracking-wider">Synced Sources:</span>
                {citations.map((cite, idx) => (
                  <a
                    key={idx}
                    href={cite.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 bg-emerald-100/70 hover:bg-emerald-200 text-emerald-800 text-[10px] px-1.5 py-0.5 rounded transition-all font-medium"
                  >
                    <FileText className="w-3 h-3" />
                    <span>{cite.title}</span>
                  </a>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      )}

      {error && (
        <div className="bg-red-50 text-red-900 border border-red-100 rounded p-3 flex gap-2.5 text-xs">
          <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">NBR Sync Failed</p>
            <p className="text-[11px] text-red-800 mt-0.5 leading-normal">
              Could not fetch live updates. Defaulting to standard NBR slabs. {error}
            </p>
          </div>
        </div>
      )}

      {/* Slabs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Left Side: Tax-Free Thresholds */}
        <div className="space-y-2">
          <h4 className="font-bold text-slate-800 text-xs flex items-center gap-1.5 uppercase tracking-wider">
            <span className="w-1.5 h-3 bg-emerald-600 rounded-xs" />
            Tax-Free Income Limits
          </h4>
          <div className="border border-slate-200 rounded overflow-hidden divide-y divide-slate-100">
            {[
              { label: "General Individual (Male)", value: currentConfig.thresholds.generalMale },
              { label: "Female & Aged 65+", value: currentConfig.thresholds.femaleOrSenior },
              { label: "Physically Challenged (Disabled)", value: currentConfig.thresholds.physicallyChallenged },
              { label: "Third Gender Individuals", value: currentConfig.thresholds.thirdGender },
              { label: "War-wounded Freedom Fighter", value: currentConfig.thresholds.freedomFighter }
            ].map((item, idx) => (
              <div key={idx} className="flex justify-between items-center px-3 py-2 bg-white hover:bg-slate-50/50 transition-colors">
                <span className="text-xs text-slate-600 font-medium">{item.label}</span>
                <span className="text-xs font-bold text-slate-900 font-mono">
                  {item.value.toLocaleString()} <span className="text-[10px] font-normal text-slate-400">BDT</span>
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Progressive Rates */}
        <div className="space-y-2">
          <h4 className="font-bold text-slate-800 text-xs flex items-center gap-1.5 uppercase tracking-wider">
            <span className="w-1.5 h-3 bg-indigo-600 rounded-xs" />
            Progressive Tax Rates Slabs
          </h4>
          <div className="border border-slate-200 rounded overflow-hidden divide-y divide-slate-100">
            {currentConfig.slabs.map((slab, idx) => (
              <div key={idx} className="flex justify-between items-center px-3 py-2 bg-white hover:bg-slate-50/50 transition-colors">
                <div className="flex items-center gap-1.5">
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-xs text-slate-600 font-medium">{slab.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  {slab.amount !== -1 && (
                    <span className="text-[9px] text-slate-500 font-mono bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded">
                      Limit: {slab.amount.toLocaleString()} BDT
                    </span>
                  )}
                  <span className="text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded font-mono">
                    {slab.rate}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Salary Exemptions & Investment Rebates config summary */}
      <div className="pt-3 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-slate-50 p-3 rounded border border-slate-200">
          <div className="flex items-center gap-1.5 text-slate-500 mb-1">
            <Info className="w-3.5 h-3.5" />
            <span className="text-[9px] font-bold uppercase tracking-wider text-slate-600">Salary Exemption</span>
          </div>
          <p className="text-xs font-extrabold text-slate-800">
            1/3rd of Gross <span className="text-[10px] font-normal text-slate-500">or</span> 4.5 Lakh
          </p>
          <p className="text-[10px] text-slate-500 mt-0.5 leading-tight">Whichever is lower (Income Tax Act 2023)</p>
        </div>

        <div className="bg-slate-50 p-3 rounded border border-slate-200">
          <div className="flex items-center gap-1.5 text-slate-500 mb-1">
            <Info className="w-3.5 h-3.5" />
            <span className="text-[9px] font-bold uppercase tracking-wider text-slate-600">Investment Rebate</span>
          </div>
          <p className="text-xs font-extrabold text-slate-800">
            15% of Allowable
          </p>
          <p className="text-[10px] text-slate-500 mt-0.5 leading-tight">Allowable is lower of actual, 20% of salary, or 10 Lakh</p>
        </div>

        <div className="bg-slate-50 p-3 rounded border border-slate-200">
          <div className="flex items-center gap-1.5 text-slate-500 mb-1">
            <Info className="w-3.5 h-3.5" />
            <span className="text-[9px] font-bold uppercase tracking-wider text-slate-600">Minimum Tax</span>
          </div>
          <p className="text-xs font-extrabold text-slate-800">
            BDT 3,000 to 5,000
          </p>
          <p className="text-[10px] text-slate-500 mt-0.5 leading-tight">Depends on region (Dhaka, other City, or Rural)</p>
        </div>
      </div>
    </div>
  );
}
