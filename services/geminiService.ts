import { GoogleGenAI, Modality, Type } from "@google/genai";
import type { EditedImageResult, HistoricalPromptAnalysis, PromptContext, ImageFileState } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

export const enhancePrompt = async (
  userPrompt: string,
  context: PromptContext
): Promise<string> => {
  if (!API_KEY) {
    throw new Error("API key is not configured.");
  }
  try {
    const systemInstruction = `You are a wonderfully creative assistant, a true prompt wizard! Your job is to take a user's simple idea for a '${context}' and transform it into a rich, detailed, and magical prompt for an image generation AI. If the user mentions a specific style, make sure the prompt sings with the spirit of that style. The final image needs to be clear, fun, and perfect for learning.
- For 'explainer comic', dream up a cool panel layout. If the user wants to star in their own comic, write the prompt to make sure the AI draws them in, keeping their likeness but in the comic's style.
- For 'scientific figure', if they don't pick a style, suggest a great one like 'clear vector illustration' or 'detailed textbook diagram'.
- For 'career portrait', paint a picture with words: describe the scene, the clothes, the action, and the feeling of that job.
- For 'invention', get imaginative! If they want to see inside an object, describe a detailed cutaway view with labels. If they want to transform something, describe the new creation with exciting, futuristic, or fantastical details.
Just return the amazing new prompt, nothing else!`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: userPrompt,
      config: {
        systemInstruction,
      },
    });
    
    return response.text.trim();

  } catch (error) {
    console.error("Error enhancing prompt with Gemini API:", error);
    if (error instanceof Error) {
        throw new Error(`Failed to enhance prompt: ${error.message}`);
    }
    throw new Error("An unknown error occurred while enhancing the prompt.");
  }
};

export const factCheckAndEnhanceHistoricalPrompt = async (
  userPrompt: string
): Promise<HistoricalPromptAnalysis> => {
  if (!API_KEY) {
    throw new Error("API key is not configured.");
  }
  try {
    const systemInstruction = `You are a friendly time-traveling historian with a knack for art! Your mission is to help a user create an amazing historical image. First, check their prompt. Is it historically accurate? 'A knight with a laser gun' isn't, but 'A Roman soldier in Egypt' is! If their idea is a bit mixed up in time, give them a gentle, friendly suggestion for a more accurate scene. For 'WWII in 2015', you could say, "That's a fun thought! WWII was actually from 1939-1945. How about we create a scene from that time instead?" Then, whether their idea was accurate or not, use your creativity to write a super-detailed and exciting prompt for our image AI. If they want to be in the picture, make sure to include that. Describe everything: the setting, the clothes, the mood, the lighting, all the cool historical details! If you made a suggestion, base the new prompt on that. Finally, package everything up in a neat JSON format.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Analyze this prompt: "${userPrompt}"`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isCoherent: { type: Type.BOOLEAN, description: "Is the user's historical prompt factually coherent?" },
            suggestion: { type: Type.STRING, description: "A brief, polite suggestion for a more accurate event if the prompt is incoherent. Null if coherent." },
            enhancedPrompt: { type: Type.STRING, description: "A detailed, visually rich prompt for the image generation AI." },
          },
          required: ["isCoherent", "enhancedPrompt"],
        }
      },
    });

    const analysis: HistoricalPromptAnalysis = JSON.parse(response.text);
    return analysis;

  } catch (error) {
    console.error("Error with historical prompt analysis:", error);
     if (error instanceof Error) {
        throw new Error(`Failed to analyze prompt: ${error.message}`);
    }
    throw new Error("An unknown error occurred while analyzing the prompt.");
  }
};

export const preprocessInventionPrompt = async (
  userPrompt: string
): Promise<string> => {
  if (!API_KEY) {
    throw new Error("API key is not configured.");
  }
  try {
    const systemInstruction = `You are an intelligent prompt engineer for an 'Invention Studio' AI. Your task is to analyze the user's prompt and rewrite it to be more descriptive for an image generation model, based on their intent.

1.  **Analyze Intent:** First, determine if the user wants to **see inside** an object OR if they want to **creatively transform** it.
    *   **"See Inside" Intent:** Look for keywords like "inside", "gears", "internals", "components", "what's in", "show me the inside of".
    *   **"Transform" Intent:** Look for keywords like "turn into", "make it a", "transform", "imagine this as".

2.  **Rewrite Based on Intent:**
    *   **If the intent is to "See Inside":** Rewrite the prompt to request a "detailed cutaway view" or an "exploded view diagram". Make it descriptive, mentioning internal parts, mechanisms, etc. For example, if the user says "show me what's inside this camera", you rewrite it to "A detailed cutaway view of a vintage camera, revealing its intricate lenses, aperture mechanism, and film compartment."
    *   **If the intent is to "Transform":** Rewrite the prompt to be a rich, creative description of the transformation. **DO NOT** add a cutaway or exploded view unless the user specifically asks for it. Focus on the new form, materials, and function. For example, if the user says "turn my backpack into a jetpack", you rewrite it to "A sleek, futuristic jetpack transformed from a common backpack, with glowing blue engine nozzles, polished chrome details, and ergonomic straps."

Your response must ONLY be the new, rewritten prompt. Do not include any explanation or conversational text.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: userPrompt,
      config: {
        systemInstruction,
      },
    });

    return response.text.trim();
  } catch (error) {
    console.error("Error preprocessing invention prompt:", error);
    if (error instanceof Error) {
        throw new Error(`Failed to preprocess prompt: ${error.message}`);
    }
    throw new Error("An unknown error occurred while preprocessing the prompt.");
  }
};

const createBlankImage = (): { base64: string; mimeType: 'image/png' } => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (ctx) {
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    const dataUrl = canvas.toDataURL('image/png');
    return {
        base64: dataUrl.split(',')[1],
        mimeType: 'image/png',
    };
};

export const processImageWithGemini = async (
  prompt: string,
  sourceImage: ImageFileState | null,
  styleImage: ImageFileState | null
): Promise<EditedImageResult> => {
  if (!API_KEY) {
    throw new Error("API key is not configured.");
  }

  try {
    const imageInput = sourceImage
      ? { base64: sourceImage.base64, mimeType: sourceImage.mimeType }
      : createBlankImage();

    const parts: any[] = [];

    parts.push({
      inlineData: { data: imageInput.base64, mimeType: imageInput.mimeType },
    });

    if (styleImage) {
      parts.push({
        inlineData: { data: styleImage.base64, mimeType: styleImage.mimeType },
      });
    }

    parts.push({ text: prompt });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: { parts },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    let editedImage: string | null = null;
    let responseText: string | null = null;
    
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        const base64ImageBytes: string = part.inlineData.data;
        editedImage = `data:${part.inlineData.mimeType};base64,${base64ImageBytes}`;
      } else if (part.text) {
        responseText = part.text;
      }
    }
    
    if (!editedImage) {
        throw new Error("API did not return an image. It might have returned only text. Try refining your prompt.");
    }
    
    return { image: editedImage, text: responseText };

  } catch (error) {
    console.error("Error processing image with Gemini API:", error);
    if (error instanceof Error) {
        throw new Error(`Failed to process image: ${error.message}`);
    }
    throw new Error("An unknown error occurred while processing the image.");
  }
};