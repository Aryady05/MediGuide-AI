import { GoogleGenAI } from "@google/genai";
import { SYSTEM_INSTRUCTION, RAG_SYSTEM_INSTRUCTION } from "../constants";
import { Message, MedicalContext } from "../types";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not set");
    }
    this.ai = new GoogleGenAI({ apiKey });
  }

  // Mock Retrieval function - in a real app, this would query a Vector DB
  private async retrieveMedicalContext(query: string): Promise<MedicalContext[]> {
    // Simulated knowledge base
    const knowledgeBase = [
      {
        source: "AHA Hypertension Guidelines",
        content: "Persistent headache combined with blood pressure >140/90 requires evaluation for hypertension. Red flags include vision changes or confusion.",
        keywords: ["headache", "blood pressure", "hypertension", "vision"]
      },
      {
        source: "CDC Chest Pain Protocol",
        content: "Chest pain radiating to the left arm or jaw, accompanied by shortness of breath, should be treated as a potential myocardial infarction. Immediate ECG required.",
        keywords: ["chest pain", "shortness of breath", "arm pain", "heart"]
      },
      {
        source: "Mayo Clinic Migraine Study",
        content: "Unilateral throbbing headache with photophobia and nausea is characteristic of migraine. Triggers often include stress, sleep deprivation, or specific foods.",
        keywords: ["headache", "nausea", "light sensitivity", "throbbing"]
      }
    ];

    // Simple keyword-based retrieval for demonstration
    const lowerQuery = query.toLowerCase();
    return knowledgeBase
      .filter(entry => entry.keywords.some(k => lowerQuery.includes(k)))
      .map(entry => ({
        source: entry.source,
        content: entry.content,
        relevanceScore: 0.9
      }));
  }

  async generateResponse(messages: Message[]) {
    const model = "gemini-3.1-pro-preview";
    
    const contents = messages.map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }]
    }));

    const response = await this.ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
    });

    return response.text;
  }

  async generateReport(messages: Message[]) {
    const model = "gemini-3.1-pro-preview";
    
    // 1. Extract key symptoms for retrieval
    const lastUserMessage = [...messages].reverse().find(m => m.role === 'user')?.content || "";
    const context = await this.retrieveMedicalContext(lastUserMessage);

    // 2. Prepare the prompt with retrieved context
    const interviewText = messages
      .filter(m => m.role !== 'system')
      .map(m => `${m.role.toUpperCase()}: ${m.content}`)
      .join('\n');

    const contextText = context.length > 0 
      ? `MEDICAL CONTEXT (Use these guidelines for reasoning):\n${context.map(c => `- [${c.source}]: ${c.content}`).join('\n')}`
      : "No specific medical guidelines found for these symptoms.";

    const response = await this.ai.models.generateContent({
      model,
      contents: [
        {
          role: 'user',
          parts: [{ text: `Generate a structured doctor report for this interview.\n\n${contextText}\n\nINTERVIEW:\n${interviewText}` }]
        }
      ],
      config: {
        systemInstruction: RAG_SYSTEM_INSTRUCTION + "\nOutput ONLY a valid JSON object matching the DoctorReport interface.",
        responseMimeType: "application/json",
      },
    });

    const reportData = JSON.parse(response.text || '{}');
    return {
      ...reportData,
      medicalContext: context
    };
  }
}

export const geminiService = new GeminiService();
