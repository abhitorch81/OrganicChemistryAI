
import { GoogleGenAI, Type } from "@google/genai";
import { ReactionResult } from "../types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Uses Gemini 3 Flash for rapid mechanistic analysis.
 * Uses a smaller thinking budget to ensure high-speed responses while maintaining chemical logic.
 */
export async function solveMechanism(reactant: string, reagents: string[]): Promise<ReactionResult | null> {
  const ai = getAI();
  const prompt = `
    You are a Quantum Organic Chemist. Generate a rapid but rigorous mechanism with Frontier Molecular Orbital (FMO) insights:
    Substrate: ${reactant}
    Reagents: ${reagents.join(", ")}
    
    FOCUS: High-speed Quantum logic, Orbital Overlap, and Electronic Density.
    - JSON Output: Must include quantum metadata (HOMO/LUMO energies in eV, dipole moments).
    - Coordinates: (0-100) grid.
    - FMO Theory: Describe the HOMO of the nucleophile and LUMO of the electrophile.
    - Mechanism: Ensure arrows correctly represent electron flow from source to sink.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        // Reduced thinking budget significantly for faster generation speed
        thinkingConfig: { thinkingBudget: 4000 }, 
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            fullMechanism: { type: Type.STRING },
            complexity: { type: Type.STRING, enum: ['Standard', 'Advanced', 'Mastery'] },
            keyTakeaway: { type: Type.STRING },
            quantumOverview: { type: Type.STRING },
            steps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                  arrows: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        from: {
                          type: Type.OBJECT,
                          properties: { x: { type: Type.NUMBER }, y: { type: Type.NUMBER } }
                        },
                        to: {
                          type: Type.OBJECT,
                          properties: { x: { type: Type.NUMBER }, y: { type: Type.NUMBER } }
                        }
                      }
                    }
                  },
                  quantum: {
                    type: Type.OBJECT,
                    properties: {
                      homoEnergy: { type: Type.NUMBER },
                      lumoEnergy: { type: Type.NUMBER },
                      orbitalSymmetry: { type: Type.STRING },
                      dipoleMoment: { type: Type.NUMBER },
                      wavefunctionNote: { type: Type.STRING }
                    }
                  }
                },
                required: ["title", "description", "explanation", "arrows", "quantum"]
              }
            },
            products: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  formula: { type: Type.STRING }
                }
              }
            },
            safetyNotes: { type: Type.STRING }
          },
          required: ["fullMechanism", "steps", "products", "safetyNotes", "complexity", "keyTakeaway", "quantumOverview"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as ReactionResult;
    }
    return null;
  } catch (error) {
    console.error("Quantum Engine Error:", error);
    return null;
  }
}

export async function getMoleculeFacts(moleculeName: string): Promise<string> {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Rapidly provide 3 unique quantum mechanical facts about ${moleculeName}. Keep it concise for fast reading.`,
    });
    return response.text || "Quantum data offline.";
  } catch (error) {
    return "Node connection disrupted.";
  }
}
