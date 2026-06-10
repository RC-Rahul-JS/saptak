import React, { useState, useMemo, useEffect } from 'react';
import { 
  Search, User, PlayCircle, Star, Music, Guitar, 
  Drum, Piano, Mic2, Heart, Clock, ChevronRight,
  TrendingUp, Award, Users, BookOpen, Bell,
  Lock, Unlock, X, SlidersHorizontal, Command, ArrowRight,
  ArrowLeft, CheckCircle2, Play, Share2, Calendar,
  MoreVertical, Download, MessageSquare
} from 'lucide-react';
import { useNavigate, useParams } from "react-router-dom";
import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getDatabase,
  ref,
  push,
  set,
  onValue,
  remove,
  query,
  orderByChild,
  equalTo,
} from "firebase/database";

import Navbar from "./Navbar";

// Inline Footer to guarantee standalone execution
function Footer() {
  return (
    <footer className="bg-slate-50 border-t border-slate-100 py-12 mt-auto">
      <div className="max-w-7xl mx-auto px-6 text-center md:flex md:justify-between md:text-left items-center">
        <p className="text-xs text-slate-400 font-medium">
          &copy; {new Date().getFullYear()} SyllabusPortal. Designed for accelerated visual learning.
        </p>
        <div className="flex justify-center gap-6 mt-4 md:mt-0 text-[10px] font-bold uppercase tracking-widest text-slate-400">
          <a href="#terms" className="hover:text-indigo-600 transition">Terms</a>
          <a href="#privacy" className="hover:text-indigo-600 transition">Privacy Policy</a>
          <a href="#support" className="hover:text-indigo-600 transition">Get Help</a>
        </div>
      </div>
    </footer>
  );
}

const COURSES = [
  {
    id: 1,
    title: "Classical Piano Mastery",
    instructor: "Dr. Elena Rossi",
    category: "Piano",
    rating: 4.9,
    reviews: 1240,
    duration: "12h 30m",
    level: "Beginner",
    isLocked: false,
    color: "from-indigo-500/80 to-purple-600/80",
    icon: <Piano className="w-6 h-6 text-white" />,
    description: "Master the fundamentals of classical piano from posture to complex nocturnes. This course covers the technical precision required for professional performance.",
    students: "12.4k",
    lessons: [
      { id: 'l1', title: 'The Anatomy of the Piano', duration: '12:45', completed: true, type: 'Video' },
      { id: 'l2', title: 'Proper Posture & Hand Position', duration: '18:20', completed: true, type: 'Video' },
      { id: 'l3', title: 'Understanding the Staff', duration: '25:00', completed: false, type: 'Video' },
      { id: 'l4', title: 'Basic Scale Theory', duration: '15:30', completed: false, type: 'Practice' },
      { id: 'l5', title: 'First Two-Handed Exercise', duration: '30:00', completed: false, type: 'Video' },
    ]
  },
  {
    id: 2,
    title: "Electric Guitar Fundamentals",
    instructor: "Mark Hendrix",
    category: "Guitar",
    rating: 4.8,
    reviews: 856,
    duration: "8h 15m",
    level: "Intermediate",
    isLocked: true,
    color: "from-cyan-500/80 to-blue-600/80",
    icon: <Guitar className="w-6 h-6 text-white" />,
    description: "Dive deep into the world of electric guitar. Learn tone shaping, advanced scales, and the secrets of legendary solos.",
    students: "8.2k",
    lessons: [
      { id: 'g1', title: 'Introduction to Tone', duration: '10:00', completed: false, type: 'Video' },
      { id: 'g2', title: 'The Pentatonic Scale', duration: '22:00', completed: false, type: 'Video' },
      { id: 'g3', title: 'Power Chords Mastery', duration: '14:00', completed: false, type: 'Video' },
    ]
  },
  {
    id: 3,
    title: "Jazz Drumming Techniques",
    instructor: "Sarah 'Beat' Jones",
    category: "Drums",
    rating: 4.7,
    reviews: 432,
    duration: "15h 45m",
    level: "Advanced",
    isLocked: true,
    color: "from-rose-500/80 to-orange-500/80",
    icon: <Drum className="w-6 h-6 text-white" />,
    description: "Explore the rhythm of jazz. Focus on syncopation, brush techniques, and polyrhythms used by world-class jazz drummers.",
    students: "4.1k",
    lessons: [
      { id: 'd1', title: 'The Swing Feel', duration: '20:00', completed: false, type: 'Video' },
      { id: 'd2', title: 'Ride Cymbal Variations', duration: '18:00', completed: false, type: 'Practice' },
    ]
  },
  {
    id: 4,
    title: "Vocal Power & Range",
    instructor: "Michael Vane",
    category: "Vocal",
    rating: 4.9,
    reviews: 2100,
    duration: "6h 20m",
    level: "All Levels",
    isLocked: false,
    color: "from-fuchsia-500/80 to-pink-600/80",
    icon: <Mic2 className="w-6 h-6 text-white" />,
    description: "Unlock your voice's full potential. Professional techniques for breath control, range expansion, and vocal health.",
    students: "21.5k",
    lessons: [
      { id: 'v1', title: 'Breath Control Basics', duration: '15:00', completed: true, type: 'Video' },
      { id: 'v2', title: 'Vocal Warmups', duration: '12:00', completed: false, type: 'Practice' },
      { id: 'v3', title: 'Expanding Your Mix', duration: '25:00', completed: false, type: 'Video' },
    ]
  }
];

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

