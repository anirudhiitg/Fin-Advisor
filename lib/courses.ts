export interface CourseModuleCard {
  id: string;
  title: string;
  content: string;
  keyTakeaway: string;
  badge?: string;
}

export interface CourseModule {
  id: string;
  title: string;
  description: string;
  duration: string;
  cards: CourseModuleCard[];
}

export interface Course {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  modules: CourseModule[];
}

export const COURSES: Record<string, Course> = {
  "Starting First Job": {
    id: "starting-first-job",
    title: "Starting First Job",
    subtitle: "Optimize Salary, Save Tax & Master Budgeting",
    description: "Welcome to the corporate world! This course helps you break down your Indian salary structure (CTC), choose the right tax regime, avoid costly insurance traps, and start your financial journey with confidence.",
    difficulty: "Beginner",
    modules: [
      {
        id: "ctc-breakdown",
        title: "Understanding CTC & Salary Components",
        description: "Demystify your salary offer letter. Learn the difference between CTC, Gross, and Net In-Hand pay.",
        duration: "10 mins",
        cards: [
          {
            id: "ctc-vs-inhand",
            title: "CTC is NOT In-Hand Salary",
            content: "Cost to Company (CTC) is the total amount your employer spends on you yearly. Your in-hand salary is significantly lower due to mandatory deductions (Provident Fund, Professional Tax) and income tax (TDS).",
            keyTakeaway: "Negotiate on the Cash/In-Hand components, not just the bloated CTC figure.",
            badge: "Salary Basics"
          },
          {
            id: "basic-hra",
            title: "Basic Salary & House Rent Allowance (HRA)",
            content: "Basic Salary is the core component (usually 40-50% of CTC). It is fully taxable and dictates your PF and Gratuity. HRA (House Rent Allowance) is provided to meet rental expenses. You can claim tax exemption on HRA if you live in rented accommodation by submitting rent receipts.",
            keyTakeaway: "HRA exemption is the minimum of: (1) Actual HRA received, (2) Rent paid minus 10% of Basic, or (3) 50% (metro) / 40% (non-metro) of Basic.",
            badge: "Tax Saving"
          },
          {
            id: "provident-fund",
            title: "Employee Provident Fund (EPF)",
            content: "EPF is a mandatory retirement saving scheme in India. Both you and your employer contribute 12% of your Basic Salary monthly. Your contribution is tax-deductible under Section 80C (Old Regime), and the interest earned is completely tax-free up to certain limits.",
            keyTakeaway: "EPF is a highly safe, high-yielding debt instrument. Don't opt out unless absolutely necessary.",
            badge: "Retirement"
          }
        ]
      },
      {
        id: "tax-regimes-tds",
        title: "Indian Tax Regimes & TDS Explained",
        description: "Master the Old vs New tax regimes and understand how Tax Deducted at Source (TDS) works.",
        duration: "12 mins",
        cards: [
          {
            id: "old-vs-new-regime",
            title: "Old vs New Tax Regime: Which is better?",
            content: "The Old Tax Regime allows multiple deductions (Section 80C up to ₹1.5L, HRA exemption, Home Loan Interest, Health Insurance). The New Tax Regime offers lower tax rates but removes almost all exemptions. For young professionals with low investments, the New Regime is often simpler and saves more tax out-of-the-box.",
            keyTakeaway: "Calculate tax under both regimes using standard calculators before selecting one with your HR portal.",
            badge: "Taxation"
          },
          {
            id: "tds-basics",
            title: "Tax Deducted at Source (TDS)",
            content: "TDS is income tax deducted by your employer every month before transferring your salary. Your employer estimates your total yearly taxable income, subtracts declared exemptions, calculates tax, and deducts 1/12th of it each month.",
            keyTakeaway: "Submit your investment declarations (PF, Rent receipts, ELSS) on time to prevent excessive TDS deductions in January-March.",
            badge: "Compliance"
          }
        ]
      },
      {
        id: "budgeting-50-30-20",
        title: "The 50-30-20 Rule for Indian Salaries",
        description: "A simple, golden blueprint to manage your salary without feeling deprived.",
        duration: "8 mins",
        cards: [
          {
            id: "rule-breakdown",
            title: "50% Needs, 30% Wants, 20% Savings",
            content: "The 50-30-20 rule partitions your Net In-Hand salary:\n• 50% for Needs: Rent, groceries, bills, utilities, loan repayments.\n• 30% for Wants: Dining out, travel, OTT subscriptions, shopping.\n• 20% for Savings & Investments: Mutual Funds, emergency fund, PPF.",
            keyTakeaway: "Pay yourself first! Automate the 20% investment on your salary day before spending the remaining 80%.",
            badge: "Budgeting"
          },
          {
            id: "emergency-fund",
            title: "Building your Emergency Fund first",
            content: "Before allocating money to stocks or mutual funds, accumulate 3 to 6 months of your monthly expenses in a liquid savings account or liquid mutual fund. This acts as a shock absorber during job transitions or medical emergencies.",
            keyTakeaway: "Never invest your emergency fund in volatile equity markets.",
            badge: "Safety Net"
          }
        ]
      },
      {
        id: "insurance-pitfalls",
        title: "The Ultimate Pitfall: Endowment Policies vs Mutual Funds",
        description: "Avoid the biggest financial trap young professionals fall into: mixing insurance with investment.",
        duration: "10 mins",
        cards: [
          {
            id: "endowment-trap",
            title: "The Traditional Endowment / LIC Policy Trap",
            content: "Agents (often family relatives) will pitch traditional endowment or money-back policies (such as LIC plans) that offer 'guaranteed returns plus life cover'. However, these policies provide extremely low life cover and terrible returns (typically 4-5% compounding, which doesn't even beat inflation).",
            keyTakeaway: "Never mix insurance with investment. Keep them strictly separate.",
            badge: "Pitfall Alert"
          },
          {
            id: "pure-term-insurance",
            title: "The Correct Way: Pure Term + Health Insurance",
            content: "Instead of paying ₹50,000/year for a low-benefit endowment policy, get a Pure Term Insurance policy (e.g., ₹1 Crore cover for just ₹10,000/year) and a dedicated Health Insurance policy. This guarantees high protection at low cost, leaving the remaining ₹40,000 to be invested in low-cost direct Index Funds.",
            keyTakeaway: "Buy Term Insurance early when you are young and healthy to lock in low premiums.",
            badge: "Smart Protection"
          }
        ]
      }
    ]
  },
  "Stock Market Basics": {
    id: "stock-market-basics",
    title: "Stock Market Basics",
    subtitle: "Understanding Equities & Compound Interest",
    description: "Learn how the stock market works, the power of long-term compounding, and why low-cost index investing is the most reliable way to build wealth.",
    difficulty: "Intermediate",
    modules: [
      {
        id: "what-is-a-stock",
        title: "What is a Stock and a Mutual Fund?",
        description: "Understand the differences between single stocks and diversified mutual funds.",
        duration: "10 mins",
        cards: [
          {
            id: "stock-ownership",
            title: "Buying a Share is Buying a Business",
            content: "A stock represents fractional ownership in a business. When you buy a stock, you participate in the company's growth, profits (dividends), or losses. However, picking individual stocks requires intensive research and carries high risk.",
            keyTakeaway: "Avoid hot stock tips. For 99% of investors, index mutual funds are safer and more profitable.",
            badge: "Equities"
          },
          {
            id: "mutual-fund-diversification",
            title: "Mutual Funds: Instant Diversification",
            content: "A Mutual Fund pools money from thousands of investors to buy a diversified basket of stocks or bonds managed by a fund manager. This reduces the risk of a single company failing.",
            keyTakeaway: "Mutual funds allow you to start investing in a diversified portfolio with as little as ₹500.",
            badge: "Diversification"
          }
        ]
      }
    ]
  },
  "Retirement Planning": {
    id: "retirement-planning",
    title: "Retirement Planning",
    subtitle: "Achieve Financial Freedom (FIRE)",
    description: "Learn how to estimate your retirement corpus, understand inflation, and construct a multi-decade safe withdrawal rate strategy.",
    difficulty: "Advanced",
    modules: [
      {
        id: "inflation-silent-killer",
        title: "Inflation: The Silent Purchasing Power Killer",
        description: "Understand why leaving all your savings in a bank account guarantees loss of wealth.",
        duration: "10 mins",
        cards: [
          {
            id: "inflation-concept",
            title: "The Rule of 72 & Inflation",
            content: "Inflation in India averages around 6% annually. This means your money's purchasing power halves every 12 years. If you hold money in a savings account earning 3%, you are losing 3% of your purchasing power every year.",
            keyTakeaway: "Your retirement corpus must be invested in asset classes that beat inflation over the long run.",
            badge: "Economics"
          }
        ]
      }
    ]
  }
};
