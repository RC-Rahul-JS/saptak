import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getDatabase, ref, onValue, set, update, remove } from 'firebase/database';
import { 
  GraduationCap, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  AlertTriangle, 
  Calendar, 
  ChevronRight, 
  ChevronLeft,
  Database,
  CloudLightning,
  Mail,
  Award,
  BookOpen,
  CalendarDays,
  User,
  Sparkles,
  Fingerprint,
  Eye
} from 'lucide-react';
import Navbar from './Navbar';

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

// Initialize Firebase App
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const db = getDatabase(app);

// Seed list used to populate database if it is empty on launch
const SAMPLE_STUDENTS = [
  { name: "Eleanor Pena", email: "eleanor.pena@school.com", roll: "1001", classId: "g10-math", attendance: { "2026-05-25": "present", "2026-05-26": "present", "2026-05-27": "present", "2026-05-28": "present", "2026-05-29": "present" } },
  { name: "Annette Black", email: "annette.black@school.com", roll: "1002", classId: "g10-math", attendance: { "2026-05-25": "present", "2026-05-26": "late", "2026-05-27": "present", "2026-05-28": "present", "2026-05-29": "late" } },
  { name: "Jerome Bell", email: "jerome.bell@school.com", roll: "1003", classId: "g10-math", attendance: { "2026-05-25": "absent", "2026-05-26": "absent", "2026-05-27": "present", "2026-05-28": "absent", "2026-05-29": "present" } },
  { name: "Albert Flores", email: "albert.flores@school.com", roll: "1004", classId: "g10-math", attendance: { "2026-05-25": "present", "2026-05-26": "present", "2026-05-27": "present", "2026-05-28": "late", "2026-05-29": "present" } },
  { name: "Theresa Webb", email: "theresa.webb@school.com", roll: "1005", classId: "g10-math", attendance: { "2026-05-25": "present", "2026-05-26": "present", "2026-05-27": "present", "2026-05-28": "present", "2026-05-29": "present" } },
];

