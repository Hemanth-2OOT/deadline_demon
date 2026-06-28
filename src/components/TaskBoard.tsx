import { useAppStore, Task } from '@/lib/store';
import { differenceInHours } from 'date-fns';

export default function TaskBoard() {
  const tasks = useAppStore(state => state.tasks);
  const updateTask = useAppStore(state => state.updateTask);
  const deleteTask = useAppStore(state => state.deleteTask);

  const pendingTasks = tasks.filter(t => t.status !== 'completed').sort((a, b) => (b.urgencyScore || 0) - (a.urgencyScore || 0));
  const completedTasks = tasks.filter(t => t.status === 'completed');

  const getRiskColor = (level?: string) => {
    switch (level) {
      case 'Safe': return 'bg-green-500/20 text-green-400 border-green-500/50';
      case 'Warning': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50';
      case 'Critical': return 'bg-red-500/20 text-red-400 border-red-500/50';
      default: return 'bg-slate-500/20 text-slate-400 border-slate-500/50';
    }
  };

  const TaskCard = ({ task }: { task: Task }) => {
    const hoursLeft = differenceInHours(new Date(task.deadline), new Date());
    
    return (
      <div className={`p-4 rounded-xl glass border ${task.riskLevel === 'Critical' ? 'border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.2)]' : 'border-slate-700/50'} relative overflow-hidden group transition-all hover:scale-[1.02]`}>
        {task.riskLevel === 'Critical' && (
          <div className="absolute top-0 right-0 w-16 h-16 bg-red-500/10 rounded-bl-full pointer-events-none" />
        )}
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-bold text-lg text-slate-100">{task.title}</h3>
          <span className={`text-xs px-2 py-1 rounded-full border ${getRiskColor(task.riskLevel)}`}>
            {task.riskLevel || 'Safe'}
          </span>
        </div>
        
        <p className="text-sm text-slate-400 mb-4">{task.description}</p>
        
        <div className="flex flex-wrap gap-2 text-xs mb-4">
          <span className="px-2 py-1 bg-slate-800 rounded-md text-slate-300">
            ⏳ {task.estimatedHours}h
          </span>
          <span className={`px-2 py-1 rounded-md ${hoursLeft < 0 ? 'bg-red-900/50 text-red-300' : 'bg-slate-800 text-slate-300'}`}>
            📅 {hoursLeft < 0 ? `Overdue by ${Math.abs(hoursLeft)}h` : `${hoursLeft}h left`}
          </span>
          <span className="px-2 py-1 bg-slate-800 rounded-md text-slate-300">
            🏷️ {task.category}
          </span>
        </div>

        <div className="flex justify-between items-center mt-2 border-t border-slate-700/50 pt-3">
          <button 
            onClick={() => updateTask(task.id, { status: task.status === 'completed' ? 'pending' : 'completed' })}
            className={`text-sm px-3 py-1.5 rounded-lg transition-colors ${task.status === 'completed' ? 'bg-slate-700 text-slate-300 hover:bg-slate-600' : 'bg-blue-600/80 text-white hover:bg-blue-500'}`}
          >
            {task.status === 'completed' ? 'Mark Pending' : 'Complete'}
          </button>
          
          <button 
            onClick={() => deleteTask(task.id)}
            className="text-slate-500 hover:text-red-400 p-1 transition-colors"
            title="Delete task"
          >
            🗑️
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <span>📋</span> Action Board
        </h2>
        <div className="text-sm text-slate-400">
          {pendingTasks.length} pending
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {pendingTasks.map(task => (
          <TaskCard key={task.id} task={task} />
        ))}
      </div>

      {completedTasks.length > 0 && (
        <div className="mt-8">
          <h3 className="text-lg font-semibold text-slate-400 mb-4 border-b border-slate-800 pb-2">Completed</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 opacity-50">
            {completedTasks.map(task => (
              <TaskCard key={task.id} task={task} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
