import React, { useState } from 'react';
import { Flow } from '../types';
import { Filter, RefreshCw, Search } from 'lucide-react';

interface MonitorProps {
  flows: Flow[];
}

const Monitor: React.FC<MonitorProps> = ({ flows }) => {
  const [filter, setFilter] = useState('');

  const filteredFlows = flows.filter(f => 
    f.src_ip.includes(filter) || 
    f.dst_ip.includes(filter) ||
    f.country.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl shadow-lg overflow-hidden flex flex-col h-[calc(100vh-140px)]">
      {/* Toolbar */}
      <div className="p-4 border-b border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center">
            <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
            Real-Time Darknet Monitor
          </h2>
          <p className="text-sm text-slate-400">Live stream of suspicious outbound connections</p>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search IP, Country..." 
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="bg-slate-900 border border-slate-600 text-slate-200 text-sm rounded-lg pl-10 pr-4 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none w-64"
            />
          </div>
          <button className="p-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-slate-300 transition">
            <Filter className="h-5 w-5" />
          </button>
          <button className="p-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-white transition">
            <RefreshCw className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-auto flex-1">
        <table className="w-full text-left text-sm text-slate-400">
          <thead className="bg-slate-900 text-slate-200 uppercase font-medium sticky top-0 z-10">
            <tr>
              <th className="px-6 py-3">Timestamp</th>
              <th className="px-6 py-3">Source IP</th>
              <th className="px-6 py-3">Destination IP</th>
              <th className="px-6 py-3">Loc</th>
              <th className="px-6 py-3">Port</th>
              <th className="px-6 py-3">Proto</th>
              <th className="px-6 py-3">Bytes Out</th>
              <th className="px-6 py-3">Risk</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700">
            {filteredFlows.map((flow) => (
              <tr key={flow.flow_id} className="hover:bg-slate-700/50 transition duration-150">
                <td className="px-6 py-3 font-mono text-xs">{new Date(flow.start_time).toLocaleTimeString()}</td>
                <td className="px-6 py-3 text-slate-200">{flow.src_ip}</td>
                <td className="px-6 py-3 text-red-300 font-mono">{flow.dst_ip}</td>
                <td className="px-6 py-3">
                  <span className="px-2 py-1 bg-slate-700 rounded text-xs text-white">{flow.country}</span>
                </td>
                <td className="px-6 py-3">{flow.dst_port}</td>
                <td className="px-6 py-3">{flow.protocol}</td>
                <td className="px-6 py-3 font-mono">{flow.bytes_out.toLocaleString()}</td>
                <td className="px-6 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-2 bg-slate-700 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${flow.risk_score > 80 ? 'bg-red-500' : flow.risk_score > 50 ? 'bg-amber-500' : 'bg-green-500'}`} 
                        style={{ width: `${flow.risk_score}%` }}
                      ></div>
                    </div>
                    <span className={`text-xs font-bold ${flow.risk_score > 80 ? 'text-red-400' : 'text-slate-400'}`}>
                      {flow.risk_score}
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Monitor;