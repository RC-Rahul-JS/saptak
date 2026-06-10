import React, { useState, useEffect, useMemo } from "react";
import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getDatabase,
  ref,
  set,
  onValue,
  remove,
  update
} from "firebase/database";
import {
  Search,
  User,
  BookOpen,
  Shield,
  ShieldAlert,
  CheckCircle,
  XCircle,
  Database,
  RefreshCw,
  Info,
  Sparkles,
  UserCheck,
  Video,
  Volume2,
  FileText,
  ChevronDown,
  ChevronUp,
  Lock,
  Unlock,
  Layers,
  SlidersHorizontal
} from "lucide-react";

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

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const db = getDatabase(app);

import AdminNavbar from "./AdminNavbar";

export default function App() {
  const [users, setUsers] = useState({});
  const [courses, setCourses] = useState({});
  const [media, setMedia] = useState({});
  const [selectedUserId, setSelectedUserId] = useState(null);
  
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingMedia, setLoadingMedia] = useState(true);
  
  // Search and Level Filter states
  const [userSearchQuery, setUserSearchQuery] = useState("");
  const [courseSearchQuery, setCourseSearchQuery] = useState("");
  const [expandedCourses, setExpandedCourses] = useState({});
  const [courseLevelFilters, setCourseLevelFilters] = useState({}); // { [courseKey]: 'all' or 'lvl_id' }

  // Floating notifications
  const [toasts, setToasts] = useState([]);

  const showToast = (message, type = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // Listen for Users
  useEffect(() => {
    const usersRef = ref(db, "users");
    const unsubscribeUsers = onValue(usersRef, (snapshot) => {
      const data = snapshot.val();
      setUsers(data || {});
      setLoadingUsers(false);
    }, (error) => {
      console.error("Error loading users:", error);
      showToast("Failed to load users from Database", "error");
      setLoadingUsers(false);
    });

    return () => unsubscribeUsers();
  }, []);

  // Listen for Courses
  useEffect(() => {
    const coursesRef = ref(db, "courses");
    const unsubscribeCourses = onValue(coursesRef, (snapshot) => {
      const data = snapshot.val();
      setCourses(data || {});
      setLoadingCourses(false);
    }, (error) => {
      console.error("Error loading courses:", error);
      showToast("Failed to load courses from Database", "error");
      setLoadingCourses(false);
    });

    return () => unsubscribeCourses();
  }, []);

  // Listen for Lessons/Media items
  useEffect(() => {
    const mediaRef = ref(db, "media");
    const unsubscribeMedia = onValue(mediaRef, (snapshot) => {
      const data = snapshot.val();
      setMedia(data || {});
      setLoadingMedia(false);
    }, (error) => {
      console.error("Error loading media lessons:", error);
      showToast("Failed to load media lessons from Database", "error");
      setLoadingMedia(false);
    });

    return () => unsubscribeMedia();
  }, []);

  // Select the first user dynamically if none selected
  useEffect(() => {
    if (!selectedUserId && Object.keys(users).length > 0) {
      setSelectedUserId(Object.keys(users)[0]);
    }
  }, [users, selectedUserId]);

  // Toggle Course access
  const toggleCourseAccess = async (userId, courseKey, currentAccess) => {
    if (!userId || !courseKey) return;

    const accessPath = `/users/${userId}/accessibleCourses/${courseKey}`;
    const accessRef = ref(db, accessPath);

    try {
      if (currentAccess) {
        await remove(accessRef);
        showToast("Course access revoked", "info");
      } else {
        await set(accessRef, true);
        showToast("Course access granted", "success");
      }
    } catch (error) {
      console.error("Error updating course access:", error);
      showToast("Error updating course access", "error");
    }
  };

  // Toggle Lesson access within a course
  const toggleLessonAccess = async (userId, lessonId, currentAccess) => {
    if (!userId || !lessonId) return;

    const lessonAccessPath = `/users/${userId}/accessibleLessons/${lessonId}`;
    const lessonAccessRef = ref(db, lessonAccessPath);

    try {
      if (currentAccess) {
        await remove(lessonAccessRef);
        showToast("Lesson access revoked", "info");
      } else {
        await set(lessonAccessRef, true);
        showToast("Lesson access granted", "success");
      }
    } catch (error) {
      console.error("Error updating lesson access:", error);
      showToast("Error updating lesson access", "error");
    }
  };

  // Grant access to all lessons in a specific level
  const setLevelAccess = async (userId, lessonsInLevel, grantAccess) => {
    if (!userId || lessonsInLevel.length === 0) return;
    try {
      const updates = {};
      lessonsInLevel.forEach(([lessonId]) => {
        updates[`/users/${userId}/accessibleLessons/${lessonId}`] = grantAccess ? true : null;
      });
      await update(ref(db), updates);
      showToast(
        grantAccess 
          ? "Granted access to all lessons in this level" 
          : "Revoked access from all lessons in this level", 
        grantAccess ? "success" : "info"
      );
    } catch (error) {
      console.error("Error updating level-wide access:", error);
      showToast("Failed to update level-wide access", "error");
    }
  };

  // Grant all courses and automatic sub-lessons
  const grantAllCoursesAndLessons = async (userId) => {
    if (!userId || Object.keys(courses).length === 0) return;
    try {
      const updates = {};
      Object.keys(courses).forEach((courseKey) => {
        updates[`/users/${userId}/accessibleCourses/${courseKey}`] = true;
      });
      Object.keys(media).forEach((lessonId) => {
        updates[`/users/${userId}/accessibleLessons/${lessonId}`] = true;
      });

      await update(ref(db), updates);
      showToast("Full comprehensive access granted", "success");
    } catch (error) {
      console.error("Error setting comprehensive permissions:", error);
      showToast("Failed to grant comprehensive access", "error");
    }
  };

  // Revoke all courses and lessons
  const revokeAllCoursesAndLessons = async (userId) => {
    if (!userId) return;
    try {
      const updates = {
        [`/users/${userId}/accessibleCourses`]: null,
        [`/users/${userId}/accessibleLessons`]: null
      };
      await update(ref(db), updates);
      showToast("All access credentials cleared", "info");
    } catch (error) {
      console.error("Error revoking comprehensive permissions:", error);
      showToast("Failed to clear permissions", "error");
    }
  };

  // Toggle individual course drawer state
  const toggleDrawer = (courseKey) => {
    setExpandedCourses(prev => ({
      ...prev,
      [courseKey]: !prev[courseKey]
    }));
  };

  // Change Level Filter for a specific course
  const setCourseLevelFilter = (courseKey, levelId) => {
    setCourseLevelFilters(prev => ({
      ...prev,
      [courseKey]: levelId
    }));
  };

  const seedDemoData = async () => {
    const sampleUsers = {
      user_guitar_pro: { name: "Alice Johnson", email: "alice.j@academy.com", role: "Premium Guitarist" },
      user_code_dev: { name: "Robert Chen", email: "robert.c@academy.com", role: "Student" },
      user_multi_learner: { name: "Diana Prince", email: "diana.p@academy.com", role: "VIP Learner" }
    };

    const sampleCourses = {
      "-Osu54n50f7s8rZ3OIzw": { title: "Acoustic Guitar Foundations", code: "GT-101", category: "Music", description: "Learn fundamentals of hand position, string fingerings, chords and modern rhythm tabs." },
      "-OtdeM5Gf4nCMIfURYvI": { title: "Flute Foundations 2", code: "FL-202", category: "Woodwinds", description: "Master advanced breath controls, syncopated rhythm charts, and classical octave level transitions." }
    };

    const sampleMedia = {
      "-Osu7gwk8iYDUldSXxcR": {
        audioUrl: "https://example.com/audio/guitar_intro.mp3",
        courseKey: "-Osu54n50f7s8rZ3OIzw",
        courseTitle: "Acoustic Guitar Foundations",
        createdAt: "2026-05-18T08:10:20.458Z",
        levelId: "lvl_guitar_101",
        levelTitle: "Level 1: Fret Basics",
        images: "guitar_fret.jpg",
        title: "Introduction to Acoustic Tuning",
        updatedAt: "2026-05-18T08:10:20.458Z",
        videoUrl: ""
      },
      "-Osu88YrH6thL5GNRSge": {
        audioUrl: "",
        courseKey: "-Osu54n50f7s8rZ3OIzw",
        courseTitle: "Acoustic Guitar Foundations",
        createdAt: "2026-05-18T08:12:35.120Z",
        levelId: "lvl_guitar_102",
        levelTitle: "Level 2: Major Progressions",
        images: "chords_chart.jpg",
        title: "Primary Major & Minor Chords Practice",
        updatedAt: "2026-05-18T08:12:35.120Z",
        videoUrl: "https://example.com/video/guitar_lesson2.mp4"
      },
      "-Osu99ZpK12hL9KKRSff": {
        audioUrl: "",
        courseKey: "-Osu54n50f7s8rZ3OIzw",
        courseTitle: "Acoustic Guitar Foundations",
        createdAt: "2026-05-18T08:14:15.000Z",
        levelId: "lvl_guitar_102",
        levelTitle: "Level 2: Major Progressions",
        images: "rhythm.jpg",
        title: "The 4/4 Strumming Pattern",
        updatedAt: "2026-05-18T08:14:15.000Z",
        videoUrl: "https://example.com/video/strumming.mp4"
      },
      "flute_lesson_01": {
        audioUrl: "",
        courseKey: "-OtdeM5Gf4nCMIfURYvI",
        courseTitle: "Flute Foundations 2",
        createdAt: "2026-06-02T14:00:00.626Z",
        levelId: "lvl_1780404575799",
        levelTitle: "Breath Fundamentals",
        title: "Diatonic Flute Scaling & Octaves",
        updatedAt: "2026-06-02T14:00:00.626Z",
        videoUrl: "https://www.youtube.com/embed/8SYPKQMW_2Q"
      },
      "flute_lesson_02": {
        audioUrl: "",
        courseKey: "-OtdeM5Gf4nCMIfURYvI",
        courseTitle: "Flute Foundations 2",
        createdAt: "2026-06-02T14:10:00.000Z",
        levelId: "lvl_1780404575799",
        levelTitle: "Breath Fundamentals",
        title: "Warmup Exercises for Embouchure",
        updatedAt: "2026-06-02T14:10:00.000Z",
        videoUrl: ""
      },
      "flute_lesson_03": {
        audioUrl: "",
        courseKey: "-OtdeM5Gf4nCMIfURYvI",
        courseTitle: "Flute Foundations 2",
        createdAt: "2026-06-02T14:20:00.000Z",
        levelId: "lvl_1780404575800",
        levelTitle: "Intermediate Concertos",
        title: "Vibrato & Resonance Tuning",
        updatedAt: "2026-06-02T14:20:00.000Z",
        videoUrl: ""
      }
    };

    try {
      for (const [key, val] of Object.entries(sampleUsers)) {
        await set(ref(db, `users/${key}`), val);
      }
      for (const [key, val] of Object.entries(sampleCourses)) {
        await set(ref(db, `courses/${key}`), val);
      }
      for (const [key, val] of Object.entries(sampleMedia)) {
        await set(ref(db, `media/${key}`), val);
      }
      showToast("Workspace seeded with multi-level courses and lessons!", "success");
    } catch (error) {
      console.error("Error seeding data:", error);
      showToast("Error seeding database", "error");
    }
  };

  const filteredUsers = useMemo(() => {
    return Object.entries(users).filter(([id, user]) => {
      const searchStr = `${user.name || ''} ${user.email || ''} ${user.role || ''}`.toLowerCase();
      return searchStr.includes(userSearchQuery.toLowerCase());
    });
  }, [users, userSearchQuery]);

  const filteredCourses = useMemo(() => {
    return Object.entries(courses).filter(([id, course]) => {
      return `${course.title || ''} ${course.code || ''}`.toLowerCase().includes(courseSearchQuery.toLowerCase());
    });
  }, [courses, courseSearchQuery]);

  const selectedUser = users[selectedUserId] ? { id: selectedUserId, ...users[selectedUserId] } : null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      <AdminNavbar />

      {/* Floating Light-Themed Toast Notification Layer */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col space-y-2 max-w-sm">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`px-4 py-3 rounded-lg shadow-xl border text-sm flex items-center justify-between transition-all transform translate-y-0 duration-300 ${
              toast.type === "success"
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : toast.type === "error"
                ? "bg-rose-50 text-rose-800 border-rose-200"
                : "bg-indigo-50 text-indigo-800 border-indigo-200"
            }`}
          >
            <div className="flex items-center space-x-2">
              {toast.type === "success" && <CheckCircle className="h-5 w-5 text-emerald-600" />}
              {toast.type === "error" && <ShieldAlert className="h-5 w-5 text-rose-600" />}
              {toast.type === "info" && <Info className="h-5 w-5 text-indigo-600" />}
              <span>{toast.message}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Main Grid Workspace */}
      <main className="flex-grow max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {/* Quick Database Seeding Control Panel banner */}
       

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT COLUMN: Student Directory Selector */}
          <div className="lg:col-span-4 flex flex-col bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm max-h-[750px]">
            <div className="p-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-bold text-slate-900 flex items-center gap-2">
                  <User className="h-5 w-5 text-indigo-600" />
                  <span>Select Student ({filteredUsers.length})</span>
                </h2>
              </div>
              
              {/* User search bar */}
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-4 w-4 text-slate-400" />
                </span>
                <input
                  type="text"
                  value={userSearchQuery}
                  onChange={(e) => setUserSearchQuery(e.target.value)}
                  placeholder="Search students by profile..."
                  className="block w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg bg-slate-50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white text-sm"
                />
              </div>
            </div>

            {/* Users list Frame */}
            <div className="flex-grow overflow-y-auto divide-y divide-slate-100 p-2 space-y-1">
              {loadingUsers ? (
                <div className="flex flex-col items-center justify-center py-12 text-slate-500 space-y-3">
                  <RefreshCw className="h-8 w-8 animate-spin text-indigo-600" />
                  <span className="text-sm">Retrieving profiles from RTDB...</span>
                </div>
              ) : filteredUsers.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-slate-500 text-center px-4">
                  <UserCheck className="h-10 w-10 text-slate-300 mb-2" />
                  <p className="text-sm font-medium">No student matches query.</p>
                </div>
              ) : (
                filteredUsers.map(([id, user]) => {
                  const isSelected = selectedUserId === id;
                  const coursesGrantedCount = user.accessibleCourses 
                    ? Object.keys(user.accessibleCourses).length 
                    : 0;
                  const lessonsGrantedCount = user.accessibleLessons
                    ? Object.keys(user.accessibleLessons).length
                    : 0;

                  return (
                    <div
                      key={id}
                      onClick={() => setSelectedUserId(id)}
                      className={`group p-3 rounded-lg flex items-center justify-between cursor-pointer transition duration-200 ${
                        isSelected
                          ? "bg-indigo-50 border border-indigo-100 shadow-sm"
                          : "hover:bg-slate-50 border border-transparent"
                      }`}
                    >
                      <div className="flex items-center space-x-3 min-w-0">
                        <div className={`h-10 w-10 rounded-full flex items-center justify-center text-sm font-bold uppercase transition ${
                          isSelected 
                            ? "bg-indigo-600 text-white" 
                            : "bg-slate-100 text-slate-700 group-hover:bg-slate-200"
                        }`}>
                          {user.name ? user.name.charAt(0) : "U"}
                        </div>
                        <div className="truncate">
                          <h3 className={`text-sm font-bold ${isSelected ? 'text-indigo-900' : 'text-slate-800'}`}>
                            {user.name || "Unnamed"}
                          </h3>
                          <p className="text-xs text-slate-500 truncate">{user.email}</p>
                          <div className="flex items-center gap-2 mt-1 flex-wrap">
                            <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-medium bg-slate-100 text-slate-600 border border-slate-200">
                              {user.role || "Learner"}
                            </span>
                            <span className="text-[10px] text-indigo-600 font-medium">
                              {coursesGrantedCount} Courses
                            </span>
                            <span className="text-[10px] text-purple-600 font-medium">
                              {lessonsGrantedCount} Lessons
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: Course Catalog & Level Segment Manager */}
          <div className="lg:col-span-8 flex flex-col space-y-6">
            {selectedUser ? (
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex flex-col min-h-[500px]">
                
                {/* Active user details */}
                <div className="p-6 border-b border-slate-100 bg-slate-50/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center space-x-4">
                    <div className="h-14 w-14 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-xl font-bold uppercase shadow-md shadow-indigo-100">
                      {selectedUser.name ? selectedUser.name.charAt(0) : "?"}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-xl font-bold text-slate-900">{selectedUser.name}</h2>
                        <span className="px-2 py-0.5 rounded text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                          {selectedUser.role}
                        </span>
                      </div>
                      <p className="text-sm text-slate-500">{selectedUser.email}</p>
                      <p className="text-xs text-slate-400 mt-0.5">UID: {selectedUser.id}</p>
                    </div>
                  </div>

                  {/* Mass user access tools */}
                  <div className="flex items-center space-x-2 self-start md:self-center">
                    <button
                      onClick={() => grantAllCoursesAndLessons(selectedUser.id)}
                      className="bg-indigo-50 hover:bg-indigo-600 hover:text-white text-indigo-700 px-3 py-1.5 rounded-lg border border-indigo-200 text-xs font-semibold tracking-wide transition flex items-center gap-1.5"
                    >
                      <CheckCircle className="h-3.5 w-3.5" />
                      <span>Grant All Content</span>
                    </button>
                    <button
                      onClick={() => revokeAllCoursesAndLessons(selectedUser.id)}
                      className="bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-700 px-3 py-1.5 rounded-lg border border-rose-200 text-xs font-semibold tracking-wide transition flex items-center gap-1.5"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      <span>Revoke Everything</span>
                    </button>
                  </div>
                </div>

                {/* Course Search Filter Input */}
                <div className="px-6 py-4 bg-slate-50/30 border-b border-slate-100">
                  <div className="relative w-full">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Search className="h-4 w-4 text-slate-400" />
                    </span>
                    <input
                      type="text"
                      value={courseSearchQuery}
                      onChange={(e) => setCourseSearchQuery(e.target.value)}
                      placeholder="Type course title or code to filter catalog..."
                      className="block w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs"
                    />
                  </div>
                </div>

                {/* Main Course Accordions */}
                <div className="p-6 flex-grow overflow-y-auto max-h-[600px] space-y-4 bg-white">
                  {loadingCourses || loadingMedia ? (
                    <div className="flex flex-col items-center justify-center py-12 space-y-2">
                      <RefreshCw className="h-8 w-8 animate-spin text-indigo-600" />
                      <span className="text-slate-500 text-sm">Syncing course hierarchies...</span>
                    </div>
                  ) : Object.keys(courses).length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                      <BookOpen className="h-12 w-12 text-slate-300 mb-2" />
                      <h3 className="font-bold text-slate-800">No courses listed</h3>
                      <p className="text-xs text-slate-500 max-w-md mt-1">
                        Select "Seed Multi-level Database" above to construct a realistic demo model inside your RTDB.
                      </p>
                    </div>
                  ) : filteredCourses.length === 0 ? (
                    <div className="text-center py-12 text-slate-500 text-sm">
                      No courses match filter query: "{courseSearchQuery}"
                    </div>
                  ) : (
                    <div className="flex flex-col space-y-4">
                      {filteredCourses.map(([courseKey, course]) => {
                        const hasCourseAccess = selectedUser.accessibleCourses && selectedUser.accessibleCourses[courseKey] === true;
                        const isExpanded = !!expandedCourses[courseKey];
                        const activeLevelFilter = courseLevelFilters[courseKey] || 'all';

                        // Gather and parse media associated with this course
                        const associatedLessons = Object.entries(media).filter(
                          ([_, item]) => item.courseKey === courseKey
                        );

                        // Extract unique levels for this course dynamically (plain computation, no inner hook)
                        const levelsMap = {};
                        associatedLessons.forEach(([id, item]) => {
                          const levelId = item.levelId || "unassigned";
                          const levelTitle = item.levelTitle || "Unassigned Levels";
                          if (!levelsMap[levelId]) {
                            levelsMap[levelId] = {
                              id: levelId,
                              title: levelTitle,
                              lessons: []
                            };
                          }
                          levelsMap[levelId].lessons.push([id, item]);
                        });
                        const levelSummary = Object.values(levelsMap);

                        return (
                          <div
                            key={courseKey}
                            className={`rounded-xl border transition-all duration-300 overflow-hidden ${
                              hasCourseAccess
                                ? "border-indigo-200 bg-white shadow-sm shadow-indigo-100/30"
                                : "border-slate-100 bg-slate-50/50"
                            }`}
                          >
                            {/* Course Header Bar */}
                            <div className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50/40">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center space-x-2">
                                  <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 bg-slate-100 border border-slate-200 rounded text-slate-600">
                                    {course.code || "CRSE"}
                                  </span>
                                  <span className="text-[10px] text-purple-600 font-semibold uppercase">
                                    {course.category || "General"}
                                  </span>
                                </div>
                                <h4 className="text-base font-extrabold text-slate-900 mt-1 leading-tight">
                                  {course.title}
                                </h4>
                                <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                                  {course.description}
                                </p>
                              </div>

                              {/* Controls */}
                              <div className="flex items-center gap-3 self-end md:self-center">
                                {/* Toggle Course Button */}
                                <button
                                  onClick={() => toggleCourseAccess(selectedUser.id, courseKey, hasCourseAccess)}
                                  className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg border text-xs font-semibold tracking-wide transition-all ${
                                    hasCourseAccess
                                      ? "bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-600 hover:text-white"
                                      : "bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-205"
                                  }`}
                                >
                                  {hasCourseAccess ? (
                                    <>
                                      <Unlock className="h-3.5 w-3.5" />
                                      <span>Authorized</span>
                                    </>
                                  ) : (
                                    <>
                                      <Lock className="h-3.5 w-3.5" />
                                      <span>Restricted</span>
                                    </>
                                  )}
                                </button>

                                {/* Accordion Toggle */}
                                {hasCourseAccess && associatedLessons.length > 0 && (
                                  <button
                                    onClick={() => toggleDrawer(courseKey)}
                                    className="p-1.5 rounded-lg hover:bg-slate-150 text-slate-500 hover:text-slate-800 transition"
                                    title="Show Lessons"
                                  >
                                    {isExpanded ? (
                                      <ChevronUp className="h-5 w-5 text-indigo-600" />
                                    ) : (
                                      <ChevronDown className="h-5 w-5 text-slate-400" />
                                    )}
                                  </button>
                                )}
                              </div>
                            </div>

                            {/* Dropdown Level Segmenting Area */}
                            {hasCourseAccess && isExpanded && associatedLessons.length > 0 && (
                              <div className="bg-slate-50/50 border-t border-slate-100 p-4 space-y-4">
                                
                                {/* 1. FILTER CONTROLLER (pill filters) */}
                                <div className="bg-white p-3 rounded-lg border border-slate-200">
                                  <div className="flex items-center space-x-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                                    <SlidersHorizontal className="h-3.5 w-3.5 text-indigo-600" />
                                    <span>Filter Lessons by Course Level:</span>
                                  </div>
                                  
                                  <div className="flex flex-wrap gap-1.5">
                                    <button
                                      onClick={() => setCourseLevelFilter(courseKey, 'all')}
                                      className={`px-3 py-1 rounded text-xs font-medium tracking-wide transition-all ${
                                        activeLevelFilter === 'all'
                                          ? 'bg-indigo-600 text-white shadow-sm'
                                          : 'bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-800'
                                      }`}
                                    >
                                      All Levels ({associatedLessons.length})
                                    </button>
                                    {levelSummary.map(lvl => (
                                      <button
                                        key={lvl.id}
                                        onClick={() => setCourseLevelFilter(courseKey, lvl.id)}
                                        className={`px-3 py-1 rounded text-xs font-medium tracking-wide transition-all ${
                                          activeLevelFilter === lvl.id
                                            ? 'bg-purple-600 text-white shadow-sm'
                                            : 'bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-800'
                                        }`}
                                      >
                                        {lvl.title} ({lvl.lessons.length})
                                      </button>
                                    ))}
                                  </div>
                                </div>

                                {/* 2. GROUPED LESSONS DISPLAY */}
                                <div className="space-y-4">
                                  {levelSummary
                                    .filter(lvl => activeLevelFilter === 'all' || lvl.id === activeLevelFilter)
                                    .map(lvl => {
                                      const authorizedInLevel = lvl.lessons.filter(
                                        ([lessonId]) => selectedUser.accessibleLessons && selectedUser.accessibleLessons[lessonId] === true
                                      );

                                      return (
                                        <div key={lvl.id} className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm">
                                          
                                          {/* Level Sub-Header with Action Triggers */}
                                          <div className="bg-slate-50 px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200">
                                            <div className="flex items-center space-x-2">
                                              <Layers className="h-3.5 w-3.5 text-purple-600" />
                                              <span className="text-xs font-bold text-slate-800">{lvl.title}</span>
                                              <span className="text-[10px] text-slate-400 font-medium">({lvl.lessons.length} Lessons)</span>
                                            </div>

                                            {/* Level action triggers */}
                                            <div className="flex items-center space-x-2 self-start sm:self-center">
                                              <button
                                                onClick={() => setLevelAccess(selectedUser.id, lvl.lessons, true)}
                                                className="text-[10px] font-semibold text-emerald-700 hover:text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 transition"
                                                title="Grant access to all lessons in this level"
                                              >
                                                Grant Level
                                              </button>
                                              <button
                                                onClick={() => setLevelAccess(selectedUser.id, lvl.lessons, false)}
                                                className="text-[10px] font-semibold text-rose-700 hover:text-rose-800 bg-rose-50 px-2 py-0.5 rounded border border-rose-200 transition"
                                                title="Revoke access to all lessons in this level"
                                              >
                                                Revoke Level
                                              </button>
                                            </div>
                                          </div>

                                          {/* Nested lessons list for this Level */}
                                          <div className="divide-y divide-slate-100">
                                            {lvl.lessons.map(([lessonId, lesson]) => {
                                              const hasLessonAccess = selectedUser.accessibleLessons && selectedUser.accessibleLessons[lessonId] === true;

                                              return (
                                                <div
                                                  key={lessonId}
                                                  className="p-3 flex items-center justify-between gap-4 hover:bg-slate-50 transition-all"
                                                >
                                                  {/* Lesson Details */}
                                                  <div className="flex items-start space-x-3 min-w-0">
                                                    <div className={`mt-0.5 p-1.5 rounded-lg ${hasLessonAccess ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-100 text-slate-400'}`}>
                                                      {lesson.videoUrl ? (
                                                        <Video className="h-4 w-4" />
                                                      ) : lesson.audioUrl ? (
                                                        <Volume2 className="h-4 w-4" />
                                                      ) : (
                                                        <FileText className="h-4 w-4" />
                                                      )}
                                                    </div>
                                                    <div className="truncate">
                                                      <p className={`text-xs font-bold ${hasLessonAccess ? 'text-slate-900' : 'text-slate-500'}`}>
                                                        {lesson.title || "Untitled Lesson"}
                                                      </p>
                                                      <div className="flex items-center space-x-2 mt-0.5 text-[9px] text-slate-400">
                                                        <span className="text-purple-600/85 font-medium">LID: {lessonId}</span>
                                                        {lesson.createdAt && (
                                                          <>
                                                            <span>•</span>
                                                            <span>Created: {new Date(lesson.createdAt).toLocaleDateString()}</span>
                                                          </>
                                                        )}
                                                      </div>
                                                    </div>
                                                  </div>

                                                  {/* Individual Lesson Toggle Switch */}
                                                  <div className="flex items-center space-x-2 shrink-0">
                                                    <span className={`text-[10px] font-semibold ${hasLessonAccess ? 'text-indigo-600' : 'text-slate-450'}`}>
                                                      {hasLessonAccess ? 'Granted' : 'Blocked'}
                                                    </span>
                                                    <button
                                                      onClick={() => toggleLessonAccess(selectedUser.id, lessonId, hasLessonAccess)}
                                                      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                                                        hasLessonAccess ? "bg-indigo-600" : "bg-slate-200"
                                                      }`}
                                                    >
                                                      <span
                                                        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                                                          hasLessonAccess ? "translate-x-4" : "translate-x-0"
                                                        }`}
                                                      />
                                                    </button>
                                                  </div>

                                                </div>
                                              );
                                            })}
                                          </div>

                                        </div>
                                      );
                                    })}
                                </div>
                              </div>
                            )}

                            {/* Locked indicator fallback */}
                            {!hasCourseAccess && associatedLessons.length > 0 && (
                              <div className="bg-slate-50/80 px-4 py-2 border-t border-slate-100 text-[10px] text-slate-500 flex items-center gap-1.5">
                                <Lock className="h-3.5 w-3.5" />
                                <span>{associatedLessons.length} lessons classified into levels are currently locked. Authorize the course parent above to configure individual level scopes.</span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl p-12 text-center flex flex-col items-center justify-center min-h-[500px] shadow-sm">
                <div className="h-16 w-16 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 mb-4 border border-slate-100 shadow-inner">
                  <User className="h-8 w-8" />
                </div>
                <h3 className="text-lg font-bold text-slate-800">No student profile selected</h3>
                <p className="text-sm text-slate-500 max-w-sm mt-1">
                  Select a student profile from the sidebar to inspect, filter by levels, and configure underlying dynamic permissions.
                </p>
              </div>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}