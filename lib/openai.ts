import axios from "axios";

const GROQ_API_KEY = process.env.NEXT_PUBLIC_GROQ_API_KEY;
const GROQ_BASE_URL = "https://api.groq.com/openai/v1/chat/completions";
interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export async function generateFinancialAdvice(
  prompt: string,
  context?: string
): Promise<string> {
  // If no API key, return mock response
  if (!GROQ_API_KEY) {
    return getMockFinancialAdvice(prompt);
  }
  try {
    const { data } = await axios.post(
      GROQ_BASE_URL,
      {
        model: "openai/gpt-oss-120b",
        temperature: 0.7,
        messages: [
          {
            role: "system",
            content:
              "You are a certified financial advisor for Indian users. Provide practical, conservative advice in simple Hindi-English mix. Always include disclaimers for investment advice. Format response as JSON with 'summary', 'actionPoints', and 'disclaimer' fields. Keep responses under 300 words and actionable. NOT GIVE JSON TYPE CONTENT without using any markdown symbols like asterisks",
          },
          {
            role: "user",
            content: context
              ? `Context: ${context}\n\nQuestion: ${prompt}`
              : prompt,
          },
        ],
      },
      {
        headers: {
          Authorization: `Bearer ${GROQ_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    return data?.choices[0]?.message?.content || getMockFinancialAdvice(prompt);
  } catch (error) {
    console.error("OpenAI API error:", error);
    return getMockFinancialAdvice(prompt);
  }
}

function getMockFinancialAdvice(prompt: string): string {
  const mockResponses = {
    budget: JSON.stringify({
      summary:
        "Aapka budget plan ready hai! 50-30-20 rule follow kariye - 50% needs, 30% wants, 20% savings ke liye.",
      actionPoints: [
        "Emergency fund banayiye - 6 months ka expense",
        "Fixed deposits mein stable returns ke liye invest kariye",
        "Monthly SIP start kariye mutual funds mein",
        "Credit card ka balance clear kariye priority pe",
      ],
      disclaimer:
        "Yeh general advice hai. Professional financial advisor se consult kariye detailed planning ke liye.",
    }),
    investment: JSON.stringify({
      summary:
        "Investment ke liye diversified approach best hai. Risk tolerance ke according portfolio banayiye.",
      actionPoints: [
        "Equity mutual funds mein 60-70% allocation kariye long term ke liye",
        "PPF aur ELSS tax benefits ke saath returns dete hain",
        "Gold 10% portfolio mein hedge ke liye rakhiye",
        "Regular review kariye quarterly basis pe",
      ],
      disclaimer:
        "Market risks hain. Past performance future results guarantee nahi karta.",
    }),
    emi: JSON.stringify({
      summary:
        "EMI calculation accurate hai. Interest rate negotiate kar sakte hain bank se better deal ke liye.",
      actionPoints: [
        "Down payment zyada kariye EMI kam karne ke liye",
        "Pre-payment option check kariye",
        "Compare multiple lenders for best rates",
        "Credit score maintain kariye better interest rates ke liye",
      ],
      disclaimer: "Loan approval bank policies pe depend karta hai.",
    }),
    tax: JSON.stringify({
      summary:
        "Tax planning se legally tax save kar sakte hain. Section 80C, 80D ka full benefit uthayiye.",
      actionPoints: [
        "ELSS mutual funds tax saving + returns dete hain",
        "Health insurance premium 80D ke under claim kariye",
        "HRA exemption properly calculate kariye",
        "Keep all receipts organized for deductions",
      ],
      disclaimer:
        "Tax laws change hote rehte hain. CA se consult kariye final decisions ke liye.",
    }),
    default: JSON.stringify({
      summary:
        "Financial planning mein discipline aur patience zaroori hai. Step by step approach follow kariye.",
      actionPoints: [
        "Clear financial goals set kariye",
        "Monthly budget track kariye properly",
        "Emergency fund priority pe rakhiye",
        "Regular review aur adjustment kariye plans mein",
      ],
      disclaimer:
        "Personal financial situation unique hoti hai. Professional advice recommend karta hun.",
    }),
  };

  const lowercasePrompt = prompt.toLowerCase();
  if (lowercasePrompt.includes("budget")) return mockResponses.budget;
  if (lowercasePrompt.includes("invest")) return mockResponses.investment;
  if (lowercasePrompt.includes("emi") || lowercasePrompt.includes("loan"))
    return mockResponses.emi;
  if (lowercasePrompt.includes("tax")) return mockResponses.tax;

  return mockResponses.default;
}

function parseAIContent(aiContent: string) {
  if (!aiContent) return { summary: "", actionPoints: [], disclaimer: "" };

  // 1. Remove triple backticks
  let raw = aiContent
    .replace(/```json/i, "")
    .replace(/```$/, "")
    .trim();

  // 2. Remove control characters
  raw = raw.replace(/[\u0000-\u001F\u007F-\u009F]/g, "").replace(/[“”]/g, '"');

  // 3. Ensure valid JSON
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    // fallback for slightly malformed JSON
    try {
      const repaired = raw.replace(/,\s*}/g, "}").replace(/,\s*]/g, "]");
      parsed = JSON.parse(repaired);
    } catch {
      parsed = { summary: raw, actionPoints: [], disclaimer: "" };
    }
  }

  // 4. Ensure actionPoints is always an array
  if (!Array.isArray(parsed.actionPoints)) parsed.actionPoints = [];

  return parsed;
}
