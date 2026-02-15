
import React, { useState, useEffect } from 'react';
import { AppState, User } from './types';
import { dbService } from './services/dbService';
import { Navigation } from './components/Navigation';
import { PublicReportForm } from './components/PublicReportForm';
import { Dashboard } from './components/Dashboard';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    user: null,
    isAuthenticated: false,
    incidents: [],
    loading: true
  });
  const [currentView, setCurrentView] = useState<'home' | 'report' | 'login' | 'dashboard'>('home');
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    const user = dbService.getCurrentUser();
    setState(prev => ({
      ...prev,
      user,
      isAuthenticated: !!user,
      loading: false
    }));
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = dbService.login(loginForm.email, loginForm.password);
    if (user) {
      setState(prev => ({ ...prev, user, isAuthenticated: true }));
      setCurrentView('dashboard');
    } else {
      alert("Invalid credentials. Use admin@school.edu / password");
    }
  };

  const handleLogout = () => {
    dbService.logout();
    setState(prev => ({ ...prev, user: null, isAuthenticated: false }));
    setCurrentView('home');
  };

  const renderView = () => {
    switch (currentView) {
      case 'home':
        return (
          <div className="max-w-4xl mx-auto py-16 px-4 text-center">
            <h1 className="text-5xl font-extrabold text-slate-900 tracking-tight mb-6">
              Safe Schools Start with <span className="text-indigo-600">Empowerment</span>
            </h1>
            <p className="text-xl text-slate-600 mb-12 max-w-2xl mx-auto leading-relaxed">
              SWDSMS provides a confidential platform for students to report incidents and for administrators to manage school welfare with AI-driven insights.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div 
                onClick={() => setCurrentView('report')}
                className="group cursor-pointer bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all"
              >
                <div className="bg-indigo-100 text-indigo-600 w-12 h-12 rounded-xl flex items-center justify-center mb-6 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2">Report an Incident</h3>
                <p className="text-slate-500">Submit a confidential report about bullying, safety, or welfare concerns.</p>
              </div>

              <div 
                onClick={() => setCurrentView('login')}
                className="group cursor-pointer bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all"
              >
                <div className="bg-slate-100 text-slate-600 w-12 h-12 rounded-xl flex items-center justify-center mb-6 group-hover:bg-slate-900 group-hover:text-white transition-colors">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2">Staff Portal</h3>
                <p className="text-slate-500">Secure dashboard for teachers and administrators to review and resolve cases.</p>
              </div>
            </div>

            <div className="mt-20 flex flex-wrap justify-center gap-12 grayscale opacity-50">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-indigo-600 rounded-full"></div>
                <span className="font-bold text-slate-900">EduSafe Protocol</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-emerald-500 rounded-full"></div>
                <span className="font-bold text-slate-900">Privacy Certified</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-amber-400 rounded-full"></div>
                <span className="font-bold text-slate-900">AI Verified</span>
              </div>
            </div>
          </div>
        );
      case 'report':
        return showSuccess ? (
          <div className="max-w-md mx-auto py-24 px-4 text-center">
            <div className="bg-emerald-100 text-emerald-600 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Report Submitted</h2>
            <p className="text-slate-600 mb-8">Thank you for helping keep our school safe. Your report has been received and will be reviewed by staff.</p>
            <button 
              onClick={() => { setShowSuccess(false); setCurrentView('home'); }}
              className="w-full py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors"
            >
              Back to Home
            </button>
          </div>
        ) : (
          <PublicReportForm onSuccess={() => setShowSuccess(true)} />
        );
      case 'login':
        return (
          <div className="max-w-md mx-auto py-20 px-4">
            <div className="bg-white rounded-2xl shadow-xl p-8 border border-slate-100">
              <h2 className="text-2xl font-bold text-slate-900 mb-2">Admin Login</h2>
              <p className="text-slate-500 mb-8">Enter your credentials to access the dashboard</p>
              
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Email Address</label>
                  <input 
                    type="email"
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="admin@school.edu"
                    required
                    value={loginForm.email}
                    onChange={e => setLoginForm({...loginForm, email: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Password</label>
                  <input 
                    type="password"
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="••••••••"
                    required
                    value={loginForm.password}
                    onChange={e => setLoginForm({...loginForm, password: e.target.value})}
                  />
                </div>
                <button 
                  type="submit"
                  className="w-full py-3 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 transition-all shadow-lg mt-4"
                >
                  Sign In
                </button>
              </form>
              <div className="mt-6 text-center">
                <p className="text-xs text-slate-400">Default Demo Credentials:</p>
                <p className="text-xs font-mono text-slate-500">admin@school.edu / password</p>
              </div>
            </div>
          </div>
        );
      case 'dashboard':
        return state.isAuthenticated ? <Dashboard /> : <div className="p-8 text-center text-red-600">Please login to view dashboard</div>;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation 
        isAuthenticated={state.isAuthenticated}
        onLogout={handleLogout}
        onNavigate={setCurrentView}
        currentView={currentView}
      />
      <main className="flex-grow">
        {renderView()}
      </main>
      <footer className="bg-white border-t border-slate-100 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-slate-400 text-sm">© 2024 SWDSMS. Built for safety, powered by intelligence.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
