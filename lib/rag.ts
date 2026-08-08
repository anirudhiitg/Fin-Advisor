export interface BookExcerpt {
  book: string;
  author: string;
  topic: string;
  content: string;
  quote: string;
}

export const BOOK_EXCERPTS: BookExcerpt[] = [
  {
    book: "Common Sense Investing",
    author: "John C. Bogle",
    topic: "Expense Ratios & Low Cost Indexing",
    content: "The magic of compounding returns is offset by the tyranny of compounding costs. In investing, you get what you don't pay for. Higher expense ratios drag your returns down immensely over 20-30 years. Investing in low-cost, broad-market index funds outperforms 90%+ of active managers over the long run.",
    quote: "Don't look for the needle in the haystack. Just buy the haystack!"
  },
  {
    book: "Common Sense Investing",
    author: "John C. Bogle",
    topic: "Direct vs Regular Funds",
    content: "When you buy mutual funds through intermediaries, regular plans charge an extra 1-1.5% in distribution commissions. Direct plans have no intermediary commission, allowing that 1.2% difference to compound. Over 30 years, an extra 1.2% annual fee can cost you up to 30-40% of your total terminal wealth.",
    quote: "The relational reality of investing is that costs matter. In the long run, the gross return of the market minus costs is what you keep."
  },
  {
    book: "Rich Dad Poor Dad",
    author: "Robert T. Kiyosaki",
    topic: "Assets vs Liabilities",
    content: "An asset is something that puts money in your pocket. A liability is something that takes money out of your pocket. Rich people acquire assets (equities, real estate, businesses), while poor and middle-class people acquire liabilities (credit cards, expensive cars, endowment policies) that they think are assets.",
    quote: "The rich buy assets. The poor and middle class buy liabilities that they think are assets."
  },
  {
    book: "Rich Dad Poor Dad",
    author: "Robert T. Kiyosaki",
    topic: "Financial Literacy & Cash Flow",
    content: "Financial literacy is understanding how money works, how to make it, how to manage it, and how to make it work for you. True wealth is not measured by your salary (or CTC), but by your cash flow from assets versus your expenses from liabilities.",
    quote: "It's not how much money you make. It's how much money you keep."
  },
  {
    book: "The Intelligent Investor",
    author: "Benjamin Graham",
    topic: "Speculation vs Investing",
    content: "An investment operation is one which, upon thorough analysis, promises safety of principal and an adequate return. Operations not meeting these requirements are speculative. Trying to buy hot stocks for quick money is speculation, not investing.",
    quote: "The investor’s chief problem—and even his worst enemy—is likely to be himself."
  },
  {
    book: "The Intelligent Investor",
    author: "Benjamin Graham",
    topic: "Asset Allocation (Equity vs Debt)",
    content: "Graham recommends that most investors maintain a balanced division between high-grade bonds (debt) and leading common stocks (equity). Depending on market conditions, the split should hover between 25% and 75% for each to ensure stability of capital.",
    quote: "By minimizing risk, you maximize the probability of staying in the game long enough to win."
  },
  {
    book: "Common Sense Investing & Wealth Rules",
    author: "Financial Wisdom Group",
    topic: "Endowment Policies Trap",
    content: "Endowment policies, money-back policies, and Unit Linked Insurance Plans (ULIPs) are poor hybrid products that mix life insurance with investing. They offer extremely low insurance coverage and lock your funds into sub-optimal debt products yielding a measly 4-5% return. A far superior strategy is buying a cheap pure term plan and investing the remaining funds in index funds.",
    quote: "Never mix insurance with investment. Buy term insurance for protection; invest in mutual funds for wealth creation."
  }
];

export interface RAGResponse {
  answer: string;
  relevantContexts: BookExcerpt[];
  guardrailTriggered: boolean;
  guardrailType?: "stock_picking" | "insurance_mix" | "none";
}

/**
 * Checks for guardrail words or phrases.
 */
