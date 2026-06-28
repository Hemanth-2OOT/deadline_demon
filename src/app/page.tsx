"use client";

import { useEffect, useState } from 'react';
import { useAppStore } from '@/lib/store';
import TaskBoard from '@/components/TaskBoard';
import DailyTimeline from '@/components/DailyTimeline';
import AgentCommandCenter from '@/components/AgentCommandCenter';
import FocusTimer from '@/components/FocusTimer';

function RiskBanner() {
  const tasks = useAppStore(state => state.tasks);
  const criticalCount = tasks.filter(t => t.riskLevel === 'Critical' && t.status !== 'completed').length;

  if (criticalCount === 0) return null;

  return (
    <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-4 mb-6 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <span className="text-2xl">🚨</span>
        <div>
          <h3 className="text-red-400 font-bold">AI Risk Alert</h3>
          <p className="text-red-300/80 text-sm">You have {criticalCount} critical {criticalCount === 1 ? 'task' : 'tasks'} at risk of failure.</p>
        </div>
      </div>
      <div className="text-xs font-mono text-red-500/70 border border-red-500/30 px-2 py-1 rounded">
        RISK_AGENT_ACTIVE
      </div>
    </div>
  );
}

function NewTaskForm() {
  const addTask = useAppStore(state => state.addTask);
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [hours, setHours] = useState('2');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;
    
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    addTask({
      title,
      description: desc,
      deadline: tomorrow.toISOString(),
      priority: 'Medium',
      estimatedHours: parseFloat(hours) || 1,
      category: 'Work'
    });
    
    setTitle('');
    setDesc('');
    setIsOpen(false);
  };

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="w-full py-3 border-2 border-dashed border-slate-700 rounded-xl text-slate-400 hover:text-white hover:border-slate-500 transition-colors flex items-center justify-center gap-2 mb-6"
      >
        <span>➕</span> Add New Task
      </button>
    );
  }

  return (
    <div className="glass-panel p-4 rounded-xl mb-6 border border-slate-600 shadow-xl">
      <h3 className="font-bold text-base mb-3">Create Task</h3>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <input 
          type="text" placeholder="Task Title" value={title} onChange={e => setTitle(e.target.value)}
          className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-sm focus:ring-1 focus:ring-blue-500 outline-none" autoFocus
        />
        <input 
          type="text" placeholder="Description" value={desc} onChange={e => setDesc(e.target.value)}
          className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-sm focus:ring-1 focus:ring-blue-500 outline-none"
        />
        <div className="flex gap-4 items-center">
          <label className="text-sm text-slate-400">Est. Hours:</label>
          <input 
            type="number" step="0.5" value={hours} onChange={e => setHours(e.target.value)}
            className="w-20 bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-sm focus:ring-1 focus:ring-blue-500 outline-none"
          />
        </div>
        <div className="flex gap-2 justify-end mt-1">
          <button type="button" onClick={() => setIsOpen(false)} className="px-3 py-1.5 text-sm text-slate-400 hover:text-white">Cancel</button>
          <button type="submit" className="px-3 py-1.5 text-sm bg-blue-600 hover:bg-blue-500 text-white rounded-lg">Add Task</button>
        </div>
      </form>
    </div>
  );
}

export default function Dashboard() {
  const initializeTasks = useAppStore(state => state.initializeTasks);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    initializeTasks();
  }, [initializeTasks]);

  if (!mounted) return <div className="min-h-screen flex items-center justify-center text-slate-500">Initializing...</div>;

  return (
    <main className="min-h-screen p-4 flex flex-col">
      <header className="mb-4">
        <h1 className="text-3xl font-black bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent inline-block">
          Deadline Demon
        </h1>
      </header>

      {/* 3 Column Layout */}
      <div className="flex-1 flex flex-col lg:flex-row gap-4 h-full overflow-hidden">
        
        {/* Left Column: Tasks (30%) */}
        <div className="w-full lg:w-[30%] flex flex-col gap-4 overflow-y-auto pr-2 pb-10">
          <RiskBanner />
          <NewTaskForm />
          <TaskBoard />
        </div>

        {/* Center Column: Agent Chat (45%) */}
        <div className="w-full lg:w-[45%] h-[600px] lg:h-[calc(100vh-100px)]">
          <AgentCommandCenter />
        </div>

        {/* Right Column: Timeline & Timer (25%) */}
        <div className="w-full lg:w-[25%] flex flex-col gap-4 h-[600px] lg:h-[calc(100vh-100px)] overflow-hidden">
          <FocusTimer />
          <div className="flex-1 overflow-hidden">
            <DailyTimeline />
          </div>
        </div>

      </div>
    </main>
  );
}
