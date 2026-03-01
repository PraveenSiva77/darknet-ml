import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Activity, AlertOctagon, Settings, ShieldCheck, Bell, Info, Code, ChevronLeft, ChevronRight } from 'lucide-react';
import { generateFlows, generateAlerts, generateChartData } from './services/mockData';
import { Flow, Alert, AlertStatus, ChartData } from './types';
import Dashboard from './components/Dashboard';
import Monitor from './components/Monitor';
import AlertsView from './components/AlertsView';
import About from './components/About';
import SettingsView from './components/SettingsView';
import CodingGuide from './components/CodingGuide';

enum Tab {
  DASHBOARD = 'dashboard',
  MONITOR = 'monitor',
  ALERTS = 'alerts',
  SETTINGS = 'settings',
  ABOUT = 'about',
  CODING = 'coding'
}

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.DASHBOARD);
  const [flows, setFlows] = useState<Flow[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  useEffect(() => {
    // Initial data load
    setFlows(generateFlows(50));
    setAlerts(generateAlerts(15));
    setChartData(generateChartData());

    // Simulate real-time updates
    const interval = setInterval(() => {
        setFlows(prev => {
            const newFlows = generateFlows(1);
            return [...newFlows, ...prev.slice(0, 99)]; // Keep last 100
        });
        
        // Randomly add new alert occasionally
        if (Math.random() > 0.8) {
            setAlerts(prev => [...generateAlerts(1), ...prev]);
        }
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const handleUpdateAlertStatus = (id: number, status: AlertStatus) => {
    setAlerts(prev => prev.map(a => a.alert_id === id ? { ...a, status } : a));
  };

  const NavButton = ({ tab, icon, label }: { tab: Tab; icon: React.ReactNode; label: string }) => (
    <button
      onClick={() => setActiveTab(tab)}
      title={isSidebarCollapsed ? label : ''}
      className={`relative w-full flex items-center ${
        isSidebarCollapsed ? 'justify-center px-2' : 'space-x-3 px-6'
      } py-3.5 transition-all duration-200 group outline-none ${
        activeTab === tab 
          ? 'bg-blue-500/10 text-blue-400' 
          : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
      }`}
    >
      {/* Active Border Indicator */}
      {activeTab === tab && (
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)] rounded-r-full"></div>
      )}

      <div className={`flex-shrink-0 transition-colors duration-200 ${
        activeTab === tab ? 'text-blue-400 drop-shadow-[0_0_5px_rgba(59,130,246,0.5)]' : 'group-hover:text-slate-200'
      }`}>
        {icon}
      </div>
      
      {!isSidebarCollapsed && (
        <span className={`font-medium whitespace-nowrap overflow-hidden transition-all duration-300 ${
            activeTab === tab ? 'text-white' : ''
        }`}>
          {label}
        </span>
      )}
    </button>
  );

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 font-sans flex overflow-hidden">
      {/* Sidebar */}
      <aside className={`${isSidebarCollapsed ? 'w-20' : 'w-64'} bg-slate-950 border-r border-slate-800 flex-shrink-0 hidden md:flex flex-col transition-all duration-300 relative z-20 shadow-2xl`}>
        {/* Collapse Toggle */}
        <button 
          onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          className="absolute -right-3 top-9 bg-slate-900 border border-slate-700 text-slate-400 hover:text-blue-400 hover:border-blue-500/50 rounded-full p-1.5 shadow-xl z-50 transition-all duration-200 flex items-center justify-center"
        >
          {isSidebarCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>

        {/* Logo Area */}
        <div className={`h-20 flex items-center ${isSidebarCollapsed ? 'justify-center' : 'px-6'} border-b border-slate-800 overflow-hidden`}>
          <div className="bg-blue-600/20 p-2 rounded-lg border border-blue-500/30">
            <ShieldCheck className="h-6 w-6 text-blue-500 flex-shrink-0" />
          </div>
          {!isSidebarCollapsed && (
            <h1 className="text-lg font-bold tracking-tight text-white ml-3 whitespace-nowrap animate-fade-in bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              DarknetGuard
            </h1>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-6 space-y-1 overflow-y-auto overflow-x-hidden scrollbar-thin scrollbar-thumb-slate-800">
          <NavButton tab={Tab.DASHBOARD} icon={<LayoutDashboard className="h-5 w-5" />} label="Overview" />
          <NavButton tab={Tab.MONITOR} icon={<Activity className="h-5 w-5" />} label="Live Monitor" />
          <NavButton tab={Tab.ALERTS} icon={<AlertOctagon className="h-5 w-5" />} label="Threat Alerts" />
          <div className="my-2 border-t border-slate-800/50 mx-4"></div>
          <NavButton tab={Tab.CODING} icon={<Code className="h-5 w-5" />} label="Coding Guide" />
          <NavButton tab={Tab.ABOUT} icon={<Info className="h-5 w-5" />} label="About System" />
          <NavButton tab={Tab.SETTINGS} icon={<Settings className="h-5 w-5" />} label="Configuration" />
        </nav>

        {/* Footer Status */}
        <div className={`border-t border-slate-800 overflow-hidden ${isSidebarCollapsed ? 'p-2 flex justify-center items-center py-6' : 'p-6'}`}>
          <div className={`bg-slate-900 rounded-xl border border-slate-800 ${isSidebarCollapsed ? 'p-2' : 'p-4'} transition-all duration-300`}>
             <div className={`flex items-center ${isSidebarCollapsed ? 'justify-center' : 'mb-2'}`}>
                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse flex-shrink-0 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                {!isSidebarCollapsed && <span className="text-xs font-semibold text-slate-300 ml-2 whitespace-nowrap">System Operational</span>}
             </div>
             {!isSidebarCollapsed && (
               <div className="flex flex-col gap-0.5">
                  <p className="text-[10px] text-slate-500 whitespace-nowrap">Engine v2.4.1</p>
                  <p className="text-[10px] text-slate-600 whitespace-nowrap">Connected to Kafka</p>
               </div>
             )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden bg-slate-900 relative z-10">
        {/* Header */}
        <header className="h-20 bg-slate-900/80 backdrop-blur-xl border-b border-slate-800 flex items-center justify-between px-8 sticky top-0 z-50">
          <div className="flex flex-col">
            <h2 className="text-xl font-semibold text-white tracking-tight">
              {activeTab === Tab.DASHBOARD && 'Security Dashboard'}
              {activeTab === Tab.MONITOR && 'Network Traffic Analysis'}
              {activeTab === Tab.ALERTS && 'Threat Intelligence'}
              {activeTab === Tab.ABOUT && 'Project Documentation'}
              {activeTab === Tab.SETTINGS && 'System Configuration'}
              {activeTab === Tab.CODING && 'Developer Reference'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 font-mono">
               Workspace / {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
            </p>
          </div>

          <div className="flex items-center space-x-6">
             <div className="hidden md:flex items-center space-x-2 text-xs font-medium text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-full border border-emerald-500/20">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                <span>Live Mode</span>
             </div>
             
             <button className="relative p-2 text-slate-400 hover:text-white transition-colors rounded-lg hover:bg-slate-800">
               <Bell className="h-5 w-5" />
               <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-red-500 rounded-full border-2 border-slate-900"></span>
             </button>

             <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-xs font-bold text-white cursor-pointer shadow-lg hover:shadow-blue-500/20 transition-all border border-blue-400/30">
                AD
             </div>
          </div>
        </header>

        {/* View Content */}
        <div className="flex-1 overflow-auto p-6 md:p-8 scroll-smooth">
          {activeTab === Tab.DASHBOARD && <Dashboard chartData={chartData} alerts={alerts} />}
          {activeTab === Tab.MONITOR && <Monitor flows={flows} />}
          {activeTab === Tab.ALERTS && <AlertsView alerts={alerts} onUpdateStatus={handleUpdateAlertStatus} />}
          {activeTab === Tab.ABOUT && <About />}
          {activeTab === Tab.SETTINGS && <SettingsView />}
          {activeTab === Tab.CODING && <CodingGuide />}
        </div>
      </main>
    </div>
  );
};

export default App;