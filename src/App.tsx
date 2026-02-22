import React, { useState, useEffect } from 'react';
import { Message, InterviewSession, DoctorReport } from './types';
import { Interview } from './components/Interview';
import { ReportView } from './components/ReportView';
import { SafetyBanner, DoctorInfoBanner } from './components/SafetyBanner';
import { geminiService } from './services/geminiService';
import { checkEmergency } from './services/safetyService';
import { Stethoscope, PlusCircle, History, ChevronRight, AlertCircle, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [session, setSession] = useState<InterviewSession | null>(null);
  const [report, setReport] = useState<DoctorReport | null>(null);
  const [reports, setReports] = useState<DoctorReport[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [view, setView] = useState<'landing' | 'interview' | 'report' | 'history'>('landing');
  const [isEmergency, setIsEmergency] = useState(false);

  const fetchReports = async () => {
    try {
      const res = await fetch('/api/reports');
      if (res.ok) {
        const data = await res.ok ? await res.json() : [];
        setReports(data);
      }
    } catch (e) {
      console.error("Failed to fetch reports", e);
    }
  };

  useEffect(() => {
    if (view === 'history') {
      fetchReports();
    }
  }, [view]);

  const startNewSession = () => {
    setIsEmergency(false);
    const newSession: InterviewSession = {
      id: Math.random().toString(36).substring(7),
      messages: [
        {
          id: '1',
          role: 'assistant',
          content: "Hello, I'm MediGuide AI. I'm here to help gather information for your doctor. How are you feeling today? Please describe your main concern.",
          timestamp: Date.now()
        }
      ],
      status: 'active',
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    setSession(newSession);
    setView('interview');
    saveSession(newSession);
  };

  const saveSession = async (s: InterviewSession) => {
    try {
      await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: s.id, data: s, status: s.status })
      });
    } catch (e) {
      console.error("Failed to save session", e);
    }
  };

  const handleSendMessage = async (content: string) => {
    if (!session) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: Date.now()
    };

    const updatedMessages = [...session.messages, userMsg];
    const updatedSession = { ...session, messages: updatedMessages, updatedAt: Date.now() };
    setSession(updatedSession);

    // Client-side safety check
    if (checkEmergency(content)) {
      setIsEmergency(true);
      const emergencyMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "**EMERGENCY DETECTED. PLEASE CALL 911 OR YOUR LOCAL EMERGENCY SERVICES IMMEDIATELY.** \n\nI have detected symptoms that may require urgent medical attention. I am stopping this interview for your safety.",
        timestamp: Date.now()
      };
      const finalSession = { ...updatedSession, messages: [...updatedMessages, emergencyMsg], status: 'completed' as const };
      setSession(finalSession);
      saveSession(finalSession);
      return;
    }

    setIsLoading(true);

    try {
      const aiResponse = await geminiService.generateResponse(updatedMessages);
      
      // Check for AI-triggered emergency
      if (aiResponse?.includes('[EMERGENCY_DETECTED]')) {
        setIsEmergency(true);
      }

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: aiResponse?.replace('[EMERGENCY_DETECTED]', '') || "I'm sorry, I couldn't process that. Could you please rephrase?",
        timestamp: Date.now()
      };

      const finalSession = { ...updatedSession, messages: [...updatedMessages, aiMsg] };
      setSession(finalSession);
      saveSession(finalSession);
    } catch (e) {
      console.error("Gemini Error:", e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleComplete = async () => {
    if (!session) return;
    setIsLoading(true);
    try {
      const reportData = await geminiService.generateReport(session.messages);
      const newReport: DoctorReport = {
        ...reportData,
        id: Math.random().toString(36).substring(7),
        sessionId: session.id,
        createdAt: Date.now()
      };
      
      setReport(newReport);
      setView('report');
      
      await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newReport)
      });
    } catch (e) {
      console.error("Report Generation Error:", e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div 
            className="flex items-center gap-2 cursor-pointer" 
            onClick={() => setView('landing')}
          >
            <div className="bg-emerald-600 p-1.5 rounded-lg">
              <Stethoscope className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">MediGuide <span className="text-emerald-600">AI</span></h1>
          </div>
          <nav className="flex items-center gap-6">
            <button className="text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors">How it works</button>
            <button className="text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors">Privacy</button>
            <button 
              onClick={startNewSession}
              className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-slate-800 transition-all shadow-sm flex items-center gap-2"
            >
              <PlusCircle className="w-4 h-4" /> New Intake
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <AnimatePresence mode="wait">
          {view === 'landing' && (
            <motion.div 
              key="landing"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-3xl mx-auto text-center space-y-8"
            >
              <div className="space-y-4">
                <h2 className="text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
                  Smarter Patient Intake, <br />
                  <span className="text-emerald-600">Better Clinical Outcomes.</span>
                </h2>
                <p className="text-xl text-slate-500 max-w-2xl mx-auto">
                  MediGuide AI conducts professional, guided interviews to help you prepare for your next doctor's visit.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 pt-8">
                <button 
                  onClick={startNewSession}
                  className="group bg-emerald-600 text-white p-8 rounded-2xl text-left hover:bg-emerald-700 transition-all shadow-lg hover:shadow-emerald-200/50"
                >
                  <PlusCircle className="w-8 h-8 mb-4" />
                  <h3 className="text-xl font-bold mb-2">Start New Intake</h3>
                  <p className="text-emerald-50/80 text-sm">Begin a guided interview about your current symptoms.</p>
                  <ChevronRight className="w-5 h-5 mt-4 opacity-0 group-hover:opacity-100 transition-all translate-x-0 group-hover:translate-x-2" />
                </button>
                <button 
                  onClick={() => setView('history')}
                  className="group bg-white border border-slate-200 p-8 rounded-2xl text-left hover:border-emerald-200 hover:bg-emerald-50/30 transition-all shadow-sm"
                >
                  <History className="w-8 h-8 mb-4 text-slate-400 group-hover:text-emerald-600" />
                  <h3 className="text-xl font-bold mb-2">History</h3>
                  <p className="text-slate-500 text-sm">Review your previous intake reports and summaries.</p>
                  <ChevronRight className="w-5 h-5 mt-4 opacity-0 group-hover:opacity-100 transition-all translate-x-0 group-hover:translate-x-2 text-emerald-600" />
                </button>
              </div>

              <div className="pt-12">
                <SafetyBanner isEmergency={isEmergency} />
              </div>
            </motion.div>
          )}

          {view === 'interview' && session && (
            <motion.div 
              key="interview"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-4xl mx-auto space-y-6"
            >
              {isEmergency && (
                <motion.div 
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-red-600 text-white p-6 rounded-2xl shadow-xl flex items-center gap-4 border-4 border-red-400 animate-pulse"
                >
                  <AlertCircle className="w-12 h-12 flex-shrink-0" />
                  <div>
                    <h3 className="text-2xl font-black uppercase tracking-tighter">Emergency Protocol Active</h3>
                    <p className="font-bold text-red-50">Please call emergency services (911) immediately. Do not wait for a response.</p>
                  </div>
                </motion.div>
              )}
              <SafetyBanner isEmergency={isEmergency} />
              <Interview 
                messages={session.messages} 
                onSendMessage={handleSendMessage} 
                isLoading={isLoading}
                onComplete={handleComplete}
                isEmergency={isEmergency}
              />
            </motion.div>
          )}

          {view === 'report' && report && (
            <motion.div 
              key="report"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <DoctorInfoBanner />
              <ReportView report={report} />
              <div className="flex justify-center pt-8">
                <button 
                  onClick={() => setView('landing')}
                  className="text-slate-500 font-medium hover:text-slate-900 transition-colors flex items-center gap-2"
                >
                  Return to Dashboard
                </button>
              </div>
            </motion.div>
          )}
          {view === 'history' && (
            <motion.div 
              key="history"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-4xl mx-auto space-y-6"
            >
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-3xl font-bold text-slate-900">Intake History</h2>
                <button 
                  onClick={() => setView('landing')}
                  className="text-sm font-medium text-slate-500 hover:text-slate-900"
                >
                  Back to Dashboard
                </button>
              </div>

              {reports.length === 0 ? (
                <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center">
                  <FileText className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                  <p className="text-slate-500">No reports found yet. Start a new intake to generate one.</p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {reports.map((r) => (
                    <div 
                      key={r.id}
                      onClick={() => { setReport(r); setView('report'); }}
                      className="bg-white p-6 rounded-xl border border-slate-200 hover:border-emerald-500 cursor-pointer transition-all flex justify-between items-center group"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          r.riskLevel === 'critical' ? 'bg-red-100 text-red-600' :
                          r.riskLevel === 'high' ? 'bg-orange-100 text-orange-600' :
                          'bg-emerald-100 text-emerald-600'
                        }`}>
                          <FileText className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 truncate max-w-md">{r.summary.split('\n')[0]}</h4>
                          <p className="text-xs text-slate-400">{new Date(r.createdAt).toLocaleString()}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
                          r.riskLevel === 'critical' ? 'bg-red-50 text-red-600 border border-red-100' :
                          r.riskLevel === 'high' ? 'bg-orange-50 text-orange-600 border border-orange-100' :
                          'bg-emerald-50 text-emerald-600 border border-emerald-100'
                        }`}>
                          {r.riskLevel}
                        </span>
                        <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-emerald-600 transition-colors" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="border-t border-slate-200 py-12 bg-white mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-slate-400 text-sm">
          <p>© 2026 MediGuide AI. All rights reserved.</p>
          <p className="mt-2">Designed for clinical support. Not a diagnostic tool.</p>
        </div>
      </footer>
    </div>
  );
}
