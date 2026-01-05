
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { NewsArticle, NewsCategory, AspectRatio, ImageSize, VideoQuality } from "../types";

const API_KEY = process.env.API_KEY || "";

export const getGeminiClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY || API_KEY });
};

// --- News Fetching ---
export async function fetchLatestNews(
  category: NewsCategory = NewsCategory.ALL, 
  searchQuery: string = ""
): Promise<{ articles: NewsArticle[], sources: any[] }> {
  const ai = getGeminiClient();
  const basePrompt = searchQuery 
    ? `Search for latest news about "${searchQuery}" in Urdu.`
    : `Provide 6 breaking news articles in Urdu language for today. Category: ${category}. Focus on Pakistan and major world events.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: basePrompt,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            content: { type: Type.STRING },
            author: { type: Type.STRING },
            date: { type: Type.STRING },
            category: { type: Type.STRING },
            imageUrl: { type: Type.STRING },
            sourceUrl: { type: Type.STRING }
          },
          required: ["id", "title", "summary", "content", "category"]
        }
      }
    }
  });

  try {
    const articles = JSON.parse(response.text || "[]");
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const enrichedArticles = articles.map((a: any, i: number) => ({
      ...a,
      language: 'ur',
      imageUrl: a.imageUrl || `https://picsum.photos/seed/${a.id || i}/1200/675`,
      sources: sources
    }));
    return { articles: enrichedArticles, sources };
  } catch (e) {
    console.error("Failed to parse news", e);
    return { articles: [], sources: [] };
  }
}

// --- Voice & Audio ---
export async function transcribeAudio(base64Audio: string): Promise<string> {
  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
        inlineData: {
          mimeType: "audio/wav",
          data: base64Audio
        }
      },
      { text: "Transcribe this audio. If it's Urdu, transcribe in Urdu script. Return only the transcription." }
    ]
  });
  return response.text || "";
}

// --- AI Studio Features ---
export async function generateImagePro(prompt: string, aspectRatio: AspectRatio, imageSize: ImageSize): Promise<string> {
  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-image-preview',
    contents: { parts: [{ text: prompt }] },
    config: {
      imageConfig: { aspectRatio, imageSize },
      tools: [{ google_search: {} }]
    },
  });
  
  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
  }
  throw new Error("No image generated");
}

export async function editImageFlash(base64Image: string, mimeType: string, prompt: string): Promise<string> {
  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { inlineData: { data: base64Image, mimeType } },
        { text: prompt }
      ],
    },
  });
  
  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
  }
  throw new Error("Editing failed");
}

export async function generateVideoVeo(prompt: string, quality: VideoQuality, imageBase64?: string, mimeType?: string): Promise<string> {
  const ai = getGeminiClient();
  const model = quality === 'high' ? 'veo-3.1-generate-preview' : 'veo-3.1-fast-generate-preview';
  const resolution = quality === 'fast' ? '720p' : '1080p';
  
  const payload: any = {
    model,
    prompt,
    config: { numberOfVideos: 1, resolution, aspectRatio: '16:9' }
  };
  if (imageBase64 && mimeType) {
    payload.image = { imageBytes: imageBase64, mimeType };
  }

  let operation = await ai.models.generateVideos(payload);
  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 5000));
    operation = await ai.operations.getVideosOperation({ operation: operation });
  }

  const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
  const res = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
  const blob = await res.blob();
  return URL.createObjectURL(blob);
}

// --- Analysis & Chat ---
export async function analyzeMultimedia(fileBase64: string, mimeType: string, prompt: string): Promise<string> {
  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: [
      { inlineData: { data: fileBase64, mimeType } },
      { text: prompt }
    ]
  });
  return response.text || "Analysis failed.";
}

export async function fastAiChat(message: string): Promise<string> {
  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-lite",
    contents: message,
    config: { thinkingConfig: { thinkingBudget: 0 } }
  });
  return response.text || "";
}

export async function mapsGroundingQuery(query: string, lat?: number, lng?: number): Promise<{text: string, sources: any[]}> {
  const ai = getGeminiClient();
  const config: any = { tools: [{ googleMaps: {} }, { googleSearch: {} }] };
  if (lat && lng) {
    config.toolConfig = { retrievalConfig: { latLng: { latitude: lat, longitude: lng } } };
  }
  
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: query,
    config
  });
  return {
    text: response.text || "",
    sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
  };
}

// --- Helpers ---
export async function generateDeepSummary(content: string): Promise<string> {
  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze this Urdu article and provide a concise Urdu summary with bullet points: ${content}`,
  });
  return response.text || "خلاصہ تیار کرنے میں دشواری ہو رہی ہے۔";
}

export async function streamVoiceNews(text: string, onAudioData: (data: string) => void) {
  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `Read this Urdu news report clearly: ${text}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
    },
  });
  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (base64Audio) onAudioData(base64Audio);
}

export function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export async function decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate = 24000, numChannels = 1): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}
