import React, { useState } from "react";
import { 
  Landmark, Scale, BookOpen, Sparkles, AlertCircle, FileText, 
  HelpCircle, ChevronRight, Calculator, Info, ExternalLink
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { TaxConfig, TaxInputs, TaxResults } from "./types";
import { DEFAULT_TAX_CONFIG } from "./utils/taxCalc";
import TaxCalculator from "./components/TaxCalculator";
import SlabViewer from "./components/SlabViewer";
import TaxAssistant from "./components/TaxAssistant";
import FilingResources from "./components/FilingResources";

export default function App() {
  const [activeTab, setActiveTab] = useState<"calculator" | "assistant" | "resources">("calculator");
  const [taxConfig, setTaxConfig] = useState<TaxConfig>(DEFAULT_TAX_CONFIG);
  
  // Track inputs and results to pass as contextual knowledge to the AI assistant
  const [inputs, setInputs] = useState<TaxInputs | undefined>(undefined);
  const [results, setResults] = useState<TaxResults | undefined>(undefined);

  const handleCalculationUpdate = (updatedInputs: TaxInputs, updatedResults: TaxResults) => {
    setInputs(updatedInputs);
    setResults(updatedResults);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* Top Banner / Header Block (High Density Style) */}
      <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-6 shrink-0 shadow-xs" id="app-header-block">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-emerald-600 rounded flex items-center justify-center text-white font-bold text-base shadow-xs select-none">৳</div>
          <div>
            <h1 className="text-sm sm:text-base font-bold tracking-tight text-slate-800 flex items-center gap-1.5">
              <span>BD TAX</span>
              <span className="text-emerald-600 italic font-extrabold">PORTAL</span>
            </h1>
            <p className="text-[10px] text-slate-500 hidden sm:block -mt-1 font-medium">Income Tax Act 2023 &amp; Finance Act Rules</p>
          </div>
        </div>

        <div className="flex items-center gap-4 sm:gap-6">
          <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest bg-slate-50 border border-slate-200 px-2 py-1 rounded">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            FY 2025-2026 LIVE
          </div>
          <div className="h-6 w-px bg-slate-200 hidden xs:block"></div>
          <div className="hidden md:flex items-center gap-2 text-xs bg-indigo-50/70 border border-indigo-100 rounded px-2.5 py-1 text-indigo-900 leading-none">
            <Scale className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
            <span>1/3 Salary Exemption Rule Active</span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-4 space-y-4">
        
        {/* Navigation Tabs (High Density Minimal Tab Bar) */}
        <div className="flex justify-between items-center border-b border-slate-200 pb-px" id="tab-navigation">
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setActiveTab("calculator")}
              className={`pb-2.5 px-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-all flex items-center gap-2 ${
                activeTab === "calculator"
                  ? "border-emerald-600 text-emerald-700"
                  : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
              }`}
            >
              <Calculator className="w-3.5 h-3.5" />
              <span>Tax Calculator & Slabs</span>
            </button>
            <button
              onClick={() => setActiveTab("assistant")}
              className={`pb-2.5 px-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-all flex items-center gap-2 ${
                activeTab === "assistant"
                  ? "border-emerald-600 text-emerald-700"
                  : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Ask Tax AI Consultant</span>
              <span className="bg-emerald-100 text-emerald-800 text-[9px] font-extrabold px-1.5 py-0.5 rounded-full select-none">
                Live
              </span>
            </button>
            <button
              onClick={() => setActiveTab("resources")}
              className={`pb-2.5 px-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-all flex items-center gap-2 ${
                activeTab === "resources"
                  ? "border-emerald-600 text-emerald-700"
                  : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Filing Resources &amp; Guides</span>
              <span className="bg-amber-100 text-amber-800 text-[9px] font-extrabold px-1.5 py-0.5 rounded-full select-none">
                New
              </span>
            </button>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
            <BookOpen className="w-3.5 h-3.5 text-slate-400" />
            <span>Assessment: 2025-2026</span>
          </div>
        </div>

        {/* Dynamic Panel Views */}
        <div className="space-y-4">
          {activeTab === "calculator" ? (
            <motion.div
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.15 }}
              className="space-y-4"
            >
              {/* Calculator Panel */}
              <TaxCalculator config={taxConfig} onCalculationUpdate={handleCalculationUpdate} />

              {/* Slab Viewer (Sync Guide) */}
              <SlabViewer currentConfig={taxConfig} onConfigChange={setTaxConfig} />
            </motion.div>
          ) : activeTab === "assistant" ? (
            <motion.div
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.15 }}
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* AI Chat Area (lg:col-span-8) */}
                <div className="lg:col-span-8">
                  <TaxAssistant currentInputs={inputs} currentResults={results} />
                </div>

                {/* AI Help/Guides sidebar (lg:col-span-4) */}
                <div className="lg:col-span-4 space-y-4">
                  <div className="bg-white border border-slate-200 rounded p-4 shadow-xs space-y-3">
                    <h4 className="font-bold text-slate-800 text-xs flex items-center gap-1.5 uppercase tracking-wider">
                      <Info className="w-4 h-4 text-emerald-600" />
                      Assisted Context Sharing
                    </h4>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Our tax assistant is synchronized with the calculator. When you ask a question, the AI automatically reads your active calculation values (e.g. gross salary, net taxable salary, and calculated rebates) to provide hyper-specific, precise legal explanations.
                    </p>
                    
                    {results && (
                      <div className="bg-slate-50 p-3 rounded border border-slate-200 text-xs space-y-2 font-mono">
                        <p className="font-bold text-slate-700 uppercase text-[10px] tracking-wider">Currently Shared State:</p>
                        <div className="flex justify-between border-b border-slate-100 pb-1">
                          <span className="text-slate-500">Gross Salary:</span>
                          <span className="font-bold text-slate-800">৳ {results.grossSalary.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-100 pb-1">
                          <span className="text-slate-500">Taxable Salary:</span>
                          <span className="font-bold text-slate-800">৳ {results.netTaxableSalary.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Total Tax:</span>
                          <span className="font-bold text-emerald-700">৳ {results.totalTaxPayable.toLocaleString()}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="bg-white border border-slate-200 rounded p-4 shadow-xs space-y-3">
                    <h4 className="font-bold text-slate-800 text-xs flex items-center gap-1.5 uppercase tracking-wider">
                      <Scale className="w-4 h-4 text-indigo-600" />
                      Key Legal Changes (Act 2023)
                    </h4>
                    <ul className="space-y-2 text-xs text-slate-600">
                      <li className="flex items-start gap-2">
                        <ChevronRight className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
                        <span><strong>1/3 Salary Rule:</strong> All allowances are aggregated and exempted up to 33.33% or 450k BDT. Individual exemptions (House rent/conveyance limits) are abolished.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <ChevronRight className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
                        <span><strong>Investment Cap:</strong> Lower of actual investment, 20% of taxable income, or BDT 10 Lakh. Rebate is a flat 15%.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <ChevronRight className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
                        <span><strong>Surcharges:</strong> Net assets over 4 Crore BDT trigger surcharges from 10% to 35% of calculated tax.</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.15 }}
            >
              <FilingResources currentInputs={inputs} currentResults={results} />
            </motion.div>
          )}
        </div>
      </main>

      {/* Footer Ticker Block */}
      <footer className="h-10 bg-slate-100 border-t border-slate-200 flex items-center px-4 sm:px-6 justify-between shrink-0" id="footer-credit">
        <div className="flex items-center gap-4">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter hidden xs:block">NBR Live Rates:</span>
          <div className="flex gap-4">
            <span className="text-[10px] text-slate-600 font-mono">Inflation (CPI): 9.33%</span>
            <span className="text-[10px] text-slate-600 font-mono">USD/BDT: 110.50</span>
            <span className="text-[10px] text-slate-600 font-mono hidden md:block">FY Deadline: Nov 30, 2026</span>
          </div>
        </div>
        <div className="text-[10px] text-slate-400 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          <span className="font-medium">System Connected to NBR Gateway v2.4</span>
        </div>
      </footer>
    </div>
  );
}
