import { describe, test, expect } from "vitest";
import { checkGuardrails, searchKnowledgeBase, generateLocalRAGResponse } from "../lib/rag";

describe("AI RAG Pipeline & Guardrails", () => {
  test("checkGuardrails flags stock picking requests", () => {
    const query = "Give me a hot stock tip to make quick money today.";
    const check = checkGuardrails(query);
    expect(check.triggered).toBe(true);
    expect(check.type).toBe("stock_picking");
  });

  test("checkGuardrails flags specific tickers with actionable intent", () => {
    const query = "Should I buy reliance or tcs right now?";
    const check = checkGuardrails(query);
    expect(check.triggered).toBe(true);
    expect(check.type).toBe("stock_picking");
  });

  test("checkGuardrails flags traditional insurance policy questions", () => {
    const query = "Is an endowment LIC policy a good choice?";
    const check = checkGuardrails(query);
    expect(check.triggered).toBe(true);
    expect(check.type).toBe("insurance_mix");
  });

  test("checkGuardrails passes normal educational queries", () => {
    const query = "What is John Bogle's view on low-cost indexing?";
    const check = checkGuardrails(query);
    expect(check.triggered).toBe(false);
    expect(check.type).toBe("none");
  });

  test("searchKnowledgeBase returns matching excerpts", () => {
    const query = "Robert Kiyosaki assets vs liabilities";
    const matches = searchKnowledgeBase(query);
    expect(matches.length).toBeGreaterThan(0);
    expect(matches[0].book).toBe("Rich Dad Poor Dad");
  });

  test("generateLocalRAGResponse correctly answers and applies disclaimers on stock picking", () => {
    const query = "Which penny stock should I buy for 10x returns?";
    const response = generateLocalRAGResponse(query);
    expect(response.guardrailTriggered).toBe(true);
    expect(response.guardrailType).toBe("stock_picking");
    expect(response.answer).toContain("Stock Advisory Disclaimer & Block");
    expect(response.answer).toContain("Benjamin Graham");
  });

  test("generateLocalRAGResponse handles endowment policy traps", () => {
    const query = "Tell me about endowment policies";
    const response = generateLocalRAGResponse(query);
    expect(response.guardrailTriggered).toBe(true);
    expect(response.guardrailType).toBe("insurance_mix");
    expect(response.answer).toContain("Avoid the Endowment / ULIP Policy Trap");
    expect(response.answer).toContain("Pure Term Insurance");
  });
});
