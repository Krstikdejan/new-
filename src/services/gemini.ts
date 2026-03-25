import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function generatePromptFromVideo(videoBase64: string, mimeType: string): Promise<string> {
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          parts: [
            {
              text: "Analyze this video clip carefully. Provide a highly detailed, professional descriptive prompt that could be used by an AI image or video generator (like Midjourney, DALL-E, or Veo) to recreate the essence, style, lighting, composition, and key subjects of this video. Focus on cinematic terms, artistic style, and specific visual details. Output ONLY the prompt text.",
            },
            {
              inlineData: {
                data: videoBase64,
                mimeType: mimeType,
              },
            },
          ],
        },
      ],
    });

    return response.text || "Could not generate a prompt. Please try again.";
  } catch (error) {
    console.error("Error generating prompt:", error);
    throw error;
  }
}
