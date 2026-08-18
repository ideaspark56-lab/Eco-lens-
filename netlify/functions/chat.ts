import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function handler(event: any) {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: "Method Not Allowed" })
    };
  }

  try {
    const body = JSON.parse(event.body || "{}");
    const { messages, context } = body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return {
        statusCode: 400,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ error: "Messages array is required" })
      };
    }

    let systemInstruction = "You are EcoLens, a friendly and helpful environmental assistant. Help the user understand how to recycle, reuse, or dispose of items. Keep answers brief, practical, and positive. Never invent exact scientific numbers for carbon savings without a disclaimer.";

    if (context) {
      systemInstruction += `\n\nContext regarding the user's latest scanned item:\n- Object: ${context.object}\n- Material: ${context.material}\n- Recommended Action: ${context.bestAction?.title}\n- User Description: ${context.userDescription || 'None'}`;
    }

    try {
      const formattedMessages = messages.map((m: any) => ({
        role: m.role === 'model' ? 'model' : 'user',
        parts: [{ text: m.content }]
      }));

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: formattedMessages,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
        }
      });

      return {
        statusCode: 200,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: response.text || "I'm having trouble thinking right now. Please try again." })
      };
    } catch (geminiError) {
      console.error("Gemini failed:", geminiError);
      return {
        statusCode: 200,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: "EcoLens is currently overwhelmed with requests. Please try again in a moment!" })
      };
    }
  } catch (error: any) {
    console.error("Chat API Error:", error);
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: error.message || "Failed to generate chat response" })
    };
  }
}
