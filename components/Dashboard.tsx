import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ShieldAlert, Activity, Radio, Server, AlertTriangle } from 'lucide-react';
import { ChartData, Alert, Severity } from '../types';

interface DashboardProps {
  chartData: ChartData[];
  alerts: Alert[];
}

const StatCard: React.FC<{ title: string; value: string; icon: React.ReactNode; color: string; trend?: string }> = ({ title, value, icon, color, trend }) => (
  <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-lg">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-slate-400 text-sm font-medium uppercase tracking-wider">{title}</p>
        <h3 className="text-3xl font-bold text-white mt-2">{value}</h3>
        {trend && <p className="text-xs text-emerald-400 mt-1">{trend}</p>}
      </div>
      <div className={`p-3 rounded-full bg-opacity-20 ${color}`}>
        {icon}
      </div>
    </div>
  </div>
);

const Dashboard: React.FC<DashboardProps> = ({ chartData, alerts }) => {
  const criticalCount = alerts.filter(a => a.severity === Severity.CRITICAL).length;
  const highCount = alerts.filter(a => a.severity === Severity.HIGH).length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Flows (24h)" 
          value="4.2M" 
          icon={<Activity className="text-blue-400 h-8 w-8" />} 
          color="bg-blue-500"
          trend="+12% vs yesterday"
        />
        <StatCard 
          title="Critical Threats" 
          value={criticalCount.toString()} 
          icon={<ShieldAlert className="text-red-500 h-8 w-8" />} 
          color="bg-red-500"
          trend="Requires immediate attention"
        />
        <StatCard 
          title="Darknet Scans" 
          value="142" 
          icon={<Radio className="text-purple-400 h-8 w-8" />} 
          color="bg-purple-500"
        />
        <StatCard 
          title="Infected Hosts" 
          value="8" 
          icon={<Server className="text-amber-400 h-8 w-8" />} 
          color="bg-amber-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-lg">
          <h3 className="text-xl font-semibold text-white mb-6">Malicious Traffic Volume</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorMalicious" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorBenign" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="time" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f1f5f9' }}
                  itemStyle={{ color: '#e2e8f0' }}
                />
                <Area type="monotone" dataKey="benign" stackId="1" stroke="#3b82f6" fill="url(#colorBenign)" name="Normal Traffic" />
                <Area type="monotone" dataKey="malicious" stackId="1" stroke="#ef4444" fill="url(#colorMalicious)" name="Malicious Traffic" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Threats Widget */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-lg">
          <h3 className="text-xl font-semibold text-white mb-4">Top Active Threats</h3>
          <div className="space-y-4">
            {alerts.slice(0, 5).map(alert => (
              <div key={alert.alert_id} className="flex items-center p-3 bg-slate-700/50 rounded-lg border border-slate-700">
                <AlertTriangle className={`h-5 w-5 mr-3 ${alert.severity === Severity.CRITICAL ? 'text-red-500' : 'text-amber-500'}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{alert.reason_summary}</p>
                  <p className="text-xs text-slate-400 truncate">Host: {alert.host_ip}</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-red-400">{alert.ml_score}% Risk</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;