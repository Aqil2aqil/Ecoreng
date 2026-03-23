
import { GoogleGenAI } from "@google/genai";
import { AspectRatio } from '../types';

// Use process.env.API_KEY directly as per guidelines
export const getGeminiClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

// Use gemini-3-flash-preview for basic text tasks
export const getEcoAdvisorResponse = async (message: string): Promise<string> => {
  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: message,
    config: {
      systemInstruction: "Sən EcoRenq tətbiqinin ağıllı ekoloji məsləhətçisisən. İstifadəçilərə ətraf mühiti qorumaq üçün məsləhətlər verirsən. Həmişə Azərbaycan dilində cavab ver.",
    },
  });
  return response.text || "Bağışlayın, cavab tapa bilmədim.";
};

// Generate high-quality eco-images using gemini-3-pro-image-preview
export const generateEcoImage = async (prompt: string, aspectRatio: AspectRatio): Promise<string> => {
  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-image-preview',
    contents: {
      parts: [{ text: `High quality ecological artwork showing: ${prompt}` }],
    },
    config: {
      imageConfig: {
        aspectRatio: aspectRatio as any,
        imageSize: "1K"
      }
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("Şəkil yaradıla bilmədi.");
};

// Edit images using Gemini 2.5 Flash Image
export const editEcoImage = async (imageBuffer: string, prompt: string): Promise<string> => {
  const ai = getGeminiClient();
  const base64Data = imageBuffer.split(',')[1];
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          inlineData: {
            data: base64Data,
            mimeType: 'image/png',
          },
        },
        { text: prompt },
      ],
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("Şəkil redaktə edilə bilmədi.");
};

// Search grounding for eco-locations using Gemini 2.5 series
export const searchEcoLocations = async (query: string, lat?: number, lng?: number): Promise<any> => {
  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: `Azərbaycanda bu ekoloji məkan barədə məlumat ver: ${query}`,
    config: {
      tools: [{ googleMaps: {} }],
      toolConfig: {
        retrievalConfig: {
          latLng: lat && lng ? { latitude: lat, longitude: lng } : undefined
        }
      }
    },
  });

  return {
    text: response.text,
    sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
  };
};
