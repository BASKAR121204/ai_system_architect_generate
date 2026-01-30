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

  // 3. Handle .pdf files (Sent as inlineData)
  const base64Data = await new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result.split(',')[1]);
    reader.readAsDataURL(file);
  });

  return { 
    inlineData: { data: base64Data, mimeType: file.type } 
  };
}