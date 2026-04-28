import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function calculatePriority(details: any) {
  try {
    const prompt = `
      As a disaster management expert, calculate a priority score (0-100) and provide a one-sentence reasoning for this NGO requirement:
      
      Need Type: ${details.needType}
      Description: ${details.description}
      Population Affected: ${details.populationAffected}
      Urgency Level: ${details.urgency}
      Resources Requested: ${JSON.stringify(details.resources)}
      
      Return ONLY a JSON object: { "score": number, "reasoning": string, "recommendation": string }
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });

    const text = response.text || '';
    return JSON.parse(text.replace(/```json/g, '').replace(/```/g, '').trim());
  } catch (error) {
    console.error("AI Priority calculation failed:", error);
    return { score: 50, reasoning: "Manual priority assigned due to AI timeout.", recommendation: "Verify manually." };
  }
}

export async function detectDuplicate(newRequirement: any, existingRequirements: any[]) {
  // Simple heuristic for now, but could use AI for semantic matching
  return existingRequirements.find(req => 
    req.needType === newRequirement.needType && 
    req.location.address === newRequirement.location.address
  );
}
