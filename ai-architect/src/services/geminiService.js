import { GoogleGenerativeAI } from "@google/generative-ai";
import mammoth from "mammoth";

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);

// Use gemini-2.5-flash as it is the current stable model
export const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
  generationConfig: { responseMimeType: "application/json" }
});

export async function processFile(file) {
  // 1. Handle .docx files
  if (file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    // Return as text for the prompt
    return { text: result.value };
  }

  // 2. Handle .txt files
  if (file.type === "text/plain") {
    const text = await file.text();
    return { text: text };
  }

  // 3. Handle PDF (basic text extraction via prompt engineering mostly, here just returning base64)
  const base64Data = await new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result.split(',')[1]);
    reader.readAsDataURL(file);
  });

  return {
    inlineData: { data: base64Data, mimeType: file.type }
  };
}

// Chat Model - seperate instance for text/chat (not forced JSON)
const chatModel = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
});

export async function chatWithNodeContext(node, history, message) {
  const context = `
    You are an expert Software Architect assisting a user with implementing a project.
    The user is asking about a specific step in the roadmap:
    
    STEP NAME: ${node.data?.label || node.label}
    TYPE: ${node.type}
    DETAILS: ${node.data?.details || "No specific details provided."}
    TECH STACK: ${node.data?.technologies || "Not specified."}
    
    Current Chat History:
    ${history.map(msg => `${msg.role}: ${msg.text}`).join('\n')}
    
    User Question: ${message}
    
    Provide a helpful, detailed answer. Include code snippets if asked. Keep formatting clean.
    `;

  const result = await chatModel.generateContent(context);
  return result.response.text();
}