import { useState, useEffect } from 'react';

export default function FocusTimer() {
  const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 minutes default
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState<'Focus' | 'Break'>('Focus');

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((time) => time - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      try {
        const audio = new Audio('https://actions.google.com/sounds/v1/alarms/beep_short.ogg');
        audio.play();
      } catch(e) {}
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, timeLeft]);

  const toggleTimer = () => setIsActive(!isActive);

  const resetTimer = (newMode: 'Focus' | 'Break') => {
    setIsActive(false);
    setMode(newMode);
    setTimeLeft(newMode === 'Focus' ? 25 * 60 : 5 * 60);
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <div className="glass-panel rounded-xl p-3 mb-6 border border-slate-700/50 flex flex-col justify-between">
      <div className="flex justify-between items-center mb-2">
        <h3 className="font-bold text-sm flex items-center gap-2">
          <span>⏱️</span> Focus Session
        </h3>
        <div className="flex gap-2">
          <button 
            onClick={() => resetTimer('Focus')}
            className={`px-2 py-0.5 rounded text-xs font-medium transition-colors ${mode === 'Focus' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
          >
            25m
          </button>
          <button 
            onClick={() => resetTimer('Break')}
            className={`px-2 py-0.5 rounded text-xs font-medium transition-colors ${mode === 'Break' ? 'bg-green-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
          >
            5m
          </button>
        </div>
      </div>
      
      <div className="flex items-center justify-between">
        <div className="text-3xl font-black font-mono tracking-wider text-slate-100 drop-shadow-[0_0_10px_rgba(255,255,255,0.2)]">
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </div>
        
        <button 
          onClick={toggleTimer}
          className={`px-4 py-1.5 rounded-lg font-bold text-sm transition-all ${isActive ? 'bg-slate-700 text-slate-200 hover:bg-slate-600' : 'bg-white text-slate-900 hover:bg-slate-200 shadow-[0_0_15px_rgba(255,255,255,0.2)]'}`}
        >
          {isActive ? 'PAUSE' : 'START'}
        </button>
      </div>
    </div>
  );
}
