import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'dummy_key_for_build');
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

export async function POST(req: Request) {
  try {
    const { action, tasks, insights } = await req.json();

    if (action === 'ASSESS_RISK') {
      const taskTitles = tasks.map((t: any) => `- ${t.title} (Due: ${new Date(t.deadline).toLocaleString()})`).join('\n');
      
      let insightString = '';
      if (insights && insights.totalMissed > 0) {
        insightString = `\nLocal Analytics show the user frequently misses tasks in the '${insights.mostMissedCategory}' category, especially around ${insights.frequentMissedTimeSlot}.`;
      }

      const prompt = `
      You are the Risk Agent, a strict, analytical warning system. 
      Your job is to alert the user of impending failures and offer ONE personalized productivity recommendation based on their history.
      Respond in a short, crisp, urgent tone. Keep it under 3 sentences.
      
      The user has the following CRITICAL tasks:
      ${taskTitles}
      ${insightString}
      
      Generate a stark warning message followed by a specific, data-driven recommendation based on the Local Analytics (if provided).
      Example: "Warning. You have 3 critical tasks. You repeatedly miss study tasks at night. Suggest scheduling deep work earlier in the day."
      `;

      if (!process.env.GEMINI_API_KEY) {
        return NextResponse.json({
          id: `msg-${Date.now()}`,
          role: 'agent',
          agentName: 'Risk',
          content: "Warning. You have critical tasks nearing deadline. Failure probability is high.",
          timestamp: new Date().toISOString()
        });
      }

      const result = await model.generateContent(prompt);
      const text = result.response.text();

      return NextResponse.json({
        id: `msg-${Date.now()}`,
        role: 'agent',
        agentName: 'Risk',
        content: text,
        timestamp: new Date().toISOString()
      });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });

  } catch (error) {
    console.error('Risk Agent Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
