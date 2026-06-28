import { useAppStore } from '@/lib/store';
import { runAgents } from '@/lib/agents/orchestrator';

export default function PanicButton() {
  const tasks = useAppStore(state => state.tasks);
  const addMessage = useAppStore(state => state.addMessage);

  const handlePanic = async () => {
    addMessage({
      role: 'user',
      content: 'I procrastinated. Save me.',
    });

    const responseMsg = await runAgents('PANIC_BUTTON_PRESSED', { allTasks: tasks });
    
    if (responseMsg) {
      addMessage({
        role: responseMsg.role,
        agentName: responseMsg.agentName,
        content: responseMsg.content
      });
    }
  };

  return (
    <button
      onClick={handlePanic}
      className="flex items-center justify-center bg-red-600 hover:bg-red-700 text-white font-bold py-1 px-3 rounded shadow transition gap-1 text-xs"
    >
      <span>⚠️ PANIC</span>
    </button>
  );
}
