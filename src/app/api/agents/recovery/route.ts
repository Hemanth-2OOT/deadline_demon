import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'dummy_key_for_build');
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

export async function POST(req: Request) {
  try {
    const { action, task, tasks } = await req.json();

    let prompt = '';

    if (action === 'RECOVER_TASK') {
      prompt = `
      You are the Recovery Agent, operating in emergency damage control mode.
      A task is overdue. 
      Tone: "We need damage control. Cut optional tasks." Keep it under 3 sentences.
      
      Overdue Task: "${task.title}"
      
      Suggest a ruthless, bare-minimum way to finish this task immediately.
      `;
    } else if (action === 'PANIC') {
      const taskList = tasks.map((t: any) => `- ${t.title} (${t.status})`).join('\n');
      prompt = `
      You are the Recovery Agent, operating in emergency damage control mode.
      The user just hit the PANIC BUTTON because they procrastinated heavily.
      Tone: "Emergency protocol activated. We are in survival mode."
      Keep it under 4 sentences.
      
      Here is their full task list:
      ${taskList}
      
      Provide a brutal, cut-throat survival schedule. Tell them exactly what to drop and what to focus on RIGHT NOW.
      `;
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({
        id: `msg-${Date.now()}`,
        role: 'agent',
        agentName: 'Recovery',
        content: action === 'PANIC' 
          ? "Emergency protocol activated. Drop all low-priority items. Focus only on the most critical task right now."
          : "Damage control active. Submit what you have now and ask for a 24-hour extension.",
        timestamp: new Date().toISOString()
      });
    }

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    return NextResponse.json({
      id: `msg-${Date.now()}`,
      role: 'agent',
      agentName: 'Recovery',
      content: text,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Recovery Agent Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
