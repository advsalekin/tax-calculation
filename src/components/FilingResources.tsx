import React, { useState } from "react";
import { 
  FileText, CheckSquare, Calendar, HelpCircle, ArrowRight, 
  Info, Check, ShieldCheck, Download, AlertTriangle, ChevronDown, 
  FileCheck, Landmark, Sparkles, Scale, UserCheck, BookOpen
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { TaxInputs, TaxResults } from "../types";

interface FilingResourcesProps {
  currentInputs?: TaxInputs;
  currentResults?: TaxResults;
}

interface ChecklistItem {
  id: string;
  category: "income" | "investment" | "personal" | "wealth";
  title: string;
  description: string;
  requiredFor: string;
}

export default function FilingResources({ currentInputs, currentResults }: FilingResourcesProps) {
  // Document Checklist State
  const [checkedDocs, setCheckedDocs] = useState<string[]>([
    "tin-cert", // Default checked to be friendly
  ]);

  const [activeSubTab, setActiveSubTab] = useState<"checklist" | "formMapper" | "faq">("checklist");

  // Document checklist items based on Bangladesh NBR rules
  const checklistItems: ChecklistItem[] = [
    {
      id: "tin-cert",
      category: "personal",
      title: "12-Digit e-TIN Certificate",
      description: "Official registration certificate from NBR website containing your Taxpayer's Identification Number.",
      requiredFor: "All taxpayers filing returns"
    },
    {
      id: "salary-cert",
      category: "income",
      title: "Salary Certificate (Form 108 / Section 102)",
      description: "Signed certificate from your employer showing basic salary, allowances, tax deducted at source (TDS), and exemptions.",
      requiredFor: "Salaried & Mixed Category individuals"
    },
    {
      id: "bank-stmt",
      category: "income",
      title: "Bank Statement (July 1, 2025 - June 30, 2026)",
      description: "Comprehensive bank ledger with interest certificate and source tax deduction (TDS) proof for all active accounts.",
      requiredFor: "All individuals with bank accounts"
    },
    {
      id: "investment-cert",
      category: "investment",
      title: "Approved Investment Certificates & Proofs",
      description: "DPS statements, life insurance premium receipts, stock market portfolio valuation reports, or savings certificate (Sanchayapatra) copies.",
      requiredFor: "Claiming 15% Tax Rebate"
    },
    {
      id: "ait-receipts",
      category: "income",
      title: "Advance Income Tax (AIT) Challan / Proofs",
      description: "Car fitness tax tokens, bank TDS receipts, land transfer tax challans, or any other source tax withholding proofs.",
      requiredFor: "Adjusting AIT against payable tax"
    },
    {
      id: "wealth-stmt",
      category: "wealth",
      title: "Asset & Liability Statement Support Documents",
      description: "Land deeds, apartment registration papers, share certificates, car ownership registration, and credit card / loan liability statements.",
      requiredFor: "Net wealth > ৳40 Lakhs or owning a motor car"
    },
    {
      id: "rent-agreement",
      category: "income",
      title: "House Rental Agreement & Bank Deposit Slips",
      description: "Tenant rental contracts and monthly bank deposit challans or rent receipts for rental income declaration.",
      requiredFor: "House Property Income earners"
    }
  ];

  const toggleDoc = (id: string) => {
    if (checkedDocs.includes(id)) {
      setCheckedDocs(checkedDocs.filter(d => d !== id));
    } else {
      setCheckedDocs([...checkedDocs, id]);
    }
  };

  const getProgress = () => {
    // Filter relevant items based on income category
    const relevantItems = checklistItems.filter(item => {
      if (item.id === "rent-agreement" && currentInputs?.incomeCategory !== "houseProperty") return false;
      if (item.id === "salary-cert" && currentInputs?.incomeCategory === "business") return false;
      return true;
    });

    const checkedRelevant = relevantItems.filter(item => checkedDocs.includes(item.id));
    const percent = Math.round((checkedRelevant.length / relevantItems.length) * 100);
    return {
      percent,
      total: relevantItems.length,
      checked: checkedRelevant.length
    };
  };

  const { percent, total, checked } = getProgress();

  // FAQs under Tax Act 2023
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const faqs = [
    {
      q: "What is the official deadline for filing individual income tax returns?",
      a: "The standard tax day in Bangladesh is November 30. Individual taxpayers must submit their returns for the assessment year 2025-2026 on or before November 30, 2026. Failing to do so may attract interest penalties of 4% per month on the payable tax."
    },
    {
      q: "How does the new 1/3rd Salary Exemption rule work under the Tax Act 2023?",
      a: "Under the new Tax Act 2023, the calculation has been highly simplified. All allowances (house rent, medical allowance, conveyance, and festival bonuses) are aggregated into your gross salary. Then, 1/3rd (33.33%) of the gross salary or ৳4,50,000 (whichever is lower) is fully exempt from tax. The remaining 2/3rds are fully taxable."
    },
    {
      q: "What are the rules regarding Wealth Surcharges in Bangladesh?",
      a: "Wealth Surcharge is applied to your total calculated tax if your net wealth exceeds BDT 4 Crore. The progressive rates are: 10% surcharge for wealth > ৳4 Crore to ৳10 Crore, 20% for ৳10 Crore to ৳20 Crore, 30% for ৳20 Crore to ৳50 Crore, and 35% for wealth exceeding ৳50 Crore or owning more than two motor cars."
    },
    {
      q: "Can I adjust Advance Income Tax (AIT) paid during the year?",
      a: "Yes! Advance Income Tax (AIT) paid on motor car registration renewal, bank interest deductions (TDS), land purchase, or exports can be directly deducted from your total tax payable (after rebate). If your AIT exceeds your total tax payable, you can claim a tax refund from your circle officer."
    },
    {
      q: "Is an online filing system mandatory for all individual taxpayers?",
      a: "While NBR strongly encourages using the e-return system (etaxnbr.gov.bd), physical filing at your respective Tax Circle is still legally permitted. However, e-filing receives instant tax certificates and acknowledgement receipts without visiting the tax office."
    }
  ];

  return (
    <div className="bg-white border border-slate-200 rounded shadow-xs overflow-hidden" id="filing-resources-container">
      {/* Tab Header for Resources */}
      <div className="bg-slate-950 px-4 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-800 gap-3">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-emerald-400" />
          <h2 className="font-bold text-xs uppercase tracking-wider text-white">Filing Resources &amp; Compliance Portal</h2>
        </div>
        <div className="flex gap-1.5 self-stretch sm:self-auto">
          <button
            onClick={() => setActiveSubTab("checklist")}
            className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded transition-all cursor-pointer border ${
              activeSubTab === "checklist"
                ? "bg-emerald-600 text-white border-emerald-500"
                : "bg-slate-900 text-slate-400 border-slate-800 hover:text-white"
            }`}
          >
            Doc Checklist
          </button>
          <button
            onClick={() => setActiveSubTab("formMapper")}
            className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded transition-all cursor-pointer border ${
              activeSubTab === "formMapper"
                ? "bg-emerald-600 text-white border-emerald-500"
                : "bg-slate-900 text-slate-400 border-slate-800 hover:text-white"
            }`}
          >
            Form IT-112023 Guide
          </button>
          <button
            onClick={() => setActiveSubTab("faq")}
            className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded transition-all cursor-pointer border ${
              activeSubTab === "faq"
                ? "bg-emerald-600 text-white border-emerald-500"
                : "bg-slate-900 text-slate-400 border-slate-800 hover:text-white"
            }`}
          >
            FAQ &amp; Deadlines
          </button>
        </div>
      </div>

      <div className="p-4">
        {/* sub-tab Content: Document Checklist */}
        {activeSubTab === "checklist" && (
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-50 p-3 rounded border border-slate-200">
              <div className="space-y-1">
                <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <CheckSquare className="w-4 h-4 text-emerald-600" />
                  Your Tax Document Readiness Score
                </h3>
                <p className="text-xs text-slate-500">
                  Select the documents you have successfully collected to assess your readiness for the 2025-2026 Tax Return Filing.
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <div className="text-right">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Collected</span>
                  <p className="text-sm font-extrabold text-slate-800 font-mono">{checked} of {total}</p>
                </div>
                <div className="w-20 bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-emerald-600 h-full rounded-full transition-all duration-300" 
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 font-mono font-extrabold text-xs px-2 py-1 rounded">
                  {percent}%
                </div>
              </div>
            </div>

            {/* Notification alert based on progress */}
            {percent < 40 ? (
              <div className="bg-amber-50 border border-amber-200 rounded p-3 text-[11px] text-amber-800 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Gathering Phase</p>
                  <p className="text-[10.5px] mt-0.5">Please request your <strong>Salary Certificate</strong> from your employer and fetch active bank statements. Claiming investment rebates requires authentic investment certificates by June 30, 2026.</p>
                </div>
              </div>
            ) : percent < 80 ? (
              <div className="bg-indigo-50 border border-indigo-200 rounded p-3 text-[11px] text-indigo-800 flex items-start gap-2">
                <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Almost Prepared</p>
                  <p className="text-[10.5px] mt-0.5">You have collected key documents! Make sure you double check your bank interest certificates for tax deduction credits (TDS) and log any AIT tokens paid for motor cars.</p>
                </div>
              </div>
            ) : (
              <div className="bg-emerald-50 border border-emerald-200 rounded p-3 text-[11px] text-emerald-800 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Filing Ready!</p>
                  <p className="text-[10.5px] mt-0.5">Awesome! You possess a highly comprehensive set of receipts and certificates. Proceed to fill out <strong>Form IT-112023</strong> or submit online using the National e-Return portal.</p>
                </div>
              </div>
            )}

            {/* List of Docs */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {checklistItems.map((doc) => {
                // Determine if relevant
                const isRentAgreement = doc.id === "rent-agreement";
                const isSalaryCert = doc.id === "salary-cert";
                const isRelevant = !(isRentAgreement && currentInputs?.incomeCategory !== "houseProperty") && !(isSalaryCert && currentInputs?.incomeCategory === "business");

                if (!isRelevant) return null;

                const isChecked = checkedDocs.includes(doc.id);
                return (
                  <div 
                    key={doc.id}
                    onClick={() => toggleDoc(doc.id)}
                    className={`p-3 rounded border transition-all cursor-pointer flex items-start gap-3 select-none ${
                      isChecked 
                        ? "bg-slate-50 border-emerald-500/40 shadow-xs" 
                        : "bg-white border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className={`w-4 h-4 rounded mt-0.5 flex items-center justify-center shrink-0 border transition-all ${
                      isChecked 
                        ? "bg-emerald-600 border-emerald-600 text-white" 
                        : "border-slate-300"
                    }`}>
                      {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <div className="space-y-0.5">
                      <p className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
                        {doc.title}
                      </p>
                      <p className="text-[10.5px] text-slate-500 leading-normal">{doc.description}</p>
                      <span className="inline-block text-[9px] font-semibold uppercase tracking-wider text-slate-400 font-mono mt-1">
                        Scope: {doc.requiredFor}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* sub-tab Content: NBR Form IT-112023 Mapper */}
        {activeSubTab === "formMapper" && (
          <div className="space-y-4">
            <div className="bg-slate-50 p-3 rounded border border-slate-200 text-xs">
              <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5 mb-1">
                <FileText className="w-4 h-4 text-emerald-600" />
                Form IT-112023 Paper Return Planner
              </h3>
              <p className="text-slate-500">
                Below is a structured mapping of your active calculated figures directly into the corresponding sections and line numbers of the official Bangladesh **Form IT-112023 (Individual Tax Return)**. Keep this as a reference when filling out the physical form.
              </p>
            </div>

            {currentResults ? (
              <div className="border border-slate-300 rounded overflow-hidden shadow-xs font-sans">
                {/* Simulated Official Form Header */}
                <div className="bg-slate-100 p-3 border-b border-slate-300 text-center space-y-0.5">
                  <span className="text-[9px] font-extrabold uppercase tracking-widest text-slate-500">National Board of Revenue, Bangladesh</span>
                  <h4 className="font-bold text-xs text-slate-800 uppercase tracking-tight">Form IT-112023</h4>
                  <p className="text-[10px] text-slate-600">Statement of Income &amp; Tax Calculation for Assessment Year <span className="font-bold">2025-2026</span></p>
                </div>

                {/* Form Sections */}
                <div className="divide-y divide-slate-200 text-[11px] font-medium bg-white">
                  
                  {/* Category / Personal Details */}
                  <div className="bg-slate-50/50 p-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Part I: Personal Particulars &amp; Settings
                  </div>

                  <div className="p-2.5 grid grid-cols-2 gap-4">
                    <div className="flex justify-between items-center border-r border-slate-150 pr-4">
                      <span className="text-slate-500">Taxpayer Type selection:</span>
                      <span className="font-mono font-bold text-slate-800">
                        {currentInputs?.taxpayerType === "generalMale" ? "General Individual" :
                         currentInputs?.taxpayerType === "femaleOrSenior" ? "Female / Senior Citizen (65+)" :
                         currentInputs?.taxpayerType === "physicallyChallenged" ? "Physically Challenged" :
                         currentInputs?.taxpayerType === "thirdGender" ? "Third Gender" : "Freedom Fighter"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center pl-2">
                      <span className="text-slate-500">Minimum Tax Circle:</span>
                      <span className="font-mono font-bold text-slate-800">
                        {currentInputs?.location === "dhakaChattogram" ? "Dhaka / Chattogram (৳5,000)" :
                         currentInputs?.location === "otherCityCorp" ? "Other City Corp (৳4,000)" : "Rural / Others (৳3,000)"}
                      </span>
                    </div>
                  </div>

                  {/* Part II: Income Schedulers */}
                  <div className="bg-slate-50/50 p-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider flex justify-between">
                    <span>Part II: Statement of Taxable Income</span>
                    <span className="text-[9px] text-slate-400 capitalize">Category: {currentInputs?.incomeCategory || "Salaried"}</span>
                  </div>

                  {/* Schedule 1 / Income from Salaries */}
                  <div className="p-2.5 space-y-1.5">
                    <div className="flex justify-between items-start text-slate-700">
                      <div>
                        <span className="font-bold text-slate-800">Line 1: Income from Salaries</span>
                        <p className="text-[10px] text-slate-500 -mt-0.5">Sum of Basic, Rent, Medical, Conveyance, Bonuses</p>
                      </div>
                      <span className="font-mono font-bold text-slate-900">৳ {currentResults.grossSalary.toLocaleString()}</span>
                    </div>

                    <div className="flex justify-between items-center text-slate-600 bg-emerald-500/5 px-2 py-1 rounded border border-emerald-500/10">
                      <div>
                        <span>Less: Exempted portion of Salary (Act 2023)</span>
                        <p className="text-[9px] text-emerald-700">Lower of 1/3 of Salary or ৳4,50,000</p>
                      </div>
                      <span className="font-mono font-bold text-emerald-700">- ৳ {currentResults.salaryExemption.toLocaleString()}</span>
                    </div>

                    {currentInputs && currentInputs.nonSalaryIncome > 0 && (
                      <div className="flex justify-between items-start text-slate-700 pt-1 border-t border-dashed border-slate-150">
                        <div>
                          <span className="font-bold text-slate-800">Line 2 to 7: Other / Non-Salary Income</span>
                          <p className="text-[10px] text-slate-500 -mt-0.5">Business, House Property, Agricultural, Capital Gain sources</p>
                        </div>
                        <span className="font-mono font-bold text-slate-900">৳ {currentInputs.nonSalaryIncome.toLocaleString()}</span>
                      </div>
                    )}

                    <div className="flex justify-between items-center font-bold text-slate-900 pt-1.5 border-t border-slate-200">
                      <span>Line 8: TOTAL TAXABLE INCOME</span>
                      <span className="font-mono bg-slate-100 px-2 py-0.5 rounded border border-slate-200">৳ {currentResults.netTaxableSalary.toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Part III: Tax Computation */}
                  <div className="bg-slate-50/50 p-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Part III: Tax Calculation &amp; Payment Details
                  </div>

                  <div className="p-2.5 space-y-1.5 text-slate-700">
                    <div className="flex justify-between items-center">
                      <span>Line 9: Gross Tax on Taxable Income (using slabs)</span>
                      <span className="font-mono font-bold text-slate-900">৳ {currentResults.calculatedTaxBeforeRebate.toLocaleString()}</span>
                    </div>

                    <div className="flex justify-between items-center text-emerald-700">
                      <div>
                        <span>Line 10: Less: Tax Rebate on Approved Investment</span>
                        <p className="text-[9px] text-slate-500">15% of allowable investment (৳{currentResults.allowableInvestment.toLocaleString()})</p>
                      </div>
                      <span className="font-mono font-bold">- ৳ {currentResults.taxRebate.toLocaleString()}</span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span>Line 11: Net Tax after Rebate</span>
                      <span className="font-mono font-bold text-slate-900">৳ {currentResults.taxAfterRebate.toLocaleString()}</span>
                    </div>

                    {currentResults.surchargeAmount > 0 && (
                      <div className="flex justify-between items-center text-red-700">
                        <div>
                          <span>Line 12: Add: Surcharge on Net Wealth</span>
                          <p className="text-[9px] text-slate-500">Applied {currentResults.surchargeRate}% (Net Assets: ৳{(currentInputs?.netWealth || 0).toLocaleString()})</p>
                        </div>
                        <span className="font-mono font-bold">+ ৳ {currentResults.surchargeAmount.toLocaleString()}</span>
                      </div>
                    )}

                    <div className="flex justify-between items-center font-bold text-slate-900 pt-1 border-t border-slate-150">
                      <span>Line 13: Total Tax Liability Payable</span>
                      <span className="font-mono">৳ {currentResults.totalTaxPayable.toLocaleString()}</span>
                    </div>

                    {currentInputs && currentInputs.ait > 0 && (
                      <div className="flex justify-between items-center text-amber-700 bg-amber-500/5 px-2 py-1 rounded border border-amber-500/10">
                        <div>
                          <span>Line 14: Less: Advance Tax (AIT) / TDS Deducted</span>
                          <p className="text-[9px] text-slate-500">Adjustable tax paid in advance during fiscal year</p>
                        </div>
                        <span className="font-mono font-bold">- ৳ {currentInputs.ait.toLocaleString()}</span>
                      </div>
                    )}

                    <div className="flex justify-between items-center font-extrabold text-white bg-slate-900 p-2 rounded">
                      <span>LINE 15: NET TAX DUE (PAYABLE / REFUND)</span>
                      <span className="font-mono text-xs">৳ {currentResults.netTaxDue.toLocaleString()}</span>
                    </div>
                  </div>

                </div>

                {/* Footer Signature Box */}
                <div className="bg-slate-50 p-2.5 border-t border-slate-300 flex justify-between items-center text-[9px] text-slate-500">
                  <span>Generative compliance document mapping.</span>
                  <span className="font-bold uppercase flex items-center gap-1">
                    <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                    Prepared for: {currentInputs?.taxpayerType === "generalMale" ? "Male Taxpayer" : "Assessed Taxpayer"}
                  </span>
                </div>
              </div>
            ) : (
              <div className="text-center py-6 border border-dashed border-slate-200 rounded p-4 text-slate-500">
                <p className="text-xs font-semibold">No calculation history found</p>
                <p className="text-[11px] text-slate-400 mt-1">Please enter your values in the Tax Calculator tab first to see them mapped to the NBR return document structure.</p>
              </div>
            )}
          </div>
        )}

        {/* sub-tab Content: FAQ & Deadlines */}
        {activeSubTab === "faq" && (
          <div className="space-y-4">
            {/* Tax Deadlines Timeline */}
            <div className="space-y-2">
              <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-emerald-600" />
                Bangladesh Tax Compliance Deadlines
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="bg-slate-50 border border-slate-200 rounded p-3 space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-extrabold uppercase tracking-wider text-slate-400 font-mono">July 1, 2025</span>
                    <span className="text-[8px] bg-indigo-100 text-indigo-800 font-bold px-1.5 py-0.5 rounded uppercase">Starts</span>
                  </div>
                  <p className="font-bold text-xs text-slate-800">Income Year Commencement</p>
                  <p className="text-[10px] text-slate-500 leading-normal">First day to start tracking annual salary, bank interest credits, and business receipts.</p>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded p-3 space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-extrabold uppercase tracking-wider text-slate-400 font-mono">June 30, 2026</span>
                    <span className="text-[8px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.5 rounded uppercase">Active</span>
                  </div>
                  <p className="font-bold text-xs text-slate-800">Closing of Fiscal Accounts</p>
                  <p className="text-[10px] text-slate-500 leading-normal">Last day to make approved investments (DPS, Sanchayapatra) to claim the 15% rebate credit.</p>
                </div>

                <div className="bg-slate-900 border border-slate-800 text-white rounded p-3 space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-extrabold uppercase tracking-wider text-slate-400 font-mono">Nov 30, 2026</span>
                    <span className="text-[8px] bg-red-500 text-white font-bold px-1.5 py-0.5 rounded uppercase animate-pulse">Critical</span>
                  </div>
                  <p className="font-bold text-xs text-white">National Tax Day Deadline</p>
                  <p className="text-[10px] text-slate-300 leading-normal">Ultimate official deadline to submit your physical or electronic tax returns for FY 2025-2026.</p>
                </div>
              </div>
            </div>

            {/* Q&A Accordion */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-emerald-600" />
                Frequently Asked Tax Compliance Questions
              </h3>

              <div className="border border-slate-200 rounded divide-y divide-slate-150">
                {faqs.map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={idx} className="bg-white">
                      <button
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        className="w-full p-3 text-left flex justify-between items-center hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <span className="font-bold text-xs text-slate-800">{faq.q}</span>
                        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${isOpen ? "transform rotate-180" : ""}`} />
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.15 }}
                            className="overflow-hidden"
                          >
                            <div className="p-3 bg-slate-50 border-t border-slate-100 text-[11px] text-slate-600 leading-relaxed font-medium">
                              {faq.a}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
