
import { GoogleGenAI, Modality } from "@google/genai";

// Utility to convert a File object to a base64 encoded string with its MIME type.
const fileToBase64 = (file: File): Promise<{mimeType: string, data: string}> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // The result is a data URL like "data:image/jpeg;base64,..."
      // We need to extract the mimeType and the base64 data.
      const parts = result.split(';base64,');
      if (parts.length !== 2) {
        return reject(new Error("Invalid data URL format"));
      }
      const mimeType = parts[0].split(':')[1];
      const data = parts[1];
      resolve({ mimeType, data });
    };
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
};

/**
 * Generates an image using the Gemini API based on a reference image and a text prompt.
 * @param imageFile The reference image file uploaded by the user.
 * @param prompt The text prompt describing the desired image generation.
 * @returns A promise that resolves to a data URL (e.g., "data:image/png;base64,...") of the generated image.
 */
export const generateImageFromImageAndPrompt = async (
  imageFile: File,
  prompt: string
): Promise<string> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API key is not configured. Please set the API_KEY environment variable.");
  }
  const ai = new GoogleGenAI({ apiKey });

  const { mimeType, data: base64ImageData } = await fileToBase64(imageFile);

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          inlineData: {
            data: base64ImageData,
            mimeType: mimeType,
          },
        },
        {
          text: prompt,
        },
      ],
    },
    config: {
        responseModalities: [Modality.IMAGE],
    },
  });

  // Extract the generated image data from the response
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      const generatedMimeType = part.inlineData.mimeType;
      const generatedBase64Data = part.inlineData.data;
      return `data:${generatedMimeType};base64,${generatedBase64Data}`;
    }
  }

  throw new Error("No image data was found in the Gemini API response.");
};
