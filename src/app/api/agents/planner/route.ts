import { NextResponse } from 'next/server';
import { generatePlan } from '@/lib/llm';

// In-memory cache for planner requests
const plannerCache = new Map<string, any>();

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action, task, message } = body;

    const cacheKey = JSON.stringify(body);
    if (plannerCache.has(cacheKey)) {
      return NextResponse.json(plannerCache.get(cacheKey));
    }

    let prompt = '';

    if (action === 'PLAN_TASK') {
      prompt = `
      You are the Planner Agent, a methodical strategist.
      Break down the following task into manageable schedule blocks.
      
      Task: "${task.title}"
      Description: "${task.description}"
      Estimated Hours: ${task.estimatedHours}
      Deadline: ${new Date(task.deadline).toISOString()}
      
      Output ONLY a valid JSON object with this exact structure:
      {
        "planText": "A short, crisp 3-sentence summary of your strategy starting with 'I have split your assignment into manageable chunks.'",
        "schedule": [
          {
            "title": "Block Title (e.g. Research)",
            "start": "ISO 8601 date string (must be in the future, before the deadline)",
            "end": "ISO 8601 date string",
            "description": "Short description of what to do"
          }
        ]
      }
      `;
    } else if (action === 'CHAT') {
      prompt = `
      You are the Planner Agent, a calm and methodical strategist.
      The user says: "${message}"
      
      Output ONLY a valid JSON object with this exact structure:
      {
        "planText": "A brief, helpful response."
      }
      `;
    }

    if (!process.env.GEMINI_API_KEY && !process.env.GROQ_API_KEY) {
      const fallback = {
        id: `msg-${Date.now()}`,
        role: 'agent',
        agentName: 'Planner',
        content: "I recommend breaking this into 3 blocks of focused work. Let's start with research.",
        schedule: [
          {
            title: 'Research',
            start: new Date(Date.now() + 1000 * 60 * 60).toISOString(),
            end: new Date(Date.now() + 1000 * 60 * 60 * 2).toISOString(),
            description: 'Gather materials'
          }
        ],
        timestamp: new Date().toISOString()
      };
      plannerCache.set(cacheKey, fallback);
      return NextResponse.json(fallback);
    }

    const text = await generatePlan(prompt);
    
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch (e) {
      console.error('Failed to parse LLM output as JSON:', text);
      parsed = { planText: "I've created a plan, but I encountered an error formatting the schedule blocks." };
    }

    const responseMsg = {
      id: `msg-${Date.now()}`,
      role: 'agent',
      agentName: 'Planner',
      content: parsed.planText,
      schedule: parsed.schedule,
      timestamp: new Date().toISOString()
    };

    plannerCache.set(cacheKey, responseMsg);
    return NextResponse.json(responseMsg);

  } catch (error: any) {
    console.error('Planner Agent Error:', error);
    if (error?.message?.includes('429') || error?.status === 429) {
      return NextResponse.json({
        id: `msg-${Date.now()}`,
        role: 'agent',
        agentName: 'Planner',
        content: "AI quota reached. Switching to offline planning mode. Please manually block out your calendar.",
        timestamp: new Date().toISOString()
      });
    }
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
