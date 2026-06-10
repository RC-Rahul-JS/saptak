import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  Search, User, PlayCircle, Star, Music, Guitar, 
  Drum, Piano, Mic2, Heart, Clock, ChevronRight,
  TrendingUp, Award, Users, BookOpen, Bell,
  Lock, Unlock, X, SlidersHorizontal, Command, ArrowRight,
  ArrowLeft, CheckCircle2, Play, Share2, Calendar,
  MoreVertical, Download, MessageSquare, Headphones, Sliders, Radio, MapPin, ListMusic
} from 'lucide-react';
import { useNavigate } from "react-router-dom";

import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getDatabase,
  ref,
  onValue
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

// Custom Shimmer CSS injection for luxury-grade skeleton states
const ShimmerStyles = () => (
  <style>{`
    @keyframes premiumShimmer {
      0% {
        background-position: -200% 0;
      }
      100% {
        background-position: 200% 0;
      }
    }
    .premium-shimmer {
      background: linear-gradient(
        90deg, 
        rgba(241, 245, 249, 0.6) 25%, 
        rgba(226, 232, 240, 0.9) 37%, 
        rgba(241, 245, 249, 0.6) 63%
      );
      background-size: 200% 100%;
      animation: premiumShimmer 1.8s ease-in-out infinite;
    }
    .dark-shimmer {
      background: linear-gradient(
        90deg, 
        rgba(30, 41, 59, 0.7) 25%, 
        rgba(51, 65, 85, 0.9) 37%, 
        rgba(30, 41, 59, 0.7) 63%
      );
      background-size: 200% 100%;
      animation: premiumShimmer 1.8s ease-in-out infinite;
    }
  `}</style>
);

// High-fidelity Navbar implementation
import Navbar from './Navbar';

// Premium Footer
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

const quick_button = [
  { 
    id: "my_coursea", 
    name: "My Courses", 
    icon: BookOpen, 
    color: "from-blue-500 to-cyan-500", 
    textClass: "text-blue-500", 
    bgClass: "bg-blue-50/70 border-blue-100",
    glowColor: "rgba(59, 130, 246, 0.15)",
    link: "/my-courses"
  },
  { 
    id: "ishala", 
    name: "iShala", 
    icon: ListMusic, 
    color: "from-amber-500 to-orange-500", 
    textClass: "text-amber-500", 
    bgClass: "bg-amber-50/70 border-amber-100", 
    glowColor: "rgba(245, 158, 11, 0.15)",
    link: "/ishala"
  },
  { 
    id: "Vibe", 
    name: "Vibe", 
    icon: Heart, 
    color: "from-rose-500 to-red-500", 
    textClass: "text-rose-500", 
    bgClass: "bg-rose-50/70 border-rose-100", 
    glowColor: "rgba(244, 63, 94, 0.15)",
    link : "/social"
  },
  { 
    id: "vocals", 
    name: "Ear Training", 
    icon: Play, 
    color: "from-pink-500 to-purple-500", 
    textClass: "text-pink-500", 
    bgClass: "bg-pink-50/70 border-pink-100", 
    glowColor: "rgba(236, 72, 153, 0.15)",
    link: "/ear-training"
  }
];

