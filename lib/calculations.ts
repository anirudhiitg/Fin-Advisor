export interface ProfileInput {
  age: number;
  careerStage: string; // "First Job" | "Mid-career" | "Senior"
  riskAppetite: string; // "Low" | "Medium" | "High"
}

export interface AssetAllocation {
  equity: number;
  debt: number;
  gold: number;
  cash: number;
  recommendedCurriculum: string[];
  explanation: string;
}

export interface SIPCalculationResult {
  year: number;
  directValue: number;
  regularValue: number;
  dragAmount: number;
}

export interface SimulatorResult {
  monthlySIP: number;
  years: number;
  expectedReturn: number;
  directExpenseRatio: number;
  regularExpenseRatio: number;
  yearlyData: SIPCalculationResult[];
  finalDirectValue: number;
  finalRegularValue: number;
  totalDrag: number;
  dragPercentageOfTotal: number;
}

/**
 * Calculates asset allocation based on age, career stage, and risk appetite
 */
export function calculateAssetAllocation(profile: ProfileInput): AssetAllocation {
  const { age, careerStage, riskAppetite } = profile;

  // Rule of thumb: Equity % = 100 - age
  let equity = Math.max(10, Math.min(95, 100 - age));

  // Risk appetite adjustment
  if (riskAppetite === "High") {
    equity = Math.min(90, equity + 15);
  } else if (riskAppetite === "Low") {
    equity = Math.max(20, equity - 20);
  }

  // Adjust based on career stage
  if (careerStage === "First Job" && riskAppetite !== "Low") {
    // Encourage slightly higher equity for long compounding horizon
    equity = Math.max(equity, 75);
  } else if (careerStage === "Senior") {
    // Keep it conservative
    equity = Math.min(equity, 40);
  }

  // Allocations
  let gold = 10;
  let cash = 10;

  if (equity >= 80) {
    gold = 5;
    cash = 5;
  }

  const remaining = 100 - equity - gold - cash;
  const debt = Math.max(0, remaining);

  // Define recommended curricula
  const recommendedCurriculum: string[] = [];
  let explanation = "";

  if (careerStage === "First Job") {
    recommendedCurriculum.push("Starting First Job");
    recommendedCurriculum.push("Stock Market Basics");
    explanation = `As a first-job professional, you have a long investment horizon. Your recommended allocation leans heavily towards Equity (${equity}%) to maximize long-term compounding. Gold is kept at ${gold}% for stability, and Cash at ${cash}% for your emergency fund (typically 3-6 months of expenses). We recommend starting with the "Starting First Job" course to optimize your tax savings (TDS/PF) and basic budgeting.`;
  } else if (careerStage === "Mid-career") {
    recommendedCurriculum.push("Stock Market Basics");
    recommendedCurriculum.push("Retirement Planning");
    explanation = `In your mid-career, with growing responsibilities and earnings, a balanced allocation of ${equity}% Equity and ${debt}% Debt is recommended to sustain growth while cushioning market volatility. We recommend our "Stock Market Basics" and "Retirement Planning" courses to optimize your portfolios.`;
  } else {
    recommendedCurriculum.push("Retirement Planning");
    explanation = `Approaching retirement or in a senior stage, preserving capital is key. Hence, your Equity is capped at ${equity}% and Debt is elevated to ${debt}% for predictable interest income. Gold (${gold}%) and Cash (${cash}%) provide essential liquidity and safety. We highly recommend the "Retirement Planning" course.`;
  }

  return {
    equity,
    debt,
    gold,
    cash,
    recommendedCurriculum,
    explanation,
  };
}

/**
 * Simulates SIP future value for Direct vs Regular Mutual Funds to show expense ratio compounding drag
 */
export function simulateSIP(
  monthlySIP: number,
  years: number,
  expectedReturn: number, // Annual rate in % (e.g. 12)
  directExpenseRatio: number, // Annual % (e.g. 0.2)
  regularExpenseRatio: number // Annual % (e.g. 1.5)
): SimulatorResult {
  const yearlyData: SIPCalculationResult[] = [];

  // Monthly rates
  const directMonthlyRate = (expectedReturn - directExpenseRatio) / 100 / 12;
  const regularMonthlyRate = (expectedReturn - regularExpenseRatio) / 100 / 12;

  let directValue = 0;
  let regularValue = 0;

  for (let year = 1; year <= years; year++) {
    // Calculate for 12 months in this year
    for (let month = 1; month <= 12; month++) {
      // SIP investment at the beginning of each month
      directValue = (directValue + monthlySIP) * (1 + directMonthlyRate);
      regularValue = (regularValue + monthlySIP) * (1 + regularMonthlyRate);
    }

    const dragAmount = directValue - regularValue;
    yearlyData.push({
      year,
      directValue: Math.round(directValue),
      regularValue: Math.round(regularValue),
      dragAmount: Math.round(dragAmount),
    });
  }

  const finalDirectValue = Math.round(directValue);
  const finalRegularValue = Math.round(regularValue);
  const totalDrag = finalDirectValue - finalRegularValue;
  const dragPercentageOfTotal = finalDirectValue > 0 ? (totalDrag / finalDirectValue) * 100 : 0;

  return {
    monthlySIP,
    years,
    expectedReturn,
    directExpenseRatio,
    regularExpenseRatio,
    yearlyData,
    finalDirectValue,
    finalRegularValue,
    totalDrag,
    dragPercentageOfTotal: parseFloat(dragPercentageOfTotal.toFixed(1)),
  };
}
