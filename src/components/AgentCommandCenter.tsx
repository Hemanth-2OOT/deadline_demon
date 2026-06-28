import { useState, useRef, useEffect } from 'react';
import { useAppStore, ChatMessage } from '@/lib/store';
import { runAgents } from '@/lib/agents/orchestrator';
import { Mic, MicOff, Send, Calendar } from 'lucide-react';
import PanicButton from './PanicButton';

export default function AgentCommandCenter() {
  const messages = useAppStore(state => state.messages);
  const addMessage = useAppStore(state => state.addMessage);
  const tasks = useAppStore(state => state.tasks);
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{msg: string, type: 'error' | 'success'} | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Speech recognition instance
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Auto-resume sync after OAuth redirect
  useEffect(() => {
    const pendingSync = localStorage.getItem('pending_calendar_sync');
    if (pendingSync) {
      const schedule = JSON.parse(pendingSync);
      localStorage.removeItem('pending_calendar_sync');
      
      const autoSync = async () => {
        setToast(null);
        try {
          const res = await fetch('/api/calendar/sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ events: schedule })
          });
          const data = await res.json();
          if (data.conflict) {
            setToast({ msg: 'Calendar conflict detected. Reschedule recommended.', type: 'error' });
          } else if (data.success) {
            setToast({ msg: 'Successfully synced to Google Calendar!', type: 'success' });
          } else {
            setToast({ msg: 'Failed to auto-sync to calendar.', type: 'error' });
          }
        } catch (e) {
          setToast({ msg: 'Error auto-syncing to calendar.', type: 'error' });
        }
        setTimeout(() => setToast(null), 3000);
      };
      
      autoSync();
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = true;

        recognitionRef.current.onresult = (event: any) => {
          let currentTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            currentTranscript += event.results[i][0].transcript;
          }
          setInput(currentTranscript);
        };

        recognitionRef.current.onend = () => {
          setIsListening(false);
        };
      }
    }
  }, []);

  const toggleListen = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      setInput(''); 
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    }

    const userMessage = input;
    setInput('');
    addMessage({ role: 'user', content: userMessage });

    const response = await runAgents('USER_MESSAGE', { 
      allTasks: tasks, 
      userMessage 
    });

    if (response) {
      addMessage({
        role: response.role,
        agentName: response.agentName,
        content: response.content,
        schedule: response.schedule
      });
    }
  };

  const syncToCalendar = async (msg: ChatMessage) => {
    if (!msg.schedule) return;
    setSyncingId(msg.id);
    setToast(null);
    try {
      const res = await fetch('/api/calendar/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ events: msg.schedule })
      });
      
      if (res.status === 401) {
        // Save to localStorage before redirecting to allow auto-resume
        localStorage.setItem('pending_calendar_sync', JSON.stringify(msg.schedule));
        window.location.href = '/api/auth/google/login';
        return;
      }

      const data = await res.json();
      
      if (data.conflict) {
        setToast({ msg: 'Calendar conflict detected. Reschedule recommended.', type: 'error' });
      } else if (data.success) {
        setToast({ msg: 'Successfully synced to Google Calendar!', type: 'success' });
      } else {
        setToast({ msg: 'Failed to sync to calendar.', type: 'error' });
      }
    } catch (e) {
      setToast({ msg: 'Error syncing to calendar.', type: 'error' });
    }
    setSyncingId(null);
    
    // Clear toast after 3s
    setTimeout(() => setToast(null), 3000);
  };

  const getAgentColor = (name?: string) => {
    switch (name) {
      case 'Planner': return 'text-blue-400';
      case 'Risk': return 'text-yellow-500';
      case 'Recovery': return 'text-red-500';
      default: return 'text-gray-400';
    }
  };

  return (
    <div className="flex flex-col h-full glass-panel border border-slate-700/50 rounded-xl overflow-hidden shadow-2xl relative">
      {toast && (
        <div className={`absolute top-14 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded shadow-lg text-sm font-bold ${toast.type === 'error' ? 'bg-red-500 text-white' : 'bg-green-500 text-white'}`}>
          {toast.msg}
        </div>
      )}
      
      <div className="p-3 border-b border-slate-700/50 bg-slate-900/50 flex justify-between items-center">
        <h2 className="text-sm font-bold flex items-center gap-2">
          <span>🧠</span> Agent Command Center
        </h2>
        <div className="flex items-center gap-4">
          <div className="hidden md:flex gap-2 text-xs font-mono">
            <span className="text-blue-400">Planner</span>
            <span className="text-yellow-500">Risk</span>
            <span className="text-red-500">Recovery</span>
          </div>
          <PanicButton />
        </div>
      </div>
      
      <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-4">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
            <div className={`max-w-[85%] rounded-2xl p-3 ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-slate-800 text-slate-200 border border-slate-700 rounded-bl-none'}`}>
              {msg.role === 'agent' && (
                <div className={`text-xs font-bold mb-1 ${getAgentColor(msg.agentName)}`}>
                  [{msg.agentName} Agent]
                </div>
              )}
              <div className="text-sm whitespace-pre-wrap">{msg.content}</div>
              
              {msg.schedule && msg.schedule.length > 0 && (
                <div className="mt-3 pt-3 border-t border-slate-600">
                  <p className="text-xs font-bold mb-2 text-slate-400">Proposed Schedule:</p>
                  <ul className="text-xs mb-3 space-y-1 bg-slate-900 p-2 rounded">
                    {msg.schedule.map((evt, idx) => (
                      <li key={idx}>• {evt.title} ({new Date(evt.start).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})})</li>
                    ))}
                  </ul>
                  <button
                    onClick={() => syncToCalendar(msg)}
                    disabled={syncingId === msg.id}
                    className="flex items-center justify-center gap-2 w-full py-2 px-3 bg-white hover:bg-slate-200 text-slate-900 text-xs font-bold rounded shadow transition disabled:opacity-50"
                  >
                    <Calendar size={14} />
                    {syncingId === msg.id ? 'Syncing...' : 'Sync to Google Calendar'}
                  </button>
                </div>
              )}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-3 border-t border-slate-700/50 bg-slate-900/50">
        <form onSubmit={handleSend} className="flex gap-2 items-center relative">
          <button 
            type="button" 
            onClick={toggleListen}
            className={`p-2 rounded-full transition-colors ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}
            title="Use Voice Input"
          >
            {isListening ? <MicOff size={18} /> : <Mic size={18} />}
          </button>
          
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isListening ? "Listening..." : "Ask your agents..."}
            className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          
          <button 
            type="submit" 
            disabled={!input.trim()}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:text-slate-500 text-white rounded-lg p-2 font-medium transition flex items-center justify-center"
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
}