export default function App() {
  const [students, setStudents] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState(localStorage.getItem("userId"));
  const [isLoading, setIsLoading] = useState(true);
  const [dbError, setDbError] = useState(null);
  const [toast, setToast] = useState(null);

  // Calendar Navigation States (Defaults to May 2026 based on mock records)
  const [calendarYear, setCalendarYear] = useState(2026);
  const [calendarMonth, setCalendarMonth] = useState(4); // 4 = May

  useEffect(() => {
    setIsLoading(true);
    const dbPath = `/users`;
    const usersRef = ref(db, dbPath);

    const unsubscribeData = onValue(usersRef, (snapshot) => {
      const data = snapshot.val();
      setDbError(null);
      if (data) {
        const usersList = Object.entries(data).map(([id, val]) => ({
          id,
          ...val
        })).sort((a, b) => (a.name || '').localeCompare(b.name || ''));
        
        setStudents(usersList);
        
        // Default to the first student if none selected yet
        if (usersList.length > 0 && !selectedStudentId) {
          setSelectedStudentId(usersList[0].id);
        }
      } else {
        setStudents([]);
        setSelectedStudentId("");
      }
      setIsLoading(false);
    }, (error) => {
      console.error("Database connection error:", error);
      setDbError(error.message);
      setIsLoading(false);
    });

    return () => unsubscribeData();
  }, [selectedStudentId]);

  const triggerToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  const handleSeedDatabase = async () => {
    try {
      setIsLoading(true);
      const updates = {};
      SAMPLE_STUDENTS.forEach((student, index) => {
        const studentId = `student_p_${Date.now()}_${index}`;
        updates[`/users/${studentId}`] = student;
      });

      await update(ref(db), updates);
      triggerToast("Database populated with premium student profiles!", "success");
    } catch (err) {
      console.error("Error seeding database:", err);
      triggerToast("Failed to seed profiles.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  // Find currently active student
  const activeStudent = useMemo(() => {
    return students.find(s => s.id === selectedStudentId) || null;
  }, [students, selectedStudentId]);

  const metrics = useMemo(() => {
    if (!activeStudent) return { total: 0, rate: 0, present: 0, absent: 0, late: 0, unmarked: 0 };
    const history = activeStudent.attendance || {};
    const records = Object.values(history);
    
    let present = 0, absent = 0, late = 0;
    records.forEach(val => {
      if (val === 'present') present++;
      else if (val === 'absent') absent++;
      else if (val === 'late') late++;
    });

    const totalCalculated = records.length;
    const rate = totalCalculated > 0 ? Math.round(((present + late) / totalCalculated) * 100) : 100;
    
    return { total: totalCalculated, rate, present, absent, late };
  }, [activeStudent]);

  // Determine achievement level badge
  const achievementLevel = useMemo(() => {
    const rate = metrics.rate;
    if (rate >= 95) return { text: "Outstanding Achiever", color: "text-emerald-700 bg-emerald-50 border-emerald-200", icon: Sparkles };
    if (rate >= 85) return { text: "Regular Attendance", color: "text-indigo-700 bg-indigo-50 border-indigo-200", icon: Award };
    if (rate >= 75) return { text: "Borderline Satisfactory", color: "text-amber-700 bg-amber-50 border-amber-200", icon: AlertTriangle };
    return { text: "Critical Alert Required", color: "text-rose-700 bg-rose-50 border-rose-200", icon: AlertTriangle };
  }, [metrics.rate]);

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  
  const handlePrevMonth = () => {
    if (calendarMonth === 0) {
      setCalendarMonth(11);
      setCalendarYear(prev => prev - 1);
    } else {
      setCalendarMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (calendarMonth === 11) {
      setCalendarMonth(0);
      setCalendarYear(prev => prev + 1);
    } else {
      setCalendarMonth(prev => prev + 1);
    }
  };

  const calendarDaysList = useMemo(() => {
    const firstDayIndex = new Date(calendarYear, calendarMonth, 1).getDay();
    const totalDays = new Date(calendarYear, calendarMonth + 1, 0).getDate();
    
    const days = [];
    // Blank alignment squares
    for (let i = 0; i < firstDayIndex; i++) {
      days.push({ dayNumber: null, dateKey: null });
    }
    // Days index mappings
    for (let d = 1; d <= totalDays; d++) {
      const formattedMonth = String(calendarMonth + 1).padStart(2, '0');
      const formattedDay = String(d).padStart(2, '0');
      const dateKey = `${calendarYear}-${formattedMonth}-${formattedDay}`;
      days.push({ dayNumber: d, dateKey });
    }
    return days;
  }, [calendarYear, calendarMonth]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans antialiased text-slate-800">
      
      {/* Toast Alert Indicator */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50">
          <div className={`flex items-center space-x-3 px-4 py-3 rounded-xl shadow-xl border text-white text-xs font-semibold ${
            toast.type === 'error' ? 'bg-rose-600 border-rose-500' : 
            toast.type === 'info' ? 'bg-slate-700 border-slate-600' : 'bg-indigo-600 border-indigo-500'
          }`}>
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Portal Header */}
      <Navbar/>

      {/* Main Single-Student Frame */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 mt-20">

        {/* Database state offline warning banner */}
        {dbError && (
          <div className="bg-rose-50 border border-rose-100 p-4 rounded-xl flex items-start space-x-3 text-xs">
            <AlertTriangle className="text-rose-500 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-rose-900">Database communication error</h4>
              <p className="text-rose-700">{dbError}</p>
            </div>
          </div>
        )}

        {/* Empty database state trigger */}
        {!isLoading && students.length === 0 && (
          <div className="bg-white border border-slate-200 p-10 rounded-2xl text-center space-y-4 max-w-lg mx-auto shadow-sm my-12">
            <CloudLightning className="mx-auto text-indigo-500 h-12 w-12" />
            <h3 className="text-base font-bold text-slate-900">No Student Records Found</h3>
            <p className="text-xs text-slate-500">
              Your Firebase Realtime Database path `/users` is currently empty. Click below to load demo profiles.
            </p>
            <button
              onClick={handleSeedDatabase}
              className="inline-flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition-all shadow-md"
            >
              <Database size={14} />
              <span>Seed Student Database</span>
            </button>
          </div>
        )}

       
        {/* Primary Multi-Column Dashboard Layout */}
        {activeStudent && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            
            {/* Left Hand: Student Identity & Dynamic Performance Statistics Card */}
            <div className="space-y-6">
              
              {/* Profile card */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="h-24 bg-gradient-to-r from-indigo-600 to-indigo-800 relative">
                  <div className="absolute top-4 right-4 bg-white/20 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-white/20 flex items-center space-x-1">
                    <Fingerprint size={12} />
                    <span>STUDENT ID</span>
                  </div>
                </div>

                <div className="px-6 pb-6 relative">
                  {/* Avatar wrapper */}
                  <div className="h-16 w-16 bg-white p-1 rounded-2xl shadow-md absolute -top-8 left-6">
                    <div className="h-full w-full bg-indigo-50 text-indigo-700 flex items-center justify-center font-extrabold text-lg rounded-xl">
                      {activeStudent.name?.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'ST'}
                    </div>
                  </div>

                  <div className="pt-10 space-y-4">
                    <div>
                      <h2 className="text-lg font-bold text-slate-900 leading-tight">{activeStudent.name}</h2>
                      <div className="flex items-center space-x-1.5 mt-1 text-slate-400">
                        <Mail size={12} />
                        <span className="text-xs font-semibold">{activeStudent.email}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
                      <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Roll ID</span>
                        <span className="font-extrabold text-slate-800">{activeStudent.roll || 'Unassigned'}</span>
                      </div>
                      <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Class Code</span>
                        <span className="font-extrabold text-slate-800 uppercase">{activeStudent.classId || 'N/A'}</span>
                      </div>
                    </div>

                    {/* Overall Progress Progress Arc card */}
                    <div className="border border-slate-100 rounded-xl p-4 bg-slate-50/50 flex items-center justify-between">
                      <div className="space-y-1">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Present Ratio</span>
                        <span className="text-3xl font-extrabold text-indigo-600 leading-tight">{metrics.rate}%</span>
                      </div>
                      
                      {/* Circle Ring progress */}
                      <div className="relative h-14 w-14">
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                          <path
                            className="text-slate-100"
                            strokeWidth="3"
                            stroke="currentColor"
                            fill="none"
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          />
                          <path
                            className={`transition-all duration-500 ${
                              metrics.rate >= 90 ? 'text-emerald-500' : metrics.rate >= 75 ? 'text-amber-500' : 'text-rose-500'
                            }`}
                            strokeWidth="3.5"
                            strokeDasharray={`${metrics.rate}, 100`}
                            strokeLinecap="round"
                            stroke="currentColor"
                            fill="none"
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-slate-500">
                          {metrics.rate}%
                        </div>
                      </div>
                    </div>

                    {/* Attendance Rank Badge */}
                    <div className={`p-3 rounded-xl border flex items-center space-x-2.5 text-xs font-semibold ${achievementLevel.color}`}>
                      <achievementLevel.icon size={16} className="shrink-0" />
                      <span>{achievementLevel.text}</span>
                    </div>

                  </div>
                </div>
              </div>

              {/* Total recorded stats break down */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400">Total Analytics Breakdown</h3>
                <div className="grid grid-cols-3 gap-2 text-center">
                  
                  <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl">
                    <span className="text-xl font-extrabold text-emerald-700 block leading-tight">{metrics.present}</span>
                    <span className="text-[10px] font-bold text-emerald-600 block uppercase tracking-wider mt-1">Present</span>
                  </div>

                  <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl">
                    <span className="text-xl font-extrabold text-amber-700 block leading-tight">{metrics.late}</span>
                    <span className="text-[10px] font-bold text-amber-600 block uppercase tracking-wider mt-1">Late</span>
                  </div>

                  <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl">
                    <span className="text-xl font-extrabold text-rose-700 block leading-tight">{metrics.absent}</span>
                    <span className="text-[10px] font-bold text-rose-600 block uppercase tracking-wider mt-1">Absent</span>
                  </div>

                </div>
              </div>

            </div>

            {/* Right Hand: Massive Monthly Calendar Sheet (Static View Only) */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
              
              {/* Calendar control bar */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
                    <CalendarDays size={18} className="text-indigo-600" />
                    <span>Attendance Ledger Calendar</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">Read-only student log sheets matching the selected month grid</p>
                </div>

                {/* Calendar Navigator */}
                <div className="flex items-center space-x-2 bg-slate-50 border border-slate-200 rounded-xl p-1 self-start sm:self-auto">
                  <button 
                    onClick={handlePrevMonth}
                    className="p-1.5 hover:bg-white rounded-lg transition-colors text-slate-600"
                    title="Previous Month"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <span className="text-xs font-bold text-slate-700 min-w-[120px] text-center">
                    {monthNames[calendarMonth]} {calendarYear}
                  </span>
                  <button 
                    onClick={handleNextMonth}
                    className="p-1.5 hover:bg-white rounded-lg transition-colors text-slate-600"
                    title="Next Month"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>

              {/* Grid Body */}
              <div className="space-y-4">
                <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-slate-400 uppercase tracking-widest pb-2 border-b border-slate-100">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(label => (
                    <div key={label} className="py-1">{label}</div>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-2.5">
                  {calendarDaysList.map((cell, idx) => {
                    if (!cell.dayNumber) {
                      return <div key={`empty-${idx}`} className="aspect-square bg-transparent rounded-xl" />;
                    }

                    // Extract status from active user node
                    const status = activeStudent.attendance?.[cell.dateKey] || 'unmarked';

                    let cellStyle = "border-slate-200 bg-white text-slate-700";
                    if (status === 'present') {
                      cellStyle = "bg-emerald-500 text-white border-transparent shadow-sm shadow-emerald-500/10";
                    } else if (status === 'late') {
                      cellStyle = "bg-amber-500 text-white border-transparent shadow-sm shadow-amber-500/10";
                    } else if (status === 'absent') {
                      cellStyle = "bg-rose-500 text-white border-transparent shadow-sm shadow-rose-500/10";
                    }

                    return (
                      <div
                        key={cell.dateKey}
                        className={`aspect-square rounded-xl border flex flex-col items-center justify-center font-bold text-sm transition-all relative select-none ${cellStyle}`}
                      >
                        <span>{cell.dayNumber}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Color Coding Guideline Bar */}
              <div className="flex flex-wrap items-center gap-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider justify-center pt-4 border-t border-slate-100">
                <span className="flex items-center space-x-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  <span>Present</span>
                </span>
                <span className="flex items-center space-x-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                  <span>Late</span>
                </span>
                <span className="flex items-center space-x-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                  <span>Absent</span>
                </span>
                <span className="flex items-center space-x-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-white border border-slate-300" />
                  <span>Unmarked</span>
                </span>
              </div>

            </div>

          </div>
        )}

      </main>

    </div>
  );
}