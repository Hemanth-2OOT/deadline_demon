import Groq from 'groq-sdk';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function generatePlan(prompt: string) {
  const provider = process.env.LLM_PROVIDER || 'groq';

  if (provider === 'groq') {
    return groqGenerate(prompt);
  }

  return geminiGenerate(prompt);
}

async function groqGenerate(prompt: string) {
  const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY || process.env.GEMINI_API_KEY || 'dummy_key',
  });

  const completion = await groq.chat.completions.create({
    messages: [{ role: "user", content: prompt }],
    model: "llama-3.3-70b-versatile",
    temperature: 0.5,
    response_format: { type: "json_object" }
  });

  return completion.choices[0]?.message?.content || '{}';
}

async function geminiGenerate(prompt: string) {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'dummy_key');
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

  const result = await model.generateContent(prompt);
  let text = result.response.text().trim();
  
  // Remove markdown code block syntax if present
  if (text.startsWith('\`\`\`json')) {
    text = text.replace(/^\`\`\`json\n/, '').replace(/\n\`\`\`$/, '');
  } else if (text.startsWith('\`\`\`')) {
    text = text.replace(/^\`\`\`\n/, '').replace(/\n\`\`\`$/, '');
  }

  return text;
}
