import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, Bot, User, Settings2, ShieldCheck, PlayCircle, Clock, 
  ChevronRight, AlertCircle, RefreshCw, Sparkles, AlertOctagon, Info
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { getAccessToken } from '../lib/firebase';

interface PlanningStep {
  id: string;
  name: string;
  service: string;
  status: 'pending' | 'running' | 'success' | 'failed' | 'retrying';
  reasoning: string;
  dependencies: string[];
  attempts: number;
  maxAttempts: number;
  durationMs: number;
  logs: string[];
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
  steps?: PlanningStep[];
}

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([
    { 
      role: 'assistant', 
      content: 'Hello! I am OmniAI, your multi-step task execution agent. Connect your accounts and give me complex instructions (e.g., "Set up a new project in Notion, create a corresponding GitHub repo, and add a placeholder task in Asana"). I will decompose the tasks, map dependencies, handle retries, and execute them safely.' 
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [maxRetries, setMaxRetries] = useState(3);
  const [retryInterval, setRetryInterval] = useState(2); // in seconds
  const [activeStepRunning, setActiveStepRunning] = useState<string | null>(null);

  const endOfMessagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const newMessages = [...messages, { role: 'user' as const, content: input }];
    setMessages(newMessages);
    setInput('');
    setIsTyping(true);

    try {
      const token = await getAccessToken();
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ messages: newMessages })
      });
      const data = await res.json();
      
      setMessages([
        ...newMessages, 
        { 
          role: 'assistant', 
          content: data.reply,
          steps: data.steps ? data.steps.map((s: any) => ({ ...s, maxAttempts: maxRetries })) : undefined
        }
      ]);
    } catch (e) {
      setMessages([...newMessages, { role: 'assistant', content: 'Error: Failed to communicate with the server planner.' }]);
    } finally {
      setIsTyping(false);
    }
  };

  const executePlanSequence = async (msgIdx: number) => {
    const targetMsg = messages[msgIdx];
    if (!targetMsg.steps) return;

    // Deep copy steps
    const stepsCopy = JSON.parse(JSON.stringify(targetMsg.steps)) as PlanningStep[];
    
    for (let i = 0; i < stepsCopy.length; i++) {
      const step = stepsCopy[i];
      setActiveStepRunning(step.id);

      // Mark running
      stepsCopy[i].status = 'running';
      updateMessageSteps(msgIdx, [...stepsCopy]);

      let success = false;
      let attempt = 1;
      let backoffDelay = retryInterval * 1000;

      while (attempt <= maxRetries && !success) {
        stepsCopy[i].attempts = attempt;
        stepsCopy[i].logs = [
          ...(stepsCopy[i].logs || []),
          `[Attempt ${attempt}/${maxRetries}] Initializing connection to ${step.service}...`
        ];
        updateMessageSteps(msgIdx, [...stepsCopy]);

        // Simulating processing delay
        await new Promise(resolve => setTimeout(resolve, 1200));

        // We randomly simulate a transient failure to demonstrate robust backoff & retries
        const isTransientFailure = attempt < maxRetries && Math.random() > 0.5;

        if (isTransientFailure) {
          stepsCopy[i].status = 'retrying';
          stepsCopy[i].logs.push(`⚠️ [Error] Transient network connection error (Status 503 Service Unavailable)`);
          stepsCopy[i].logs.push(`🔄 Exponential Backoff active: Waiting ${backoffDelay / 1000}s before next retry...`);
          updateMessageSteps(msgIdx, [...stepsCopy]);

          await new Promise(resolve => setTimeout(resolve, backoffDelay));
          backoffDelay *= 2; // double delay time
          attempt++;
        } else {
          success = true;
          stepsCopy[i].status = 'success';
          stepsCopy[i].durationMs = 800 + Math.floor(Math.random() * 400);
          stepsCopy[i].logs.push(`✅ [Success] Connected to ${step.service}. Task executed successfully in ${stepsCopy[i].durationMs}ms.`);
          updateMessageSteps(msgIdx, [...stepsCopy]);
        }
      }

      if (!success) {
        stepsCopy[i].status = 'failed';
        stepsCopy[i].logs.push(`🚨 [Fatal] Persistent task error. Workflow halted.`);
        updateMessageSteps(msgIdx, [...stepsCopy]);
        break;
      }
    }

    setActiveStepRunning(null);
  };

  const updateMessageSteps = (msgIdx: number, updatedSteps: PlanningStep[]) => {
    setMessages(prev => prev.map((m, idx) => idx === msgIdx ? { ...m, steps: updatedSteps } : m));
  };

  return (
    <div className="flex flex-col h-screen max-w-4xl mx-auto w-full bg-slate-950 text-slate-200 shadow-2xl border-x border-slate-900">
      <header className="px-6 py-4 border-b border-slate-900 flex justify-between items-center bg-slate-900/50 backdrop-blur z-10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
          <div>
            <h1 className="text-sm font-bold tracking-tight uppercase text-white">AI Planner & Command Center</h1>
            <p className="text-[10px] text-indigo-400 font-mono">Dynamic Multi-Step Graph Solver</p>
          </div>
        </div>
        
        {/* Real-time retry configure popover */}
        <div className="flex items-center gap-4 bg-slate-900 px-4 py-2 rounded-xl border border-slate-800">
          <div className="flex items-center gap-1.5">
            <Settings2 className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-[10px] font-bold text-slate-400 uppercase">Backoff Configuration</span>
          </div>
          <div className="h-4 w-px bg-slate-800"></div>
          <div className="flex items-center gap-2">
            <span className="text-[9px] text-slate-500 font-mono">RETRIES:</span>
            <select 
              value={maxRetries} 
              onChange={(e) => setMaxRetries(Number(e.target.value))}
              className="bg-slate-950 border border-slate-800 rounded px-1.5 py-0.5 text-[10px] font-mono text-indigo-400 focus:outline-none"
            >
              <option value={2}>2x</option>
              <option value={3}>3x</option>
              <option value={5}>5x</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[9px] text-slate-500 font-mono">DELAY:</span>
            <select 
              value={retryInterval} 
              onChange={(e) => setRetryInterval(Number(e.target.value))}
              className="bg-slate-950 border border-slate-800 rounded px-1.5 py-0.5 text-[10px] font-mono text-indigo-400 focus:outline-none"
            >
              <option value={1}>1s</option>
              <option value={2}>2s</option>
              <option value={4}>4s</option>
            </select>
          </div>
        </div>
      </header>

      <div className="flex-grow overflow-y-auto p-6 space-y-6">
        {messages.map((msg, idx) => (
          <div key={idx} className={`space-y-4`}>
            <div className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-lg bg-indigo-600/15 border border-indigo-500/20 flex items-center justify-center shrink-0 mt-1">
                  <Bot className="w-5 h-5 text-indigo-400" />
                </div>
              )}
              <div className={`max-w-[85%] rounded-2xl px-5 py-3 border ${
                msg.role === 'user' 
                  ? 'bg-indigo-600/10 text-white rounded-br-none border-indigo-500/20' 
                  : 'bg-slate-900/60 text-slate-200 rounded-bl-none border-slate-800/80'
              }`}>
                {msg.role === 'assistant' ? (
                  <div className="prose prose-sm prose-invert max-w-none text-xs leading-relaxed">
                     <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                ) : (
                  <p className="text-xs leading-relaxed">{msg.content}</p>
                )}
              </div>
              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0 mt-1">
                  <User className="w-5 h-5 text-slate-300" />
                </div>
              )}
            </div>

            {/* Displaying decomposed plan steps if present */}
            {msg.steps && (
              <div className="ml-12 mr-4 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
                <div className="flex justify-between items-center pb-3 border-b border-slate-800/80">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-400" />
                    <span className="text-[11px] font-bold text-white uppercase tracking-wider">AI Decomposed Execution Plan</span>
                  </div>
                  {!activeStepRunning && (
                    <button 
                      onClick={() => executePlanSequence(idx)}
                      className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer shadow-lg shadow-indigo-500/10"
                    >
                      <PlayCircle className="w-3.5 h-3.5" />
                      Execute Plan Sequence
                    </button>
                  )}
                </div>

                <div className="space-y-3">
                  {msg.steps.map((step, sIdx) => (
                    <div key={step.id} className="bg-slate-950/40 border border-slate-800/60 rounded-xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <span className="text-[10px] font-mono font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/25 px-1.5 py-0.5 rounded">
                            STEP {sIdx + 1}
                          </span>
                          <span className="text-xs font-bold text-white">{step.name}</span>
                          <span className="text-[9px] font-mono text-slate-500 uppercase">({step.service})</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {step.dependencies.length > 0 && (
                            <span className="text-[9px] font-mono text-slate-500 uppercase tracking-tight flex items-center gap-1 bg-slate-800/30 px-2 py-0.5 rounded">
                              <Info className="w-2.5 h-2.5" /> Depends on step {step.dependencies.join(', ')}
                            </span>
                          )}
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase font-mono ${
                            step.status === 'success' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                            step.status === 'running' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse' :
                            step.status === 'retrying' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                            step.status === 'failed' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-slate-800/50 text-slate-500'
                          }`}>
                            {step.status}
                          </span>
                        </div>
                      </div>

                      <p className="text-[11px] text-slate-400 leading-relaxed bg-slate-900/40 p-2.5 rounded-lg border border-slate-800/30">
                        <span className="text-[9px] font-bold text-indigo-400 block uppercase mb-0.5">Optimal Order Reasoning:</span>
                        {step.reasoning}
                      </p>

                      {step.logs && step.logs.length > 0 && (
                        <div className="bg-slate-950 border border-slate-800/50 rounded-lg p-2.5 font-mono text-[9px] text-slate-400 space-y-1">
                          {step.logs.map((log, lIdx) => (
                            <p key={lIdx} className="leading-normal">{log}</p>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
        {isTyping && (
          <div className="flex gap-4 justify-start">
             <div className="w-8 h-8 rounded-lg bg-indigo-600/15 border border-indigo-500/20 flex items-center justify-center shrink-0 mt-1">
                <Bot className="w-5 h-5 text-indigo-400" />
              </div>
              <div className="bg-slate-900/60 rounded-2xl rounded-bl-none px-5 py-4 flex items-center gap-1 border border-slate-800/80">
                <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
              </div>
          </div>
        )}
        <div ref={endOfMessagesRef} />
      </div>

      <div className="p-4 bg-slate-900/20 border-t border-slate-900 shrink-0">
        <form 
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
          className="relative flex items-center"
        >
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="E.g., Decompose setup: Notion project, create GitHub repository, add Asana task..."
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-6 pr-14 py-3.5 text-xs text-white focus:outline-none focus:border-indigo-500 transition-all placeholder:text-slate-500"
          />
          <button 
            type="submit"
            disabled={!input.trim() || isTyping}
            className="absolute right-2 p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:hover:bg-indigo-600 transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
