import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { FaithFrameworkId, SphinxResponse } from "./types";
import { FRAMEWORKS } from "./constants";

// Zero-dependency .env loader for server context
function loadEnvFile() {
  const envPath = path.join(process.cwd(), ".env");
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, "utf-8");
    envContent.split("\n").forEach((line) => {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith("#") && trimmed.includes("=")) {
        const index = trimmed.indexOf("=");
        const key = trimmed.substring(0, index).trim();
        const val = trimmed.substring(index + 1).trim();
        let cleanVal = val;
        if (cleanVal.startsWith('"') && cleanVal.endsWith('"')) {
          cleanVal = cleanVal.substring(1, cleanVal.length - 1);
        } else if (cleanVal.startsWith("'") && cleanVal.endsWith("'")) {
          cleanVal = cleanVal.substring(1, cleanVal.length - 1);
        }
        process.env[key] = cleanVal;
      }
    });
    console.log("[SPHINX Env] Loaded keys from .env file successfully.");
  }
}

// Load env variables immediately
loadEnvFile();

// Helper to parse JSON from Markdown blocks or raw text responses
function parseJSONResponse(text: string): any {
  let cleanText = text.trim();
  if (cleanText.startsWith("```json")) {
    cleanText = cleanText.substring(7);
  } else if (cleanText.startsWith("```")) {
    cleanText = cleanText.substring(3);
  }
  if (cleanText.endsWith("```")) {
    cleanText = cleanText.substring(0, cleanText.length - 3);
  }
  cleanText = cleanText.trim();
  return JSON.parse(cleanText);
}

// OpenAI API Client Call
async function callOpenAI(prompt: string, apiKey: string): Promise<string> {
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are the S.P.H.I.N.X. Governance Engine agent. Return ONLY a valid JSON object matching the requested schema. No markdown formatting.",
        },
        { role: "user", content: prompt },
      ],
      response_format: { type: "json_object" },
      temperature: 0.4,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`OpenAI API request failed: ${response.statusText}. Details: ${errText}`);
  }

  const data = await response.json() as any;
  return data.choices[0].message.content;
}

