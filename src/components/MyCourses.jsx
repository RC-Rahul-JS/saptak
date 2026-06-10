import React, { useState, useMemo, useEffect, useRef  } from 'react';
import { 
  Search, User, PlayCircle, Star, Music, Guitar, 
  Drum, Piano, Mic2, Heart, Clock, ChevronRight,
  TrendingUp, Award, Users, BookOpen, Bell,
  Lock, Unlock, X, SlidersHorizontal, Command, ArrowRight,
  ArrowLeft, CheckCircle2, Play, Share2, Calendar,
  MoreVertical, Download, MessageSquare, Headphones, Sliders, Radio, MapPin, ListMusic
} from 'lucide-react';
import { useNavigate, useParams } from "react-router-dom";

import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getDatabase,
  ref,
  push,
  set,
  onValue,
  remove
} from "firebase/database";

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

// Prevent Firebase multiple initialization errors
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const db = getDatabase(app);

import Navbar from './Navbar';



const Footer = () => {
  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-900 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
        <div className="space-y-4 md:col-span-1">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-tr from-indigo-500 to-rose-500 rounded-xl flex items-center justify-center">
              <Music className="w-4.5 h-4.5 text-white" />
            </div>
            <span className="font-black text-white text-base tracking-tight">BeatLab Studio</span>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed font-semibold">
            Premium real-time learning directory constructed using high-fidelity instrumentalist syllabuses.
          </p>
        </div>
        
        <div className="space-y-4">
          <h4 className="text-xs font-black tracking-widest text-slate-200 uppercase">Syllabus Resources</h4>
          <ul className="space-y-2 text-xs font-bold">
            <li><a href="#" className="hover:text-indigo-400 transition">Classical Keyboards</a></li>
            <li><a href="#" className="hover:text-indigo-400 transition">Acoustic & Rhythm Chords</a></li>
            <li><a href="#" className="hover:text-indigo-400 transition">Studio Sound Design</a></li>
          </ul>
        </div>

        <div className="space-y-4">
          <h4 className="text-xs font-black tracking-widest text-slate-200 uppercase">Platform Status</h4>
          <div className="flex items-center gap-2 bg-slate-900 px-3.5 py-2 rounded-xl border border-slate-800 inline-block w-fit">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-[10px] text-zinc-300 font-mono font-bold uppercase tracking-wider">Sync Active</span>
          </div>
        </div>

        <div className="space-y-4">
          <h4 className="text-xs font-black tracking-widest text-slate-200 uppercase">Core Systems</h4>
          <p className="text-[10px] text-slate-600 font-mono leading-relaxed">
            All curriculum changes published inside the Admin Studio update instantly.
          </p>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto px-6 pt-8 border-t border-slate-900 text-center text-[11px] text-slate-600 font-semibold">
        <p>© 2026 BeatLab Studio Systems. Premium Realtime Synchronization Engine active.</p>
      </div>
    </footer>
  );
};

const FALLBACK_SLIDES = [
  {
    id: 1,
    title: "Compose Your Future",
    subtitle: "Learn Classical Piano",
    description: "Step-by-step guidance from premier world instrumentalists.",
    image: "https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?q=80&w=1200&auto=format&fit=crop",
    tag: "Keyboard Mastery",
    accentColor: "from-indigo-600 via-purple-600 to-pink-600",
    glowColor: "#4f46e5"
  },
  {
    id: 2,
    title: "Unleash the Soloist",
    subtitle: "Electric Guitar Fundamentals",
    description: "Improvise with authority and master premium tone architecture.",
    image: "https://images.unsplash.com/photo-1510915361894-db8b60106cb1?q=80&w=1200&auto=format&fit=crop",
    tag: "Riffs & Chords",
    accentColor: "from-blue-600 via-cyan-600 to-indigo-700",
    glowColor: "#2563eb"
  },
  {
    id: 3,
    title: "Find Your Pocket",
    subtitle: "Jazz Drumming Masterclasses",
    description: "Acquire ultimate control over syncopated jazz rhythms.",
    image: "https://images.unsplash.com/photo-1519892300165-cb5542fb47c7?q=80&w=1200&auto=format&fit=crop",
    tag: "Rhythm & Syncopation",
    accentColor: "from-rose-600 via-orange-500 to-yellow-600",
    glowColor: "#e11d48"
  },
  {
    id: 4,
    title: "Find Your Signature Voice",
    subtitle: "Vocal Mastery & Range",
    description: "Develop your range, warm-ups, and absolute vocal control.",
    image: "https://images.unsplash.com/photo-1516280440614-37939bbacd6a?q=80&w=1200&auto=format&fit=crop",
    tag: "Acoustic Vocals",
    accentColor: "from-pink-600 via-purple-600 to-rose-600",
    glowColor: "#db2777"
  }
];


