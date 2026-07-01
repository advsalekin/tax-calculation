export interface TaxThresholds {
  generalMale: number;
  femaleOrSenior: number;
  physicallyChallenged: number;
  thirdGender: number;
  freedomFighter: number;
}

export interface TaxSlab {
  amount: number; // -1 for remaining/balance
  rate: number;   // rate percentage e.g. 5, 10
  label: string;
}

export interface TaxDeductions {
  salaryExemptionRate: number;
  salaryExemptionMax: number;
  rebateMaxInvestmentRate: number;
  rebateMaxLimit: number;
  rebateRate: number;
}

export interface TaxConfig {
  fiscalYear: string;
  thresholds: TaxThresholds;
  slabs: TaxSlab[];
  deductions: TaxDeductions;
}

export interface TaxInputs {
  taxpayerType: "generalMale" | "femaleOrSenior" | "physicallyChallenged" | "thirdGender" | "freedomFighter";
  location: "dhakaChattogram" | "otherCityCorp" | "ruralOther";
  incomeCategory: "salaried" | "business" | "houseProperty" | "agricultural" | "capitalGain" | "mixed";
  basicSalary: number;
  houseRent: number;
  medicalAllowance: number;
  conveyance: number;
  festivalBonus: number;
  otherAllowances: number;
  nonSalaryIncome: number;
  actualInvestment: number;
  netWealth: number; // in BDT
  ait: number;       // Advance Income Tax
}

export interface TaxSlabBreakdown {
  label: string;
  rate: number;
  incomeInSlab: number;
  taxForSlab: number;
}

export interface TaxResults {
  grossSalary: number;
  salaryExemption: number;
  netTaxableSalary: number;
  calculatedTaxBeforeRebate: number;
  allowableInvestment: number;
  taxRebate: number;
  taxBeforeMinimum: number;
  minimumTaxApplied: boolean;
  taxAfterRebate: number;
  surchargeApplied: boolean;
  surchargeRate: number;
  surchargeAmount: number;
  totalTaxPayable: number;
  netTaxDue: number;
  slabBreakdown: TaxSlabBreakdown[];
}