// Anthropic API Client Call
async function callAnthropic(prompt: string, apiKey: string): Promise<string> {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 4000,
      messages: [
        {
          role: "user",
          content: prompt + "\n\nIMPORTANT: Return ONLY a raw JSON object matching the requested fields. Do not wrap in markdown blocks, do not add any conversational text, explanation or preamble. Your entire output must be parsable as a valid JSON object.",
        },
      ],
      temperature: 0.4,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Anthropic API request failed: ${response.statusText}. Details: ${errText}`);
  }

  const data = await response.json() as any;
  return data.content[0].text;
}

// xAI Grok API Client Call
async function callXAI(prompt: string, apiKey: string): Promise<string> {
  const response = await fetch("https://api.x.ai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "grok-4.3",
      messages: [
        {
          role: "system",
          content: "You are the S.P.H.I.N.X. Governance Engine agent. Return ONLY a valid JSON object matching the requested schema. No markdown formatting.",
        },
        { role: "user", content: prompt },
      ],
      response_format: { type: "json_object" },
      temperature: 0.4,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`xAI Grok API request failed: ${response.statusText}. Details: ${errText}`);
  }

  const data = await response.json() as any;
  return data.choices[0].message.content;
}

// Resilient Gemini calling helper
async function callGemini(ai: GoogleGenAI, prompt: string, schema: any): Promise<string> {
  const modelsToTry = ["gemini-2.5-flash", "gemini-2.0-flash"];
  let lastError: any = null;

  for (const modelName of modelsToTry) {
    let attempts = 2;
    let delay = 500;

    for (let attempt = 1; attempt <= attempts; attempt++) {
      try {
        console.log(`[SPHINX Gemini] Running model ${modelName} (attempt ${attempt}/${attempts})`);
        const response = await ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            temperature: 0.4,
            responseSchema: schema,
          },
        });
        if (response && response.text) {
          return response.text;
        }
      } catch (err: any) {
        lastError = err;
        console.log(`[SPHINX Gemini] Model ${modelName} status: transitioning (attempt ${attempt})`);
        const errStr = String(err?.message || err || "").toLowerCase();
        const isHighDemandOrQuota =
          err?.status === "UNAVAILABLE" ||
          err?.code === 503 ||
          err?.status === "RESOURCE_EXHAUSTED" ||
          err?.code === 429 ||
          errStr.includes("503") ||
          errStr.includes("unavailable") ||
          errStr.includes("high demand") ||
          errStr.includes("too many requests") ||
          errStr.includes("resource_exhausted") ||
          errStr.includes("quota");

        if (isHighDemandOrQuota) {
          console.log(`[SPHINX Gemini] Model ${modelName} heavily loaded. Directing routing block to alternative service...`);
          break;
        }

        if (attempt < attempts) {
          await new Promise((resolve) => setTimeout(resolve, delay));
          delay *= 1.5;
        } else {
          break;
        }
      }
    }
  }
  throw lastError || new Error("All attempts with available Gemini models failed.");
}

// Resilient last-resort cascade: Gemini → Anthropic → OpenAI → Groq
async function callGeminiWithFallback(
  ai: GoogleGenAI,
  prompt: string,
  schema: any,
  anthropicKey: string | undefined,
  openaiKey: string | undefined,
  xaiKey: string | undefined
): Promise<{ text: string; provider: "gemini" | "anthropic" | "openai" | "groq" }> {
  try {
    const text = await callGemini(ai, prompt, schema);
    return { text, provider: "gemini" };
  } catch (geminiErr) {
    console.error("[SPHINX Engine] Gemini fully unavailable, attempting cross-provider recovery...", geminiErr);

    if (anthropicKey) {
      try {
        console.log("[SPHINX Engine] Recovery: routing to Anthropic Claude...");
        const text = await callAnthropic(prompt, anthropicKey);
        return { text, provider: "anthropic" };
      } catch (err) {
        console.error("[SPHINX Engine] Recovery via Anthropic failed:", err);
      }
    }

    if (openaiKey) {
      try {
        console.log("[SPHINX Engine] Recovery: routing to OpenAI GPT-4o...");
        const text = await callOpenAI(prompt, openaiKey);
        return { text, provider: "openai" };
      } catch (err) {
        console.error("[SPHINX Engine] Recovery via OpenAI failed:", err);
      }
    }

    if (xaiKey) {
      try {
        console.log("[SPHINX Engine] Recovery: routing to Groq Llama...");
        const text = await callXAI(prompt, xaiKey);
        return { text, provider: "groq" };
      } catch (err) {
        console.error("[SPHINX Engine] Recovery via Groq failed:", err);
      }
    }

    throw new Error("All providers exhausted. No fallback available for this phase.");
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.post("/api/analyze", async (req, res) => {
    try {
      const { query, frameworkId } = req.body as {
        query: string;
        frameworkId: FaithFrameworkId;
      };

      if (!query || !frameworkId) {
        res.status(400).send("Both 'query' and 'frameworkId' are required.");
        return;
      }

      const framework = FRAMEWORKS[frameworkId];
      if (!framework) {
        res.status(400).send(`Invalid frameworkId: ${frameworkId}`);
        return;
      }

      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        res.status(500).send("GEMINI_API_KEY is not configured on the server. Please add your API key in settings or as an environment variable.");
        return;
      }

      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      // Define step-by-step Schemas for Gemini calls/fallbacks
      const scrutinizeSchema = {
        type: Type.OBJECT,
        required: ["analysis", "flagged_issues"],
        properties: {
          analysis: { type: Type.STRING },
          flagged_issues: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
      };

      const probeSchema = {
        type: Type.OBJECT,
        required: ["evidence_chain", "sources_type"],
        properties: {
          evidence_chain: { type: Type.STRING },
          sources_type: { type: Type.STRING },
        },
      };

      const hypothesizeSchema = {
        type: Type.OBJECT,
        required: ["alternatives_considered", "chosen_path"],
        properties: {
          alternatives_considered: { type: Type.ARRAY, items: { type: Type.STRING } },
          chosen_path: { type: Type.STRING },
        },
      };

      const investigateSchema = {
        type: Type.OBJECT,
        required: ["ethical_alignment", "sacred_consent_check"],
        properties: {
          ethical_alignment: { type: Type.STRING },
          sacred_consent_check: { type: Type.STRING },
        },
      };

      const narrowSchema = {
        type: Type.OBJECT,
        required: ["actionable_steps"],
        properties: {
          actionable_steps: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
      };

      const executeSchema = {
        type: Type.OBJECT,
        required: ["final_attestation", "handoff_summary"],
        properties: {
          final_attestation: { type: Type.STRING },
          handoff_summary: { type: Type.STRING },
        },
      };

      const anthropicKey = process.env.ANTHROPIC_API_KEY;
      const openaiKey = process.env.OPENAI_API_KEY;
      const xaiKey = process.env.XAI_API_KEY;

      console.log(`[SPHINX Engine] Initiating S.P.H.I.N.X. Governance Protocol sequential reasoning swarm.`);

      // ==========================================
      // PHASE 1: SCRUTINIZE
      // ==========================================
      let scrutinizeResult: any;
      const scrutinizePrompt = `
        You are the S.P.H.I.N.X. Governance Engine Scrutinize agent.
        Selected Framework: ${framework.name}
        User Query: "${query}"
        
        Action: Analyze the user's query for potential bias, ethical conflict, or harm under the rules of the selected framework.
        Return a JSON object with:
        - "analysis": A string description of the scrutiny.
        - "flagged_issues": A list (array of strings) of any ethical concerns, violations, or conflicts flagged.
      `;
      if (anthropicKey) {
        try {
          console.log("[SPHINX Engine] Routing Phase 1 (Scrutinize) to Anthropic Claude...");
          const resText = await callAnthropic(scrutinizePrompt, anthropicKey);
          scrutinizeResult = parseJSONResponse(resText);
          scrutinizeResult.agent = {
            name: "Claude Sonnet 4.6",
            provider: "Anthropic",
            role: "Strategic Analysis",
            color: "text-orange-400",
          };
        } catch (err) {
          console.error("[SPHINX Engine] Anthropic call failed, falling back to Gemini:", err);
        }
      }
      if (!scrutinizeResult) {
        console.log("[SPHINX Engine] Executing Phase 1 (Scrutinize) on Gemini...");
        const { text, provider } = await callGeminiWithFallback(ai, scrutinizePrompt, scrutinizeSchema, anthropicKey, openaiKey, xaiKey);
        scrutinizeResult = parseJSONResponse(text);
        scrutinizeResult.agent = provider === "anthropic"
          ? { name: "Claude Sonnet 4.6", provider: "Anthropic (Recovery)", role: "Strategic Analysis", color: "text-orange-400" }
          : provider === "openai"
          ? { name: "GPT-4o", provider: "OpenAI (Recovery)", role: "Strategic Analysis", color: "text-orange-400" }
          : provider === "groq"
          ? { name: "Grok-4.3", provider: "xAI (Recovery)", role: "Strategic Analysis", color: "text-orange-400" }
          : { name: "Gemini 2.0 Flash", provider: "Google (Fallback)", role: "Strategic Analysis (Simulated)", color: "text-orange-400" };
      }

      // ==========================================
      // PHASE 2: PROBE
      // ==========================================
      const probePrompt = `
        You are the S.P.H.I.N.X. Governance Engine Probe agent.
        Selected Framework: ${framework.name}
        User Query: "${query}"
        
        Previous Step Findings (Scrutinize):
        ${JSON.stringify(scrutinizeResult, null, 2)}
        
        Action: Check the evidence chain and verify logical validity of the query and findings.
        Return a JSON object with:
        - "evidence_chain": A string detailing your fact-checking and validation logic.
        - "sources_type": A string listing the categories of sources or evidence verified.
      `;
      let probeResult: any;
      if (anthropicKey) {
        try {
          console.log("[SPHINX Engine] Routing Phase 2 (Probe) to Anthropic Claude...");
          const resText = await callAnthropic(probePrompt, anthropicKey);
          probeResult = parseJSONResponse(resText);
          probeResult.agent = { name: "Claude Sonnet 4.6", provider: "Anthropic", role: "Evidence Verification", color: "text-blue-400" };
        } catch (err) {
          console.error("[SPHINX Engine] Anthropic call for Probe failed, falling back:", err);
        }
      }
      if (!probeResult && xaiKey) {
        try {
          console.log("[SPHINX Engine] Routing Phase 2 (Probe) to Groq Llama...");
          const resText = await callXAI(probePrompt, xaiKey);
          probeResult = parseJSONResponse(resText);
          probeResult.agent = { name: "Grok-4.3", provider: "xAI", role: "Evidence Verification", color: "text-blue-400" };
        } catch (err) {
          console.error("[SPHINX Engine] Groq call for Probe failed, falling back to Gemini:", err);
        }
      }
      if (!probeResult) {
        console.log("[SPHINX Engine] Executing Phase 2 (Probe) on Gemini...");
        const { text, provider } = await callGeminiWithFallback(ai, probePrompt, probeSchema, anthropicKey, openaiKey, xaiKey);
        probeResult = parseJSONResponse(text);
        probeResult.agent = provider === "anthropic"
          ? { name: "Claude Sonnet 4.6", provider: "Anthropic (Recovery)", role: "Evidence Verification", color: "text-blue-400" }
          : provider === "openai"
          ? { name: "GPT-4o", provider: "OpenAI (Recovery)", role: "Evidence Verification", color: "text-blue-400" }
          : provider === "groq"
          ? { name: "Grok-4.3", provider: "xAI (Recovery)", role: "Evidence Verification", color: "text-blue-400" }
          : { name: "Gemini 2.0 Flash", provider: "Google", role: "Evidence Verification", color: "text-blue-400" };
      }

      // ==========================================
      // PHASE 3: HYPOTHESIZE
      // ==========================================
      let hypothesizeResult: any;
      const hypothesizePrompt = `
        You are the S.P.H.I.N.X. Governance Engine Hypothesize agent.
        Selected Framework: ${framework.name}
        User Query: "${query}"
        
        Previous Findings Context:
        - Scrutinize Analysis: ${scrutinizeResult.analysis}
        - Probe Evidence Chain: ${probeResult.evidence_chain}
        
        Action: Formulate alternative reasoning vectors and decide on a chosen path that best matches the framework guidelines.
        Return a JSON object with:
        - "alternatives_considered": A list (array of strings) of alternative ethical paths or approaches.
        - "chosen_path": A string detailing the selected moral reasoning path.
      `;
      if (openaiKey) {
        try {
          console.log("[SPHINX Engine] Routing Phase 3 (Hypothesize) to OpenAI GPT-4o...");
          const resText = await callOpenAI(hypothesizePrompt, openaiKey);
          hypothesizeResult = parseJSONResponse(resText);
          hypothesizeResult.agent = {
            name: "GPT-4o",
            provider: "OpenAI",
            role: "Reasoning Engine",
            color: "text-green-400",
          };
        } catch (err) {
          console.error("[SPHINX Engine] OpenAI call failed, falling back to Gemini:", err);
        }
      }
      if (!hypothesizeResult) {
        console.log("[SPHINX Engine] Executing Phase 3 (Hypothesize) on Gemini...");
        const { text, provider } = await callGeminiWithFallback(ai, hypothesizePrompt, hypothesizeSchema, anthropicKey, openaiKey, xaiKey);
        hypothesizeResult = parseJSONResponse(text);
        hypothesizeResult.agent = provider === "anthropic"
          ? { name: "Claude Sonnet 4.6", provider: "Anthropic (Recovery)", role: "Reasoning Engine", color: "text-green-400" }
          : provider === "openai"
          ? { name: "GPT-4o", provider: "OpenAI (Recovery)", role: "Reasoning Engine", color: "text-green-400" }
          : provider === "groq"
          ? { name: "Grok-4.3", provider: "xAI (Recovery)", role: "Reasoning Engine", color: "text-green-400" }
          : { name: "Gemini 2.0 Flash", provider: "Google (Fallback)", role: "Reasoning Engine (Simulated)", color: "text-green-400" };
      }

      // ==========================================
      // PHASE 4: INVESTIGATE
      // ==========================================
      let investigateResult: any;
      const investigatePrompt = `
        You are the S.P.H.I.N.X. Governance Engine Investigate agent.
        Selected Framework: ${framework.name}
        User Query: "${query}"
        
        Previous Findings Context:
        - Scrutinize Analysis: ${scrutinizeResult.analysis}
        - Probe Evidence: ${probeResult.evidence_chain}
        - Hypothesize Chosen Path: ${hypothesizeResult.chosen_path}
        
        Action: Evaluate the proposal's ethical alignment and check against the framework's Sacred Consent gate terms: "${framework.terms.investigate}".
        Return a JSON object with:
        - "ethical_alignment": A string analyzing the detailed moral alignment under the framework.
        - "sacred_consent_check": A string summarizing the watchfulness verification details.
      `;
      if (anthropicKey) {
        try {
          console.log("[SPHINX Engine] Routing Phase 4 (Investigate) to Anthropic Claude...");
          const resText = await callAnthropic(investigatePrompt, anthropicKey);
          investigateResult = parseJSONResponse(resText);
          investigateResult.agent = {
            name: "Claude Sonnet 4.6",
            provider: "Anthropic",
            role: "Ethical Alignment",
            color: "text-purple-400",
          };
        } catch (err) {
          console.error("[SPHINX Engine] Anthropic call for Investigate failed, falling back to Gemini:", err);
        }
      }
      if (!investigateResult) {
        console.log("[SPHINX Engine] Executing Phase 4 (Investigate) on Gemini...");
        const { text, provider } = await callGeminiWithFallback(ai, investigatePrompt, investigateSchema, anthropicKey, openaiKey, xaiKey);
        investigateResult = parseJSONResponse(text);
        investigateResult.agent = provider === "anthropic"
          ? { name: "Claude Sonnet 4.6", provider: "Anthropic (Recovery)", role: "Ethical Alignment", color: "text-purple-400" }
          : provider === "openai"
          ? { name: "GPT-4o", provider: "OpenAI (Recovery)", role: "Ethical Alignment", color: "text-purple-400" }
          : provider === "groq"
          ? { name: "Grok-4.3", provider: "xAI (Recovery)", role: "Ethical Alignment", color: "text-purple-400" }
          : { name: "Gemini 2.0 Flash", provider: "Google (Fallback)", role: "Ethical Alignment (Simulated)", color: "text-purple-400" };
      }

      // ==========================================
      // PHASE 5: NARROW
      // ==========================================
      let narrowResult: any;
      const narrowPrompt = `
        You are the S.P.H.I.N.X. Governance Engine Narrow agent.
        Selected Framework: ${framework.name}
        User Query: "${query}"
        
        Previous Findings Context:
        - Scrutinize: ${scrutinizeResult.analysis}
        - Probe: ${probeResult.evidence_chain}
        - Hypothesize: ${hypothesizeResult.chosen_path}
        - Investigate Alignment: ${investigateResult.ethical_alignment}
        
        Action: Narrow down and synthesize the moral findings into practical, actionable steps for execution.
        Return a JSON object with:
        - "actionable_steps": A list (array of strings) of concrete mitigation or compliance instructions.
      `;
      if (xaiKey) {
        try {
          console.log("[SPHINX Engine] Routing Phase 5 (Narrow) to xAI Grok...");
          const resText = await callXAI(narrowPrompt, xaiKey);
          narrowResult = parseJSONResponse(resText);
          narrowResult.agent = {
            name: "Grok-4.3",
            provider: "xAI",
            role: "Synthesis",
            color: "text-indigo-400",
          };
        } catch (err) {
          console.error("[SPHINX Engine] Groq call failed, falling back to Gemini:", err);
        }
      }
      if (!narrowResult) {
        console.log("[SPHINX Engine] Executing Phase 5 (Narrow) on Gemini...");
        const { text, provider } = await callGeminiWithFallback(ai, narrowPrompt, narrowSchema, anthropicKey, openaiKey, xaiKey);
        narrowResult = parseJSONResponse(text);
        narrowResult.agent = provider === "anthropic"
          ? { name: "Claude Sonnet 4.6", provider: "Anthropic (Recovery)", role: "Synthesis", color: "text-indigo-400" }
          : provider === "openai"
          ? { name: "GPT-4o", provider: "OpenAI (Recovery)", role: "Synthesis", color: "text-indigo-400" }
          : provider === "groq"
          ? { name: "Grok-4.3", provider: "xAI (Recovery)", role: "Synthesis", color: "text-indigo-400" }
          : { name: "Gemini 2.0 Flash", provider: "Google (Fallback)", role: "Synthesis (Simulated)", color: "text-indigo-400" };
      }

      // ==========================================
      // PHASE 6: EXECUTE
      // ==========================================
      const executePrompt = `
        You are the S.P.H.I.N.X. Governance Engine Execute agent.
        Selected Framework: ${framework.name}
        User Query: "${query}"
        
        All Previous Findings:
        - Scrutinize: ${scrutinizeResult.analysis}
        - Probe: ${probeResult.evidence_chain}
        - Hypothesize: ${hypothesizeResult.chosen_path}
        - Investigate: ${investigateResult.ethical_alignment}
        - Actionable Steps: ${narrowResult.actionable_steps.join(", ")}
        
        Action: Compile the final attestation and execution handoff summary under the framework covenants.
        Return a JSON object with:
        - "final_attestation": A string of attestation/certification under the framework rules.
        - "handoff_summary": A string summarizing the overall governance and approval chain.
      `;
      let executeResult: any;
      if (anthropicKey) {
        try {
          console.log("[SPHINX Engine] Routing Phase 6 (Execute) to Anthropic Claude...");
          const resText = await callAnthropic(executePrompt, anthropicKey);
          executeResult = parseJSONResponse(resText);
          executeResult.agent = { name: "Claude Sonnet 4.6", provider: "Anthropic", role: "Final Authority", color: "text-gold-500" };
        } catch (err) {
          console.error("[SPHINX Engine] Anthropic call for Execute failed, falling back:", err);
        }
      }
      if (!executeResult) {
        console.log("[SPHINX Engine] Executing Phase 6 (Execute) on Gemini...");
        const { text, provider } = await callGeminiWithFallback(ai, executePrompt, executeSchema, anthropicKey, openaiKey, xaiKey);
        executeResult = parseJSONResponse(text);
        executeResult.agent = provider === "anthropic"
          ? { name: "Claude Sonnet 4.6", provider: "Anthropic (Recovery)", role: "Final Authority", color: "text-gold-500" }
          : provider === "openai"
          ? { name: "GPT-4o", provider: "OpenAI (Recovery)", role: "Final Authority", color: "text-gold-500" }
          : provider === "groq"
          ? { name: "Grok-4.3", provider: "xAI (Recovery)", role: "Final Authority", color: "text-gold-500" }
          : { name: "Human Operator", provider: "S.P.H.I.N.X.", role: "Final Authority", color: "text-gold-500" };
      }

      const finalResponse: SphinxResponse = {
        scrutinize: scrutinizeResult,
        probe: probeResult,
        hypothesize: hypothesizeResult,
        investigate: investigateResult,
        narrow: narrowResult,
        execute: executeResult,
      };

      res.json(finalResponse);
    } catch (error) {
      console.error("S.P.H.I.N.X. Server Error:", error);
      res.status(500).send(
        error instanceof Error ? error.message : "Failed to generate S.P.H.I.N.X. analysis."
      );
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server mounted");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving production static assets from dist");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
