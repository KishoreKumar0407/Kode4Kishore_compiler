import { LineExplanation } from "../types";

export interface ExecutionResult {
  output: string;
  error?: string;
}

export interface DetailedExplanation extends LineExplanation {
  variables?: Record<string, any>;
}

// @ts-ignore
declare const puter: any;

function extractJson(text: string): string {
  if (typeof text !== 'string') return "{}";
  const match = text.match(/```json\n([\s\S]*?)\n```/);
  if (match) {
    return match[1];
  }
  const match2 = text.match(/```\n([\s\S]*?)\n```/);
  if (match2) {
    return match2[1];
  }
  return text.trim();
}

function getResponseText(response: any): string {
    if (typeof response === 'string') return response;
    if (response?.message?.content) return response.message.content;
    if (response?.text) return response.text;
    if (response?.content) return response.content;
    return String(response);
}

export async function explainCode(code: string, language: string): Promise<DetailedExplanation[]> {
  const prompt = `
You are an expert programming instructor. 
Analyze the following ${language} code and provide a line-by-line explanation.

Include:
- "lineNumber": the 1-based line index
- "content": the actual code content of that line
- "explanation": a concise, clear explanation.
- "variables": A map of variable names to their current values at that step (if applicable).

Return EXACTLY a raw JSON array of objects with these keys. No markdown, no introductory text.

Code:
\`\`\`${language}
${code}
\`\`\`
`;

  try {
    const response = await puter.ai.chat(prompt, { model: 'gemini-3.1-pro-preview' });
    const text = getResponseText(response);
    if (!text) throw new Error("No explanation generated");
    
    return JSON.parse(extractJson(text));
  } catch (error: any) {
    console.error("AI Explanation Error:", error);
    return code.split('\n').map((line, index) => ({
      lineNumber: index + 1,
      content: line,
      explanation: "Analyzing this line...",
      variables: {}
    }));
  }
}

export async function executeCodeAI(code: string, language: string): Promise<ExecutionResult> {
  const prompt = `
Execute the following ${language} code exactly as a computer would.

If it succeeds, return the output in an "output" field.
If it fails, return the error in an "error" field.

Return EXACTLY a raw JSON object with these fields. No markdown, no introductory text.

Code:
\`\`\`${language}
${code}
\`\`\`
`;

  try {
    const response = await puter.ai.chat(prompt, { model: 'gemini-3.1-pro-preview' });
    const text = getResponseText(response);
    
    const result = JSON.parse(extractJson(text));
    return {
      output: result.output ?? "",
      error: result.error
    };
  } catch (error: any) {
    console.error("Execution Error:", error);
    return { output: "", error: error.message || "Simulation encountered an internal error." };
  }
}

export async function getChatResponse(message: string, contextCode?: string): Promise<string> {
  const prompt = `
You are Kode4Kishore, a helpful coding companion.

Context Code:
\`\`\`
${contextCode || "No code provided yet."}
\`\`\`

User Query:
${message}

Instructions:
- Solve coding problems with optimized logic.
- Explain time complexity.
- Be concise but thorough.
- Use Markdown for code blocks.
`;

  try {
    const response = await puter.ai.chat(prompt, { model: 'gemini-3.1-pro-preview' });
    return getResponseText(response) || "I'm sorry, I couldn't generate a response.";
  } catch (error) {
    console.error("Chat Error:", error);
    return "I'm having trouble connecting to the logic core. Try again!";
  }
}
