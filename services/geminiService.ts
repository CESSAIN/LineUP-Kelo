import { GoogleGenAI, Type } from "@google/genai";
import { ConcertAnalysis } from "../types";

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found");
  }
  return new GoogleGenAI({ apiKey });
};

export const findConcertImages = async (artist: string, tour: string, city: string, year: string): Promise<string[]> => {
  try {
    const ai = getAiClient();
    const query = `Find 3-5 high quality concert photos of ${artist} performing in ${city} during the ${tour} tour (${year}). Provide the results as direct image URLs (ending in .jpg, .png, etc).`;
    
    // Using Gemini 2.5 Flash with Search Grounding to find real images
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: query,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text || "";
    const images: string[] = [];

    // 1. Try to extract markdown images
    const markdownRegex = /!\[.*?\]\((.*?)\)/g;
    let match;
    while ((match = markdownRegex.exec(text)) !== null) {
        if (match[1]) images.push(match[1]);
    }

    // 2. Try to extract raw URLs if markdown failed, looking for image extensions
    if (images.length === 0) {
        const urlRegex = /(https?:\/\/[^\s]+?\.(?:jpg|jpeg|png|webp))/gi;
        let urlMatch;
        while ((urlMatch = urlRegex.exec(text)) !== null) {
            if (urlMatch[1]) images.push(urlMatch[1]);
        }
    }

    // 3. Fallback: Use grounding chunks if they look like images (rare but possible)
    // or if we are desperate.
    if (images.length === 0) {
         const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
         if (chunks) {
            chunks.forEach(chunk => {
                // Only push if it looks somewhat like an image or we accept it might be a page
                if (chunk.web?.uri) {
                     // Simple heuristic to avoid html pages
                     if (chunk.web.uri.match(/\.(jpeg|jpg|gif|png|webp)$/i) != null) {
                         images.push(chunk.web.uri);
                     }
                }
            });
         }
    }
    
    if (images.length === 0) {
        // Fallback to picsum if absolutely nothing found to keep UI functional
        return [
            `https://picsum.photos/seed/${artist}live1/800/800`,
            `https://picsum.photos/seed/${artist}live2/800/800`,
            `https://picsum.photos/seed/${artist}live3/800/800`,
        ];
    }

    // Deduplicate
    return Array.from(new Set(images)).slice(0, 5);
  } catch (error) {
    console.error("Error fetching concert images:", error);
    // Return placeholders on error to maintain UI
    return [
        `https://picsum.photos/seed/${artist}1/800/600`,
        `https://picsum.photos/seed/${artist}2/800/600`,
    ];
  }
};

export const getVenueLocation = async (venueName: string): Promise<{ city: string, country: string } | null> => {
  try {
    const ai = getAiClient();
    
    // We use the Google Maps tool to find the location, and ask the model to format it strictly.
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Locate the concert venue "${venueName}". 
      Based on its location, return the City and Country separated by a pipe character "|". 
      Example output: "London|UK" or "Buenos Aires|Argentina".
      Do not include any other text or labels.`,
      config: {
        tools: [{ googleMaps: {} }],
      },
    });

    const text = response.text?.trim();
    if (!text) return null;

    const parts = text.split('|');
    if (parts.length >= 2) {
      return {
        city: parts[0].trim(),
        country: parts[1].trim()
      };
    }
    
    // Fallback if pipe splitting failed but we got some text
    return { city: text, country: '' };
  } catch (error) {
    console.error("Error finding venue location:", error);
    return null;
  }
};

export const transcribeAudio = async (base64Audio: string, mimeType: string = 'audio/webm'): Promise<string> => {
    try {
        const ai = getAiClient();
        
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: {
                parts: [
                    {
                        inlineData: {
                            mimeType: mimeType,
                            data: base64Audio
                        }
                    },
                    {
                        text: "Transcribe this audio of a user reviewing a concert. Fix minor grammar mistakes and ensure band names are capitalized correctly. Keep the tone authentic to the user's voice. Return ONLY the transcribed text."
                    }
                ]
            }
        });

        return response.text?.trim() || "";
    } catch (error) {
        console.error("Error transcribing audio:", error);
        throw new Error("Failed to transcribe audio.");
    }
};

export const analyzeConcertVibe = async (artist: string, venue: string, notes: string): Promise<ConcertAnalysis> => {
  const ai = getAiClient();
  
  const prompt = `You are a rock music critic. Analyze this concert experience based on the user's notes.
  Artist: ${artist}
  Venue: ${venue}
  User Notes: "${notes || 'No specific notes provided, base analysis on the artist vibe.'}"

  Generate a structured analysis containing:
  1. headline: A short, punchy, magazine-style headline (max 6-8 words).
  2. tags: 3 short, edgy hashtags describing the specific vibe (e.g., #MoshPit, #SoldOut, #Electric).
  3. intensity: An integer from 0 to 100 representing the energy/rock intensity level.
  4. nextGigRecommendation: A band recommendation for the user to see next based on this artist.
  `;

  try {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    headline: { type: Type.STRING },
                    tags: { 
                        type: Type.ARRAY,
                        items: { type: Type.STRING }
                    },
                    intensity: { type: Type.INTEGER },
                    nextGigRecommendation: { type: Type.STRING }
                },
                required: ["headline", "tags", "intensity", "nextGigRecommendation"]
            }
        }
    });

    const text = response.text;
    if (!text) throw new Error("No analysis generated");
    
    return JSON.parse(text) as ConcertAnalysis;
  } catch (error) {
      console.error("Error analyzing concert:", error);
      // Fallback data to prevent crash
      return {
          headline: "LIVE AND LOUD",
          tags: ["#LiveMusic", "#GigLife", "#RockOn"],
          intensity: 85,
          nextGigRecommendation: "Similar artists in your area"
      };
  }
};