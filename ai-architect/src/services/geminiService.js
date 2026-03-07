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
    
    Provide a helpful, VERY SHORT, and CONCISE answer. Do NOT give long, crowded replies. Use proper Markdown formatting. Include code snippets only if absolutely necessary.
    `;

  const result = await chatModel.generateContent(context);
  return result.response.text();
}

export async function generateDesignMapFromPrompt(userPrompt) {
  const prompt = `
    You are an expert Senior Technical Project Manager and Architect. 
    Analyze this user request and generate a **Project Implementation Roadmap**.
    
    User Request: ${userPrompt}
    
    The goal is to visualize the **start-to-finish lifecycle** of building this project.
    
    Return STRICT JSON format ONLY. 
    Structure: { "nodes": [], "edges": [] }
    
    Rules for NODES:
    - "id": unique string.
    - "label": Name of the Step (e.g., "Setup Repo", "Auth API", "Dashboard UI").
    - "type": categorize into: "planning", "setup", "frontend", "backend", "database", "deployment", "testing".
    - "data": { 
          "label": "Same as label",
          "details": "A detailed explanation of what needs to be done in this step. Be prescriptive.",
          "technologies": "Comma separated list of recommended libs/tools (e.g., React, Tailwind, Firebase)."
      }
    
    Rules for EDGES:
    - Connect the steps linearly from Start to Finish to show the dependency flow.
    - "label": (optional) transition action.
    - "animated": true.
    
    Focus on value-add steps. Group logical units. The roadmap should look like a guide for a developer.
  `;

  const result = await model.generateContent(prompt);
  const rawResponse = result.response.text();
  const cleanJson = rawResponse.replace(/```json|```/g, "").trim();
  return JSON.parse(cleanJson);
}

export async function modifyDesignMap(currentMap, userPrompt) {
  const prompt = `
    You are an expert Senior Technical Project Manager and Architect. 
    You have an existing project roadmap in JSON format. The user wants to modify it.
    
    Existing Roadmap:
    ${JSON.stringify(currentMap, null, 2)}
    
    User Request: ${userPrompt}
    
    Please update the JSON roadmap to incorporate the user's request. Add new nodes/edges, or modify/remove existing ones as needed to fulfill the request. Maintain the linear or branching flow appropriately.
    
    Return STRICT JSON format ONLY. 
    Structure: { "nodes": [], "edges": [] }
    
    Rules for NODES:
    - "id": unique string.
    - "label": Name of the Step
    - "type": categorize into: "planning", "setup", "frontend", "backend", "database", "deployment", "testing".
    - "data": { "label": "Same as label", "details": "Detailed explanation", "technologies": "Comma separated list" }
    
    Rules for EDGES:
    - Connecting steps accurately to show dependencies.
    - "animated": true.
  `;

  const result = await model.generateContent(prompt);
  const rawResponse = result.response.text();
  const cleanJson = rawResponse.replace(/```json|```/g, "").trim();
  return JSON.parse(cleanJson);
}