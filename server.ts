import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini with server-only key and proper build-header tracking
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// API routes go here FIRST
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Route to get Live Tax Slabs from NBR via Gemini with Search Grounding
app.post("/api/tax-updates", async (req, res) => {
  try {
    const prompt = `Identify the latest official individual income tax slabs, thresholds, and rebate/deduction rules for Bangladesh for the current fiscal year (specifically the current active budget year or assessment year 2025-2026 or 2026-2027) as declared by the National Board of Revenue (NBR). Include the tax-free limits for general male, female/senior citizens, disabled, third gender, and freedom fighters. Include the exact slabs (e.g. first, next 1 Lakh, next 3 Lakh, next 4 Lakh, next 5 Lakh, next 5 Lakh, and balance) and their corresponding rates. Return this information as structured JSON matching the requested schema.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["fiscalYear", "thresholds", "slabs", "deductions"],
          properties: {
            fiscalYear: {
              type: Type.STRING,
              description: "The fiscal year for the rates found, e.g., '2025-2026' or '2024-2025'."
            },
            thresholds: {
              type: Type.OBJECT,
              required: ["generalMale", "femaleOrSenior", "physicallyChallenged", "thirdGender", "freedomFighter"],
              properties: {
                generalMale: { type: Type.NUMBER, description: "Tax-free limit for general male in BDT" },
                femaleOrSenior: { type: Type.NUMBER, description: "Tax-free limit for females and senior citizens in BDT" },
                physicallyChallenged: { type: Type.NUMBER, description: "Tax-free limit for physically challenged/disabled in BDT" },
                thirdGender: { type: Type.NUMBER, description: "Tax-free limit for third gender individuals in BDT" },
                freedomFighter: { type: Type.NUMBER, description: "Tax-free limit for war-wounded freedom fighters in BDT" }
              }
            },
            slabs: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["amount", "rate", "label"],
                properties: {
                  amount: { type: Type.NUMBER, description: "Amount of this slab tier in BDT, or -1 for the remaining/balance" },
                  rate: { type: Type.NUMBER, description: "Tax rate percentage for this slab (e.g., 5, 10, 15, 20, 25, 30)" },
                  label: { type: Type.STRING, description: "Label for this slab, e.g., 'First BDT 350,000' or 'Next BDT 100,000'" }
                }
              }
            },
            deductions: {
              type: Type.OBJECT,
              required: ["salaryExemptionRate", "salaryExemptionMax", "rebateMaxInvestmentRate", "rebateMaxLimit", "rebateRate"],
              properties: {
                salaryExemptionRate: { type: Type.NUMBER, description: "Salary exemption portion, e.g., 0.3333 (for 1/3rd)" },
                salaryExemptionMax: { type: Type.NUMBER, description: "Max salary exemption limit in BDT, e.g., 450000" },
                rebateMaxInvestmentRate: { type: Type.NUMBER, description: "Max allowable investment portion of taxable income, e.g., 0.20 (20%)" },
                rebateMaxLimit: { type: Type.NUMBER, description: "Max allowable investment absolute limit in BDT, e.g., 1000000" },
                rebateRate: { type: Type.NUMBER, description: "Rebate rate on allowable investment, e.g., 15 (15%)" }
              }
            }
          }
        }
      }
    });

    const text = response.text || "{}";
    const parsedData = JSON.parse(text.trim());

    // Extract citations if available
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const citations = groundingChunks.map((chunk: any) => ({
      title: chunk.web?.title || "NBR Source",
      uri: chunk.web?.uri || "https://nbr.gov.bd"
    }));

    res.json({
      success: true,
      data: parsedData,
      citations
    });
  } catch (error: any) {
    console.error("Error fetching live tax updates:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch live updates from NBR."
    });
  }
});

// Route to ask tax related questions to Gemini
app.post("/api/ask-assistant", async (req, res) => {
  const { question, context } = req.body;
  if (!question) {
    return res.status(400).json({ error: "Question is required." });
  }

  try {
    const prompt = `You are a professional Bangladesh Tax consultant assistant. Answer the user's question accurately based on the Income Tax Act 2023, Finance Act 2024, or the current fiscal year rules in Bangladesh.
    Provide citations and refer to official guidelines where possible.
    
    User's calculation context (if available):
    ${context ? JSON.stringify(context, null, 2) : "None"}
    
    User question: ${question}
    
    Please output in conversational clear Markdown. Keep your answer professional, helpful, and targeted to the Bangladesh context.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }]
      }
    });

    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const citations = groundingChunks.map((chunk: any) => ({
      title: chunk.web?.title || "Official Resource",
      uri: chunk.web?.uri || "https://nbr.gov.bd"
    }));

    res.json({
      answer: response.text,
      citations
    });
  } catch (error: any) {
    console.error("Error in AI Tax Assistant:", error);
    res.status(500).json({
      error: error.message || "Failed to process request with Gemini."
    });
  }
});

// Serve static assets in production, otherwise hook up Vite middleware
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
