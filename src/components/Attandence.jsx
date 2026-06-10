import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getDatabase, ref, onValue, set, update, remove } from 'firebase/database';
import { 
  GraduationCap, 
  Users, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Search, 
  Download, 
  AlertTriangle, 
  Calendar, 
  ChevronRight, 
  ChevronLeft,
  Database,
  CloudLightning,
  CalendarDays,
  Filter,
  UserMinus,
  Sparkles,
  Layers,
  Award
} from 'lucide-react';

// --- Firebase Configuration ---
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

// Initialize Firebase App securely in sandbox environments
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const db = getDatabase(app);

import AdminNavbar from './AdminNavbar';
// Helper function to dynamically generate a rolling 5-day window ending on the current calendar day
const generateTrackingDates = () => {
  const dates = [];
  for (let i = 4; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    dates.push(`${year}-${month}-${day}`);
  }
  return dates;
};

// Auto-generated list of tracking dates ending on today
const TRACKING_DATES = generateTrackingDates();

// Seed list mapped dynamically to active tracking dates so that seeded data is always active
const SAMPLE_STUDENTS = [
  { name: "Eleanor Pena", email: "eleanor.pena@school.com", roll: "1001", classId: "g10-math", branch: "Branch 1", attendance: { [TRACKING_DATES[0]]: "present", [TRACKING_DATES[1]]: "present", [TRACKING_DATES[2]]: "present", [TRACKING_DATES[3]]: "present", [TRACKING_DATES[4]]: "present" } },
  { name: "Annette Black", email: "annette.black@school.com", roll: "1002", classId: "g10-math", branch: "Branch 2", attendance: { [TRACKING_DATES[0]]: "present", [TRACKING_DATES[1]]: "late", [TRACKING_DATES[2]]: "present", [TRACKING_DATES[3]]: "present", [TRACKING_DATES[4]]: "late" } },
  { name: "Jerome Bell", email: "jerome.bell@school.com", roll: "1003", classId: "g10-math", branch: "Branch 1", attendance: { [TRACKING_DATES[0]]: "absent", [TRACKING_DATES[1]]: "absent", [TRACKING_DATES[2]]: "present", [TRACKING_DATES[3]]: "absent", [TRACKING_DATES[4]]: "present" } },
  { name: "Albert Flores", email: "albert.flores@school.com", roll: "1004", classId: "g10-math", branch: "Branch 2", attendance: { [TRACKING_DATES[0]]: "present", [TRACKING_DATES[1]]: "present", [TRACKING_DATES[2]]: "present", [TRACKING_DATES[3]]: "late", [TRACKING_DATES[4]]: "present" } },
  { name: "Theresa Webb", email: "theresa.webb@school.com", roll: "1005", classId: "g10-math", branch: "Branch 1", attendance: { [TRACKING_DATES[0]]: "present", [TRACKING_DATES[1]]: "present", [TRACKING_DATES[2]]: "present", [TRACKING_DATES[3]]: "present", [TRACKING_DATES[4]]: "present" } },
  { name: "Marvin McKinney", email: "marvin.mckinney@school.com", roll: "1006", classId: "g11-science", branch: "Branch 2", attendance: { [TRACKING_DATES[0]]: "present", [TRACKING_DATES[1]]: "present", [TRACKING_DATES[2]]: "late", [TRACKING_DATES[3]]: "present", [TRACKING_DATES[4]]: "present" } },
  { name: "Darlene Robertson", email: "darlene.rob@school.com", roll: "1007", classId: "g11-science", branch: "Branch 1", attendance: { [TRACKING_DATES[0]]: "present", [TRACKING_DATES[1]]: "absent", [TRACKING_DATES[2]]: "present", [TRACKING_DATES[3]]: "present", [TRACKING_DATES[4]]: "absent" } },
  { name: "Courtney Henry", email: "courtney.h@school.com", roll: "1101", classId: "g11-science", branch: "Branch 2", attendance: { [TRACKING_DATES[0]]: "present", [TRACKING_DATES[1]]: "present", [TRACKING_DATES[2]]: "present", [TRACKING_DATES[3]]: "present", [TRACKING_DATES[4]]: "present" } },
  { name: "Arlene McCoy", email: "arlene.mccoy@school.com", roll: "1104", classId: "g12-history", branch: "Branch 1", attendance: { [TRACKING_DATES[0]]: "absent", [TRACKING_DATES[1]]: "present", [TRACKING_DATES[2]]: "late", [TRACKING_DATES[3]]: "absent", [TRACKING_DATES[4]]: "late" } },
  { name: "Leslie Alexander", email: "leslie.alex@school.com", roll: "1105", classId: "g12-history", branch: "Branch 2", attendance: { [TRACKING_DATES[0]]: "present", [TRACKING_DATES[1]]: "present", [TRACKING_DATES[2]]: "present", [TRACKING_DATES[3]]: "present", [TRACKING_DATES[4]]: "present" } },
];

// Inlined Navbar component matching the structural requirement
// function AdminNavbar({ metrics }) {
//   return (
//     <header className="bg-white border-b border-slate-200 sticky top-0 z-40 backdrop-blur-md bg-white/95 shrink-0">
//       <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-4">
//         <div className="flex items-center gap-3">
//           <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white flex items-center justify-center font-bold shadow-md shadow-indigo-100">
//             <Sparkles size={18} className="animate-spin-slow" />
//           </div>
//           <div className="text-center sm:text-left">
//             <h1 className="font-extrabold text-slate-800 tracking-tight text-sm uppercase">EduTrack Admin</h1>
//             <p className="text-[10px] text-indigo-600 font-bold uppercase tracking-wider">Attendance Analytics Hub</p>
//           </div>
//         </div>
        
