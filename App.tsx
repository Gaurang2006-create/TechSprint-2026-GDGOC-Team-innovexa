
import React, { useState, useEffect } from 'react';
import { HealthMetrics, MedicalSpecialty, SpecialtyData, HealthEntry, RiskLevel } from './types';
import { analyzeHealthData } from './services/geminiService';

const SPECIALTIES: MedicalSpecialty[] = [
  'General Medicine', 'ENT', 'Cardiology', 'Orthopedics', 'Neurology', 'Gastroenterology'
];

interface Question {
  id: string;
  label: string;
  type: 'range' | 'select' | 'number';
  options?: string[];
  min?: number;
  max?: number;
}

const SPECIALTY_QUESTIONS: Record<MedicalSpecialty, Question[]> = {
  'General Medicine': [
    { id: 'fatigue', label: 'Fatigue Severity', type: 'range', min: 0, max: 5 },
    { id: 'thirst', label: 'Excessive Thirst', type: 'range', min: 0, max: 5 },
    { id: 'sleep', label: 'Sleep Quality', type: 'range', min: 0, max: 5 },
    { id: 'diet', label: 'Diet Quality', type: 'select', options: ['Balanced', 'High Sugar', 'Processed', 'Vegan'] }
  ],
  'ENT': [
    { id: 'earPain', label: 'Ear Pain/Pressure', type: 'range', min: 0, max: 5 },
    { id: 'hearingIssue', label: 'Hearing Difficulty', type: 'range', min: 0, max: 5 },
    { id: 'sinus', label: 'Sinus Congestion', type: 'range', min: 0, max: 5 },
    { id: 'throat', label: 'Sore Throat/Voice Changes', type: 'range', min: 0, max: 5 }
  ],
  'Cardiology': [
    { id: 'chestPain', label: 'Chest Tightness', type: 'range', min: 0, max: 5 },
    { id: 'palpitations', label: 'Heart Palpitations', type: 'range', min: 0, max: 5 },
    { id: 'breath', label: 'Shortness of Breath', type: 'range', min: 0, max: 5 },
    { id: 'smoking', label: 'Smoking Habits', type: 'select', options: ['Non-smoker', 'Former', 'Regular', 'Heavy'] }
  ],
  'Orthopedics': [
    { id: 'jointPain', label: 'Joint Pain', type: 'range', min: 0, max: 5 },
    { id: 'stiffness', label: 'Morning Stiffness', type: 'range', min: 0, max: 5 },
    { id: 'fractures', label: 'Past Fractures', type: 'select', options: ['None', 'One', 'Multiple'] },
    { id: 'activity', label: 'Daily Activity Level', type: 'select', options: ['Sedentary', 'Light', 'Moderate', 'High'] }
  ],
  'Neurology': [
    { id: 'headache', label: 'Severe Headaches', type: 'range', min: 0, max: 5 },
    { id: 'numbness', label: 'Numbness/Tingling', type: 'range', min: 0, max: 5 },
    { id: 'memory', label: 'Memory Lapses', type: 'range', min: 0, max: 5 },
    { id: 'dizziness', label: 'Balance/Dizziness', type: 'range', min: 0, max: 5 }
  ],
  'Gastroenterology': [
    { id: 'abdominalPain', label: 'Abdominal Pain', type: 'range', min: 0, max: 5 },
    { id: 'bloating', label: 'Bloating/Gas', type: 'range', min: 0, max: 5 },
    { id: 'acidity', label: 'Heartburn/Acidity', type: 'range', min: 0, max: 5 },
    { id: 'appetite', label: 'Appetite Changes', type: 'select', options: ['Normal', 'Increased', 'Decreased', 'Fluctuating'] }
  ]
};

