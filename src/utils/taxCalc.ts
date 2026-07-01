import { TaxConfig, TaxInputs, TaxResults, TaxSlabBreakdown } from "../types";

export const DEFAULT_TAX_CONFIG: TaxConfig = {
  fiscalYear: "2024-2025 (Standard NBR Slabs)",
  thresholds: {
    generalMale: 350000,
    femaleOrSenior: 400000,
    physicallyChallenged: 475000,
    thirdGender: 475000,
    freedomFighter: 500000
  },
  slabs: [
    { amount: 100000, rate: 5, label: "Next BDT 100,000" },
    { amount: 300000, rate: 10, label: "Next BDT 300,000" },
    { amount: 400000, rate: 15, label: "Next BDT 400,000" },
    { amount: 500000, rate: 20, label: "Next BDT 500,000" },
    { amount: 500000, rate: 25, label: "Next BDT 500,000" },
    { amount: -1, rate: 30, label: "Balance (Remaining Income)" }
  ],
  deductions: {
    salaryExemptionRate: 1/3, // 1/3rd of gross salary
    salaryExemptionMax: 450000,
    rebateMaxInvestmentRate: 0.20, // 20% of net taxable income
    rebateMaxLimit: 1000000,       // 10 Lakh
    rebateRate: 15                 // 15% on allowable investment
  }
};

export function calculateTax(inputs: TaxInputs, config: TaxConfig): TaxResults {
  // 1. Gross salary components
  const grossSalary = 
    (inputs.basicSalary || 0) +
    (inputs.houseRent || 0) +
    (inputs.medicalAllowance || 0) +
    (inputs.conveyance || 0) +
    (inputs.festivalBonus || 0) +
    (inputs.otherAllowances || 0);

  // 2. Salary exemption: lower of 1/3 of gross salary or max limit (450,000)
  // Only applies if category is salaried or mixed (default to salaried for backward compatibility)
  const isSalaried = !inputs.incomeCategory || inputs.incomeCategory === "salaried" || inputs.incomeCategory === "mixed";
  const salaryExemptionRate = config.deductions.salaryExemptionRate;
  const salaryExemptionMax = config.deductions.salaryExemptionMax;
  const calculatedExemption = grossSalary * salaryExemptionRate;
  const salaryExemption = isSalaried ? Math.min(calculatedExemption, salaryExemptionMax) : 0;

  // Net taxable salary (salaried portion + non-salary portion)
  const netTaxableSalary = Math.max(0, grossSalary - salaryExemption) + (inputs.nonSalaryIncome || 0);

  // 3. Tax-free limit based on taxpayer type
  const taxFreeThreshold = config.thresholds[inputs.taxpayerType] || 350000;

  // 4. Calculate progressive tax slices
  let remainingTaxableIncome = netTaxableSalary;
  const slabBreakdown: TaxSlabBreakdown[] = [];
  let calculatedTaxBeforeRebate = 0;

  // First slice: Tax-free threshold
  const taxFreeSlabAmount = Math.min(remainingTaxableIncome, taxFreeThreshold);
  slabBreakdown.push({
    label: `First BDT ${taxFreeThreshold.toLocaleString()} (Tax-Free)`,
    rate: 0,
    incomeInSlab: taxFreeSlabAmount,
    taxForSlab: 0
  });
  remainingTaxableIncome -= taxFreeSlabAmount;

  // Subsequent slices
  for (const slab of config.slabs) {
    if (remainingTaxableIncome <= 0) {
      slabBreakdown.push({
        label: slab.label,
        rate: slab.rate,
        incomeInSlab: 0,
        taxForSlab: 0
      });
      continue;
    }

    const slabLimit = slab.amount === -1 ? remainingTaxableIncome : Math.min(remainingTaxableIncome, slab.amount);
    const taxForThisSlab = slabLimit * (slab.rate / 100);

    slabBreakdown.push({
      label: slab.label,
      rate: slab.rate,
      incomeInSlab: slabLimit,
      taxForSlab: taxForThisSlab
    });

    calculatedTaxBeforeRebate += taxForThisSlab;
    remainingTaxableIncome -= slabLimit;
  }

  // 5. Rebate Calculation
  // Max allowable investment = lower of actual investment, 20% of net taxable income, or absolute limit (e.g. 1,000,000 BDT)
  const maxInvestmentAllowedByIncome = netTaxableSalary * config.deductions.rebateMaxInvestmentRate;
  const allowableInvestment = Math.min(
    inputs.actualInvestment || 0,
    maxInvestmentAllowedByIncome,
    config.deductions.rebateMaxLimit
  );

  // Rebate is 15% of allowable investment
  const taxRebate = allowableInvestment * (config.deductions.rebateRate / 100);

  // Tax after rebate, but before minimum tax
  const taxBeforeMinimum = Math.max(0, calculatedTaxBeforeRebate - taxRebate);

  // 6. Minimum tax rule
  // If net taxable income > taxFreeThreshold, then minimum tax applies
  let minimumTaxApplied = false;
  let taxAfterRebate = taxBeforeMinimum;

  if (netTaxableSalary > taxFreeThreshold) {
    let minTaxValue = 3000; // rural/other default
    if (inputs.location === "dhakaChattogram") {
      minTaxValue = 5000;
    } else if (inputs.location === "otherCityCorp") {
      minTaxValue = 4000;
    }

    if (taxBeforeMinimum < minTaxValue) {
      taxAfterRebate = minTaxValue;
      minimumTaxApplied = true;
    }
  } else {
    // If net taxable salary is below tax-free threshold, no tax is payable
    taxAfterRebate = 0;
  }

  // 7. Surcharge based on net wealth
  // Wealth thresholds in Crore BDT (1 Crore = 10,000,000 BDT)
  // Up to 4 Crore: 0%
  // 4 Crore to 10 Crore: 10%
  // 10 Crore to 20 Crore: 20%
  // 20 Crore to 50 Crore: 30%
  // Above 50 Crore: 35%
  const netWealthInCrore = (inputs.netWealth || 0) / 10000000;
  let surchargeRate = 0;

  if (netWealthInCrore > 50) {
    surchargeRate = 35;
  } else if (netWealthInCrore > 20) {
    surchargeRate = 30;
  } else if (netWealthInCrore > 10) {
    surchargeRate = 20;
  } else if (netWealthInCrore > 4) {
    surchargeRate = 10;
  }

  const surchargeApplied = surchargeRate > 0 && taxAfterRebate > 0;
  const surchargeAmount = surchargeApplied ? taxAfterRebate * (surchargeRate / 100) : 0;

  // 8. Total tax payable
  const totalTaxPayable = taxAfterRebate + surchargeAmount;

  // 9. Net tax due (after AIT)
  const netTaxDue = totalTaxPayable - (inputs.ait || 0);

  return {
    grossSalary,
    salaryExemption,
    netTaxableSalary,
    calculatedTaxBeforeRebate,
    allowableInvestment,
    taxRebate,
    taxBeforeMinimum,
    minimumTaxApplied,
    taxAfterRebate,
    surchargeApplied,
    surchargeRate,
    surchargeAmount,
    totalTaxPayable,
    netTaxDue,
    slabBreakdown
  };
}
