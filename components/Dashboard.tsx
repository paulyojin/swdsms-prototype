
import React, { useState, useEffect } from 'react';
import { Incident, IncidentStatus, UrgencyLevel } from '../types';
import { dbService } from '../services/dbService';
import { getDashboardSummary } from '../services/geminiService';

export const Dashboard: React.FC = () => {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [aiSummary, setAiSummary] = useState('Generating AI insights...');
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);

  useEffect(() => {
    const data = dbService.getIncidents();
    setIncidents(data);
    
    // Get AI trend analysis
    getDashboardSummary(data).then(setAiSummary);
  }, []);

  const filtered = incidents.filter(i => 
    i.student_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    i.incident_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
    i.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = {
    total: incidents.length,
    new: incidents.filter(i => i.status === IncidentStatus.NEW).length,
    critical: incidents.filter(i => i.urgency === UrgencyLevel.CRITICAL || i.urgency === UrgencyLevel.HIGH).length,
    resolved: incidents.filter(i => i.status === IncidentStatus.RESOLVED).length
  };

  const updateStatus = (id: string, status: IncidentStatus) => {
    const updated = dbService.updateIncident(id, { status });
    setIncidents(updated);
    if (selectedIncident?.id === id) setSelectedIncident({ ...selectedIncident, status });
  };

  const getStatusColor = (status: IncidentStatus) => {
    switch(status) {
      case IncidentStatus.NEW: return 'bg-blue-100 text-blue-800';
      case IncidentStatus.IN_PROGRESS: return 'bg-amber-100 text-amber-800';
      case IncidentStatus.RESOLVED: return 'bg-emerald-100 text-emerald-800';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  const getUrgencyColor = (level: UrgencyLevel) => {
    switch(level) {
      case UrgencyLevel.CRITICAL: return 'bg-red-600 text-white';
      case UrgencyLevel.HIGH: return 'bg-red-100 text-red-800';
      case UrgencyLevel.MEDIUM: return 'bg-orange-100 text-orange-800';
      case UrgencyLevel.LOW: return 'bg-slate-100 text-slate-600';
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
          <p className="text-slate-500 mt-1">Manage and track student welfare incidents</p>
        </div>
        <div className="relative w-full md:w-96">
          <input 
            type="text"
            placeholder="Search reports..."
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
          <svg className="w-5 h-5 text-slate-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
          <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Total Reports</p>
          <p className="text-4xl font-bold text-indigo-600 mt-1">{stats.total}</p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
          <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">New Cases</p>
          <p className="text-4xl font-bold text-blue-600 mt-1">{stats.new}</p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
          <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">High Urgency</p>
          <p className="text-4xl font-bold text-red-600 mt-1">{stats.critical}</p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
          <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Resolved</p>
          <p className="text-4xl font-bold text-emerald-600 mt-1">{stats.resolved}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main List */}
        <div className="lg:col-2 bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden lg:col-span-2">
          <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <h3 className="font-semibold text-slate-800">Incident Feed</h3>
            <span className="text-xs text-slate-400 font-medium">Last updated: Just now</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                  <th className="px-6 py-3">Reporter</th>
                  <th className="px-6 py-3">Type</th>
                  <th className="px-6 py-3">Urgency</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map(incident => (
                  <tr 
                    key={incident.id} 
                    className="hover:bg-slate-50 cursor-pointer transition-colors"
                    onClick={() => setSelectedIncident(incident)}
                  >
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-slate-900">{incident.student_name || 'Anonymous'}</div>
                      <div className="text-xs text-slate-500">{new Date(incident.created_at).toLocaleDateString()}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-slate-600">{incident.incident_type}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-tight ${getUrgencyColor(incident.urgency)}`}>
                        {incident.urgency}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-lg text-xs font-medium ${getStatusColor(incident.status)}`}>
                        {incident.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button className="text-indigo-600 hover:text-indigo-900 text-sm font-medium">View</button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-slate-400">No reports found matching your search.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* AI Insight Panel */}
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-xl p-6 text-white shadow-lg">
            <div className="flex items-center mb-4">
              <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm mr-3">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="font-bold text-lg">AI Trend Analysis</h3>
            </div>
            <p className="text-sm text-indigo-50 leading-relaxed italic">
              {aiSummary}
            </p>
          </div>

          {/* Selected Incident Detail */}
          {selectedIncident && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-md overflow-hidden animate-in slide-in-from-right-4 duration-300">
              <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <h3 className="font-bold text-slate-800">Report Detail</h3>
                <button onClick={() => setSelectedIncident(null)} className="text-slate-400 hover:text-slate-600">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase">Description</label>
                  <p className="text-sm text-slate-700 mt-1 leading-relaxed">{selectedIncident.description}</p>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase">AI Recommendation</label>
                  <div className="mt-2 p-3 bg-amber-50 border border-amber-100 rounded-lg text-sm text-amber-900 leading-relaxed italic">
                    {selectedIncident.ai_analysis || "AI analysis not yet generated for this legacy report."}
                  </div>
                </div>
                <div className="pt-4 border-t border-slate-100 flex flex-col gap-3">
                  <label className="text-xs font-bold text-slate-400 uppercase">Change Status</label>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.values(IncidentStatus).map(status => (
                      <button 
                        key={status}
                        onClick={() => updateStatus(selectedIncident.id, status)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${selectedIncident.status === status ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'}`}
                      >
                        {status.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
