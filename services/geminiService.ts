import { GoogleGenAI } from "@google/genai";
import { ChatMessage, AI_MODE } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateAIResponse = async (
  history: ChatMessage[],
  newMessage: string,
  mode: AI_MODE
): Promise<ChatMessage> => {
  try {
    const chatHistory = history.map((msg) => ({
      role: msg.role,
      parts: [{ text: msg.text }],
    }));

    const modelName = mode === AI_MODE.CHAT_PRO 
      ? 'gemini-3-pro-preview' 
      : 'gemini-2.5-flash';

    const tools = mode === AI_MODE.WEB_SEARCH 
      ? [{ googleSearch: {} }] 
      : undefined;

    const systemInstruction = mode === AI_MODE.CHAT_PRO
      ? "You are CampusBot, a helpful, intelligent, and empathetic college assistant. You help students with academic advice, campus life questions, and general knowledge. Be concise but warm."
      : "You are CampusBot Search. You use Google Search to find the latest information about the world, news, or specific campus queries if they are public. Summarize search results clearly.";

    const contents = [
      ...chatHistory.map(h => ({ role: h.role, parts: [{ text: h.parts[0].text }] })),
      { role: 'user', parts: [{ text: newMessage }] }
    ];

    const response = await ai.models.generateContent({
      model: modelName,
      contents: contents,
      config: {
        systemInstruction,
        tools,
      }
    });

    const candidate = response.candidates?.[0];
    const text = candidate?.content?.parts?.map(p => p.text).join('') || "I couldn't generate a response.";
    
    let groundingSources: Array<{title: string, url: string}> = [];
    
    if (mode === AI_MODE.WEB_SEARCH && candidate?.groundingMetadata?.groundingChunks) {
      candidate.groundingMetadata.groundingChunks.forEach((chunk: any) => {
        if (chunk.web?.uri && chunk.web?.title) {
          groundingSources.push({
            title: chunk.web.title,
            url: chunk.web.uri
          });
        }
      });
    }

    return {
      id: Date.now().toString(),
      role: 'model',
      text: text,
      groundingSources: groundingSources.length > 0 ? groundingSources : undefined
    };

  } catch (error) {
    console.error("AI Service Error:", error);
    return {
      id: Date.now().toString(),
      role: 'model',
      text: "Sorry, I encountered an error connecting to the campus network. Please try again later."
    };
  }
};

export const generateCommentSuggestion = async (postContent: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `You are a college student on a campus social app. Write a short, casual, friendly, and relevant single-sentence comment (max 15 words) in response to this post: "${postContent}". Include 1 emoji. Do not use hashtags.`,
    });
    
    return response.text?.trim() || "";
  } catch (error) {
    console.error("AI Comment Error:", error);
    return "";
  }
};

export const analyzeImage = async (file: File, prompt: string): Promise<string> => {
  try {
    const base64Data = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: file.type,
              data: base64Data
            }
          },
          { text: prompt || "Describe this image in detail." }
        ]
      }
    });

    return response.text || "No analysis generated.";
  } catch (error) {
    console.error("Image Analysis Error:", error);
    return "Sorry, I couldn't analyze the image at this time. Please try again.";
  }
};