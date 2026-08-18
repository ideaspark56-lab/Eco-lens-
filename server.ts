import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Increase limit for image uploads
  app.use(express.json({ limit: '10mb' }));

  // Endpoint to download the full project zip
  app.get(["/api/download-zip", "/ecolens-project.zip"], (req, res) => {
    const zipPath = path.join(process.cwd(), "ecolens-project.zip");
    if (fs.existsSync(zipPath)) {
      res.setHeader("Content-Disposition", "attachment; filename=ecolens-project.zip");
      res.setHeader("Content-Type", "application/zip");
      fs.createReadStream(zipPath).pipe(res);
    } else {
      res.status(404).send("ZIP file not found");
    }
  });

  app.post("/api/analyze", async (req, res) => {
    try {
      const { image, mimeType, description } = req.body;

      if (!image || !mimeType) {
        return res.status(400).json({ error: "Image and mimeType are required" });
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
        const interaction = await ai.interactions.create({
          model: 'gemini-3.5-flash',
          input: [
            { type: 'image', mime_type: mimeType, data: base64Data },
            { type: 'text', text: prompt }
          ]
        });

        const lastStep = interaction.steps.at(-1);
        if (lastStep?.type === 'model_output') {
          const textContent = lastStep.content?.find((c) => c.type === 'text');
          if (textContent?.text) {
            jsonStr = textContent.text;
          }
        }
      } catch (geminiError) {
        console.error("Gemini analyze failed:", geminiError);
        throw new Error("EcoLens is currently overwhelmed with requests. Please try again in a moment!");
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

      res.json(safeResult);
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      res.status(500).json({ error: error.message || "Failed to analyze image" });
    }
  });

  app.post("/api/chat", async (req, res) => {
    try {
      const { messages, context } = req.body;

      if (!Array.isArray(messages) || messages.length === 0) {
        return res.status(400).json({ error: "Messages array is required" });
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

        res.json({ text: response.text || "I'm having trouble thinking right now. Please try again." });
      } catch (geminiError) {
        console.error("Gemini failed:", geminiError);
        res.json({ text: "EcoLens is currently overwhelmed with requests. Please try again in a moment!" });
      }
    } catch (error: any) {
      console.error("Chat API Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate chat response" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