// High fidelity Image Slider Skeleton Loader with glowing ambient backdrop
const ImageSliderSkeleton = () => (
  <div className="relative w-full">
    {/* Soft ambient background glow - adjusted for light theme */}
    <div className="absolute -inset-10 rounded-[4rem] filter blur-[70px] opacity-40 -z-10 bg-indigo-100 animate-pulse" />
    
    {/* Main Container - Changed to white background with subtle border */}
    <div className="w-full aspect-[4/3] sm:aspect-[16/10] md:aspect-[16/10] lg:aspect-[1.1] rounded-[2rem] overflow-hidden border border-slate-200/60 bg-white p-8 flex flex-col justify-between relative shadow-sm">
      
      {/* Light theme shimmer overlay */}
      <div className="absolute inset-0 light-shimmer opacity-25" />
      
      {/* Top progress bars / dash indicators */}
      <div className="flex gap-1.5 w-full z-10">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-0.5 flex-1 bg-slate-200 rounded-full overflow-hidden" />
        ))}
      </div>
      
      {/* Content Skeleton Blocks - Changed from bg-white/* to bg-slate/* */}
      <div className="space-y-4 z-10 mt-auto max-w-sm sm:max-w-md">
        {/* Category/Tag */}
        <div className="w-24 h-5 rounded-lg bg-slate-100 premium-shimmer" />
        
        {/* Heading lines */}
        <div className="space-y-2">
          <div className="w-48 h-5 rounded bg-slate-200/70 premium-shimmer" />
          <div className="w-full h-8 rounded bg-slate-200 premium-shimmer" />
        </div>
        
        {/* Description lines */}
        <div className="space-y-1.5">
          <div className="w-full h-3 rounded bg-slate-100 premium-shimmer" />
          <div className="w-5/6 h-3 rounded bg-slate-100 premium-shimmer" />
        </div>
        
        {/* Button */}
        <div className="w-32 h-10 rounded-xl bg-slate-300/80 premium-shimmer mt-2" />
      </div>
    </div>
  </div>
);

// High fidelity Course Card Skeleton Loader
const CourseCardSkeleton = () => (
  <div className="relative bg-white/40 backdrop-blur-3xl rounded-[2.8rem] p-5 border border-white/80 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.04)]">
    {/* Artwork Cover Block Skeleton */}
    <div className="h-56 rounded-[2.3rem] relative overflow-hidden mb-6 bg-slate-100 premium-shimmer" />
    
    {/* Metadata Block Skeleton */}
    <div className="px-2 pb-2 space-y-4">
      <div className="flex items-center gap-1.5">
        <div className="w-3 h-3 rounded-full bg-slate-200 premium-shimmer" />
        <div className="w-28 h-3.5 rounded bg-slate-200 premium-shimmer" />
      </div>

      <div className="space-y-2">
        <div className="w-5/6 h-6 rounded-lg bg-slate-300 premium-shimmer" />
        <div className="w-1/2 h-4 rounded bg-slate-200 premium-shimmer" />
      </div>

      <div className="space-y-1.5">
        <div className="w-full h-3 rounded bg-slate-100 premium-shimmer" />
        <div className="w-11/12 h-3 rounded bg-slate-100 premium-shimmer" />
      </div>
      
      <div className="flex items-center justify-between pt-4 border-t border-slate-100/60">
        <div className="space-y-1.5">
          <div className="w-16 h-2 rounded bg-slate-100 premium-shimmer" />
          <div className="w-24 h-3.5 rounded bg-slate-200 premium-shimmer" />
        </div>
        <div className="w-12 h-12 rounded-[1.2rem] bg-slate-200 premium-shimmer" />
      </div>
    </div>
  </div>
);

