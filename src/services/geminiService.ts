import { GoogleGenerativeAI, SchemaType } from "@google/generative-ai";

// Access Vite environment variables
const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

// Initialize the AI with a fallback string to prevent crash
const genAI = new GoogleGenerativeAI(apiKey || "MISSING_KEY");

export interface AccidentDetectionResult {
  accidentDetected: boolean;
  severity: "low" | "medium" | 
  "high";
  confidence: number;
  reasoning: string;
  collisionType: string;
}

export async function detectAccidentFromFrame(base64Image: string): Promise<AccidentDetectionResult> {
  if (!apiKey) {
    throw new Error("Gemini API Key is missing. Please add VITE_GEMINI_API_KEY to your .env file.");
  }

  const model = genAI.getGenerativeModel({
    model: "gemini-1.5-flash", 
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: {
        type: SchemaType.OBJECT,
        properties: {
          accidentDetected: { type: SchemaType.BOOLEAN },
          severity: { type: SchemaType.STRING, enum: ["low", "medium", "high"] },
          confidence: { type: SchemaType.NUMBER },
          reasoning: { type: SchemaType.STRING },
          collisionType: { type: SchemaType.STRING },
        },
        required: ["accidentDetected", "severity", "confidence", "reasoning", "collisionType"],
      },
    },
  });

  try {
    const result = await model.generateContent([
      {
        inlineData: {
          mimeType: "image/jpeg",
          data: base64Image,
        },
      },
      {
        text: "Analyze this traffic surveillance frame for any signs of a vehicle accident. Look for collisions, abnormal vehicle positions, smoke, or debris. Return a JSON object.",
      },
    ]);

    const response = await result.response;
    return JSON.parse(response.text());
    
  } catch (e) {
    console.error("AI Service Error:", e);
    return {
      accidentDetected: false,
      severity: "low",
      confidence: 0,
      reasoning: "Failed to process image with AI service.",
      collisionType: "none",
    };
  }
}