// Financial calculation utilities

export interface EMICalculation {
  emi: number;
  totalPayment: number;
  totalInterest: number;
  amortizationSchedule: {
    month: number;
    emi: number;
    principal: number;
    interest: number;
    balance: number;
  }[];
}

export function calculateEMI(
  principal: number,
  rate: number,
  tenure: number
): EMICalculation {
  const monthlyRate = rate / (12 * 100);
  const months = tenure * 12;
  
  const emi = (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) /
              (Math.pow(1 + monthlyRate, months) - 1);
  
  const totalPayment = emi * months;
  const totalInterest = totalPayment - principal;
  
  // Generate amortization schedule
  const amortizationSchedule = [];
  let remainingBalance = principal;
  
  for (let month = 1; month <= months; month++) {
    const interestPayment = remainingBalance * monthlyRate;
    const principalPayment = emi - interestPayment;
    remainingBalance -= principalPayment;
    
    amortizationSchedule.push({
      month,
      emi: Math.round(emi),
      principal: Math.round(principalPayment),
      interest: Math.round(interestPayment),
      balance: Math.max(0, Math.round(remainingBalance)),
    });
  }
  
  return {
    emi: Math.round(emi),
    totalPayment: Math.round(totalPayment),
    totalInterest: Math.round(totalInterest),
    amortizationSchedule,
  };
}

export interface TaxCalculation {
  grossIncome: number;
  taxableIncome: number;
  totalTax: number;
  netIncome: number;
  breakdown: {
    slab: string;
    rate: string;
    tax: number;
  }[];
  deductions: {
    section80C: number;
    section80D: number;
    hra: number;
    standardDeduction: number;
    total: number;
  };
}

export function calculateTax(
  income: number,
  deductions: {
    section80C?: number;
    section80D?: number;
    hra?: number;
  } = {}
): TaxCalculation {
  const standardDeduction = 50000;
  const section80C = Math.min(deductions.section80C || 0, 150000);
  const section80D = Math.min(deductions.section80D || 0, 25000);
  const hra = deductions.hra || 0;
  
  const totalDeductions = standardDeduction + section80C + section80D + hra;
  const taxableIncome = Math.max(0, income - totalDeductions);
  
  // Tax slabs for FY 2023-24 (New Regime)
  const taxSlabs = [
    { min: 0, max: 300000, rate: 0 },
    { min: 300000, max: 600000, rate: 0.05 },
    { min: 600000, max: 900000, rate: 0.10 },
    { min: 900000, max: 1200000, rate: 0.15 },
    { min: 1200000, max: 1500000, rate: 0.20 },
    { min: 1500000, max: Infinity, rate: 0.30 },
  ];
  
  let totalTax = 0;
  const breakdown = [];
  
  for (const slab of taxSlabs) {
    if (taxableIncome > slab.min) {
      const taxableAtThisSlab = Math.min(taxableIncome, slab.max) - slab.min;
      const taxAtThisSlab = taxableAtThisSlab * slab.rate;
      totalTax += taxAtThisSlab;
      
      if (taxAtThisSlab > 0) {
        breakdown.push({
          slab: slab.max === Infinity 
            ? `₹${(slab.min / 100000).toFixed(1)}L+`
            : `₹${(slab.min / 100000).toFixed(1)}L - ₹${(slab.max / 100000).toFixed(1)}L`,
          rate: `${(slab.rate * 100)}%`,
          tax: Math.round(taxAtThisSlab),
        });
      }
    }
  }
  
  // Add health and education cess (4%)
  const cessAmount = totalTax * 0.04;
  totalTax += cessAmount;
  
  const netIncome = income - totalTax;
  
  return {
    grossIncome: income,
    taxableIncome: Math.round(taxableIncome),
    totalTax: Math.round(totalTax),
    netIncome: Math.round(netIncome),
    breakdown,
    deductions: {
      section80C,
      section80D,
      hra,
      standardDeduction,
      total: Math.round(totalDeductions),
    },
  };
}

export function calculateSIP(
  monthlyAmount: number,
  rate: number,
  years: number
): {
  totalInvestment: number;
  maturityValue: number;
  totalReturns: number;
} {
  const monthlyRate = rate / (12 * 100);
  const months = years * 12;
  
  const maturityValue = monthlyAmount * 
    (((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate));
  
  const totalInvestment = monthlyAmount * months;
  const totalReturns = maturityValue - totalInvestment;
  
  return {
    totalInvestment: Math.round(totalInvestment),
    maturityValue: Math.round(maturityValue),
    totalReturns: Math.round(totalReturns),
  };
}