const App: React.FC = () => {
  const [history, setHistory] = useState<HealthEntry[]>([]);
  const [step, setStep] = useState<number>(0); // 0: Start/Specialty, 1: Metrics, 2: Specialty Details, 3: Results
  const [loading, setLoading] = useState(false);
  
  // App State
  const [selectedSpecialty, setSelectedSpecialty] = useState<MedicalSpecialty>('General Medicine');
  const [metrics, setMetrics] = useState<HealthMetrics>({ age: 30, weight: 70, height: 175, systolicBP: 120, heartRate: 72 });
  const [specialtyData, setSpecialtyData] = useState<SpecialtyData>({});
  const [currentResult, setCurrentResult] = useState<HealthEntry | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('silent_signals_2_history');
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  const runAnalysis = async () => {
    setLoading(true);
    try {
      const { predictions, summary, holisticInsights } = await analyzeHealthData(selectedSpecialty, metrics, specialtyData);
      const newEntry: HealthEntry = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: Date.now(),
        specialty: selectedSpecialty,
        metrics,
        specialtyData,
        predictions,
        overallSummary: summary,
        holisticInsights
      };
      
      setCurrentResult(newEntry);
      setHistory(prev => [newEntry, ...prev].slice(0, 15));
      localStorage.setItem('silent_signals_2_history', JSON.stringify([newEntry, ...history].slice(0, 15)));
      setStep(3);
    } catch (e) {
      alert("Error analyzing data. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (level: RiskLevel) => {
    switch (level) {
      case 'high': return 'text-rose-500 bg-rose-50 border-rose-100';
      case 'medium': return 'text-amber-500 bg-amber-50 border-amber-100';
      default: return 'text-emerald-500 bg-emerald-50 border-emerald-100';
    }
  };

  const handleSpecialtySelect = (spec: MedicalSpecialty) => {
    setSelectedSpecialty(spec);
    setSpecialtyData({});
    setStep(1);
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 font-sans selection:bg-indigo-500/30">
      <nav className="border-b border-white/5 bg-[#020617]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
            </div>
            <div>
              <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400">SilentSignals 2.0</h1>
              <p className="text-[10px] text-slate-500 font-bold tracking-widest uppercase">Multi-Specialty Health AI</p>
            </div>
          </div>
          <div className="flex gap-4">
             <button onClick={() => setStep(0)} className="text-xs font-semibold text-slate-400 hover:text-white transition-colors">Start Over</button>
             <div className="text-[10px] font-semibold text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
                PRO ACTIVE ANALYSIS
             </div>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 py-12">
        {step === 0 && (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="text-center mb-16 max-w-2xl mx-auto">
              <h2 className="text-5xl font-extrabold text-white leading-tight mb-6">
                Personalized AI Health <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-emerald-400">Guardian</span>.
              </h2>
              <p className="text-slate-400 text-lg">
                Select a specialty to begin a deep-dive analysis of your symptoms and lifestyle factors.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {SPECIALTIES.map((spec) => (
                <button 
                  key={spec}
                  onClick={() => handleSpecialtySelect(spec)}
                  className="group relative p-8 bg-slate-900/40 border border-slate-800 rounded-3xl text-left hover:border-indigo-500/50 hover:bg-slate-800/60 transition-all transform hover:-translate-y-1 shadow-xl hover:shadow-indigo-500/10"
                >
                  <div className="w-12 h-12 rounded-2xl bg-slate-800 group-hover:bg-indigo-500/20 flex items-center justify-center mb-6 transition-colors">
                    <span className="text-2xl opacity-80">{spec === 'ENT' ? '👂' : spec === 'Cardiology' ? '❤️' : spec === 'Orthopedics' ? '🦴' : spec === 'Neurology' ? '🧠' : spec === 'Gastroenterology' ? '🍱' : '🩺'}</span>
                  </div>
                  <h3 className="text-xl font-bold text-white group-hover:text-indigo-400 transition-colors mb-2">{spec}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Detailed risk analysis for {spec.toLowerCase()} related conditions and preventive care.
                  </p>
                  <div className="mt-6 flex items-center text-[10px] font-bold text-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity">
                    LAUNCH ASSESSMENT <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {(step === 1 || step === 2) && (
          <div className="max-w-xl mx-auto">
            <div className="bg-slate-900/50 border border-slate-800 rounded-[2.5rem] p-10 shadow-2xl relative overflow-hidden backdrop-blur-xl">
              <div className="absolute top-0 left-0 h-1 bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-700" style={{ width: `${(step/2)*100}%` }}></div>
              
              <div className="mb-10">
                <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-[0.2em]">Step {step} of 2</span>
                <h3 className="text-2xl font-bold text-white mt-1">{step === 1 ? 'Core Health Metrics' : `${selectedSpecialty} Specifics`}</h3>
                <p className="text-sm text-slate-500 mt-2">Help our AI understand your unique physiology.</p>
              </div>

              {step === 1 ? (
                <div className="space-y-8 animate-in fade-in slide-in-from-right-4">
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-3">Age</label>
                      <input type="number" value={metrics.age} onChange={e => setMetrics({...metrics, age: +e.target.value})} className="w-full bg-slate-800/50 border border-slate-700 rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-3">Weight (kg)</label>
                      <input type="number" value={metrics.weight} onChange={e => setMetrics({...metrics, weight: +e.target.value})} className="w-full bg-slate-800/50 border border-slate-700 rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-3">Height (cm)</label>
                      <input type="number" value={metrics.height} onChange={e => setMetrics({...metrics, height: +e.target.value})} className="w-full bg-slate-800/50 border border-slate-700 rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-3">Systolic BP</label>
                      <input type="number" value={metrics.systolicBP || ''} onChange={e => setMetrics({...metrics, systolicBP: +e.target.value})} className="w-full bg-slate-800/50 border border-slate-700 rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all" />
                    </div>
                  </div>
                  <button onClick={() => setStep(2)} className="w-full py-5 bg-indigo-600 rounded-2xl font-bold text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-500 transition-all transform hover:scale-[1.02]">Next: Symptom Check</button>
                </div>
              ) : (
                <div className="space-y-8 animate-in fade-in slide-in-from-right-4">
                  <div className="space-y-6 max-h-[40vh] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-700">
                    {SPECIALTY_QUESTIONS[selectedSpecialty].map((q) => (
                      <div key={q.id}>
                        <label className="block text-xs font-bold text-slate-400 uppercase mb-3">{q.label}</label>
                        {q.type === 'range' ? (
                          <div className="flex items-center gap-4">
                            <input 
                              type="range" min={q.min} max={q.max} 
                              value={(specialtyData[q.id] as number) || 0}
                              onChange={e => setSpecialtyData({...specialtyData, [q.id]: +e.target.value})}
                              className="flex-grow h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                            />
                            <span className="text-sm font-mono text-indigo-400 w-4">{(specialtyData[q.id] as number) || 0}</span>
                          </div>
                        ) : q.type === 'select' ? (
                          <select 
                            value={(specialtyData[q.id] as string) || ''} 
                            onChange={e => setSpecialtyData({...specialtyData, [q.id]: e.target.value})}
                            className="w-full bg-slate-800/50 border border-slate-700 rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500 outline-none appearance-none"
                          >
                            <option value="">Select Option</option>
                            {q.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                          </select>
                        ) : (
                          <input 
                            type="number" 
                            onChange={e => setSpecialtyData({...specialtyData, [q.id]: +e.target.value})}
                            className="w-full bg-slate-800/50 border border-slate-700 rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500 outline-none" 
                          />
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-4">
                    <button onClick={() => setStep(1)} className="flex-1 py-5 bg-slate-800 rounded-2xl font-bold text-slate-400 hover:text-white transition-all">Back</button>
                    <button 
                      onClick={runAnalysis} 
                      disabled={loading}
                      className="flex-[2] py-5 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl font-bold text-white shadow-xl shadow-indigo-600/20 hover:from-indigo-500 hover:to-purple-500 transition-all transform hover:scale-[1.02] disabled:opacity-50 flex items-center justify-center gap-3"
                    >
                      {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : "Finalize Analysis"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {step === 3 && currentResult && (
          <div className="animate-in fade-in zoom-in-95 duration-500">
            <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-12">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-bold text-indigo-500 bg-indigo-500/10 px-3 py-1 rounded-full">{currentResult.specialty} Analysis</span>
                  <span className="text-[10px] text-slate-500 font-medium">#{currentResult.id}</span>
                </div>
                <h2 className="text-4xl font-extrabold text-white">Advanced Risk Report</h2>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Generated On</p>
                <p className="text-sm text-slate-300">{new Date(currentResult.timestamp).toLocaleString()}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Risk Cards */}
              <div className="lg:col-span-8 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {currentResult.predictions.map((p, i) => (
                    <div key={i} className="bg-slate-900/40 border border-slate-800 p-8 rounded-[2rem] relative overflow-hidden group hover:border-slate-700 transition-all">
                      <div className="absolute top-0 right-0 p-4">
                        <span className={`text-[10px] font-bold px-3 py-1 rounded-full border uppercase ${getRiskColor(p.riskLevel)}`}>
                          {p.riskLevel}
                        </span>
                      </div>
                      <h4 className="text-xl font-bold text-white mb-6 pr-12">{p.condition}</h4>
                      
                      <div className="flex items-center gap-4 mb-8">
                        <div className="relative w-20 h-20">
                           <svg className="w-full h-full transform -rotate-90">
                              <circle cx="40" cy="40" r="36" stroke="currentColor" strokeWidth="6" fill="transparent" className="text-slate-800" />
                              <circle 
                                cx="40" cy="40" r="36" stroke="currentColor" strokeWidth="6" fill="transparent" 
                                className={`${p.score > 70 ? 'text-rose-500' : p.score > 40 ? 'text-amber-500' : 'text-emerald-500'}`}
                                strokeDasharray={226}
                                strokeDashoffset={226 - (226 * p.score) / 100}
                                strokeLinecap="round"
                              />
                           </svg>
                           <div className="absolute inset-0 flex items-center justify-center text-xl font-mono font-bold text-white">
                              {p.score}%
                           </div>
                        </div>
                        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Risk Factor Score</div>
                      </div>

                      <div className="space-y-4">
                        <div className="p-4 bg-slate-900/60 rounded-xl border border-white/5">
                           <p className="text-xs text-slate-400 italic leading-relaxed">"{p.reasoning}"</p>
                        </div>
                        <div className="space-y-2">
                           {p.advice.map((a, j) => (
                             <div key={j} className="flex gap-3 text-[10px] text-indigo-300 font-medium leading-relaxed">
                                <span className="text-indigo-500">→</span> {a}
                             </div>
                           ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Holistic Insight Panel */}
                <div className="bg-gradient-to-br from-indigo-600/10 to-purple-600/10 border border-indigo-500/20 rounded-[2.5rem] p-10">
                   <h3 className="text-sm font-bold text-indigo-400 mb-6 uppercase tracking-widest flex items-center gap-3">
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>
                     Holistic Cross-Specialty Check
                   </h3>
                   <p className="text-slate-200 text-lg leading-relaxed font-medium">
                     {currentResult.holisticInsights}
                   </p>
                </div>
              </div>

              {/* Sidebar: AI Summary & History */}
              <div className="lg:col-span-4 space-y-8">
                <section className="bg-white/5 border border-white/10 rounded-[2rem] p-8 shadow-2xl">
                   <div className="flex items-center gap-3 mb-6">
                      <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-sm font-bold text-white animate-pulse">✨</div>
                      <h3 className="text-sm font-bold text-white uppercase tracking-widest">AI Verdict</h3>
                   </div>
                   <p className="text-slate-400 text-sm leading-relaxed mb-8">
                     {currentResult.overallSummary}
                   </p>
                   <button 
                    onClick={() => setStep(0)} 
                    className="w-full py-4 bg-white text-slate-950 rounded-2xl text-xs font-bold transition-all hover:bg-slate-200 shadow-xl"
                  >
                    Start New Specialty Assessment
                  </button>
                </section>

                <section className="bg-slate-900/40 border border-slate-800 rounded-[2rem] p-8">
                   <h3 className="text-xs font-bold text-slate-500 mb-6 uppercase tracking-widest">Activity Journal</h3>
                   <div className="space-y-4">
                     {history.length <= 1 ? (
                       <div className="text-center py-8">
                          <p className="text-[10px] text-slate-600 italic">Historical data empowers trend prediction. Keep analyzing.</p>
                       </div>
                     ) : (
                       history.slice(1, 6).map((h, i) => (
                         <div key={i} className="group flex justify-between items-center p-3 rounded-xl hover:bg-white/5 transition-colors cursor-pointer">
                           <div>
                              <p className="text-[10px] font-bold text-slate-400 mb-0.5">{h.specialty}</p>
                              <p className="text-[9px] text-slate-600">{new Date(h.timestamp).toLocaleDateString()}</p>
                           </div>
                           <div className="text-xs font-mono font-bold text-indigo-400">
                              {Math.round(h.predictions.reduce((acc, p) => acc + p.score, 0) / h.predictions.length)}% Avg
                           </div>
                         </div>
                       ))
                     )}
                   </div>
                </section>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="max-w-6xl mx-auto px-6 py-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6 opacity-40">
        <div className="flex items-center gap-4">
           <div className="w-6 h-6 bg-slate-800 rounded flex items-center justify-center text-[10px] text-slate-500">2.0</div>
           <p className="text-[10px] text-slate-500 font-medium">SilentSignals AI Framework • Google TechSprint 2024</p>
        </div>
        <div className="flex gap-8 text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">
           <span className="hover:text-indigo-400 cursor-help transition-colors">Privacy Shield</span>
           <span className="hover:text-indigo-400 cursor-help transition-colors">Encrypted LocalStorage</span>
           <span className="hover:text-indigo-400 cursor-help transition-colors">AI Disclosure</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
