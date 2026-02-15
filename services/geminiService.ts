
import { GoogleGenAI, Type } from "@google/genai";
import { Incident } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

export const analyzeIncident = async (incident: Partial<Incident>) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze the following school incident report and provide a brief summary, urgency assessment (Low, Medium, High, Critical), and suggested next steps for school administrators.
      
      Incident Type: ${incident.incident_type}
      Location: ${incident.location}
      Description: ${incident.description}`,
      config: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
      }
    });

    return response.text;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "AI analysis currently unavailable.";
  }
};

export const getDashboardSummary = async (incidents: Incident[]) => {
  try {
    const data = JSON.stringify(incidents.map(i => ({ type: i.incident_type, status: i.status, urgency: i.urgency })));
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Provide a high-level summary of the following school welfare data trends. What should administrators focus on? Data: ${data}`,
    });
    return response.text;
  } catch (error) {
    return "Trend analysis unavailable.";
  }
};
