import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({});

export default async (req: Request) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method Not Allowed" }), {
      status: 405
    });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const { messages, context } = body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return new Response(
        JSON.stringify({ error: "Messages array is required" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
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

      return new Response(
        JSON.stringify({ text: response.text || "I'm having trouble thinking right now. Please try again." }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    } catch (geminiError) {
      console.error("Gemini failed:", geminiError);
      return new Response(
        JSON.stringify({ text: "EcoLens is currently overwhelmed with requests. Please try again in a moment!" }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
  } catch (error: any) {
    console.error("Chat API Error:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Failed to generate chat response" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
};
