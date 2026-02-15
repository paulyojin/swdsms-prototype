
import React, { useState } from 'react';
import { analyzeIncident } from '../services/geminiService';
import { dbService } from '../services/dbService';

interface Props {
  onSuccess: () => void;
}

export const PublicReportForm: React.FC<Props> = ({ onSuccess }) => {
  const [formData, setFormData] = useState({
    student_name: '',
    grade: '',
    incident_type: 'Bullying',
    location: '',
    date_of_incident: new Date().toISOString().split('T')[0],
    description: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const aiAnalysis = await analyzeIncident(formData);
      const newIncident = dbService.addIncident({
        ...formData,
        student_name: formData.student_name || "Anonymous"
      });
      
      // Update with AI analysis immediately
      dbService.updateIncident(newIncident.id, { ai_analysis: aiAnalysis });
      
      onSuccess();
    } catch (error) {
      console.error(error);
      alert("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-12 px-4">
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100">
        <div className="bg-indigo-600 px-8 py-6">
          <h2 className="text-2xl font-bold text-white">Report an Incident</h2>
          <p className="text-indigo-100 mt-1">Your safety and well-being are our priority. Reports can be submitted anonymously.</p>
        </div>
        
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Student Name (Optional)</label>
              <input 
                type="text"
                placeholder="Leave blank for anonymous"
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                value={formData.student_name}
                onChange={e => setFormData({...formData, student_name: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Grade/Class</label>
              <input 
                type="text"
                placeholder="e.g., 10th Grade"
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                value={formData.grade}
                onChange={e => setFormData({...formData, grade: e.target.value})}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Incident Type</label>
              <select 
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                value={formData.incident_type}
                onChange={e => setFormData({...formData, incident_type: e.target.value})}
              >
                <option>Bullying</option>
                <option>Cyberbullying</option>
                <option>Theft/Vandalism</option>
                <option>Mental Health Concern</option>
                <option>Safety Hazard</option>
                <option>Discrimination</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Location</label>
              <input 
                type="text"
                placeholder="e.g., Gym, Cafeteria, Online"
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                required
                value={formData.location}
                onChange={e => setFormData({...formData, location: e.target.value})}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Date of Incident</label>
            <input 
              type="date"
              className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              value={formData.date_of_incident}
              onChange={e => setFormData({...formData, date_of_incident: e.target.value})}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Description</label>
            <textarea 
              rows={4}
              placeholder="Provide as much detail as possible..."
              className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
              required
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
            ></textarea>
          </div>

          <button 
            type="submit"
            disabled={isSubmitting}
            className={`w-full py-4 rounded-xl font-bold text-lg shadow-lg transform transition-all active:scale-95 ${isSubmitting ? 'bg-slate-400 cursor-not-allowed' : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:-translate-y-1'}`}
          >
            {isSubmitting ? 'Submitting...' : 'Submit Confidential Report'}
          </button>
        </form>
      </div>
    </div>
  );
};
