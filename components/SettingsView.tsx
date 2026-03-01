import React, { useState } from 'react';
import { Save, Bell, Shield, Server, Key, Users, RefreshCw, Check, AlertTriangle } from 'lucide-react';

const SettingsView: React.FC = () => {
  const [apiKey, setApiKey] = useState('**********************');
  const [threshold, setThreshold] = useState(75);
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [slackNotifs, setSlackNotifs] = useState(true);
  const [siemForwarding, setSiemForwarding] = useState(true);
  const [autoBlock, setAutoBlock] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-10 animate-fade-in">
       {/* Header */}
       <div className="flex justify-between items-end border-b border-slate-700 pb-4">
         <div>
           <h2 className="text-2xl font-bold text-white">System Configuration</h2>
           <p className="text-slate-400">Manage detection engines, notifications, and access control.</p>
         </div>
         <button 
           onClick={handleSave}
           className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors font-medium ${saved ? 'bg-green-600 text-white' : 'bg-blue-600 hover:bg-blue-500 text-white'}`}
         >
           {saved ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
           {saved ? 'Changes Saved' : 'Save Changes'}
         </button>
       </div>

       {/* General Settings */}
       <div className="grid gap-6">
         {/* API Configuration */}
         <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-lg">
           <div className="flex items-center gap-3 mb-6">
             <div className="p-2 bg-purple-500/20 rounded-lg">
                <Key className="text-purple-400 h-6 w-6" />
             </div>
             <div>
                 <h3 className="text-lg font-semibold text-white">API Integrations</h3>
                 <p className="text-xs text-slate-400">Connect external services for analysis and logging.</p>
             </div>
           </div>
           <div className="space-y-4">
             <div>
               <label className="block text-sm font-medium text-slate-300 mb-1">Gemini API Key</label>
               <div className="flex gap-2">
                 <input 
                   type="password" 
                   value={apiKey} 
                   onChange={(e) => setApiKey(e.target.value)}
                   className="flex-1 bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-slate-200 focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm"
                 />
                 <button className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-white text-sm font-medium transition">Update</button>
               </div>
               <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
                 <Check className="h-3 w-3 text-green-500" /> Key is active and valid.
               </p>
             </div>
           </div>
         </div>

         {/* Detection Engine */}
         <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-lg">
           <div className="flex items-center gap-3 mb-6">
             <div className="p-2 bg-red-500/20 rounded-lg">
                <Shield className="text-red-400 h-6 w-6" />
             </div>
             <div>
                 <h3 className="text-lg font-semibold text-white">Detection Engine</h3>
                 <p className="text-xs text-slate-400">Fine-tune ML sensitivity and automated responses.</p>
             </div>
           </div>
           
           <div className="space-y-8">
             <div>
               <div className="flex justify-between mb-4">
                 <div>
                    <label className="text-sm font-medium text-slate-200">Anomaly Score Threshold</label>
                    <p className="text-xs text-slate-500 mt-1">Minimum confidence score required to trigger a High/Critical alert.</p>
                 </div>
                 <span className="text-2xl font-bold text-blue-400">{threshold}%</span>
               </div>
               <input 
                 type="range" 
                 min="0" 
                 max="100" 
                 value={threshold} 
                 onChange={(e) => setThreshold(parseInt(e.target.value))}
                 className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
               />
               <div className="flex justify-between text-xs text-slate-500 mt-2">
                   <span>More False Positives</span>
                   <span>Balanced</span>
                   <span>Strict</span>
               </div>
             </div>

             <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700 flex items-start gap-4">
               <div className="mt-1">
                 <AlertTriangle className="h-5 w-5 text-amber-500" />
               </div>
               <div className="flex-1">
                 <div className="flex items-center justify-between mb-1">
                    <span className="text-slate-200 font-medium text-sm">Automated Blocking (IPS Mode)</span>
                    <button 
                        onClick={() => setAutoBlock(!autoBlock)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${autoBlock ? 'bg-green-500' : 'bg-slate-600'}`}
                    >
                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${autoBlock ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                 </div>
                 <p className="text-xs text-slate-500">
                    When enabled, the system will automatically inject firewall rules to block IPs associated with Critical alerts (Score &gt; 90).
                 </p>
               </div>
             </div>
           </div>
         </div>

         {/* Notifications */}
         <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-lg">
           <div className="flex items-center gap-3 mb-6">
             <div className="p-2 bg-amber-500/20 rounded-lg">
                <Bell className="text-amber-400 h-6 w-6" />
             </div>
             <div>
                 <h3 className="text-lg font-semibold text-white">Notifications</h3>
                 <p className="text-xs text-slate-400">Configure alert channels and forwarding.</p>
             </div>
           </div>
           
           <div className="space-y-4 divide-y divide-slate-700">
              <div className="flex items-center justify-between py-2">
                <div>
                    <span className="block text-slate-300 text-sm font-medium">Email Alerts (SOC Team)</span>
                    <span className="text-xs text-slate-500">Daily digests and immediate critical alerts.</span>
                </div>
                <input type="checkbox" checked={emailNotifs} onChange={() => setEmailNotifs(!emailNotifs)} className="accent-blue-500 h-5 w-5 bg-slate-700 border-slate-600 rounded" />
              </div>
              <div className="flex items-center justify-between py-2 pt-4">
                <div>
                    <span className="block text-slate-300 text-sm font-medium">Slack Webhook</span>
                    <span className="text-xs text-slate-500">Real-time notifications to #security-ops.</span>
                </div>
                <input type="checkbox" checked={slackNotifs} onChange={() => setSlackNotifs(!slackNotifs)} className="accent-blue-500 h-5 w-5 bg-slate-700 border-slate-600 rounded" />
              </div>
              <div className="flex items-center justify-between py-2 pt-4">
                <div>
                    <span className="block text-slate-300 text-sm font-medium">SIEM Forwarding (Splunk)</span>
                    <span className="text-xs text-slate-500">Forward JSON logs via Syslog/TCP 514.</span>
                </div>
                <input type="checkbox" checked={siemForwarding} onChange={() => setSiemForwarding(!siemForwarding)} className="accent-blue-500 h-5 w-5 bg-slate-700 border-slate-600 rounded" />
              </div>
           </div>
         </div>

         {/* System Maintenance */}
         <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-lg">
            <div className="flex items-center gap-3 mb-6">
             <div className="p-2 bg-blue-500/20 rounded-lg">
                <Server className="text-blue-400 h-6 w-6" />
             </div>
             <div>
                 <h3 className="text-lg font-semibold text-white">System Maintenance</h3>
                 <p className="text-xs text-slate-400">Manage local cache and user access.</p>
             </div>
           </div>
           
           <div className="flex gap-4">
             <button className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-slate-200 text-sm transition font-medium">
               <RefreshCw className="h-4 w-4" /> Clear Local Cache
             </button>
             <button className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-slate-200 text-sm transition font-medium">
               <Users className="h-4 w-4" /> Manage Access Control
             </button>
           </div>
         </div>
       </div>
    </div>
  );
};

export default SettingsView;