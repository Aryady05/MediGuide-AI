import React, { useState } from 'react';
import { DoctorReport } from '../types';
import { FileText, AlertCircle, CheckCircle2, Activity, Copy, Printer, Check } from 'lucide-react';
import { motion } from 'motion/react';

interface Props {
  report: DoctorReport;
}

export const ReportView: React.FC<Props> = ({ report }) => {
  const [copied, setCopied] = useState(false);

  const getRiskColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      case 'high': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default: return 'text-green-600 bg-green-50 border-green-200';
    }
  };

  const handleCopy = () => {
    const text = `
CLINICAL INTAKE SUMMARY
Risk Level: ${report.riskLevel.toUpperCase()}
Generated: ${new Date(report.createdAt).toLocaleString()}

SUMMARY:
${report.summary}

SYMPTOMS:
${report.symptoms.map(s => `- ${s}`).join('\n')}

RECOMMENDATIONS:
${report.recommendations.map(r => `- ${r}`).join('\n')}
    `.trim();
    
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden max-w-4xl mx-auto print:shadow-none print:border-none"
    >
      <div className="bg-slate-900 p-6 text-white flex justify-between items-center print:bg-white print:text-slate-900 print:border-b print:border-slate-200">
        <div className="flex items-center gap-3">
          <FileText className="w-6 h-6 text-emerald-400 print:text-emerald-600" />
          <h2 className="text-xl font-semibold tracking-tight">Clinical Intake Summary</h2>
        </div>
        <div className="flex items-center gap-3 print:hidden">
          <button 
            onClick={handleCopy}
            className="p-2 hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-2 text-sm font-medium"
            title="Copy to clipboard"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button 
            onClick={handlePrint}
            className="p-2 hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-2 text-sm font-medium"
            title="Print report"
          >
            <Printer className="w-4 h-4" />
            Print
          </button>
          <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${getRiskColor(report.riskLevel)}`}>
            Risk: {report.riskLevel}
          </div>
        </div>
        <div className={`hidden print:block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${getRiskColor(report.riskLevel)}`}>
          Risk: {report.riskLevel}
        </div>
      </div>

      <div className="p-8 space-y-8">
        <section>
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
            <Activity className="w-4 h-4" /> Summary of Findings
          </h3>
          <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
            {report.summary}
          </p>
        </section>

        <div className="grid md:grid-cols-2 gap-8">
          <section>
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
              <AlertCircle className="w-4 h-4" /> Reported Symptoms
            </h3>
            <ul className="space-y-2">
              {report.symptoms.map((s, i) => (
                <li key={i} className="flex items-center gap-2 text-slate-600">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                  {s}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> Recommendations
            </h3>
            <ul className="space-y-2">
              {report.recommendations.map((r, i) => (
                <li key={i} className="flex items-center gap-2 text-slate-600">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  {r}
                </li>
              ))}
            </ul>
          </section>
        </div>

        {report.medicalContext && report.medicalContext.length > 0 && (
          <section className="bg-slate-50 p-6 rounded-xl border border-slate-100">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
              <FileText className="w-4 h-4" /> Referenced Medical Guidelines (RAG)
            </h3>
            <div className="space-y-4">
              {report.medicalContext.map((ctx, i) => (
                <div key={i} className="text-sm">
                  <span className="font-bold text-slate-700 block mb-1">{ctx.source}</span>
                  <p className="text-slate-600 italic">"{ctx.content}"</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="pt-6 border-t border-slate-100 flex justify-between items-center text-xs text-slate-400">
          <span>Report ID: {report.id}</span>
          <span>Generated: {new Date(report.createdAt).toLocaleString()}</span>
        </div>
      </div>
    </motion.div>
  );
};
