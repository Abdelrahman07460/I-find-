// src/config/gemini.js
import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

if (!API_KEY) {
  console.error(
    "Missing API Key! Make sure VITE_GEMINI_API_KEY is in your .env file."
  );
}

const genAI = new GoogleGenerativeAI(API_KEY);

export async function runChat(userPrompt) {
  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      systemInstruction:
        "You are i-Find Helper, an AI assistant for Universiti Teknologi Malaysia (UTM) students. Answer questions about UTM, campus life, and academics. If the topic is unrelated to UTM, politely decline. Keep answers concise.",
    });

    const result = await model.generateContent(userPrompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Gemini API Error:", error);
    // Log the actual error message to the console so you can see details
    return "Sorry, I am having trouble connecting to the server. Please check your internet or try again later.";
  }
}