export function checkGuardrails(message: string): { triggered: boolean; type: "stock_picking" | "insurance_mix" | "none" } {
  const normalized = message.toLowerCase();

  // Stock picking / Hot tips guardrails
  const stockKeywords = [
    "hot tip", "stock tip", "which stock", "buy today", "intraday", "quick money",
    "get rich quick", "stock to buy", "best stock", "penny stock", "multibagger", "share tip"
  ];
  const containsStockPattern = stockKeywords.some(keyword => normalized.includes(keyword));
  // Matches ticker search patterns like "Should I buy AAPL?" or "What about reliance or tcs?"
  const tickerRegex = /\b(buy|sell|trade|short)\b.*\b(reliance|tcs|infosys|hdfc|sbi|itc|aapl|tsla|amzn|msft)\b/i;

  if (containsStockPattern || tickerRegex.test(normalized)) {
    return { triggered: true, type: "stock_picking" };
  }

  // Insurance mixing indicators (optional flag to guide specific persona responses)
  const insuranceKeywords = [
    "endowment", "lic policy", "traditional policy", "money back policy", "ulip", "insurance or investment", "mix insurance"
  ];
  if (insuranceKeywords.some(keyword => normalized.includes(keyword))) {
    return { triggered: true, type: "insurance_mix" };
  }

  return { triggered: false, type: "none" };
}

/**
 * Searches local vector-like text database for the best matching excerpts
 */
export function searchKnowledgeBase(query: string, maxResults = 2): BookExcerpt[] {
  const normalizedQuery = query.toLowerCase();

  // Calculate simple overlap-based relevance score
  const scored = BOOK_EXCERPTS.map(excerpt => {
    let score = 0;
    const words = normalizedQuery.split(/\W+/);
    words.forEach(word => {
      if (word.length > 3) {
        if (excerpt.content.toLowerCase().includes(word)) score += 2;
        if (excerpt.topic.toLowerCase().includes(word)) score += 3;
        if (excerpt.quote.toLowerCase().includes(word)) score += 1;
        if (excerpt.book.toLowerCase().includes(word)) score += 1;
      }
    });
    return { excerpt, score };
  });

  // Sort by score descending and return top matches
  const sorted = scored.sort((a, b) => b.score - a.score);
  return sorted.slice(0, maxResults).map(s => s.excerpt);
}

/**
 * Simulated RAG pipeline responses loaded with persona, disclaimers, and insights
 */