const CourseDetail = ({ course, onBack }) => {
  const navigate = useNavigate();
  return (
    <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
      {/* Header / Hero Section */}
      <div className="relative mb-12">
        <button 
          onClick={onBack}
          className="mb-8 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-indigo-600 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Discovery
        </button>

        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black text-slate-950 tracking-tighter mb-4 sm:mb-6 leading-[1.1]">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-500 to-rose-500">
              {course.title || "Curriculum Overview"}
            </span>
          </h1>
          <p className="text-xs sm:text-sm md:text-base text-slate-500 max-w-xl mx-auto leading-relaxed font-medium mb-8 sm:mb-10 px-2">
            {course.description || "Select and study chapters structured dynamically by your instructors."}
          </p>
        </div>
      </div>

      {/* --- LESSON LIST SECTION --- */}
      <div className="grid lg:grid-cols-12 gap-12 mb-24">
        <div className="lg:col-span-12">
          <div className="flex items-center justify-between mb-8 max-w-4xl mx-auto">
            <h3 className="text-2xl font-black text-slate-950 tracking-tighter">Curriculum</h3>
            <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest bg-indigo-50 px-3 py-1.5 rounded-lg">
              {course.lessons?.length || 0} Modules
            </span>
          </div>

          <div className="space-y-4 max-w-4xl mx-auto">
            {course.lessons && course.lessons.length > 0 ? (
              course.lessons.map((lesson, idx) => (
                <div 
                  onClick={() => {!lesson.isLocked && navigate('/lessons/' + lesson.id)}}
                  key={lesson.id}
                  className={`group relative bg-white/30 backdrop-blur-xl border border-white/60 rounded-3xl p-6 transition-all duration-300 ${!lesson.isLocked ? 'hover:shadow-xl hover:shadow-indigo-100/30 cursor-pointer' : ''} flex items-center gap-6 ${lesson.completed ? 'bg-emerald-50/20' : ''}`}
                >
                  <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center font-black text-slate-400 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                    {lesson.indexNumber !== undefined && lesson.indexNumber !== "" ? lesson.indexNumber : idx + 1}
                  </div>

                  <div className="flex-grow">
                    <div className="flex items-center gap-3 mb-1">
                      {/* {lesson.indexNumber !== undefined && lesson.indexNumber !== "" && (
                        <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded text-[9px] font-black bg-indigo-50 text-indigo-750 border border-indigo-150">
                          #{lesson.indexNumber}
                        </span>
                      )} */}
                      <h4 className="text-base font-black text-slate-900 tracking-tight">{lesson.title}</h4>
                      {lesson.completed && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      )}
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" /> {lesson.duration || '10:00'}
                      </span>
                      <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">
                        {lesson.type || 'Video'}
                      </span>
                    </div>
                  </div>

                  <div className="flex-shrink-0">
                    {lesson.isLocked ? (
                      <div className="p-3 bg-slate-50 text-slate-300 rounded-xl">
                        <Lock className="w-5 h-5" />
                      </div>
                    ) : (
                      <button className="p-3 bg-white border border-slate-100 text-slate-900 rounded-xl hover:bg-slate-950 hover:text-white transition-all shadow-sm">
                        <PlayCircle className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12 bg-slate-50/50 rounded-3xl border border-dashed border-slate-200">
                <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <p className="text-sm font-semibold text-slate-500">No structured chapters mapped yet for this course</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCourse, setselectedCourse] = useState({});
  const [accessibleLessons, setAccessibleLessons] = useState({});

  const userId = localStorage.getItem("userId") || "********";
  const userRole = localStorage.getItem("role") || "user";

  // 1. Listen to the logged-in user's accessible lessons permissions
  useEffect(() => {
    if (userId === "********") return;

    const userLessonsRef = ref(db, `users/${userId}/accessibleLessons`);
    const unsubscribe = onValue(userLessonsRef, (snapshot) => {
      setAccessibleLessons(snapshot.val() || {});
    });

    return () => unsubscribe();
  }, [userId]);

  // 2. Fetch course data, query associated media lessons and organize them by Index Number
  useEffect(() => {
    const coursesRef = ref(db, `levels/${id}`);
    let unsubscribeMedia = null;

    const unsubscribeCourse = onValue(coursesRef, (snapshot) => {
      const courseData = snapshot.val();

      if (courseData) {
        const mediaQuery = query(
          ref(db, "media"),
          orderByChild("levelId"),
          equalTo(id)
        );

        if (unsubscribeMedia) unsubscribeMedia();

        unsubscribeMedia = onValue(mediaQuery, (mediaSnapshot) => {
          let lessons = [];

          if (mediaSnapshot.exists()) {
            const mediaData = mediaSnapshot.val();

            lessons = Object.keys(mediaData).map((key) => {
              const isAdmin = userRole === "admin";
              const hasAccess = isAdmin || !!accessibleLessons[key];

              return {
                id: key,
                ...mediaData[key],
                duration: '10:00', 
                completed: false, 
                type: 'Video', 
                isLocked: !hasAccess
              };
            });

            // STRICT ASCENDING ORDER BY INDEX NUMBER (Unindexed items placed at the bottom)
            lessons.sort((a, b) => {
              const valA = a.indexNumber !== undefined && a.indexNumber !== "" && a.indexNumber !== null ? Number(a.indexNumber) : 999999;
              const valB = b.indexNumber !== undefined && b.indexNumber !== "" && b.indexNumber !== null ? Number(b.indexNumber) : 999999;
              
              if (valA !== valB) {
                return valA - valB;
              }
              // Fallback to title comparison to maintain consistent sorting
              return (a.title || "").localeCompare(b.title || "");
            });
          }

          setselectedCourse({
            ...courseData,
            lessons,
          });
        });

      } else {
        setselectedCourse({});
      }
    });

    return () => {
      unsubscribeCourse();
      if (unsubscribeMedia) unsubscribeMedia();
    };
  }, [id, accessibleLessons, userRole]);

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

  return (
    <div className="min-h-screen bg-[#FDFEFE] font-sans text-slate-900 selection:bg-indigo-100 selection:text-indigo-900 relative overflow-x-hidden flex flex-col">
      
      {/* --- LIQUID GLASS BACKGROUND ELEMENTS --- */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-[-10%] left-[-5%] w-[50%] h-[50%] bg-indigo-200/40 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[0%] right-[-10%] w-[45%] h-[45%] bg-rose-200/30 rounded-full blur-[100px] animate-bounce" style={{ animationDuration: '10s' }} />
        <div className="absolute top-[20%] right-[10%] w-[35%] h-[35%] bg-cyan-100/40 rounded-full blur-[110px]" />
      </div>

      {/* Fixed Navigation */}
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 pt-28 pb-24 md:pt-32 w-full flex-grow">
        <CourseDetail course={selectedCourse} onBack={() => navigate('/')} />
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}