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
    const { image, mimeType, description } = body;

    if (!image || !mimeType) {
      return {
        statusCode: 400,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ error: "Image and mimeType are required" })
      };
    }

    const base64Data = image.replace(/^data:image\/\w+;base64,/, "");

    const prompt = `You are EcoLens, an advanced environmental AI. Analyze the provided image of an everyday object or waste item.
User's additional context/description: "${description || 'None provided'}"
Return a structured JSON response exactly matching the schema below.
If you cannot identify the object confidently, indicate that in the response by setting confidence low and providing a generic message.
Important:
- Do not make up exact scientific numbers for carbon savings.
- Keep explanations simple, educational, and positive.
- "bestAction.type" should be one of: "reuse", "recycle", "compost", "repair", "dispose"
- Ensure safety notes are provided if the object is hazardous (like batteries, chemicals).

Expected JSON Structure:
{
  "object": "String (Name of the object)",
  "material": "String (Primary material composition)",
  "category": "String (General category, e.g., 'Plastic Packaging', 'Electronics', 'Organic')",
  "confidence": "Number (0 to 100)",
  "environmentalConcern": "String (Short, simple explanation of the environmental impact of this item if wasted)",
  "bestAction": {
    "type": "String (Action type, e.g., 'recycle')",
    "title": "String (e.g., 'Recycle Locally')",
    "reason": "String (Why this is the best choice)"
  },
  "alternatives": [
    {
      "type": "String",
      "title": "String",
      "reason": "String"
    }
  ],
  "reuseIdeas": [
    {
      "title": "String",
      "description": "String (Short explanation)",
      "difficulty": "String (Easy, Medium, Hard)",
      "materials": ["String"]
    }
  ],
  "whatIfScenarios": [
    {
      "choice": "String (e.g., 'What if I throw it in the trash?')",
      "consequence": "String (Explanation of environmental outcome)"
    }
  ],
  "safetyNotes": ["String (Optional safety warnings if applicable)"]
}`;

    let jsonStr = "{}";

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: [
          {
            role: "user",
            parts: [
              { text: prompt },
              {
                inlineData: {
                  data: base64Data,
                  mimeType: mimeType
                }
              }
            ]
          }
        ]
      });

      if (response.text) {
        jsonStr = response.text;
      }
    } catch (geminiError: any) {
      console.error("Gemini analyze failed:", geminiError);
      return {
        statusCode: 500,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ error: "EcoLens is currently overwhelmed with requests. Please try again in a moment!" })
      };
    }

    const jsonMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)\s*```/) || jsonStr.match(/([\{\[][\s\S]*[\}\]])/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1];
    }

    const result = JSON.parse(jsonStr);

    const safeResult = {
      object: result.object || "Unknown Object",
      material: result.material || "Unknown Material",
      category: result.category || "General",
      confidence: result.confidence || 0,
      environmentalConcern: result.environmentalConcern || "Not enough information to determine environmental impact.",
      bestAction: {
        type: result.bestAction?.type || "dispose",
        title: result.bestAction?.title || "Dispose Carefully",
        reason: result.bestAction?.reason || "Could not determine a better action. Please dispose of properly."
      },
      alternatives: Array.isArray(result.alternatives) ? result.alternatives : [],
      reuseIdeas: Array.isArray(result.reuseIdeas) ? result.reuseIdeas : [],
      whatIfScenarios: Array.isArray(result.whatIfScenarios) ? result.whatIfScenarios : [],
      safetyNotes: Array.isArray(result.safetyNotes) ? result.safetyNotes : []
    };

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(safeResult)
    };
  } catch (error: any) {
    console.error("Handler Error:", error);
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: error.message || "Failed to analyze image" })
    };
  }
}
