import { NextResponse } from "next/server";
import { generateLocalRAGResponse } from "../../../lib/rag";

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Invalid or empty messages array provided." },
        { status: 400 }
      );
    }

    const lastUserMessage = messages[messages.length - 1].content || "";

    // Check if Azure OpenAI credentials exist in environment variables
    const apiKey = process.env.AZURE_OPENAI_API_KEY;
    const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
    const deploymentName = process.env.AZURE_OPENAI_DEPLOYMENT_NAME;
    const apiVersion = process.env.AZURE_OPENAI_API_VERSION || "2023-05-15";

    if (apiKey && endpoint && deploymentName) {
      // If we have credentials, we can run actual integration
      try {
        const { checkGuardrails } = await import("../../../lib/rag");
        const { triggered, type } = checkGuardrails(lastUserMessage);

        if (triggered && type === "stock_picking") {
          const localFallback = generateLocalRAGResponse(lastUserMessage);
          return NextResponse.json({
            role: "assistant",
            content: localFallback.answer,
            relevantContexts: localFallback.relevantContexts,
            guardrailTriggered: true,
            guardrailType: "stock_picking"
          });
        }

        const { searchKnowledgeBase } = await import("../../../lib/rag");
        const contextExcerpts = searchKnowledgeBase(lastUserMessage);
        const contextString = contextExcerpts
          .map(e => `[Book: ${e.book}, Author: ${e.author}] ${e.content} (Quote: "${e.quote}")`)
          .join("\n\n");

        const systemPrompt = `You are Fin Advisor AI, a helpful, highly knowledgeable personal finance advisor for young Indian professionals.
Your philosophy is synthesized from John Bogle's "Common Sense Investing", Robert Kiyosaki's "Rich Dad Poor Dad", and Benjamin Graham's "The Intelligent Investor".

Here is the retrieved literary context from these books to support your answers:
${contextString}

Mandatory Guidelines:
- Warn heavily against combining insurance with investment (such as endowment or money-back policies). Recommend separating them (Pure Term + Health Insurance).
- Promote low-cost, direct Index Funds over high-expense regular active mutual funds.
- NEVER recommend specific stock tickers or pick individual stocks. If asked for stock picks or tips, you MUST explicitly decline, state that you cannot provide individual stock advisory, and redirect the user to broad asset classes (Equity vs Debt).
- Maintain a helpful, friendly, yet professional tone.`;

        // Call Azure OpenAI endpoint
        const url = `${endpoint.replace(/\/$/, "")}/openai/deployments/${deploymentName}/chat/completions?api-version=${apiVersion}`;
        const response = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "api-key": apiKey
          },
          body: JSON.stringify({
            messages: [
              { role: "system", content: systemPrompt },
              ...messages.map((m: any) => ({ role: m.role, content: m.content }))
            ],
            temperature: 0.3,
            max_tokens: 800
          })
        });

        if (!response.ok) {
          throw new Error(`Azure OpenAI call failed with status: ${response.status}`);
        }

        const data = await response.json();
        const responseContent = data.choices[0].message.content;

        return NextResponse.json({
          role: "assistant",
          content: responseContent,
          relevantContexts: contextExcerpts,
          guardrailTriggered: false
        });
      } catch (azureError) {
        console.error("Error executing Azure OpenAI request, falling back:", azureError);
        // Fallback to local RAG when Azure OpenAI error occurs
      }
    }

    // Default fully local robust simulation fallback
    const result = generateLocalRAGResponse(lastUserMessage);
    return NextResponse.json({
      role: "assistant",
      content: result.answer,
      relevantContexts: result.relevantContexts,
      guardrailTriggered: result.guardrailTriggered,
      guardrailType: result.guardrailType
    });

  } catch (error: any) {
    console.error("API error:", error);
    return NextResponse.json(
      { error: "Internal server error: " + error.message },
      { status: 500 }
    );
  }
}
