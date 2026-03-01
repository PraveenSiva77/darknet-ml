import { GoogleGenAI } from "@google/genai";
import { Alert } from '../types';

let ai: GoogleGenAI | null = null;

const initializeAI = () => {
  if (!ai && process.env.API_KEY) {
    ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
};

export const analyzeAlertWithAI = async (alert: Alert): Promise<string> => {
  initializeAI();
  if (!ai) return "Error: API Key not configured.";

  try {
    const prompt = `
      You are a senior cybersecurity analyst (SOC Level 3). 
      Analyze the following network alert detected by our ML system.
      
      Alert Details:
      - Internal Host: ${alert.host_ip}
      - Destination: ${alert.destination_ip} (${alert.destination_country})
      - Severity: ${alert.severity}
      - Reason: ${alert.reason_summary}
      - Rule Engine Score: ${alert.rule_score}
      - ML Anomaly Score: ${alert.ml_score}
      - Timestamp: ${alert.last_seen}

      Provide a concise technical assessment:
      1. Explain why this specific pattern (e.g., ${alert.reason_summary}) is dangerous, referencing potential darknet or C2 activity.
      2. Suggest 3 immediate remediation steps for the incident response team.
      3. Rate the confidence of this being a True Positive based on the high ML score vs Rule score.
      
      Keep the tone professional, urgent, and technical.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-latest',
      contents: prompt,
    });

    return response.text || "No analysis could be generated.";
  } catch (error: any) {
    console.error("Gemini analysis failed:", error);
    if (error.message?.includes('429') || error.status === 429) {
        return "Analysis unavailable: AI Quota Exceeded. Please try again later.";
    }
    return "Failed to contact AI service for analysis. Please check network connection and API key.";
  }
};

export const chatWithAI = async (message: string, contextData: string): Promise<string> => {
    initializeAI();
    if (!ai) return "Error: API Key not configured.";
  
    try {
      const prompt = `
        Context: You are the AI assistant for "DarknetGuard", a network security dashboard.
        Current System Data Summary: ${contextData}
        
        User Question: ${message}
        
        Answer concisely and helpfully.
      `;
  
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-latest',
        contents: prompt,
      });
  
      return response.text || "I couldn't process that request.";
    } catch (error: any) {
      console.error("Gemini chat failed:", error);
      if (error.message?.includes('429') || error.status === 429) {
         return "I'm currently overloaded (Quota Exceeded). Please try again in a minute.";
      }
      return "System Error: AI Service Unavailable.";
    }
  };

export const translateContent = async (text: string, targetLang: string): Promise<string> => {
  initializeAI();
  if (!ai) return "Error: API Key not configured.";
  
  if (targetLang === 'English') return text;

  try {
    let prompt = `Translate the following technical documentation into ${targetLang}. Preserve the formatting. Only return the translated text.\n\n${text}`;

    if (targetLang === 'Tanglish') {
        prompt = `
        Act as a Tamil-speaking Senior Software Engineer explaining a project to a colleague. 
        Convert the following technical content into "Tanglish" (Conversational Tamil written strictly in English script/alphabet).
        
        Rules:
        1. Use the casual conversational style common in Chennai IT companies.
        2. Keep core technical terms in English (e.g., "Network Traffic", "ML Model", "Firewall").
        3. Do NOT use Tamil script. Use Romanized text (e.g., "Indha project la namma...").
        4. Maintain the original meaning accurately.
        5. Return only the converted text.

        Content to convert:
        ${text}`;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "Translation failed.";
  } catch (error) {
    console.error("Translation error", error);
    return "Translation service unavailable.";
  }
};

export const generateAudio = async (text: string): Promise<string> => {
    initializeAI();
    if (!ai) throw new Error("API Key not configured");

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: [{ parts: [{ text: text }] }], 
            config: {
                // @ts-ignore
                responseModalities: ["AUDIO"],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: 'Kore' },
                    },
                },
            },
        });
        
        const data = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (!data) throw new Error("No audio data returned from API.");
        return data;

    } catch (e: any) {
        console.error("TTS error", e);
        // Handle Rate Limiting / Quota
        if (e.message?.includes('429') || e.status === 429 || e.toString().includes('quota')) {
            throw new Error("AI Audio Quota Exceeded. The free tier limit has been reached. Please try again later or check your billing.");
        }
        throw new Error("Failed to generate audio. Please check your connection.");
    }
}