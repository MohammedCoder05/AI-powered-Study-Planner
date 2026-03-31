import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

// Only initialize if API_KEY exists to avoid errors
// Specifying 'v1' for the stable API version often fixes "model not found" errors
const genAI = API_KEY ? new GoogleGenerativeAI(API_KEY) : null;

export const generateAIContent = async (topic, type) => {
  // --- MOCK Fallback: If your key is missing or placeholder ---
  const isKeyMissing = !API_KEY || API_KEY === 'your_gemini_api_key_here' || API_KEY.trim() === '';

  if (isKeyMissing) {
    console.warn("Gemini key missing. Falling back to Mock Mode.");
    return await getMockResponse(topic, type);
  }

  try {
    console.log("Initializing Gemini with API key:", API_KEY.substring(0, 10) + "...");
    const model = genAI.getGenerativeModel({ model: "gemma-3-4b-it" });

    // Custom instructions for prompt engineering
    let prompt = "";
    if (type === 'summary') {
      prompt = `You are a study tutor. Provide a concise, easy-to-understand summary of the topic: "${topic}". Use bullet points for key concepts.`;
    } else if (type === 'questions') {
      prompt = `You are an examiner. Generate 5 practice questions testing both basic and deep knowledge of: "${topic}". Provide a clear answer key at the very bottom.`;
    } else if (type === 'flashcards') {
      prompt = `You are a study assistant. Generate exactly 5 flashcards for "${topic}". Use this EXACT format for each: "Q: [Question] \\nA: [Answer] \\n---"`;
    }

    console.log("Sending prompt to Gemini:", prompt);
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    console.log("Gemini response:", text);
    
    if (!text) throw new Error("Empty response from Gemini.");
    return text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    console.error("Error details:", error.message);
    console.error("Full error object:", error);
    // If there's an API error, fall back to mock just so the UI doesn't break
    return await getMockResponse(topic, type, true);
  }
};

// Helper for Mock Data
const getMockResponse = async (topic, type, isErrorFallback = false) => {
  await new Promise(resolve => setTimeout(resolve, 1500)); 
  const errorNote = isErrorFallback ? "\n\n*(Note: Gemini returned an error, showing demo content instead)*" : "";
  
  switch (type) {
    case 'summary':
      return `📚 **Topic Summary: ${topic}**\n\n1. **Core Concept**: ${topic} is a fundamental pillar of modern study.\n2. **Mechanism**: It functions by integrating various inputs into a coherent framework.\n3. **Application**: Mastering this topic allows for better analytical thinking.${errorNote}`;
    case 'questions':
      return `📝 **Practice Questions: ${topic}**\n\n1. Explain the primary function of ${topic}.\n2. Compare ${topic} with common alternatives.\n3. What are the three components of ${topic}?\n--- ANSWERS ---\nRefer to notes for verification.${errorNote}`;
    case 'flashcards':
      return `📇 **Flashcards: ${topic}**\n\nQ: Definition of ${topic}?\nA: Structured learning and application.\n---\nQ: List a main benefit.\nA: Enhanced clarity.${errorNote}`;
    default:
      return `Demo response for ${topic}.`;
  }
};
