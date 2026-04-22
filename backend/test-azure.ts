/**
 * Quick Azure OpenAI connection test — run with:
 *   npx tsx test-azure.ts
 */
import dotenv from "dotenv";
dotenv.config();

import OpenAI from "openai";

const key = process.env.AZURE_OPENAI_API_KEY;
const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
const deployment = process.env.AZURE_OPENAI_DEPLOYMENT || "gpt-4.1-mini";

console.log("===== Azure OpenAI Connection Test =====");
console.log("API Key    :", key ? `...${key.slice(-6)}` : "❌ MISSING");
console.log("Endpoint   :", endpoint || "❌ MISSING");
console.log("Deployment :", deployment);
console.log("========================================\n");

if (!key || !endpoint) {
  console.error("❌ Missing API Key or Endpoint. Check your .env file.");
  process.exit(1);
}

const client = new OpenAI({
  apiKey: key,
  baseURL: endpoint,
});

async function test() {
  try {
    console.log("⏳ Sending test request to Azure OpenAI...");
    const response = await client.chat.completions.create({
      model: deployment,
      messages: [
        {
          role: "system",
          content: "You are a helpful assistant.",
        },
        {
          role: "user",
          content: "Reply with exactly: CONNECTION SUCCESSFUL",
        },
      ],
      max_tokens: 20,
      temperature: 0,
    });

    const reply = response.choices[0]?.message?.content;
    if (reply) {
      console.log("✅ Azure OpenAI responded:", reply);
      console.log("\n✅ TEST PASSED — BRD generation will work.");
    } else {
      console.error("❌ Response was empty. Check deployment name or model availability.");
    }
  } catch (err: any) {
    console.error("\n❌ TEST FAILED");
    console.error("Status :", err?.status || "N/A");
    console.error("Message:", err?.message || err);
    if (err?.status === 401) {
      console.error("→ API Key is invalid or unauthorized.");
    } else if (err?.status === 404) {
      console.error("→ Endpoint or deployment name not found. Check AZURE_OPENAI_ENDPOINT and AZURE_OPENAI_DEPLOYMENT.");
    } else if (err?.status === 429) {
      console.error("→ Rate limited or quota exceeded.");
    }
  }
}

test();
