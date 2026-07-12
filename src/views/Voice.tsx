import React, { useState } from 'react';
import { Mic, Radio, Square, Sparkles, Volume2 } from 'lucide-react';

export default function VoiceAssistant() {
  const [isListening, setIsListening] = useState(false);

  return (
    <div className="flex flex-col h-screen max-w-4xl mx-auto w-full bg-slate-950 text-slate-200 border-x border-slate-900 items-center justify-center p-8">
      <div className={`w-28 h-28 ${
        isListening ? 'bg-indigo-600/25 ring-8 ring-indigo-500/10' : 'bg-slate-900 border border-slate-800'
      } rounded-full flex items-center justify-center mb-8 relative transition-all duration-500`}>
        {isListening && (
          <div className="absolute inset-0 bg-indigo-500/20 rounded-full animate-ping"></div>
        )}
        <Mic className={`w-10 h-10 ${isListening ? 'text-indigo-400' : 'text-slate-400'} relative z-10`} />
      </div>
      
      <h2 className="text-xl font-bold tracking-tight text-white mb-2 uppercase flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-indigo-400" />
        Live Voice Operator
      </h2>
      <p className="text-slate-400 text-xs mb-12 text-center max-w-sm leading-relaxed">
        Speak naturally to your AI agent. Speak command strings like "Setup project calendar" to decompose and trigger sequential plans instantly.
      </p>

      {isListening && (
        <div className="flex gap-1.5 justify-center mb-8 h-10 items-center">
          {[1, 2, 3, 4, 5, 4, 3, 2, 1].map((h, i) => (
            <div 
              key={i} 
              className="w-1 bg-indigo-500 rounded-full animate-pulse" 
              style={{ 
                height: `${h * 6}px`, 
                animationDelay: `${i * 0.1}s`,
                animationDuration: '0.8s'
              }}
            ></div>
          ))}
        </div>
      )}

      <div className="flex gap-4">
        {!isListening ? (
          <button 
            onClick={() => setIsListening(true)}
            className="flex items-center gap-2.5 bg-indigo-600 text-white px-8 py-3.5 rounded-full font-bold text-xs uppercase tracking-wider hover:bg-indigo-700 shadow-lg shadow-indigo-500/20 transition-all cursor-pointer"
          >
            <Radio className="w-4 h-4" />
            Start Listening
          </button>
        ) : (
          <button 
            onClick={() => setIsListening(false)}
            className="flex items-center gap-2.5 bg-slate-800 border border-slate-700 text-slate-300 px-8 py-3.5 rounded-full font-bold text-xs uppercase tracking-wider hover:bg-slate-700 transition-all cursor-pointer"
          >
            <Square className="w-4 h-4" />
            Stop Listening
          </button>
        )}
      </div>
    </div>
  );
}
