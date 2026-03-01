import React, { useState } from 'react';
import { Alert, Severity, AlertStatus } from '../types';
import { analyzeAlertWithAI } from '../services/geminiService';
import { AlertTriangle, CheckCircle, XCircle, BrainCircuit, Loader2 } from 'lucide-react';

interface AlertsViewProps {
  alerts: Alert[];
  onUpdateStatus: (id: number, status: AlertStatus) => void;
}

const AlertsView: React.FC<AlertsViewProps> = ({ alerts, onUpdateStatus }) => {
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async (alert: Alert) => {
    setSelectedAlert(alert);
    setLoading(true);
    setAiAnalysis('');
    const result = await analyzeAlertWithAI(alert);
    setAiAnalysis(result);
    setLoading(false);
  };

  const getSeverityColor = (sev: Severity) => {
    switch (sev) {
      case Severity.CRITICAL: return 'text-red-500 bg-red-500/10 border-red-500/20';
      case Severity.HIGH: return 'text-orange-500 bg-orange-500/10 border-orange-500/20';
      case Severity.MEDIUM: return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
      default: return 'text-blue-500 bg-blue-500/10 border-blue-500/20';
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-140px)]">
      {/* Alert List */}
      <div className="flex-1 bg-slate-800 border border-slate-700 rounded-xl shadow-lg overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-700">
          <h2 className="text-xl font-bold text-white">Correlated Security Alerts</h2>
        </div>
        <div className="overflow-auto flex-1 p-4 space-y-3">
          {alerts.map(alert => (
            <div 
              key={alert.alert_id}
              onClick={() => setSelectedAlert(alert)}
              className={`p-4 rounded-lg border cursor-pointer transition-all duration-200 ${
                selectedAlert?.alert_id === alert.alert_id 
                  ? 'bg-slate-700 border-blue-500 ring-1 ring-blue-500' 
                  : 'bg-slate-750 border-slate-700 hover:bg-slate-700'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-xs font-bold border ${getSeverityColor(alert.severity)}`}>
                    {alert.severity.toUpperCase()}
                  </span>
                  <span className="text-slate-400 text-xs">{new Date(alert.last_seen).toLocaleString()}</span>
                </div>
                <div className="flex gap-2">
                   {alert.status === AlertStatus.NEW && (
                     <span className="flex h-2 w-2 rounded-full bg-blue-500"></span>
                   )}
                </div>
              </div>
              <h3 className="text-white font-medium mb-1">{alert.reason_summary}</h3>
              <div className="flex justify-between items-center text-sm text-slate-400">
                <span>Src: <span className="text-slate-200">{alert.host_ip}</span></span>
                <span>Dst: <span className="text-red-300">{alert.destination_ip}</span></span>
              </div>
              <div className="mt-2 flex items-center justify-between">
                 <div className="text-xs text-slate-500">ML Score: {alert.ml_score} | Rule Score: {alert.rule_score}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Alert Details & AI Analysis */}
      <div className="w-full lg:w-[500px] bg-slate-800 border border-slate-700 rounded-xl shadow-lg flex flex-col">
        {selectedAlert ? (
          <div className="flex flex-col h-full">
            <div className="p-6 border-b border-slate-700">
              <div className="flex justify-between items-start">
                <h2 className="text-xl font-bold text-white mb-1">Alert #{selectedAlert.alert_id}</h2>
                <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getSeverityColor(selectedAlert.severity)}`}>
                  {selectedAlert.severity}
                </span>
              </div>
              <p className="text-slate-400">{selectedAlert.reason_summary}</p>
            </div>

            <div className="p-6 flex-1 overflow-auto">
              {/* Actions */}
              <div className="flex gap-3 mb-6">
                <button 
                  onClick={() => handleAnalyze(selectedAlert)}
                  disabled={loading}
                  className="flex-1 bg-purple-600 hover:bg-purple-500 text-white py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition disabled:opacity-50"
                >
                   {loading ? <Loader2 className="animate-spin h-4 w-4" /> : <BrainCircuit className="h-4 w-4" />}
                   Analyze with Gemini
                </button>
                <button 
                  onClick={() => onUpdateStatus(selectedAlert.alert_id, AlertStatus.RESOLVED)}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition"
                >
                  <CheckCircle className="h-4 w-4" /> Verify
                </button>
                <button 
                  onClick={() => onUpdateStatus(selectedAlert.alert_id, AlertStatus.FALSE_POSITIVE)}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition"
                >
                  <XCircle className="h-4 w-4" /> Dismiss
                </button>
              </div>

              {/* Technical Details */}
              <div className="bg-slate-900/50 rounded-lg p-4 mb-6 space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-slate-500">Source Host</span> <span className="text-slate-200 font-mono">{selectedAlert.host_ip}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Subnet</span> <span className="text-slate-200 font-mono">{selectedAlert.subnet_id}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Destination</span> <span className="text-red-300 font-mono">{selectedAlert.destination_ip} ({selectedAlert.destination_country})</span></div>
                <div className="flex justify-between"><span className="text-slate-500">First Seen</span> <span className="text-slate-200">{new Date(selectedAlert.first_seen).toLocaleTimeString()}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Detection Score</span> <span className="text-orange-400 font-bold">{selectedAlert.combined_score.toFixed(1)}</span></div>
              </div>

              {/* AI Analysis Result */}
              {aiAnalysis && (
                <div className="bg-purple-900/20 border border-purple-500/30 rounded-lg p-4 animate-fade-in">
                  <h3 className="text-purple-300 font-medium mb-2 flex items-center gap-2">
                    <BrainCircuit className="h-4 w-4" /> Gemini Analysis
                  </h3>
                  <div className="text-slate-300 text-sm whitespace-pre-wrap leading-relaxed">
                    {aiAnalysis}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="h-full flex items-center justify-center text-slate-500 p-6 text-center">
            <div>
              <AlertTriangle className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Select an alert to view details and perform AI analysis.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AlertsView;