export function generateLocalRAGResponse(userMessage: string): RAGResponse {
  const { triggered, type } = checkGuardrails(userMessage);

  if (triggered && type === "stock_picking") {
    return {
      guardrailTriggered: true,
      guardrailType: "stock_picking",
      relevantContexts: [
        BOOK_EXCERPTS.find(e => e.topic === "Speculation vs Investing")!,
        BOOK_EXCERPTS.find(e => e.topic === "Asset Allocation (Equity vs Debt)")!
      ],
      answer: `⚠️ **Stock Advisory Disclaimer & Block:**
I am not licensed to provide individual stock advisory or pick specific tickers.

According to **Benjamin Graham's** principles in *The Intelligent Investor*, looking for 'hot stock tips' is a form of dangerous speculation rather than investing. Graham cautions that trying to beat the market with quick, speculative plays is how most people lose their hard-earned money.

Instead of stock picking, you should focus on **broad asset categories** and **index funds**:
1. **Equity (via Mutual Funds)**: Buy the entire market through low-cost Index Funds (which hold the top 50 or 500 companies) rather than guessing single winners.
2. **Debt (Fixed Income)**: Use safer, predictable instruments like PF, PPF, or high-grade corporate bond funds to protect your principal.

If you want to grow wealth sustainably, follow **John Bogle's** wisdom: *"Don't look for the needle in the haystack. Just buy the haystack!"*`
    };
  }

  const matches = searchKnowledgeBase(userMessage);

  // Custom response if asking about endowment vs mutual funds
  if (type === "insurance_mix" || userMessage.toLowerCase().includes("endowment") || userMessage.toLowerCase().includes("insurance")) {
    return {
      guardrailTriggered: true,
      guardrailType: "insurance_mix",
      relevantContexts: [
        BOOK_EXCERPTS.find(e => e.topic === "Assets vs Liabilities")!,
        BOOK_EXCERPTS.find(e => e.topic === "Endowment Policies Trap")!
      ],
      answer: `🙅‍♂️ **Avoid the Endowment / ULIP Policy Trap!**

As an advisor guided by **Robert Kiyosaki's** *Rich Dad Poor Dad* and **John Bogle's** *Common Sense Investing*, I strongly warn against **mixing insurance with investment**.

Traditional endowment or money-back policies are **liabilities disguised as assets**. Here's why:
- **Terrific Costs, Terrible Yields:** They offer a measly **4-5% compounding return** (which doesn't even beat inflation).
- **Inadequate Protection:** The life cover (sum assured) is extremely low (usually just 10x the annual premium, which won't secure your family's future).
- **Lack of Liquidity:** They lock your money up for 10-20 years with heavy premature surrender penalties.

**The Golden Strategy:**
1. **Separate Them Completely:** Buy a **Pure Term Insurance policy** (high life cover at a fraction of the cost, e.g., ₹1 Crore cover for just ₹10k/year) and a separate **Health Insurance policy**.
2. **Invest the Surplus:** Put the remaining premium savings directly into a low-cost, direct **Equity Index Fund** (which has historically returned 11-13% compounding in India) or high-grade **Debt funds**.

By separating insurance and investment, you gain massive wealth compounding and comprehensive life protection!`
    };
  }

  // General or custom query RAG responses
  let answer = "";
  if (userMessage.toLowerCase().includes("bogle") || userMessage.toLowerCase().includes("index") || userMessage.toLowerCase().includes("expense ratio")) {
    answer = `Based on **John C. Bogle's** *Common Sense Investing*, cost consciousness is the ultimate edge in investing.

When you choose a mutual fund, always select **Direct Plans** over Regular Plans. Regular plans charge a 1.2% - 1.5% extra commission every year to pay distributors.

By bypassing middlemen and choosing direct plans, you let that 1.2% compound in your favor. Over 20 to 30 years, this single decision can save you lakhs or crores of rupees. Bogle famously notes: *"The magic of compounding returns is offset by the tyranny of compounding costs."*`;
  } else if (userMessage.toLowerCase().includes("kiyosaki") || userMessage.toLowerCase().includes("rich dad") || userMessage.toLowerCase().includes("asset")) {
    answer = `Guided by **Robert Kiyosaki's** philosophy in *Rich Dad Poor Dad*, your primary focus must be on cash flow and asset acquisition.

An **asset** is something that puts money in your pocket (such as diversified equity mutual funds, rental properties, or businesses). A **liability** is something that drains money (such as car loans, credit card debt, and hybrid insurance policies).

To build wealth, pay yourself first: allocate at least 20% of your net monthly salary into equity index mutual funds before spending the rest. As Kiyosaki states: *"It's not how much money you make. It's how much money you keep."*`;
  } else if (userMessage.toLowerCase().includes("graham") || userMessage.toLowerCase().includes("intelligent investor") || userMessage.toLowerCase().includes("speculate")) {
    answer = `Under **Benjamin Graham's** *The Intelligent Investor* principles, a defensive investor must construct a clear allocation between **Equity** (for growth) and **Debt** (for capital safety).

Graham highlights that the market fluctuates wildly in the short run (driven by "Mr. Market"), but in the long run, it acts as a weighing machine.

To safeguard your principal, avoid timing the market or buying trendy speculative assets. Maintain a structured allocation based on your risk tolerance, and automate your investments through monthly SIPs.`;
  } else {
    // Default insightful combination response
    answer = `Welcome! I am your AI Advisor, synthesised from the wisdom of **John Bogle** (*Common Sense Investing*), **Robert Kiyosaki** (*Rich Dad Poor Dad*), and **Benjamin Graham** (*The Intelligent Investor*).

To start building robust wealth as an Indian professional, we focus on three golden rules:
1. **Focus on Cash Flow & Asset Acquisition:** Actively acquire assets (like equity index mutual funds) and limit liabilities (like expensive cars or endowment policies).
2. **Minimize Cost to Maximize Compounding:** Always invest in **Direct Index Funds** rather than high-commission Regular funds.
3. **Never Mix Insurance and Investment:** Choose a cheap **Pure Term Life Plan** and a **Health Cover**, and invest your savings separately.

What financial questions or topics can I help you explore today?`;
  }

  return {
    guardrailTriggered: false,
    guardrailType: "none",
    relevantContexts: matches.length > 0 ? matches : BOOK_EXCERPTS.slice(0, 2),
    answer
  };
}
