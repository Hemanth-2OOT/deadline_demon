import { Task, ChatMessage } from '../store';
import { analyzeTaskPatterns } from '../analytics';

export type AgentEvent = 'TASK_CREATED' | 'TASK_UPDATED' | 'TASK_OVERDUE' | 'PANIC_BUTTON_PRESSED' | 'USER_MESSAGE';

export interface AgentContext {
  task?: Task;
  allTasks: Task[];
  userMessage?: string;
}

/**
 * Master Agent Orchestrator
 * Routes events to the appropriate specialized agent based on the context.
 */
export async function runAgents(event: AgentEvent, context: AgentContext): Promise<ChatMessage | null> {
  console.log(`[Orchestrator] Received event: ${event}`);

  try {
    switch (event) {
      case 'TASK_CREATED':
        // Route to Planner Agent to break down task and suggest schedule
        return await invokePlannerAgent(context.task!);
      
      case 'TASK_UPDATED':
        // Route to Risk Agent to evaluate if the update makes it risky
        return await invokeRiskAgent(context.allTasks);
      
      case 'TASK_OVERDUE':
        // Route to Recovery Agent for immediate damage control
        return await invokeRecoveryAgent(context.task!, context.allTasks);

      case 'PANIC_BUTTON_PRESSED':
        // Route to Recovery Agent for full reprioritization
        return await invokeRecoveryAgentPanic(context.allTasks);
        
      case 'USER_MESSAGE':
        // Default routing based on intent (simplified for MVP: default to Planner)
        return await invokePlannerAgentChat(context.userMessage!);

      default:
        console.warn(`[Orchestrator] Unknown event: ${event}`);
        return null;
    }
  } catch (error) {
    console.error(`[Orchestrator] Agent execution failed:`, error);
    return {
      id: `error-${Date.now()}`,
      role: 'agent',
      agentName: 'Risk', // Risk agent handles errors
      content: 'System Warning: Agent communication failed. Please check network connection.',
      timestamp: new Date().toISOString()
    };
  }
}

// Stubs for agent invocations - these will be replaced with actual API calls to Next.js routes
async function invokePlannerAgent(task: Task): Promise<ChatMessage> {
  const response = await fetch('/api/agents/planner', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'PLAN_TASK', task })
  });
  return await response.json();
}

async function invokeRiskAgent(tasks: Task[]): Promise<ChatMessage | null> {
  // We use hybrid intelligence: check locally first before calling API
  const criticalTasks = tasks.filter(t => t.riskLevel === 'Critical');
  if (criticalTasks.length === 0) return null; // Only bother Risk Agent if there are critical tasks

  const insights = analyzeTaskPatterns(tasks);

  const response = await fetch('/api/agents/risk', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'ASSESS_RISK', tasks: criticalTasks, insights })
  });
  return await response.json();
}

async function invokeRecoveryAgent(task: Task, tasks: Task[]): Promise<ChatMessage> {
  const response = await fetch('/api/agents/recovery', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'RECOVER_TASK', task, tasks })
  });
  return await response.json();
}

async function invokeRecoveryAgentPanic(tasks: Task[]): Promise<ChatMessage> {
  const response = await fetch('/api/agents/recovery', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'PANIC', tasks })
  });
  return await response.json();
}

async function invokePlannerAgentChat(message: string): Promise<ChatMessage> {
  const response = await fetch('/api/agents/planner', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'CHAT', message })
  });
  return await response.json();
}