//         {/* Live System Level Counters */}
//         {metrics && (
//           <div className="flex flex-wrap items-center justify-center gap-2">
//             <div className="flex items-center gap-2 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100 text-[11px] font-bold text-slate-500 uppercase tracking-wide">
//               <Users size={12} className="text-indigo-500" />
//               <span>Students: {metrics.total}</span>
//             </div>
//             <div className="flex items-center gap-2 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100 text-[11px] font-bold text-slate-500 uppercase tracking-wide">
//               <Layers size={12} className="text-amber-500" />
//               <span>Branches: {metrics.branches}</span>
//             </div>
//             <div className="flex items-center gap-2 bg-emerald-50 px-2.5 py-1.5 rounded-lg border border-emerald-100 text-[11px] font-bold text-emerald-700 uppercase tracking-wide">
//               <Award size={12} className="text-emerald-500" />
//               <span>Avg Rate: {metrics.avgGlobalRate}%</span>
//             </div>
//           </div>
//         )}
//       </div>
//     </header>
//   );
// }

export default function App() {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dbError, setDbError] = useState(null);
  
  // Filtering states - Updated default date to automatically select today (TRACKING_DATES[4])
  const [selectedDate, setSelectedDate] = useState(TRACKING_DATES[4]);
  const [selectedClassId, setSelectedClassId] = useState("All");
  const [selectedBranchFilter, setSelectedBranchFilter] = useState("All"); // Branch Filter state
  const [statusFilter, setStatusFilter] = useState("All"); // 'All', 'present', 'late', 'absent', 'unmarked'
  const [searchQuery, setSearchQuery] = useState("");
  
  // Interactive Overlays & Modals
  const [toast, setToast] = useState(null);
  const [detailStudent, setDetailStudent] = useState(null);

  // Calendar Logic States (within Modal) - Automatically defaults to actual current year and month
  const [calendarYear, setCalendarYear] = useState(new Date().getFullYear());
  const [calendarMonth, setCalendarMonth] = useState(new Date().getMonth()); // 0-indexed month

  // --- Realtime DB Sync ---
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
        setUsers(usersList);
      } else {
        setUsers([]);
      }
      setIsLoading(false);
    }, (error) => {
      console.error("Database connection error:", error);
      setDbError(error.message);
      setIsLoading(false);
    });

    return () => unsubscribeData();
  }, []);

  // --- Helper Toasts ---
  const triggerToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  // --- Realtime DB Mutations ---
  const handleSeedDatabase = async () => {
    try {
      setIsLoading(true);
      const updates = {};
      SAMPLE_STUDENTS.forEach((student, index) => {
        const studentId = `student_${Date.now()}_${index}`;
        updates[`/users/${studentId}`] = student;
      });

      await update(ref(db), updates);
      triggerToast("Database seeded with sample school register!", "success");
    } catch (err) {
      console.error("Error seeding database:", err);
      triggerToast("Failed to seed database.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = async (studentId, status) => {
    try {
      const studentRef = ref(db, `/users/${studentId}/attendance/${selectedDate}`);
      await set(studentRef, status);
      triggerToast(`Attendance logged successfully`, 'success');
    } catch (err) {
      console.error("Failed to update status:", err);
      triggerToast("Error updating database record", "error");
    }
  };

  // Toggle calendar cell status directly
  const handleCalendarToggle = async (studentId, dateKey, currentStatus) => {
    let nextStatus = 'present';
    if (currentStatus === 'present') nextStatus = 'late';
    else if (currentStatus === 'late') nextStatus = 'absent';
    else if (currentStatus === 'absent') nextStatus = 'unmarked';

    try {
      const cellRef = ref(db, `/users/${studentId}/attendance/${dateKey}`);
      if (nextStatus === 'unmarked') {
        await remove(cellRef);
      } else {
        await set(cellRef, nextStatus);
      }
      triggerToast(`Updated attendance for ${dateKey}`, 'info');

      // Update local state if the detailed student modal is currently open
      if (detailStudent && detailStudent.id === studentId) {
        setDetailStudent(prev => {
          const updatedAttendance = { ...(prev.attendance || {}) };
          if (nextStatus === 'unmarked') {
            delete updatedAttendance[dateKey];
          } else {
            updatedAttendance[dateKey] = nextStatus;
          }
          return { ...prev, attendance: updatedAttendance };
        });
      }
    } catch (err) {
      console.error("Failed to cycle status via calendar grid:", err);
      triggerToast("Error writing to database", "error");
    }
  };

  const handleSetAllAttendance = async (status) => {
    const visibleButUnmarked = filteredStudents.filter(s => (s.attendance?.[selectedDate] || 'unmarked') !== status);
    if (visibleButUnmarked.length === 0) {
      triggerToast("No eligible unmarked students in selection", "warning");
      return;
    }
    
    try {
      const updates = {};
      visibleButUnmarked.forEach(student => {
        updates[`/users/${student.id}/attendance/${selectedDate}`] = status;
      });

      await update(ref(db), updates);
      triggerToast(`Marked ${visibleButUnmarked.length} students as ${status.toUpperCase()}`, 'info');
    } catch (err) {
      console.error("Bulk update action failed:", err);
      triggerToast("Failed to execute bulk update", "error");
    }
  };

  // --- Analytical Calculations & Filter Pipelines ---
  const getIndividualMetrics = (student) => {
    const history = student.attendance || {};
    const records = Object.values(history);
    if (records.length === 0) return { total: 0, rate: 100, present: 0, absent: 0, late: 0 };

    let present = 0, absent = 0, late = 0;
    records.forEach(val => {
      if (val === 'present') present++;
      else if (val === 'absent') absent++;
      else if (val === 'late') late++;
    });

    const rate = Math.round(((present + late) / records.length) * 100);
    return { total: records.length, rate, present, absent, late };
  };

  // Live aggregated navbar stats over entire dataset
  const navbarMetrics = useMemo(() => {
    const total = users.length;
    const branchesSet = new Set(users.map(u => u.branch || "Branch 1"));
    
    let totalRates = 0;
    let studentsWithRecords = 0;
    
    users.forEach(student => {
      const { total: recs, rate } = getIndividualMetrics(student);
      if (recs > 0) {
        totalRates += rate;
        studentsWithRecords++;
      }
    });

    const avgGlobalRate = studentsWithRecords > 0 ? Math.round(totalRates / studentsWithRecords) : 100;

    return {
      total,
      branches: branchesSet.size || 0,
      avgGlobalRate
    };
  }, [users]);

  // Date-specific Stats for visual sparklines & badges
  const getDateSpecificRate = (dateString) => {
    const classGroup = users.filter(s => {
      const matchesClass = selectedClassId === "All" || s.classId === selectedClassId;
      const matchesBranch = selectedBranchFilter === "All" || (s.branch || "Branch 1") === selectedBranchFilter;
      return matchesClass && matchesBranch;
    });

    if (classGroup.length === 0) return null;
    let countedPresentOrLate = 0;
    let totalMarked = 0;
    classGroup.forEach(s => {
      const status = s.attendance?.[dateString];
      if (status) {
        totalMarked++;
        if (status === 'present' || status === 'late') {
          countedPresentOrLate++;
        }
      }
    });
    return totalMarked > 0 ? Math.round((countedPresentOrLate / totalMarked) * 100) : null;
  };

  // Main list filters combining text search, Class, Branch and Attendance Statuses
  const filteredStudents = useMemo(() => {
    return users.filter(student => {
      const matchesClass = selectedClassId === "All" || student.classId === selectedClassId;
      const matchesBranch = selectedBranchFilter === "All" || (student.branch || "Branch 1") === selectedBranchFilter;
      const matchesSearch = student.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            student.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            student.branch?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const currentStatus = student.attendance?.[selectedDate] || 'unmarked';
      const matchesStatus = statusFilter === "All" || currentStatus === statusFilter;

      return matchesClass && matchesBranch && matchesSearch && matchesStatus;
    });
  }, [users, selectedClassId, selectedBranchFilter, searchQuery, selectedDate, statusFilter]);

  // Status-specific counters for current Date
  const statusCounters = useMemo(() => {
    const classGroup = users.filter(s => {
      const matchesClass = selectedClassId === "All" || s.classId === selectedClassId;
      const matchesBranch = selectedBranchFilter === "All" || (s.branch || "Branch 1") === selectedBranchFilter;
      return matchesClass && matchesBranch;
    });

    let counts = { All: classGroup.length, present: 0, late: 0, absent: 0, unmarked: 0 };
    
    classGroup.forEach(student => {
      const status = student.attendance?.[selectedDate] || 'unmarked';
      if (status === 'present') counts.present++;
      else if (status === 'late') counts.late++;
      else if (status === 'absent') counts.absent++;
      else counts.unmarked++;
    });

    return counts;
  }, [users, selectedClassId, selectedBranchFilter, selectedDate]);

  // Aggregate stats over currently selected date + filter context
  const aggregatedStats = useMemo(() => {
    const targetGroup = users.filter(s => {
      const matchesClass = selectedClassId === "All" || s.classId === selectedClassId;
      const matchesBranch = selectedBranchFilter === "All" || (s.branch || "Branch 1") === selectedBranchFilter;
      return matchesClass && matchesBranch;
    });

    const totalCount = targetGroup.length;
    if (totalCount === 0) return { avgRate: 0, absentCount: 0, lateCount: 0, unmarkedCount: 0, absentPct: 0, latePct: 0 };

    let presents = 0, absents = 0, lates = 0, unmarked = 0;
    targetGroup.forEach(student => {
      const status = student.attendance?.[selectedDate] || 'unmarked';
      if (status === 'present') presents++;
      else if (status === 'absent') absents++;
      else if (status === 'late') lates++;
      else unmarked++;
    });

    const activeCount = presents + lates + absents;
    const avgRate = activeCount > 0 ? Math.round(((presents + lates) / activeCount) * 100) : 100;
    const absentPct = totalCount > 0 ? Math.round((absents / totalCount) * 100) : 0;
    const latePct = totalCount > 0 ? Math.round((lates / totalCount) * 100) : 0;

    return {
      avgRate,
      absentCount: absents,
      lateCount: lates,
      unmarkedCount: unmarked,
      absentPct,
      latePct
    };
  }, [users, selectedClassId, selectedBranchFilter, selectedDate]);

  // Students with attendance rate less than 75%
  const atRiskStudents = useMemo(() => {
    return users.filter(student => {
      const { rate } = getIndividualMetrics(student);
      const matchesBranch = selectedBranchFilter === "All" || (student.branch || "Branch 1") === selectedBranchFilter;
      return rate < 75 && matchesBranch;
    });
  }, [users, selectedBranchFilter]);

  // Handle opening of full detailed history modal
  const handleOpenDetailModal = (student) => {
    setDetailStudent(student);
    const currentDateObj = new Date(selectedDate);
    if (!isNaN(currentDateObj.getTime())) {
      setCalendarYear(currentDateObj.getFullYear());
      setCalendarMonth(currentDateObj.getMonth());
    } else {
      setCalendarYear(new Date().getFullYear());
      setCalendarMonth(new Date().getMonth());
    }
  };

  // Calendar structures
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
    for (let i = 0; i < firstDayIndex; i++) {
      days.push({ dayNumber: null, dateKey: null });
    }
    for (let d = 1; d <= totalDays; d++) {
      const formattedMonth = String(calendarMonth + 1).padStart(2, '0');
      const formattedDay = String(d).padStart(2, '0');
      const dateKey = `${calendarYear}-${formattedMonth}-${formattedDay}`;
      days.push({ dayNumber: d, dateKey });
    }
    return days;
  }, [calendarYear, calendarMonth]);

  // CSV Exporter
  const handleExportToCSV = () => {
    if (users.length === 0) {
      triggerToast("No data to export", "error");
      return;
    }

    let csvContent = "Student Name,Email,Roll Number,Class ID,Branch,Attendance Status on " + selectedDate + "\n";
    users.forEach(student => {
      const currentStatus = student.attendance?.[selectedDate] || 'unmarked';
      csvContent += `"${student.name}","${student.email}","${student.roll || ''}","${student.classId || 'Unassigned'}","${student.branch || 'Branch 1'}",${currentStatus.toUpperCase()}\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `EduTrack_Attendance_Filter_${selectedDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerToast("Ledger downloaded successfully", "success");
  };

  return (
    <>
    <AdminNavbar/>
   
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans antialiased text-slate-800 pb-20">
      
      {/* Toast Notification Container */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50">
          <div className={`flex items-center space-x-3 px-4 py-3.5 rounded-2xl shadow-xl border text-white transition-all duration-300 ${
            toast.type === 'error' ? 'bg-rose-600 border-rose-500' : 
            toast.type === 'warning' ? 'bg-amber-500 border-amber-400' : 'bg-indigo-600 border-indigo-500'
          }`}>
            {toast.type === 'error' ? <XCircle size={18} /> : toast.type === 'warning' ? <AlertTriangle size={18} /> : <CheckCircle2 size={18} />}
            <span className="text-sm font-semibold">{toast.message}</span>
          </div>
        </div>
      )}

      {/* Main Workspace Frame */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

        {/* Database State Warnings Banner */}
        {dbError && (
          <div className="bg-rose-50 border border-rose-100 p-4 rounded-2xl flex items-start space-x-3">
            <AlertTriangle className="text-rose-500 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-rose-900 text-sm">Database Communication Offline</h4>
              <p className="text-rose-700 text-xs mt-0.5">{dbError}</p>
            </div>
          </div>
        )}

        {/* Analytics Summary Scorecards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between transition-all hover:shadow-md">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Date Attendance Rate</p>
              <div className="flex items-baseline space-x-2">
                <span className="text-3xl font-extrabold tracking-tight text-indigo-600">{aggregatedStats.avgRate}%</span>
                <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded border">
                  Selected Day
                </span>
              </div>
            </div>
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
              <CheckCircle2 size={24} />
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between transition-all hover:shadow-md">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Unmarked Students</p>
              <div className="flex items-baseline space-x-2">
                <span className={`text-3xl font-extrabold tracking-tight ${aggregatedStats.unmarkedCount > 0 ? 'text-amber-600' : 'text-slate-700'}`}>
                  {aggregatedStats.unmarkedCount}
                </span>
                <span className="text-[10px] font-semibold text-slate-400">Needs Attendance</span>
              </div>
            </div>
            <div className="p-3 bg-slate-50 text-slate-500 rounded-xl">
              <UserMinus size={24} />
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between transition-all hover:shadow-md">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Absents Today</p>
              <div className="flex items-baseline space-x-2">
                <span className="text-3xl font-extrabold tracking-tight text-rose-600">{aggregatedStats.absentCount}</span>
                <span className="text-xs font-medium text-slate-500">{aggregatedStats.absentPct}% of active</span>
              </div>
            </div>
            <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
              <XCircle size={24} />
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between transition-all hover:shadow-md">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Lates Today</p>
              <div className="flex items-baseline space-x-2">
                <span className="text-3xl font-extrabold tracking-tight text-amber-500">{aggregatedStats.lateCount}</span>
                <span className="text-xs font-medium text-slate-500">{aggregatedStats.latePct}% of active</span>
              </div>
            </div>
            <div className="p-3 bg-amber-50 text-amber-500 rounded-xl">
              <Clock size={24} />
            </div>
          </div>

        </div>

        {/* Empty Database Call to Action Block */}
        {!isLoading && users.length === 0 && (
          <div className="bg-white border-2 border-dashed border-slate-200 p-8 sm:p-12 rounded-3xl text-center space-y-4 max-w-2xl mx-auto shadow-sm">
            <div className="h-16 w-16 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto text-2xl">
              <CloudLightning />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-lg font-bold text-slate-900">Your Realtime Database Path Is Empty</h3>
              <p className="text-sm text-slate-500 leading-relaxed">
                Connect and seed sample data records to test live updates, automatic statistical recalculations, interactive attendance toggling, and branch filters.
              </p>
            </div>
            <button
              onClick={handleSeedDatabase}
              className="inline-flex items-center space-x-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl transition-all shadow-lg shadow-indigo-500/20"
            >
              <Database size={16} />
              <span>Seed Sample Class Records</span>
            </button>
          </div>
        )}

        {/* Dynamic Date Selection Hub */}
        {users.length > 0 && (
          <div className="space-y-4">
            
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                <div className="flex items-center space-x-2">
                  <CalendarDays className="text-indigo-600 h-5 w-5" />
                  <h3 className="font-bold text-slate-900 text-sm">Select Attendance Date</h3>
                </div>
                
                <div className="flex items-center space-x-2 self-start md:self-auto">
                  <span className="text-xs text-slate-400 font-semibold">Custom Date:</span>
                  <div className="relative font-semibold">
                    <input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => {
                        setSelectedDate(e.target.value);
                        setStatusFilter("All");
                      }}
                      className="bg-slate-50 border border-slate-200 text-slate-800 text-xs font-semibold rounded-xl pl-8 pr-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                    <Calendar size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {TRACKING_DATES.map((dateString) => {
                  const dateObj = new Date(dateString);
                  const isSelected = selectedDate === dateString;
                  const dayOfWeek = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
                  const formattedDay = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                  const dailyRate = getDateSpecificRate(dateString);

                  return (
                    <button
                      key={dateString}
                      onClick={() => {
                        setSelectedDate(dateString);
                        setStatusFilter("All");
                      }}
                      className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center justify-center space-y-1 ${
                        isSelected 
                          ? 'bg-gradient-to-br from-indigo-600 to-indigo-700 text-white border-transparent shadow-md shadow-indigo-600/10' 
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      <span className={`text-[10px] font-bold tracking-wider uppercase ${isSelected ? 'text-indigo-200' : 'text-slate-400'}`}>
                        {dayOfWeek}
                      </span>
                      <span className="text-sm font-extrabold">{formattedDay}</span>
                      {dailyRate !== null ? (
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                          isSelected 
                            ? 'bg-white/20 text-white' 
                            : dailyRate >= 90 ? 'bg-emerald-50 text-emerald-700' : dailyRate >= 75 ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700'
                        }`}>
                          {dailyRate}% Present
                        </span>
                      ) : (
                        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${
                          isSelected ? 'bg-white/10 text-indigo-200' : 'bg-slate-100 text-slate-400'
                        }`}>
                          Unmarked
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dashboard Tools & Filter Panel */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
              
              <div className="flex flex-wrap items-center gap-4">
                
                {/* Dynamic Dropdown and Tab Selectors */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1">
                      <GraduationCap size={11} /> Class Code
                    </span>
                    <select
                      value={selectedClassId}
                      onChange={(e) => setSelectedClassId(e.target.value)}
                      className="bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="All">All Classes</option>
                      <option value="g10-math">G10 Math</option>
                      <option value="g11-science">G11 Science</option>
                      <option value="g12-history">G12 History</option>
                    </select>
                  </div>

                  {/* BRANCH FILTER SEGMENTED BUTTONS */}
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1">
                      <Filter size={11} /> Branch Office
                    </span>
                    <div className="inline-flex rounded-xl p-0.5 bg-slate-100 border border-slate-200">
                      {['All', 'Branch 1', 'Branch 2'].map((branchOpt) => (
                        <button
                          key={branchOpt}
                          type="button"
                          onClick={() => {
                            setSelectedBranchFilter(branchOpt);
                            setStatusFilter("All");
                          }}
                          className={`text-[10px] font-black px-3.5 py-2 rounded-lg transition-all uppercase tracking-wider ${
                            selectedBranchFilter === branchOpt
                              ? 'bg-white text-indigo-600 shadow-sm'
                              : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          {branchOpt}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Fast Inline Attendance Adjusters */}
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Fast Bulk Actions</span>
                  <div className="inline-flex rounded-xl p-0.5 bg-slate-100 border border-slate-200">
                    <button
                      onClick={() => handleSetAllAttendance('present')}
                      className="text-[10px] font-bold px-3 py-1.5 rounded-lg text-emerald-700 hover:bg-white transition-all uppercase tracking-wide"
                    >
                      All Present
                    </button>
                    <span className="text-slate-300 self-center">|</span>
                    <button
                      onClick={() => handleSetAllAttendance('absent')}
                      className="text-[10px] font-bold px-3 py-1.5 rounded-lg text-rose-700 hover:bg-white transition-all uppercase tracking-wide"
                    >
                      All Absent
                    </button>
                  </div>
                </div>

              </div>

              {/* Live Search & Export Option */}
              <div className="flex items-end gap-3 self-stretch lg:self-center">
                <div className="relative flex-1 lg:w-64">
                  <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search name, email, branch..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none font-medium"
                  />
                  {searchQuery && (
                    <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                      <XCircle size={14} />
                    </button>
                  )}
                </div>

                <button
                  onClick={handleExportToCSV}
                  className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 uppercase tracking-wider transition-colors shadow-sm"
                  title="Export Current Roster Data"
                >
                  <Download size={14} />
                  <span className="hidden sm:inline">Export CSV</span>
                </button>
              </div>

            </div>

            {/* Status filtering pills */}
            <div className="flex flex-wrap gap-2 items-center">
              <span className="text-xs text-slate-400 font-semibold flex items-center space-x-1">
                <Filter size={13} />
                <span>Filter Status on {new Date(selectedDate).toLocaleDateString('en-US', {month: 'short', day: 'numeric'})}:</span>
              </span>
              
              <button
                onClick={() => setStatusFilter("All")}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center space-x-1.5 ${
                  statusFilter === "All" 
                    ? 'bg-indigo-600 text-white shadow-sm' 
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                <span>All Students</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${statusFilter === "All" ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>
                  {statusCounters.All}
                </span>
              </button>

              <button
                onClick={() => setStatusFilter("present")}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center space-x-1.5 ${
                  statusFilter === "present" 
                    ? 'bg-emerald-600 text-white shadow-sm' 
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                <CheckCircle2 size={13} className="text-emerald-500" />
                <span>Present</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${statusFilter === "present" ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>
                  {statusCounters.present}
                </span>
              </button>

              <button
                onClick={() => setStatusFilter("late")}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center space-x-1.5 ${
                  statusFilter === "late" 
                    ? 'bg-amber-500 text-white shadow-sm' 
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                <Clock size={13} className="text-amber-500" />
                <span>Late</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${statusFilter === "late" ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>
                  {statusCounters.late}
                </span>
              </button>

              <button
                onClick={() => setStatusFilter("absent")}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center space-x-1.5 ${
                  statusFilter === "absent" 
                    ? 'bg-rose-600 text-white shadow-sm' 
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                <XCircle size={13} className="text-rose-500" />
                <span>Absent</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${statusFilter === "absent" ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>
                  {statusCounters.absent}
                </span>
              </button>

              <button
                onClick={() => setStatusFilter("unmarked")}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center space-x-1.5 ${
                  statusFilter === "unmarked" 
                    ? 'bg-slate-700 text-white shadow-sm' 
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                <UserMinus size={13} className="text-slate-400" />
                <span>Unmarked</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${statusFilter === "unmarked" ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>
                  {statusCounters.unmarked}
                </span>
              </button>
            </div>

          </div>
        )}

        {/* Two-Column Principal Workspace */}
        {users.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            
            {/* Left Frame: Student Roster Grid */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row justify-between items-center gap-3">
                <div className="flex items-center space-x-2">
                  <h3 className="font-bold text-slate-900 text-sm">Class Attendance Roster</h3>
                  <span className="text-[10px] font-bold bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-full border border-indigo-100">
                    {filteredStudents.length} Students Shown
                  </span>
                </div>
                <div className="flex items-center space-x-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  <span className="flex items-center space-x-1">
                    <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                    <span>Present (P)</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <span className="h-2 w-2 rounded-full bg-amber-500"></span>
                    <span>Late (L)</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <span className="h-2 w-2 rounded-full bg-rose-500"></span>
                    <span>Absent (A)</span>
                  </span>
                </div>
              </div>

              {/* Roster Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="text-slate-400 font-bold text-[10px] uppercase border-b border-slate-100 bg-slate-50/10">
                      <th className="py-3 px-6">Student Info</th>
                      <th className="py-3 px-6 hidden sm:table-cell">Global Attendance Rate</th>
                      <th className="py-3 px-6 text-center">Live Status Toggle</th>
                      <th className="py-3 px-6 text-right">View History</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredStudents.map(student => {
                      const currentStatus = student.attendance?.[selectedDate] || 'unmarked';
                      const { rate } = getIndividualMetrics(student);
                      const initials = student.name?.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'ST';

                      return (
                        <tr key={student.id} className="hover:bg-slate-50/50 transition-colors">
                          
                          {/* Student identity details */}
                          <td className="py-3.5 px-6">
                            <div className="flex items-center space-x-3">
                              <div
                                onClick={() => handleOpenDetailModal(student)}
                                className="h-10 w-10 rounded-xl bg-gradient-to-tr from-slate-100 to-slate-50 hover:from-indigo-600 hover:to-indigo-700 hover:text-white text-slate-700 flex items-center justify-center font-bold text-xs border border-slate-200/80 cursor-pointer transition-all shadow-sm shrink-0"
                              >
                                {initials}
                              </div>
                              <div className="space-y-1">
                                <span
                                  onClick={() => handleOpenDetailModal(student)}
                                  className="font-bold text-slate-950 hover:text-indigo-600 cursor-pointer block text-sm leading-none"
                                >
                                  {student.name}
                                </span>
                                
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="text-[10px] text-slate-400 font-semibold">
                                    ID: {student.roll || 'N/A'} • {student.email}
                                  </span>
                                  <span className="inline-block text-[9px] font-black uppercase tracking-wider text-indigo-700 bg-indigo-50 border border-indigo-100 px-1.5 py-0.5 rounded-md">
                                    {student.classId || 'Unassigned'}
                                  </span>
                                  <span className="inline-block text-[9px] font-black uppercase tracking-wider text-amber-700 bg-amber-50 border border-amber-100 px-1.5 py-0.5 rounded-md">
                                    {student.branch || 'Branch 1'}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* Average rate visual progress bar */}
                          <td className="py-3.5 px-6 hidden sm:table-cell">
                            <div className="flex items-center space-x-2">
                              <span className="text-xs font-bold text-slate-700">{rate}%</span>
                              <div className="w-16 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                                <div 
                                  className={`h-full rounded-full transition-all duration-300 ${
                                    rate >= 90 ? 'bg-emerald-500' : rate >= 75 ? 'bg-amber-500' : 'bg-rose-500'
                                  }`}
                                  style={{ width: `${rate}%` }}
                                ></div>
                              </div>
                            </div>
                          </td>

                          {/* Real-time DB attendance togglers */}
                          <td className="py-3.5 px-6">
                            <div className="flex justify-center">
                              <div className="inline-flex rounded-xl p-0.5 bg-slate-100 border border-slate-200">
                                
                                <button
                                  onClick={() => handleStatusChange(student.id, 'present')}
                                  className={`text-xs font-bold px-3.5 py-1.5 rounded-lg transition-all ${
                                    currentStatus === 'present' 
                                      ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20' 
                                      : 'text-slate-500 hover:text-slate-800'
                                  }`}
                                >
                                  P
                                </button>

                                <button
                                  onClick={() => handleStatusChange(student.id, 'late')}
                                  className={`text-xs font-bold px-3.5 py-1.5 rounded-lg transition-all ${
                                    currentStatus === 'late' 
                                      ? 'bg-amber-500 text-white shadow-md shadow-amber-500/20' 
                                      : 'text-slate-500 hover:text-slate-800'
                                  }`}
                                >
                                  L
                                </button>

                                <button
                                  onClick={() => handleStatusChange(student.id, 'absent')}
                                  className={`text-xs font-bold px-3.5 py-1.5 rounded-lg transition-all ${
                                    currentStatus === 'absent' 
                                      ? 'bg-rose-500 text-white shadow-md shadow-rose-500/20' 
                                      : 'text-slate-500 hover:text-slate-800'
                                  }`}
                                >
                                  A
                                </button>

                              </div>
                            </div>
                          </td>

                          {/* Historical action icon */}
                          <td className="py-3.5 px-6 text-right">
                            <button
                              onClick={() => handleOpenDetailModal(student)}
                              className="p-1.5 text-slate-400 hover:text-indigo-600 transition-colors"
                              title="Detailed Analysis Logs"
                            >
                              <ChevronRight size={18} />
                            </button>
                          </td>

                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Local Search Empty State */}
              {filteredStudents.length === 0 && (
                <div className="p-12 text-center space-y-3 bg-slate-50/20">
                  <div className="h-12 w-12 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center mx-auto border border-slate-100">
                    <Search size={18} />
                  </div>
                  <div>
                    <h5 className="font-bold text-slate-900 text-sm">No Matching Student Found</h5>
                    <p className="text-xs text-slate-400">Refine your filters, search term, or select a different filter option.</p>
                  </div>
                </div>
              )}

            </div>

            {/* Right Side: Sidebar Analytics, Warnings */}
            <div className="space-y-6">

              {/* Critical At-Risk Warning Panels */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h4 className="font-bold text-slate-950 text-xs uppercase tracking-wider flex items-center space-x-1.5">
                    <AlertTriangle className="text-rose-500 shrink-0" size={14} />
                    <span>Risk Warnings ({selectedBranchFilter})</span>
                  </h4>
                  <span className="text-[10px] font-extrabold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md">
                    &lt; 75% Avg
                  </span>
                </div>

                <div className="space-y-2.5 max-h-[280px] overflow-y-auto pr-1">
                  {atRiskStudents.map(student => {
                    const { rate } = getIndividualMetrics(student);
                    return (
                      <div key={student.id} className="flex items-center justify-between p-2 hover:bg-slate-50 rounded-xl transition-all">
                        <div className="flex items-center space-x-2.5">
                          <div className="h-7 w-7 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center font-bold text-[10px] border border-rose-100 shrink-0">
                            {student.name?.substring(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <h5 className="text-xs font-bold text-slate-800 leading-tight">{student.name}</h5>
                            <span className="text-[9px] text-slate-400 font-bold uppercase block mt-0.5">
                              {student.classId} • {student.branch || 'Branch 1'}
                            </span>
                          </div>
                        </div>
                        <span className="text-xs font-extrabold px-2.5 py-1 bg-rose-50 text-rose-600 rounded-lg border border-rose-100">
                          {rate}%
                        </span>
                      </div>
                    );
                  })}

                  {atRiskStudents.length === 0 && (
                    <div className="text-center py-6 space-y-2">
                      <div className="inline-flex text-emerald-500 bg-emerald-50 p-2.5 rounded-full border border-emerald-100">
                        <CheckCircle2 size={16} />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-700">Perfect Baseline Targets</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">No students are currently trending below targets.</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

            </div>

          </div>
        )}

      </main>

      {/* MODAL: Detailed Full Monthly Calendar View Modal */}
      {detailStudent && (() => {
        const { rate, present, absent, late } = getIndividualMetrics(detailStudent);
        return (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-100 flex flex-col max-h-[95vh]">
              
              {/* Modal Header */}
              <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center shrink-0">
                <h3 className="font-bold text-slate-900 text-sm flex items-center space-x-2">
                  <CalendarDays size={18} className="text-indigo-600" />
                  <span>Student Attendance Ledger Sheet</span>
                </h3>
                <button
                  onClick={() => setDetailStudent(null)}
                  className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
                >
                  <XCircle size={20} />
                </button>
              </div>

              {/* Modal Body Container with Scroll support */}
              <div className="p-6 space-y-6 overflow-y-auto">
                
                {/* Profile Header Block */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-gradient-to-br from-indigo-50/50 to-slate-50 p-4 rounded-2xl border border-indigo-100/50">
                  <div className="flex items-center space-x-4">
                    <div className="h-12 w-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-bold text-base shadow-md shadow-indigo-600/20">
                      {detailStudent.name?.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-950 text-base leading-tight">{detailStudent.name}</h4>
                      <p className="text-xs text-slate-400 font-semibold">{detailStudent.email}</p>
                      <div className="flex items-center gap-1.5 mt-2">
                        <span className="inline-block text-[9px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 rounded-md">
                          Class: {detailStudent.classId || 'Unassigned'}
                        </span>
                        <span className="inline-block text-[9px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 border border-amber-100 px-2.5 py-0.5 rounded-md">
                          Branch: {detailStudent.branch || 'Branch 1'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-left sm:text-right">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Global Success Rate</span>
                    <span className="text-3xl font-extrabold text-indigo-600 leading-tight">{rate}%</span>
                  </div>
                </div>

                {/* --- FULL CALENDAR DISPLAY GRID --- */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h5 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Attendance Calendar</h5>
                      <p className="text-[10px] text-slate-400">Click a cell directly to toggle & cycle statuses in RTDB.</p>
                    </div>
                    
                    {/* Month Navigations */}
                    <div className="flex items-center space-x-2 bg-slate-50 border border-slate-200 rounded-xl p-1">
                      <button 
                        onClick={handlePrevMonth}
                        className="p-1.5 hover:bg-white rounded-lg transition-colors text-slate-600"
                        title="Previous Month"
                      >
                        <ChevronLeft size={14} />
                      </button>
                      <span className="text-xs font-bold text-slate-700 min-w-[100px] text-center">
                        {monthNames[calendarMonth]} {calendarYear}
                      </span>
                      <button 
                        onClick={handleNextMonth}
                        className="p-1.5 hover:bg-white rounded-lg transition-colors text-slate-600"
                        title="Next Month"
                      >
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Calendar Structure Container */}
                  <div className="border border-slate-200/80 rounded-2xl p-4 bg-slate-50/20">
                    {/* Weekday Labels Grid */}
                    <div className="grid grid-cols-7 gap-1.5 mb-2 text-center">
                      {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(label => (
                        <div key={label} className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest py-1">
                          {label}
                        </div>
                      ))}
                    </div>

                    {/* Day Grid Elements */}
                    <div className="grid grid-cols-7 gap-1.5">
                      {calendarDaysList.map((cell, idx) => {
                        if (!cell.dayNumber) {
                          return <div key={`empty-${idx}`} className="aspect-square bg-transparent rounded-xl" />;
                        }

                        // Lookup recorded attendance status
                        const status = detailStudent.attendance?.[cell.dateKey] || 'unmarked';
                        
                        let cellStyle = "border-slate-200 bg-white text-slate-700 hover:border-slate-300 animate-fade-in";
                        if (status === 'present') {
                          cellStyle = "bg-emerald-500 text-white border-transparent shadow-sm shadow-emerald-500/10";
                        } else if (status === 'late') {
                          cellStyle = "bg-amber-500 text-white border-transparent shadow-sm shadow-amber-500/10";
                        } else if (status === 'absent') {
                          cellStyle = "bg-rose-500 text-white border-transparent shadow-sm shadow-rose-500/10";
                        }

                        return (
                          <button
                            key={cell.dateKey}
                            type="button"
                            onClick={() => handleCalendarToggle(detailStudent.id, cell.dateKey, status)}
                            className={`aspect-square rounded-xl border flex flex-col items-center justify-center font-bold text-xs transition-all relative group ${cellStyle}`}
                          >
                            <span>{cell.dayNumber}</span>
                            <span className="absolute bottom-1 w-1 h-1 rounded-full bg-white opacity-0 group-hover:opacity-100 transition-opacity" />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Calendar Color Status Guide */}
                  <div className="flex flex-wrap items-center gap-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider justify-center pt-1">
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

                {/* Local Stats Breakdown Grid */}
                <div className="grid grid-cols-3 gap-3 pt-2 text-center shrink-0">
                  <div className="p-3 bg-emerald-50/60 border border-emerald-100 rounded-2xl">
                    <span className="text-xl font-extrabold text-emerald-700 block leading-tight">{present}</span>
                    <span className="text-[9px] font-bold text-emerald-600 uppercase tracking-wider">Days Present</span>
                  </div>
                  <div className="p-3 bg-rose-50/60 border border-rose-100 rounded-2xl">
                    <span className="text-xl font-extrabold text-rose-700 block leading-tight">{absent}</span>
                    <span className="text-[9px] font-bold text-rose-600 uppercase tracking-wider">Days Absent</span>
                  </div>
                  <div className="p-3 bg-amber-50/60 border border-amber-100 rounded-2xl">
                    <span className="text-xl font-extrabold text-amber-700 block leading-tight">{late}</span>
                    <span className="text-[9px] font-bold text-amber-600 uppercase tracking-wider">Days Late</span>
                  </div>
                </div>

              </div>

              {/* Footer */}
              <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end shrink-0">
                <button
                  type="button"
                  onClick={() => setDetailStudent(null)}
                  className="px-5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl transition-all shadow-md"
                >
                  Close Record
                </button>
              </div>

            </div>
          </div>
        );
      })()}

    </div>
    </>
  );
}