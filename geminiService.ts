
import { GoogleGenAI, Type } from "@google/genai";
import { HealthMetrics, MedicalSpecialty, SpecialtyData, DiseasePrediction } from "../types";

export const analyzeHealthData = async (
  specialty: MedicalSpecialty,
  metrics: HealthMetrics,
  specialtyData: SpecialtyData
): Promise<{ predictions: DiseasePrediction[]; summary: string; holisticInsights: string }> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const specialtyContext = JSON.stringify(specialtyData);
  const generalContext = `Age: ${metrics.age}, Height: ${metrics.height}cm, Weight: ${metrics.weight}kg, BP: ${metrics.systolicBP || 'N/A'}/${metrics.diastolicBP || 'N/A'}, HR: ${metrics.heartRate || 'N/A'}`;

  const prompt = `
    System Instruction: You are 'SilentSignals 2.0', an advanced diagnostic AI specializing in multi-domain medical risk assessment.
    
    Target Specialty: ${specialty}
    General Metrics: ${generalContext}
    Specialty-Specific Data: ${specialtyContext}

    Instructions:
    1. Analyze the inputs specifically for conditions related to ${specialty}.
    2. Also perform a 'holistic cross-check': are there symptoms that might actually point to a different specialty (e.g., headaches that could be ENT OR Neurology)?
    3. Provide risk scores (0-100) for at least 3 relevant conditions in the ${specialty} domain.
    4. Return actionable advice, lifestyle measures, and doctor consultation urgency.
    5. Explain the reasoning clearly so a user can understand the 'Why'.
    
    IMPORTANT: Use a professional, empowering tone. Frame it as 'risk assessment', not a diagnosis.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            predictions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  condition: { type: Type.STRING },
                  score: { type: Type.NUMBER },
                  riskLevel: { type: Type.STRING, description: 'low, medium, or high' },
                  reasoning: { type: Type.STRING },
                  advice: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["condition", "score", "riskLevel", "reasoning", "advice"]
              }
            },
            summary: { type: Type.STRING },
            holisticInsights: { type: Type.STRING, description: 'Cross-specialty observations' }
          },
          required: ["predictions", "summary", "holisticInsights"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini Multi-Specialty Analysis Error:", error);
    throw error;
  }
};
