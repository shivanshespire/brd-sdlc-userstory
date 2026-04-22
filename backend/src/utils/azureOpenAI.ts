import OpenAI from "openai";

// Lazy client — created on first use to ensure dotenv has loaded process.env
let _client: OpenAI | null = null;

const getClient = (): OpenAI => {
  if (!_client) {
    if (!process.env.AZURE_OPENAI_API_KEY || !process.env.AZURE_OPENAI_ENDPOINT) {
      throw new Error("Missing AZURE_OPENAI_API_KEY or AZURE_OPENAI_ENDPOINT in environment variables.");
    }
    _client = new OpenAI({
      apiKey: process.env.AZURE_OPENAI_API_KEY,
      baseURL: process.env.AZURE_OPENAI_ENDPOINT,
    });
  }
  return _client;
};

export default getClient;
