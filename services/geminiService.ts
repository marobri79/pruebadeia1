import { GoogleGenAI, Type } from "@google/genai";
import { Task } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Parse natural language into a structured task object
export const parseTaskWithAI = async (input: string): Promise<Partial<Task> | null> => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const systemPrompt = `You are a helpful assistant that extracts task details. 
    Today's date is ${today}. 
    Extract the title, date (YYYY-MM-DD format), category (must be 'work', 'health', 'personal', or 'study'), and a short description.
    
    CRITICAL DATE RULES:
    1. If the user explicitly mentions "someday", "later", "no date", "sin fecha", "pendiente", or "backlog", return an empty string "" for the date.
    2. If no specific date is mentioned, assume the date is today (${today}).
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: input,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            date: { type: Type.STRING },
            category: { type: Type.STRING, enum: ['work', 'health', 'personal', 'study'] },
            description: { type: Type.STRING }
          },
          required: ["title", "date", "category"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    return null;
  } catch (error) {
    console.error("Error parsing task with AI:", error);
    return null;
  }
};

// Generate motivational advice based on stats
export const getAiCoachAdvice = async (stats: any, recentTasks: Task[]): Promise<string> => {
  try {
    const context = `
      User Stats:
      Current Streak: ${stats.currentStreak} days
      Completion Rate: ${stats.completionRate}%
      Total Completed: ${stats.totalCompleted}
      
      Recent Pending Tasks: ${recentTasks.filter(t => !t.completed).length}
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Analyze these stats and give a short, encouraging 2-sentence motivational message in Spanish to help the user stay productive. Address them as 'Campeón' or 'Campeona'. Context: ${context}`,
    });

    return response.text || "¡Sigue adelante! Cada paso cuenta.";
  } catch (error) {
    console.error("Error fetching advice:", error);
    return "¡Tú puedes lograrlo! Mantén el ritmo.";
  }
};