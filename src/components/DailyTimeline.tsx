import { useAppStore } from '@/lib/store';
import { differenceInHours } from 'date-fns';

export default function DailyTimeline() {
  const tasks = useAppStore(state => state.tasks);
  
  // Sort tasks by deadline proximity
  const timelineTasks = tasks
    .filter(t => t.status !== 'completed')
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
    .slice(0, 5); // Show next 5 critical items

  return (
    <div className="glass-panel rounded-xl p-6 h-full">
      <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
        <span>⚡</span> Critical Timeline
      </h2>
      
      <div className="relative border-l-2 border-slate-700 ml-3 flex flex-col gap-8">
        {timelineTasks.length === 0 && (
          <p className="text-slate-400 ml-4 text-sm">No pending tasks.</p>
        )}
        
        {timelineTasks.map((task, idx) => {
          const isCritical = task.riskLevel === 'Critical';
          const hoursLeft = differenceInHours(new Date(task.deadline), new Date());
          
          return (
            <div key={task.id} className="relative pl-6">
              <div className={`absolute -left-[9px] top-1 w-4 h-4 rounded-full border-4 border-[#0f172a] ${isCritical ? 'bg-red-500' : task.riskLevel === 'Warning' ? 'bg-yellow-500' : 'bg-blue-500'}`} />
              
              <div className="flex flex-col">
                <span className={`text-xs font-bold mb-1 ${hoursLeft < 0 ? 'text-red-400' : 'text-slate-400'}`}>
                  {hoursLeft < 0 ? 'OVERDUE' : `In ${hoursLeft} hours`}
                </span>
                <span className="text-sm font-semibold text-slate-200">{task.title}</span>
                <span className="text-xs text-slate-500 mt-1">{task.estimatedHours}h effort required</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
