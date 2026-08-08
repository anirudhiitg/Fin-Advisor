import { describe, test, expect } from "vitest";
import { calculateAssetAllocation, simulateSIP } from "../lib/calculations";

describe("Financial Calculations Engine", () => {
  test("Asset Allocation logic for young professional on first job", () => {
    const profile = {
      age: 23,
      careerStage: "First Job",
      riskAppetite: "High"
    };

    const allocation = calculateAssetAllocation(profile);

    expect(allocation.equity).toBeGreaterThanOrEqual(75);
    expect(allocation.equity).toBeLessThanOrEqual(90);
    expect(allocation.recommendedCurriculum).toContain("Starting First Job");
    expect(allocation.gold + allocation.cash + allocation.equity + allocation.debt).toBe(100);
  });

  test("Asset Allocation logic for senior professional", () => {
    const profile = {
      age: 60,
      careerStage: "Senior",
      riskAppetite: "Low"
    };

    const allocation = calculateAssetAllocation(profile);

    expect(allocation.equity).toBeLessThanOrEqual(40);
    expect(allocation.recommendedCurriculum).toContain("Retirement Planning");
    expect(allocation.gold + allocation.cash + allocation.equity + allocation.debt).toBe(100);
  });

  test("SIP Simulation logic comparing Direct and Regular funds", () => {
    const sipAmount = 10000;
    const years = 10;
    const rateOfReturn = 12;
    const directRatio = 0.2;
    const regularRatio = 1.5;

    const result = simulateSIP(sipAmount, years, rateOfReturn, directRatio, regularRatio);

    expect(result.finalDirectValue).toBeGreaterThan(result.finalRegularValue);
    expect(result.totalDrag).toBe(result.finalDirectValue - result.finalRegularValue);
    expect(result.dragPercentageOfTotal).toBeGreaterThan(0);
    expect(result.yearlyData.length).toBe(10);
    expect(result.yearlyData[0].year).toBe(1);
    expect(result.yearlyData[9].year).toBe(10);
  });
});
