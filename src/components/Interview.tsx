import React, { useState, useRef, useEffect } from 'react';
import { Message } from '../types';
import { Send, User, Bot, Loader2, ClipboardCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';

interface Props {
  messages: Message[];
  onSendMessage: (content: string) => void;
  isLoading: boolean;
  onComplete: () => void;
  isEmergency?: boolean;
}

const STAGES = [
  { id: 'complaint', label: 'Chief Complaint' },
  { id: 'hpi', label: 'History (HPI)' },
  { id: 'associated', label: 'Associated Symptoms' },
  { id: 'history', label: 'Relevant History' },
  { id: 'wrapup', label: 'Wrap-up' }
];

export const Interview: React.FC<Props> = ({ messages, onSendMessage, isLoading, onComplete, isEmergency }) => {
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  // Simple heuristic to estimate current stage based on message count
  // In a real app, the LLM would explicitly signal the stage
  const currentStageIndex = Math.min(
    Math.floor(messages.filter(m => m.role === 'assistant').length / 2),
    STAGES.length - 1
  );

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input);
      setInput('');
    }
  };

  return (
    <div className="flex flex-col h-[700px] bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
      {/* Progress Bar */}
      <div className="bg-slate-50 border-b border-slate-200 px-6 py-4">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-sm font-bold text-slate-700">Interview Progress</span>
          </div>
          <button 
            onClick={onComplete}
            className="flex items-center gap-2 text-xs font-bold text-emerald-600 hover:text-emerald-700 transition-colors bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-100"
          >
            <ClipboardCheck className="w-4 h-4" />
            Complete & Generate Report
          </button>
        </div>
        <div className="flex gap-2">
          {STAGES.map((stage, i) => (
            <div key={stage.id} className="flex-1 space-y-2">
              <div className={`h-1.5 rounded-full transition-all duration-500 ${
                i <= currentStageIndex ? 'bg-emerald-500' : 'bg-slate-200'
              }`} />
              <span className={`text-[10px] font-bold uppercase tracking-wider block text-center ${
                i === currentStageIndex ? 'text-emerald-600' : 'text-slate-400'
              }`}>
                {stage.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/30">
        <AnimatePresence initial={false}>
          {messages.map((m) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex gap-3 max-w-[80%] ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  m.role === 'user' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-600'
                }`}>
                  {m.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                </div>
                <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                  m.role === 'user' 
                    ? 'bg-emerald-600 text-white rounded-tr-none' 
                    : 'bg-slate-100 text-slate-700 rounded-tl-none'
                }`}>
                  <ReactMarkdown>{m.content}</ReactMarkdown>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-slate-100 p-4 rounded-2xl rounded-tl-none flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
              <span className="text-xs text-slate-400 font-medium">MediGuide is thinking...</span>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="p-4 border-t border-slate-100 bg-slate-50">
        <div className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isEmergency ? "Emergency protocol active. Please call 911." : "Describe your symptoms or answer the question..."}
            className="w-full bg-white border border-slate-200 rounded-xl py-3 pl-4 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
            disabled={isLoading || isEmergency}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim() || isEmergency}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};
