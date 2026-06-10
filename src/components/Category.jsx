import React, { useState, useEffect } from 'react';
import { 
  Music, 
  CheckCircle2, 
  Sparkles,
  Check,
  Loader2 // Added for a clean loading state
} from 'lucide-react';

import { useNavigate, useParams } from "react-router-dom";

// Import Firebase App and Database modules
import { initializeApp } from 'firebase/app';
import { getDatabase, ref, onValue , query, orderByChild, equalTo } from 'firebase/database';
import Navbar from './Navbar';

// Your Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyDk9vUqCKBguWOCv-X0sWnwfVSaxNvBhZQ",
  authDomain: "chatapp-b2b2d.firebaseapp.com",
  databaseURL: "https://chatapp-b2b2d-default-rtdb.firebaseio.com",
  projectId: "chatapp-b2b2d",
  storageBucket: "chatapp-b2b2d.firebasestorage.app",
  messagingSenderId: "712285334500",
  appId: "1:712285334500:web:94cdc923ec7ccce21835f1",
  measurementId: "G-H6CMLTNT6B",
};

// Initialize Firebase services
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

export default function App() {
const navigate = useNavigate();
      const { id } = useParams();
  // Setup state for dynamic courses data, tracking selection, and XP
  const [categoryCourses, setCategoryCourses] = useState(null);
  const [selectedLevel, setSelectedLevel] = useState('beginner');
  const [xp, setXp] = useState(150);

  // Real-time listener for Firebase Database changes
  useEffect(() => {
  // 1. Create a reference to the path
  const CATEGORY_COURSESRef = ref(db, 'levels'); 
  
  // 2. Build a query that orders by 'courseKey' and filters for the specific 'id'
  const coursesQuery = query(
    CATEGORY_COURSESRef, 
    orderByChild('courseKey'), 
    equalTo(id)
  );
  
  // 3. Listen to the query instead of the raw reference
  const unsubscribe = onValue(coursesQuery, (snapshot) => {
    const data = snapshot.val();
    if (data) {
      setCategoryCourses(data);
    } else {
      setCategoryCourses({}); // Handle case where no courses match the ID
    }
  }, (error) => {
    console.error("Error fetching data from Firebase:", error);
  });

  // Cleanup subscription on unmount
  return () => unsubscribe();
}, [id]);

  const handleLevelSelection = (levelId) => {
    setSelectedLevel(levelId);
    navigate(`/course/${levelId}`);
  };

  // Loading indicator while waiting for the database response
  if (!categoryCourses) {
    return (
      <div className="min-h-screen bg-[#FDFEFE] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        <span className="text-xs font-black tracking-widest text-slate-500 uppercase font-mono animate-pulse">
          Syncing BeatLab Data...
        </span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFEFE] font-sans text-slate-900 relative overflow-x-hidden selection:bg-indigo-100">
      
      {/* Dynamic Background Blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-[-10%] left-[-5%] w-[80%] sm:w-[50%] h-[50%] bg-indigo-200/30 rounded-full blur-[100px] sm:blur-[140px] animate-pulse" />
        <div className="absolute bottom-[-5%] right-[-10%] w-[80%] sm:w-[45%] h-[45%] bg-rose-200/25 rounded-full blur-[100px] sm:blur-[120px] animate-bounce" style={{ animationDuration: '14s' }} />
      </div>

      <Navbar/>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-24 sm:pt-32 pb-16 sm:pb-24">
        
        {/* HERO SECTION */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
        
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black text-slate-950 tracking-tighter mb-4 sm:mb-6 leading-[1.1]">
            Select Your <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-500 to-rose-500">
              Creative Speed
            </span>
          </h1>
          <p className="text-xs sm:text-sm md:text-base text-slate-500 max-w-xl mx-auto leading-relaxed font-medium mb-8 sm:mb-10 px-2">
            Click on a difficulty tier below to inspect its precise curriculum.
          </p>
        </div>

        {/* RESPONSIVE CARDS GRID */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 mb-16 sm:mb-20">
          
          {/* CARDS MAPPING WITH FIREBASE DATA */}
          {Object.entries(categoryCourses).map(([id, category]) => {
            const isSelected = selectedLevel === id;
            return (
              <div 
                key={id}
                onClick={() => handleLevelSelection(id)}
                className={`relative bg-white/50 backdrop-blur-3xl rounded-[2rem] sm:rounded-[2.5rem] p-6 sm:p-8 border transition-all duration-500 cursor-pointer flex flex-col justify-between min-h-[400px] sm:min-h-[460px] group ${
                  isSelected 
                    ? 'border-indigo-500 bg-white/90 shadow-2xl shadow-indigo-100/50 -translate-y-2 ring-2 ring-indigo-500/10' 
                    : 'border-slate-200/60 shadow-sm hover:-translate-y-1 hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4 sm:mb-6">
                    <span className={`px-2.5 py-0.5 sm:px-3.5 sm:py-1 text-[8px] sm:text-[9px] font-black tracking-wider uppercase rounded-xl border bg-slate-50 ${
                      isSelected ? 'text-indigo-600 border-indigo-100' : 'text-slate-500 border-slate-100'
                    }`}>
                      {category.badge}
                    </span>
                    <span className="text-[9px] sm:text-[10px] text-slate-400 font-black tracking-wider uppercase">
                      {category.estimatedTime}
                    </span>
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-black text-slate-950 mb-2 sm:mb-3 tracking-tight group-hover:text-indigo-600 transition-colors uppercase">
                    {category.title}
                  </h3>
                  
                  <p className="text-[11px] sm:text-xs text-slate-500 font-semibold leading-relaxed mb-6">
                    {category.description}
                  </p>

                  {/* SYLLABUS LISTS */}
                  <div className="space-y-3">
                    <p className="text-[9px] text-indigo-500 font-black uppercase tracking-widest mb-1">
                      Syllabus Modules
                    </p>
                    {category.modules && category.modules.map((moduleName, i) => (
                      <div key={i} className="flex items-start gap-2.5">
                        <div className={`p-1 rounded-lg shrink-0 mt-0.5 ${
                          isSelected ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-400'
                        }`}>
                          <Check className="w-3 h-3 stroke-[3]" />
                        </div>
                        <span className="text-[10px] sm:text-xs text-slate-700 font-bold leading-tight">
                          {moduleName}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between mt-6">
                  <span className={`text-[9px] sm:text-[10px] font-black uppercase ${
                    isSelected ? 'text-indigo-600' : 'text-slate-400'
                  }`}>
                    {isSelected ? 'Currently Selected' : 'Tap to select'}
                  </span>
                  <div className={`p-1.5 sm:p-2 rounded-full bg-slate-950 text-white transition-all duration-300 ${
                    isSelected ? 'scale-110 rotate-0 bg-indigo-600' : 'opacity-30 scale-90 -rotate-45'
                  }`}>
                    <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </div>
                </div>
              </div>
            );
          })}
        </section>

      </main>

      {/* FOOTER */}
      <footer className="bg-slate-950 text-slate-400 border-t border-slate-900 pt-12 sm:pt-16 pb-8 sm:pb-12 px-4 sm:px-6 relative z-10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 sm:gap-12 mb-12">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Music className="w-5 h-5 text-white" />
              <span className="font-black text-white text-base tracking-tight uppercase">BeatLab Studio</span>
            </div>
            <p className="text-[10px] sm:text-xs text-slate-500 leading-relaxed font-semibold pr-4">
              Premium real-time learning directory constructed using high-fidelity instrumentalist syllabuses.
            </p>
          </div>
          
          <div className="space-y-3 sm:space-y-4">
            <h4 className="text-[10px] font-black tracking-widest text-slate-200 uppercase">Syllabus</h4>
            <ul className="space-y-2 text-[10px] sm:text-xs font-bold">
              <li><a href="#" className="hover:text-indigo-400 transition">Piano Foundations</a></li>
              <li><a href="#" className="hover:text-indigo-400 transition">Percussive Synthesis</a></li>
              <li><a href="#" className="hover:text-indigo-400 transition">Guitar Syncopation</a></li>
            </ul>
          </div>

          <div className="space-y-3 sm:space-y-4">
            <h4 className="text-[10px] font-black tracking-widest text-slate-200 uppercase">Status</h4>
            <div className="flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800 w-fit">
              <span className="flex h-1.5 w-1.5 relative">
                <span className="animate-ping absolute h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
              </span>
              <span className="text-[8px] sm:text-[9px] text-zinc-300 font-bold uppercase tracking-wider font-mono">Sync Active</span>
            </div>
          </div>
          
          <div className="space-y-3 sm:space-y-4">
            <h4 className="text-[10px] font-black tracking-widest text-slate-200 uppercase">Core</h4>
            <p className="text-[9px] sm:text-[10px] text-slate-600 font-mono">Systems initialized.</p>
          </div>
        </div>
        <div className="max-w-7xl mx-auto pt-8 border-t border-slate-900 text-center text-[9px] sm:text-[11px] text-slate-600 font-semibold uppercase tracking-widest">
          <p>© 2026 BeatLab Studio Systems.</p>
        </div>
      </footer>

    </div>
  );
}