const ImageSlider = ({ navigate, loading }) => {
  const [slides, setSlides] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  const SLIDE_DURATION = 4500;

  // Real-time Database Engine Sync for the Main Slider Frame
  useEffect(() => {
    const galleryRef = ref(db, 'gallery');

    const unsubscribe = onValue(galleryRef, 
      (snapshot) => {
        const data = snapshot.val();
        let cloudSlides = [];

        if (data) {
          cloudSlides = Object.keys(data).map(key => {
            const rawItem = data[key];
            const accents = [
              "from-indigo-600 via-purple-600 to-pink-600",
              "from-blue-600 via-cyan-600 to-indigo-700",
              "from-rose-600 via-orange-500 to-yellow-600",
              "from-pink-600 via-purple-600 to-rose-600"
            ];
            const glows = ["#4f46e5", "#2563eb", "#e11d48", "#db2777"];
            const randomIndex = Math.floor(Math.random() * accents.length);

            return {
              id: key,
              title: rawItem.title || "Studio Session Fragment",
              subtitle: rawItem.location || "BeatLab Live Space",
              description: rawItem.description && rawItem.description !== "No description provided." 
                ? rawItem.description 
                : "Realtime dynamic asset synchronization broadcast straight from the internal administrative interface dashboard.",
              url: rawItem.url || "https://placehold.co/800x600/4f46e5/ffffff?text=Studio+Session",
              location: rawItem.location || "Global Lab",
              date: rawItem.date || rawItem.createdAt || new Date().toISOString(),
              accentColor: accents[randomIndex],
              glowColor: glows[randomIndex]
            };
          });

          cloudSlides.sort((a, b) => new Date(b.date) - new Date(a.date));
          cloudSlides = cloudSlides.slice(0, 4);
        }

        setSlides(cloudSlides.length > 0 ? cloudSlides : FALLBACK_SLIDES);
      },
      (error) => {
        console.error("Realtime Database slider sync transaction error:", error);
        setSlides(FALLBACK_SLIDES);
      }
    );

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (slides.length === 0 || isPaused) return;

    const interval = setInterval(() => {
      setProgress(prev => {
        const next = prev + 1;
        if (next >= 100) {
          setCurrentSlide(curr => (curr + 1) % slides.length);
          return 0;
        }
        return next;
      });
    }, SLIDE_DURATION / 100);

    return () => clearInterval(interval);
  }, [slides.length, isPaused]);

  const handleNext = () => {
    if (slides.length === 0) return;
    setProgress(0);
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const handlePrev = () => {
    if (slides.length === 0) return;
    setProgress(0);
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleTouchStart = (e) => {
    setIsPaused(true);
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    setIsPaused(false);
    const difference = touchStartX.current - touchEndX.current;
    if (difference > 50) {
      handleNext();
    } else if (difference < -50) {
      handlePrev();
    }
  };

  // Render shimmer state if parent component indicates global database connection delay
  if (loading || slides.length === 0) {
    return <ImageSliderSkeleton />;
  }

  const activeSlide = slides[currentSlide];

  return (
    <div className="relative w-full">
      <div 
        className="absolute -inset-10 rounded-[4rem] filter blur-[70px] opacity-20 -z-10 transition-all duration-1000 ease-in-out"
        style={{ backgroundColor: activeSlide?.glowColor || '#4f46e5' }}
      />

      <div 
        className="relative w-full aspect-[4/3] sm:aspect-[16/10] md:aspect-[16/10] lg:aspect-[1.1] rounded-[2rem] overflow-hidden shadow-xl group border border-slate-100/50 bg-slate-950"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div onClick={() => navigate('/gallery')} className="absolute inset-0 w-full h-full cursor-pointer">
          {slides.map((slide, idx) => {
            const isActive = idx === currentSlide;
            return (
              <div 
                key={slide.id} 
                className={`absolute inset-0 w-full h-full transition-all duration-1000 ${
                  isActive ? 'opacity-100 scale-100 z-10' : 'opacity-0 scale-105 pointer-events-none z-0'
                }`}
              >
                <img 
                  src={slide.url} 
                  alt={slide.title}
                  className={`w-full h-full object-cover select-none transition-transform duration-[6000ms] ease-out ${
                    isActive ? 'scale-110' : 'scale-100'
                  }`}
                  onError={(e) => {
                    e.target.src = `https://placehold.co/800x600/4f46e5/ffffff?text=${encodeURIComponent(slide.title)}`;
                  }}
                />

                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-slate-950/20" />
                <div className="absolute inset-0 bg-gradient-to-r from-slate-950/70 via-transparent to-transparent hidden sm:block" />

                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 flex flex-col items-start text-white">
                  <span className="mb-2 px-2.5 py-0.5 bg-white/15 backdrop-blur-md rounded-lg text-[8px] font-black uppercase tracking-widest text-white border border-white/25 shadow-sm flex items-center gap-1">
                    <MapPin className="w-2.5 h-2.5" /> {slide.location}
                  </span>

                  <h3 className={`text-base sm:text-lg font-bold tracking-tight mb-0.5 text-slate-300 transform transition-all duration-700 delay-200 ${
                    isActive ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                  }`}>
                    {slide.title}
                  </h3>

                  <p className={`text-xl sm:text-2xl font-black mb-2 text-transparent bg-clip-text bg-gradient-to-r ${slide.accentColor} transform transition-all duration-700 delay-300 ${
                    isActive ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                  }`}>
                    {slide.subtitle}
                  </p>

                  <p className={`text-[11px] sm:text-xs text-slate-300 font-semibold max-w-sm sm:max-w-md leading-relaxed mb-4 line-clamp-2 transform transition-all duration-700 delay-400 ${
                    isActive ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                  }`}>
                    {slide.description}
                  </p>

                  <div className={`transform transition-all duration-700 delay-500 flex items-center gap-2 ${
                    isActive ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                  }`}>
                    <button className="flex items-center gap-1.5 bg-white text-slate-950 text-[9px] font-black uppercase tracking-wider px-4 py-2.5 rounded-xl shadow-md hover:scale-105 active:scale-95 transition-all">
                      <Play className="w-3 h-3 fill-current" /> Explore Media
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <button 
          onClick={handlePrev}
          className="absolute left-4 top-1/2 -translate-y-1/2 p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 backdrop-blur-md text-white opacity-0 group-hover:opacity-100 transition-all active:scale-90 shadow-xl z-20"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
        </button>
        <button 
          onClick={handleNext}
          className="absolute right-4 top-1/2 -translate-y-1/2 p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 backdrop-blur-md text-white opacity-0 group-hover:opacity-100 transition-all active:scale-90 shadow-xl z-20"
        >
          <ArrowRight className="w-3.5 h-3.5" />
        </button>

        <div className="absolute top-4 inset-x-4 flex gap-1.5 z-20">
          {slides.map((_, idx) => (
            <div 
              key={idx} 
              className="h-0.5 flex-1 bg-white/20 rounded-full overflow-hidden cursor-pointer backdrop-blur-sm"
              onClick={() => {
                setProgress(0);
                setCurrentSlide(idx);
              }}
            >
              <div 
                className="h-full bg-white rounded-full transition-all duration-75"
                style={{ 
                  width: `${idx === currentSlide ? progress : (idx < currentSlide ? 100 : 0)}%` 
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const App = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [COURSES, setCourses] = useState([]);
  const [accessibleCourses, setAccessibleCourses] = useState({});
  const [loading, setLoading] = useState(true);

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
    setLoading(true);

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
      setLoading(false);
    }, (error) => {
      console.error("Error fetching courses:", error);
      setLoading(false);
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
      <ShimmerStyles />
      
      {/* Liquid background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-[-10%] left-[-5%] w-[50%] h-[50%] bg-indigo-200/40 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[0%] right-[-10%] w-[45%] h-[45%] bg-rose-200/30 rounded-full blur-[100px] animate-bounce" style={{ animationDuration: '10s' }} />
        <div className="absolute top-[20%] right-[10%] w-[35%] h-[35%] bg-cyan-100/40 rounded-full blur-[110px]" />
      </div>

      <Navbar />

      <main className="max-w-7xl mx-auto px-6 pt-28 pb-24 md:pt-32">
        <div className="animate-in fade-in duration-700">
          <div className="relative mb-10">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <div>
                <div className='hidden lg:block'>
                  <h2 className="text-5xl md:text-6xl font-black text-slate-950 mb-8 leading-[1.05] tracking-tighter">
                    Compose Your <br />
                    <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-500 to-rose-500">
                      Own Future
                    </span>
                  </h2>
                  <p className="text-base text-slate-500 max-w-md mb-12 leading-relaxed font-medium">
                    Step-by-step guidance from the world's finest instrumentalists. 
                    Learn at your own pace, anywhere, anytime.
                  </p>
                </div>

                <div className="block lg:hidden mb-10">
                  <ImageSlider navigate={navigate} loading={loading} />
                </div>

                <div className="relative max-w-lg group">
                  <div className={`absolute -inset-1 bg-gradient-to-r from-indigo-400 via-purple-300 to-rose-400 rounded-[28px] blur-xl opacity-20 transition-opacity duration-700 ${isFocused ? 'opacity-40' : 'opacity-10'}`} />
                  
                  <div className={`relative flex items-center bg-white/40 backdrop-blur-3xl rounded-[24px] transition-all duration-700 border border-white/80 p-1.5 ${isFocused ? 'shadow-[0_20px_50px_-15px_rgba(79,70,229,0.2)] bg-white/60 border-indigo-200' : 'shadow-xl shadow-slate-200/10'}`}>
                    <div className="flex items-center flex-1 px-4">
                      <Search className={`w-5 h-5 mr-3 transition-all duration-500 ${isFocused ? 'text-indigo-600 rotate-90 scale-110' : 'text-slate-400'}`} />
                      <input 
                        id="main-search"
                        type="text"
                        placeholder="What do you want to learn?"
                        value={searchQuery}
                        onFocus={() => setIsFocused(true)}
                        onBlur={() => setIsFocused(false)}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full py-3.5 bg-transparent border-none focus:ring-0 text-slate-900 placeholder:text-slate-400 font-bold text-base tracking-tight"
                      />
                    </div>
                    <button className={`p-3.5 rounded-[18px] transition-all duration-500 transform ${isFocused ? 'bg-indigo-600 text-white scale-105 rotate-0 shadow-lg' : 'bg-slate-950 text-white -rotate-12 hover:rotate-0'}`}>
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="hidden lg:block relative">
                <ImageSlider navigate={navigate} loading={loading} />
              </div>
            </div>
          </div>

          <div className="mb-16 sm:mb-20">
            <div className="grid grid-cols-4 gap-2 sm:gap-4 md:gap-6">
              {quick_button.map((cat) => {
                const IconComponent = cat.icon;
                return (
                  <button
                    key={cat.id}
                    onClick={() => navigate(cat.link)}
                    className="relative rounded-2xl sm:rounded-[2.2rem] p-2.5 sm:p-5 md:p-6 text-center border transition-all duration-500 group select-none flex flex-col items-center justify-center gap-2 sm:gap-4 bg-white/40 backdrop-blur-xl border-slate-100/80 hover:border-slate-300 hover:bg-white/60 hover:-translate-y-1 hover:shadow-[0_15px_30px_-10px_rgba(0,0,0,0.05)] text-slate-800"
                  >
                    <div className={`w-11 h-11 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-xl sm:rounded-[1.5rem] md:rounded-[1.8rem] flex items-center justify-center border transition-all duration-500 ${cat.bgClass} ${cat.textClass} group-hover:rotate-6 group-hover:scale-110`}>
                      <IconComponent className="w-5 h-5 sm:w-7 sm:h-7 md:w-9 md:h-9" />
                    </div>

                    <div className="space-y-0.5">
                      <h4 className="text-[10px] sm:text-xs md:text-sm font-black tracking-tight text-slate-950">
                        {cat.name}
                      </h4>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-end justify-between mb-10">
              <div>
                <h3 className="text-2xl font-black text-slate-950 tracking-tighter mb-2">Featured Mastery</h3>
                <p className="text-[9px] text-slate-400 font-black tracking-[0.3em] uppercase">Premium Sessions</p>
              </div>
            </div>

            {loading ? (
              // Display elegant course grid skeletons while database connection/sync is taking place
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                {[1, 2, 3].map((idx) => (
                  <CourseCardSkeleton key={idx} />
                ))}
              </div>
            ) : filteredCourses.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                {filteredCourses.map((course) => (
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
                ))}
              </div>
            ) : (
              <div className="py-32 text-center">
                <div className="bg-white/30 backdrop-blur-2xl w-20 h-20 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-2xl border border-white/60">
                  <Music className="text-indigo-300 w-10 h-10" />
                </div>
                <h3 className="text-2xl font-black text-slate-950 mb-3 tracking-tighter">Silence in the Studio</h3>
                <button onClick={() => setSearchQuery("")} className="bg-indigo-600 text-white px-10 py-4 rounded-[2rem] font-black text-[10px] uppercase tracking-widest mt-10 shadow-2xl">Reset Frequency</button>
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