const App = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [COURSES, setCourses] = useState([]);
  const [accessibleCourses, setAccessibleCourses] = useState({});

  const navigate = useNavigate();

  const userId = localStorage.getItem("userId") || "********";
  const userRole = localStorage.getItem("role") || "user"; 

  useEffect(() => {
    if (userId === "********") return;

    const userAccessRef = ref(db, `users/${userId}/accessibleCourses`);
    const unsubscribe = onValue(userAccessRef, (snapshot) => {
      setAccessibleCourses(snapshot.val() || {});
    });

    return () => unsubscribe();
  }, [userId]);

  useEffect(() => {
    const coursesRef = ref(db, "courses");
    const unsubscribe = onValue(coursesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const formattedList = Object.entries(data).map(([key, val]) => {
          const isAdmin = userRole === "admin";
          const hasAccess = isAdmin || !!accessibleCourses[key];

          return {
            dbKey: key,
            ...val,
            isLocked: !hasAccess 
          };
        }).reverse(); 
        
        setCourses(formattedList);
      } else {
        setCourses([]);
      }
    }, (error) => {
      console.error("Error fetching courses:", error);
    });

    return () => unsubscribe();
  }, [accessibleCourses, userRole]); 

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        document.getElementById('main-search')?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const filteredCourses = useMemo(() => {
    return COURSES.filter(course => {
      const titleMatch = (course.title || "").toLowerCase().includes(searchQuery.toLowerCase());
      const instructorMatch = (course.instructor || "").toLowerCase().includes(searchQuery.toLowerCase());
      return titleMatch || instructorMatch;
    });
  }, [searchQuery, COURSES]);

  const handleCourseClick = (course) => {
    if (course.isLocked) return;
    navigate(`/category/${course.dbKey}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[#FDFEFE] font-sans text-slate-900 selection:bg-indigo-100 selection:text-indigo-900 relative overflow-x-hidden">
      
      {/* Liquid background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-[-10%] left-[-5%] w-[50%] h-[50%] bg-indigo-200/40 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[0%] right-[-10%] w-[45%] h-[45%] bg-rose-200/30 rounded-full blur-[100px] animate-bounce" style={{ animationDuration: '10s' }} />
        <div className="absolute top-[20%] right-[10%] w-[35%] h-[35%] bg-cyan-100/40 rounded-full blur-[110px]" />
      </div>

      <Navbar />

      <main className="max-w-7xl mx-auto px-6 pt-28 pb-24 md:pt-32">

          <div className="animate-in fade-in duration-700">
            <div className="relative">
              <div className="grid lg:grid-cols-2 gap-16 items-center">
                <div>
                  <div className='ml-5 lg:block'>
                  <h2 className="text-5xl md:text-6xl font-black text-slate-950 mb-8 leading-[1.05] tracking-tighter">
                    My <br />
                    <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-500 to-rose-500">
                      Courses
                    </span>
                  </h2>
               
                  </div>



            
                </div>

              
              </div>
            </div>


             


            {}
            <div>
             

              {filteredCourses.filter((course) => !course.isLocked).length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                  {filteredCourses.filter((course) => !course.isLocked).map((course) => {
                    return (
                      <div 
                        key={course.dbKey}
                        onClick={() => handleCourseClick(course)}
                        className={`relative bg-white/40 backdrop-blur-3xl rounded-[2.8rem] p-5 border border-white/80 transition-all duration-700 group ${
                          course.isLocked 
                            ? "opacity-95 grayscale-[0.25] cursor-not-allowed" 
                            : "shadow-[0_20px_50px_-20px_rgba(0,0,0,0.04)] hover:shadow-[0_40px_80px_-20px_rgba(79,70,229,0.12)] hover:-translate-y-3 cursor-pointer"
                        }`}
                      >
                        {/* Artwork Cover Block */}
                        <div className="h-56 rounded-[2.3rem] relative overflow-hidden mb-6 shadow-inner bg-slate-900">
                          {/* Soft visual dynamic background color behind the image */}
                          <div className={`absolute inset-0 bg-gradient-to-br ${course.color || 'from-indigo-600 via-purple-650 to-pink-600'} opacity-15`} />
                          
                          {course.image ? (
                            <img 
                              src={course.image} 
                              alt={course.title} 
                              className={`w-full h-full object-cover transition-transform duration-[4000ms] ease-out ${course.isLocked ? "blur-[1.5px]" : "group-hover:scale-105"}`}
                              onError={(e) => {
                                e.target.style.display = 'none';
                              }}
                            />
                          ) : (
                            <div className={`w-full h-full bg-gradient-to-tr ${course.color || 'from-indigo-600 via-purple-650 to-pink-600'} flex items-center justify-center`}>
                              <Music className="w-10 h-10 text-white/30 animate-pulse" />
                            </div>
                          )}

                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/45 via-transparent to-black/10" />

                          <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-10">
                            <span className={`px-3 py-1.5 rounded-xl text-[9px] font-extrabold uppercase tracking-widest backdrop-blur-md shadow-sm border ${
                              course.isLocked 
                                ? "bg-slate-950/60 text-slate-300 border-white/10" 
                                : "bg-white/90 text-indigo-900 border-white"
                            }`}>
                              {course.isLocked ? "Premium VIP" : "Standard Open"}
                            </span>
                          </div>

                          {course.isLocked && (
                            <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px] flex items-center justify-center z-10">
                              <div className="bg-white/90 p-4 rounded-2xl shadow-2xl transform scale-100 transition-transform duration-500 group-hover:scale-110">
                                <Lock className="w-6 h-6 text-slate-900" />
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Detailed Metadata Block */}
                        <div className="px-2 pb-2">
                          <div className="flex items-center gap-1.5 mb-2.5">
                            <span className={`w-2.5 h-2.5 rounded-full bg-gradient-to-r ${course.color || 'from-indigo-500 to-purple-500'}`} />
                            <span className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-slate-400">Masterclass Syllabus</span>
                          </div>

                          <h4 className={`text-xl font-black mb-1 leading-snug tracking-tight line-clamp-1 transition-colors duration-300 ${
                            course.isLocked ? 'text-slate-500' : 'text-slate-950 group-hover:text-indigo-600'
                          }`}>
                            {course.title || "Untitled Masterclass"}
                          </h4>

                          <p className="text-xs text-slate-500/80 font-bold mb-3 uppercase tracking-wider">
                            By {course.instructor || "Lead Maestro Instructor"}
                          </p>

                          <p className="text-xs text-slate-400 font-semibold leading-relaxed line-clamp-2 mb-6 min-h-[32px]">
                            {course.description || "Start providing a beautiful description of the course elements on the editor workspace."}
                          </p>
                          
                          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                            <div className="flex flex-col">
                              <span className="text-[8px] font-black tracking-widest text-slate-400 uppercase mb-0.5">Syllabus Access</span>
                              <span className={`text-[10px] font-black tracking-[0.1em] uppercase ${course.isLocked ? 'text-indigo-600' : 'text-slate-900'}`}>
                                {course.isLocked ? "Unlock Access" : "Begin Session"}
                              </span>
                            </div>
                            <button className={`p-4 rounded-[1.5rem] transition-all duration-500 shadow-md ${
                              course.isLocked 
                                ? "bg-slate-100 text-slate-400 border border-slate-200" 
                                : "bg-slate-950 text-white shadow-indigo-100 hover:scale-105 active:scale-95"
                            }`}>
                              {course.isLocked ? <Lock className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current text-white" />}
                            </button>
                          </div>
                        </div>
                      </div>
                    )})}
                </div>
              ) : (
                <div className="py-32 text-center">
                  <div className="bg-white/30 backdrop-blur-2xl w-20 h-20 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-2xl border border-white/60">
                    <Music className="text-indigo-300 w-10 h-10" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-950 mb-3 tracking-tighter">Silence in the Studio</h3>
                  {/* <button onClick={() => setSearchQuery("")} className="bg-indigo-600 text-white px-10 py-4 rounded-[2rem] font-black text-[10px] uppercase tracking-widest mt-10 shadow-2xl">Reset Frequency</button> */}
                </div>
              )}
            </div>
          </div>
        
      </main>

      <Footer/>
    </div>
  );
};

export default App;