import { GoogleGenerativeAI } from "@google/generative-ai";
import "dotenv/config";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

async function run() {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent("Hello");
    console.log("✅ Success with old SDK gemini-1.5-flash:", result.response.text());
  } catch (e) {
    console.error("❌ Failed with old SDK gemini-1.5-flash:", e.message || e);
  }
}

run();
