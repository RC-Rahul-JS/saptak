import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Clock, 
  Sparkles, 
  Layers, 
  Sliders,
  Check, 
  AlertCircle, 
  Grid, 
  List, 
  BookOpen, 
  Undo,
  Save,
  ArrowUp,
  ArrowDown,
  Info,
  Loader2,
  FolderOpen
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { 
  getDatabase, 
  ref, 
  set, 
  onValue, 
  remove 
} from 'firebase/database';
import AdminNavbar from './AdminNavbar';

// Parse credentials provided by environment or fallback to user credentials
const firebaseConfig = typeof __firebase_config !== 'undefined' 
  ? JSON.parse(__firebase_config) 
  : {
      apiKey: "AIzaSyDk9vUqCKBguWOCv-X0sWnwfVSaxNvBhZQ",
      authDomain: "chatapp-b2b2d.firebaseapp.com",
      databaseURL: "https://chatapp-b2b2d-default-rtdb.firebaseio.com",
      projectId: "chatapp-b2b2d",
      storageBucket: "chatapp-b2b2d.firebasestorage.app",
      messagingSenderId: "712285334500",
      appId: "1:712285334500:web:94cdc923ec7ccce21835f1",
      measurementId: "G-H6CMLTNT6B",
    };

// Initialize Firebase SDKs (Using Realtime Database)
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// Sanitize appId to ensure it contains no '.', '#', '$', '[', or ']' for Firebase path safety
const rawAppId = typeof __app_id !== 'undefined' ? __app_id : 'chatapp-b2b2d';
const appId = rawAppId.replace(/[.#$[\]]/g, '_');

// Robust array sanitization helper to parse Firebase Realtime Database pseudo-arrays cleanly
const ensureArray = (val) => {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  if (typeof val === 'object') {
    return Object.keys(val)
      .filter(key => !isNaN(Number(key)))
      .sort((a, b) => Number(a) - Number(b))
      .map(key => val[key]);
  }
  return [];
};

// Preset Styles for Easy Theme Selection (Tailored beautifully for light background rendering)
const STYLING_PRESETS = [
  {
    name: "Rose Virtuoso (Default)",
    color: "from-rose-500 to-pink-600",
    accentBorder: "border-rose-200",
    accentGlow: "rgba(244, 63, 94, 0.08)"
  },
  {
    name: "Amber Champion",
    color: "from-amber-500 to-orange-600",
    accentBorder: "border-amber-200",
    accentGlow: "rgba(245, 158, 11, 0.08)"
  },
  {
    name: "Emerald Master",
    color: "from-emerald-500 to-teal-600",
    accentBorder: "border-emerald-200",
    accentGlow: "rgba(16, 185, 129, 0.08)"
  },
  {
    name: "Cyber Indigo",
    color: "from-indigo-600 to-violet-600",
    accentBorder: "border-indigo-200",
    accentGlow: "rgba(99, 102, 241, 0.08)"
  },
  {
    name: "Fusion Ocean",
    color: "from-cyan-500 to-blue-600",
    accentBorder: "border-cyan-200",
    accentGlow: "rgba(6, 182, 212, 0.08)"
  }
];

// User template payload
const DEFAULT_TEMPLATE = {
  badge: "Level III - Mastery",
  title: "Advanced",
  description: "Master complex modal theory, extreme coordination, and virtuoso performance techniques.",
  estimatedTime: "16 - 24 Weeks",
  accentGlow: "rgba(244, 63, 94, 0.08)",
  accentBorder: "border-rose-200",
  color: "from-rose-500 to-pink-600",
  modules: [
    "Polyrhythmic Clashing (3:4 & 5:6 structures)",
    "Non-Diatonic Scale Integration & Fluidity",
    "High-Velocity Coordination & Solo Cascades",
    "Asymmetric Metric Division & Odd Signatures"
  ]
};

export default function App() {
  const [levels, setLevels] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dbStatus, setDbStatus] = useState('Initializing connection...');
  const [toast, setToast] = useState(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState(null);
  
  // Custom course creation helper states
  const [newCourseName, setNewCourseName] = useState('');
  const [showAddCourse, setShowAddCourse] = useState(false);

  // Form States
  const [formData, setFormData] = useState({
    id: '', // Empty means new
    courseKey: '', // Key associated with selected course
    badge: '',
    title: '',
    description: '',
    estimatedTime: '',
    accentGlow: 'rgba(244, 63, 94, 0.08)',
    accentBorder: 'border-rose-200',
    color: 'from-rose-500 to-pink-600',
    modules: []
  });

  const [currentModuleText, setCurrentModuleText] = useState('');
  const [activeTab, setActiveTab] = useState('list'); // 'list' or 'form'
  const [viewLayout, setViewLayout] = useState('grid'); // 'grid' or 'list'
  const [selectedFilterCourse, setSelectedFilterCourse] = useState('all'); // Filtering active list

  // Trigger temporary floating messages
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4500);
  };

  // Realtime Database connection status checker
  useEffect(() => {
    const connectedRef = ref(db, ".info/connected");
    const unsubscribe = onValue(connectedRef, (snap) => {
      if (snap.val() === true) {
        setDbStatus('Connected securely to Realtime DB');
      } else {
        setDbStatus('Connecting to database...');
      }
    });
    return () => unsubscribe();
  }, []);

  // Fetch Realtime Database subscription (Strict path mapping via sanitized appId)
  useEffect(() => {
    setLoading(true);
    
    // Strict path matching layout rules using Database Reference with sanitized appId
    const levelsRef = ref(db, `levels`);

    const unsubscribe = onValue(levelsRef, 
      (snapshot) => {
        const data = snapshot.val();
        if (data) {
          // Convert key-value schema objects into an array and sanitize modules arrays
          const list = Object.keys(data).map(key => {
            const levelData = data[key];
            return {
              id: key,
              ...levelData,
              modules: ensureArray(levelData.modules)
            };
          });
          setLevels(list);
        } else {
          setLevels([]);
        }
        setLoading(false);
      },
      (error) => {
        console.error("Database streaming failure:", error);
        showToast("Error retrieving records from Realtime DB.", "error");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Fetch courses list from Realtime Database feed (Your specific integration)
  useEffect(() => {
    const coursesRef = ref(db, "courses");
    const unsubscribe = onValue(coursesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const formattedList = Object.entries(data).map(([key, val]) => ({
          dbKey: key,
          ...val
        })).reverse(); 
        setCourses(formattedList);
      } else {
        setCourses([]);
      }
    }, (error) => {
      showToast("Error connecting to Live Feed: " + error.message, "error");
    });

    return () => unsubscribe();
  }, []);

  // Inline dynamic course creation
  const handleCreateCourse = async (e) => {
    e.preventDefault();
    if (!newCourseName.trim()) return;

    try {
      const uniqueCourseKey = `course_${Date.now()}`;
      const courseRef = ref(db, `courses/${uniqueCourseKey}`);
      
      await set(courseRef, {
        title: newCourseName.trim(),
        createdAt: new Date().toISOString()
      });
      
      showToast(`Successfully created "${newCourseName.trim()}"!`);
      // Auto-assign the newly created course to our level draft
      setFormData(prev => ({ ...prev, courseKey: uniqueCourseKey }));
      setNewCourseName('');
      setShowAddCourse(false);
    } catch (err) {
      showToast(`Failed to add course: ${err.message}`, 'error');
    }
  };

  // Load target prefilled data
  const loadTemplate = () => {
    setFormData({
      id: '',
      courseKey: formData.courseKey || '', // preserve course selection if chosen
      badge: DEFAULT_TEMPLATE.badge,
      title: DEFAULT_TEMPLATE.title,
      description: DEFAULT_TEMPLATE.description,
      estimatedTime: DEFAULT_TEMPLATE.estimatedTime,
      accentGlow: DEFAULT_TEMPLATE.accentGlow,
      accentBorder: DEFAULT_TEMPLATE.accentBorder,
      color: DEFAULT_TEMPLATE.color,
      modules: [...DEFAULT_TEMPLATE.modules]
    });
    showToast("Template loaded into form!");
  };

  // Preset quick applier
  const applyPreset = (preset) => {
    setFormData(prev => ({
      ...prev,
      color: preset.color,
      accentBorder: preset.accentBorder,
      accentGlow: preset.accentGlow
    }));
    showToast(`Applied: ${preset.name}`);
  };

  // Module dynamic interactions
  const addModule = () => {
    if (!currentModuleText.trim()) return;
    setFormData(prev => ({
      ...prev,
      modules: [...prev.modules, currentModuleText.trim()]
    }));
    setCurrentModuleText('');
  };

  const removeModule = (indexToRemove) => {
    setFormData(prev => ({
      ...prev,
      modules: prev.modules.filter((_, idx) => idx !== indexToRemove)
    }));
  };

  const moveModule = (index, direction) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= formData.modules.length) return;
    
    const updated = [...formData.modules];
    const temp = updated[index];
    updated[index] = updated[nextIndex];
    updated[nextIndex] = temp;
    
    setFormData(prev => ({ ...prev, modules: updated }));
  };

  // Submit Handler for Save / Update in Realtime Database
  const handleSave = async (e) => {
    e.preventDefault();

    if (!formData.title || !formData.badge) {
      showToast("Please provide at least a Badge name and Level Title.", "error");
      return;
    }

    try {
      const finalId = formData.id || `lvl_${Date.now()}`;
      const levelRef = ref(db, `levels/${finalId}`);

      const payload = {
        courseKey: formData.courseKey || '', // Associated course key
        badge: formData.badge,
        title: formData.title,
        description: formData.description || '',
        estimatedTime: formData.estimatedTime || '',
        accentGlow: formData.accentGlow || 'rgba(255, 255, 255, 0.1)',
        accentBorder: formData.accentBorder || 'border-slate-200',
        color: formData.color || 'from-slate-600 to-slate-800',
        modules: formData.modules || [],
        updatedAt: new Date().toISOString()
      };

      await set(levelRef, payload);
      
      showToast(formData.id ? "Curriculum Level updated successfully!" : "New Curriculum Level saved!");
      resetForm();
      setActiveTab('list');
    } catch (err) {
      console.error(err);
      showToast(`Database write failed: ${err.message}`, 'error');
    }
  };

  // Initiate dynamic Edit
  const handleEdit = (level) => {
    setFormData({
      id: level.id,
      courseKey: level.courseKey || '',
      badge: level.badge || '',
      title: level.title || '',
      description: level.description || '',
      estimatedTime: level.estimatedTime || '',
      accentGlow: level.accentGlow || '',
      accentBorder: level.accentBorder || '',
      color: level.color || '',
      modules: ensureArray(level.modules)
    });
    setActiveTab('form');
    showToast(`Editing: ${level.title}`);
  };

  // Deletion logic using RTDB
  const triggerDelete = (level) => {
    setDeleteConfirmation(level);
  };

  const confirmDelete = async () => {
    if (!deleteConfirmation) return;
    try {
      const levelRef = ref(db, `levels/${deleteConfirmation.id}`);
      await remove(levelRef);
      showToast(`Removed Level: ${deleteConfirmation.title}`);
      setDeleteConfirmation(null);
    } catch (err) {
      showToast(`Delete failed: ${err.message}`, 'error');
    }
  };

  const resetForm = () => {
    setFormData({
      id: '',
      courseKey: '',
      badge: '',
      title: '',
      description: '',
      estimatedTime: '',
      accentGlow: 'rgba(244, 63, 94, 0.08)',
      accentBorder: 'border-rose-200',
      color: 'from-rose-500 to-pink-600',
      modules: []
    });
    setCurrentModuleText('');
  };

  // Filter levels on client side
  const filteredLevels = selectedFilterCourse === 'all' 
    ? levels 
    : levels.filter(lvl => lvl.courseKey === selectedFilterCourse);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans selection:bg-rose-500 selection:text-white">
      
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-5 right-5 z-50 animate-bounce shadow-xl flex items-center gap-3 px-5 py-4 rounded-xl border border-slate-200/80 backdrop-blur-xl bg-white/95 max-w-sm">
          {toast.type === 'error' ? (
            <AlertCircle className="w-6 h-6 text-red-500 shrink-0" />
          ) : (
            <Sparkles className="w-6 h-6 text-amber-500 shrink-0" />
          )}
          <p className="text-sm font-semibold text-slate-700">{toast.message}</p>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-rose-500">
              <AlertCircle className="w-8 h-8" />
              <h3 className="text-xl font-bold">Remove Level?</h3>
            </div>
            <p className="text-slate-600 text-sm leading-relaxed">
              Are you sure you want to delete <strong className="text-slate-900">"{deleteConfirmation.title}"</strong> ({deleteConfirmation.badge})? This action will permanently remove it from the database configuration.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setDeleteConfirmation(null)}
                className="px-4 py-2 text-sm font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 transition text-slate-700"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 text-sm font-semibold rounded-lg bg-rose-600 hover:bg-rose-500 transition text-white"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header Bar */}
     <AdminNavbar/>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-8 space-y-8">
        
        {/* Navigation Tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-4 gap-4">
          <div className="flex bg-white p-1.5 rounded-xl border border-slate-200 self-start shadow-sm">
            <button
              onClick={() => setActiveTab('list')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition ${
                activeTab === 'list' 
                  ? 'bg-slate-100 text-slate-800 shadow-sm border border-slate-200/50' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Layers className="w-4 h-4" />
              Overview Matrix ({levels.length})
            </button>
            <button
              onClick={() => setActiveTab('form')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition ${
                activeTab === 'form' 
                  ? 'bg-slate-100 text-slate-800 shadow-sm border border-slate-200/50' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Sliders className="w-4 h-4" />
              {formData.id ? 'Edit Curriculum Level' : 'Create Level Entry'}
            </button>
          </div>

          {activeTab === 'list' && (
            <div className="flex items-center gap-2 self-end sm:self-auto bg-white p-1 rounded-lg border border-slate-200 shadow-sm">
              <button 
                onClick={() => setViewLayout('grid')}
                className={`p-1.5 rounded-md transition ${viewLayout === 'grid' ? 'bg-slate-100 text-slate-800' : 'text-slate-400 hover:text-slate-600'}`}
                title="Grid View"
              >
                <Grid className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setViewLayout('list')}
                className={`p-1.5 rounded-md transition ${viewLayout === 'list' ? 'bg-slate-100 text-slate-800' : 'text-slate-400 hover:text-slate-600'}`}
                title="List View"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* View Switch */}
        {activeTab === 'form' ? (
          
          /* Form tab layout */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Editing Panel (7 Cols) */}
            <form onSubmit={handleSave} className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                    {formData.id ? 'Modify Course Tier' : 'Draft New Curriculum Level'}
                  </h2>
                  <p className="text-xs text-slate-500">Assemble core configurations, design tokens, and modular schedules.</p>
                </div>
                {formData.id && (
                  <button 
                    type="button" 
                    onClick={resetForm}
                    className="text-xs text-rose-500 flex items-center gap-1 hover:underline font-semibold"
                  >
                    <Undo className="w-3 h-3" /> Clear Updates
                  </button>
                )}
              </div>

              {/* Action Suggestion helper */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex gap-3 text-xs text-slate-600">
                <Info className="w-5 h-5 text-rose-500 shrink-0" />
                <div className="space-y-1.5">
                  <span className="font-semibold text-slate-800">Accelerated Drafting</span>
                  <p className="leading-relaxed">Click below to instantly populate fields with your target metrics, then fine-tune.</p>
                  <button
                    type="button"
                    onClick={loadTemplate}
                    className="px-2.5 py-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 border border-rose-200 rounded font-semibold transition"
                  >
                    Pre-fill Advanced Mastery Level
                  </button>
                </div>
              </div>

              {/* Course Selection Module */}
              <div className="space-y-2 p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <FolderOpen className="w-4 h-4 text-rose-500" />
                    Assigned Course Connection
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowAddCourse(!showAddCourse)}
                    className="text-xs text-rose-600 hover:text-rose-700 font-semibold transition"
                  >
                    {showAddCourse ? 'Cancel Course Creation' : '+ Create New Course'}
                  </button>
                </div>

                {showAddCourse ? (
                  <div className="space-y-2 animate-fadeIn pt-1">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="e.g. Masterclass Guitar Theory"
                        value={newCourseName}
                        onChange={(e) => setNewCourseName(e.target.value)}
                        className="flex-1 bg-white border border-slate-200 rounded-lg px-3.5 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition"
                      />
                      <button
                        type="button"
                        onClick={handleCreateCourse}
                        className="bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold px-4 py-2 rounded-lg transition shadow-sm"
                      >
                        Create
                      </button>
                    </div>
                    <p className="text-[10px] text-slate-400">Creating a course registers it in your live Realtime database immediately.</p>
                  </div>
                ) : (
                  <select
                    value={formData.courseKey}
                    onChange={(e) => setFormData({ ...formData, courseKey: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition shadow-sm"
                  >
                    <option value="">-- Select / Assign Course --</option>
                    {courses.map((course) => (
                      <option key={course.dbKey} value={course.dbKey}>
                        {course.title || 'Untitled Course'}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Badge Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Badge Label</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Level III - Mastery"
                    value={formData.badge}
                    onChange={(e) => setFormData({...formData, badge: e.target.value})}
                    className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition shadow-sm"
                  />
                </div>

                {/* Level Title */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Level Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Advanced"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition shadow-sm"
                  />
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Description</label>
                <textarea
                  rows="2"
                  placeholder="Summarize course capabilities, target goals, and master criteria..."
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition shadow-sm"
                ></textarea>
              </div>

              {/* Time Estimate */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Estimated Duration</label>
                <input
                  type="text"
                  placeholder="e.g. 16 - 24 Weeks"
                  value={formData.estimatedTime}
                  onChange={(e) => setFormData({...formData, estimatedTime: e.target.value})}
                  className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition shadow-sm"
                />
              </div>

              {/* Style Presets Engine */}
              <div className="space-y-3 pt-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">Design Engine Presets</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {STYLING_PRESETS.map((p, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => applyPreset(p)}
                      className="text-left text-xs p-2.5 bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-xl flex flex-col gap-1 transition group"
                    >
                      <span className="font-semibold text-slate-700 group-hover:text-slate-900 transition">{p.name}</span>
                      <div className="flex gap-1.5 mt-1 items-center">
                        <span className={`w-3 h-3 rounded-full bg-gradient-to-r ${p.color} inline-block shadow-sm`}></span>
                        <span className="text-[10px] text-slate-400 font-mono">Preset</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Tokens (Collapsible styling variables) */}
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-4">
                <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-rose-500" />
                  Custom Design Tokens (Advanced CSS Strings)
                </span>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Color Gradient String */}
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400">Color (Tailwind Grads)</label>
                    <input
                      type="text"
                      value={formData.color}
                      onChange={(e) => setFormData({...formData, color: e.target.value})}
                      className="w-full bg-white border border-slate-200 rounded px-2.5 py-1.5 text-xs text-slate-800 font-mono focus:outline-none focus:border-rose-500"
                    />
                  </div>

                  {/* Accent Border Style */}
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400">Accent Border CSS</label>
                    <input
                      type="text"
                      value={formData.accentBorder}
                      onChange={(e) => setFormData({...formData, accentBorder: e.target.value})}
                      className="w-full bg-white border border-slate-200 rounded px-2.5 py-1.5 text-xs text-slate-800 font-mono focus:outline-none focus:border-rose-500"
                    />
                  </div>

                  {/* Accent Glow RGB Style */}
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400">Accent Glow Shadow</label>
                    <input
                      type="text"
                      value={formData.accentGlow}
                      onChange={(e) => setFormData({...formData, accentGlow: e.target.value})}
                      className="w-full bg-white border border-slate-200 rounded px-2.5 py-1.5 text-xs text-slate-800 font-mono focus:outline-none focus:border-rose-500"
                    />
                  </div>
                </div>
              </div>

              {/* Module Array Dynamic List builder */}
              <div className="space-y-3.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                  Curriculum Modules ({formData.modules.length})
                </label>
                
                {/* Module Adder Input */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. Non-Diatonic Scale Integration"
                    value={currentModuleText}
                    onChange={(e) => setCurrentModuleText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addModule();
                      }
                    }}
                    className="flex-1 bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition shadow-sm"
                  />
                  <button
                    type="button"
                    onClick={addModule}
                    className="bg-rose-600 hover:bg-rose-500 text-white font-semibold text-sm px-4 rounded-lg flex items-center gap-1 transition shrink-0 shadow-md shadow-rose-600/10"
                  >
                    <Plus className="w-4 h-4" /> Add
                  </button>
                </div>

                {/* Module list layout */}
                {formData.modules.length === 0 ? (
                  <p className="text-slate-400 text-xs italic py-2">No modules configured yet. Add one above or load the Mastery Preset.</p>
                ) : (
                  <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                    {formData.modules.map((mod, index) => (
                      <div 
                        key={index} 
                        className="bg-slate-50 border border-slate-200 px-3.5 py-2.5 rounded-lg flex items-center justify-between gap-3 text-sm hover:border-slate-300 transition"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-[10px] bg-slate-200 text-slate-600 font-mono w-5 h-5 rounded-full flex items-center justify-center font-bold">
                            {index + 1}
                          </span>
                          <span className="text-slate-700 truncate">{mod}</span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => moveModule(index, -1)}
                            disabled={index === 0}
                            className="p-1 hover:bg-slate-200 rounded text-slate-500 hover:text-slate-900 disabled:opacity-30 disabled:hover:bg-transparent transition"
                            title="Move Up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveModule(index, 1)}
                            disabled={index === formData.modules.length - 1}
                            className="p-1 hover:bg-slate-200 rounded text-slate-500 hover:text-slate-900 disabled:opacity-30 disabled:hover:bg-transparent transition"
                            title="Move Down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeModule(index)}
                            className="p-1 hover:bg-rose-50 rounded text-slate-500 hover:text-rose-600 transition ml-1"
                            title="Remove Module"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                >
                  Reset Form
                </button>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('list')}
                    className="px-5 py-2.5 text-sm font-semibold rounded-lg border border-slate-200 text-slate-500 hover:text-slate-800 transition"
                  >
                    View Matrix
                  </button>
                  <button
                    type="submit"
                    className="bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white font-semibold text-sm px-6 py-2.5 rounded-lg flex items-center gap-2 shadow-lg shadow-rose-600/15 transition"
                  >
                    <Save className="w-4 h-4" />
                    {formData.id ? 'Save Configuration Changes' : 'Initialize Curriculum Level'}
                  </button>
                </div>
              </div>
            </form>

            {/* Dynamic Card Blueprint Live Preview (5 Cols) */}
            <div className="lg:col-span-5 space-y-6">
              <div className="sticky top-24 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs uppercase font-bold tracking-widest text-slate-500 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-rose-500" />
                    Live Blueprint Preview
                  </h3>
                  <span className="text-[10px] bg-rose-100 border border-rose-200 text-rose-700 px-2 py-0.5 rounded font-mono font-semibold">
                    Renderer engine
                  </span>
                </div>

                {/* Simulated preview card container */}
                <div className="p-1 bg-slate-100 border border-slate-200/80 rounded-3xl overflow-hidden relative shadow-sm">
                  
                  {/* Accent ambient back-glow */}
                  <div 
                    className="absolute -inset-10 opacity-40 blur-3xl rounded-full transition-all duration-500 pointer-events-none"
                    style={{ backgroundColor: formData.accentGlow || 'rgba(0,0,0,0)' }}
                  />

                  {/* Outer design Card boundary using custom border token */}
                  <div className={`relative bg-white border ${formData.accentBorder || 'border-slate-200'} rounded-[22px] p-6 space-y-6 h-full flex flex-col justify-between overflow-hidden transition-all duration-300 shadow-md`}>
                    
                    {/* Level header information */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-3">
                        {/* Dynamic Gradient Badge */}
                        <span className={`px-3 py-1 bg-gradient-to-r ${formData.color || 'from-slate-600 to-slate-800'} text-[11px] font-bold tracking-wider uppercase rounded-full text-white shadow-sm`}>
                          {formData.badge || 'Level Label Pending'}
                        </span>
                        
                        {/* Dynamic estimate time */}
                        {formData.estimatedTime && (
                          <div className="flex items-center gap-1 text-slate-500 text-xs font-semibold">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            <span>{formData.estimatedTime}</span>
                          </div>
                        )}
                      </div>

                      {/* Title & Description */}
                      <div className="space-y-2">
                        <div className="flex flex-col gap-1">
                          {/* Selected Course Ribbon */}
                          <span className="text-[10px] text-rose-600 font-mono uppercase tracking-widest font-bold">
                            {courses.find(c => c.dbKey === formData.courseKey)?.title || 'No course assigned'}
                          </span>
                          <h4 className="text-2xl font-extrabold text-slate-950 tracking-tight">
                            {formData.title || 'Untitled Curriculum Tier'}
                          </h4>
                        </div>
                        <p className="text-sm text-slate-600 leading-relaxed">
                          {formData.description || 'Describe the core competency levels, expectations, and prerequisites for this tier...' }
                        </p>
                      </div>
                    </div>

                    {/* Modules sub-container */}
                    <div className="space-y-3.5 pt-2">
                      <div className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <span className="w-4 h-px bg-slate-200"></span>
                        Key Competencies & Core Modules
                      </div>
                      
                      {formData.modules.length === 0 ? (
                        <div className="border border-dashed border-slate-200 rounded-xl p-4 text-center">
                          <p className="text-xs text-slate-400 italic">No syllabus modules added yet.</p>
                        </div>
                      ) : (
                        <ul className="space-y-2">
                          {formData.modules.map((m, idx) => (
                            <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-700 font-medium">
                              <span className="p-0.5 rounded bg-slate-100 border border-slate-200 text-emerald-600 mt-0.5 shrink-0">
                                <Check className="w-3 h-3" />
                              </span>
                              <span className="leading-tight">{m}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                  </div>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-500 space-y-2 leading-relaxed">
                  <p className="font-bold text-slate-700">Live Workspace Integration:</p>
                  <p>Assign levels directly to courses so students see them inside categorized curriculum pipelines instantly.</p>
                </div>
              </div>
            </div>

          </div>

        ) : (
          
          /* Real-time Listing / Matrix View tab */
          <div className="space-y-6 animate-fadeIn">

            {/* Course Filter Row */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 bg-white border border-slate-200 rounded-2xl shadow-sm">
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Database Filter Feed</span>
                <p className="text-[11px] text-slate-400">Filter syllabus milestones based on real-time connected courses.</p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => setSelectedFilterCourse('all')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                    selectedFilterCourse === 'all'
                      ? 'bg-rose-600 text-white shadow-md shadow-rose-600/15'
                      : 'bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  All Milestones ({levels.length})
                </button>
                {courses.map(course => {
                  const count = levels.filter(lvl => lvl.courseKey === course.dbKey).length;
                  return (
                    <button
                      key={course.dbKey}
                      onClick={() => setSelectedFilterCourse(course.dbKey)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                        selectedFilterCourse === course.dbKey
                          ? 'bg-rose-600 text-white shadow-md shadow-rose-600/15'
                          : 'bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {course.title || 'Untitled'} ({count})
                    </button>
                  );
                })}
              </div>
            </div>
            
            {/* Loading Skeleton fallback */}
            {loading ? (
              <div className="py-20 flex flex-col items-center justify-center gap-3">
                <Loader2 className="w-8 h-8 text-rose-500 animate-spin" />
                <p className="text-sm text-slate-500 font-semibold">Syncing with Live Database...</p>
              </div>
            ) : filteredLevels.length === 0 ? (
              
              /* Zero state logic */
              <div className="bg-white border border-slate-200 rounded-2xl py-16 px-4 text-center max-w-xl mx-auto space-y-6 shadow-sm">
                <div className="mx-auto w-12 h-12 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-center text-rose-500 shadow-sm">
                  <Layers className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-slate-900">No Levels Configured for Selected Filter</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">
                    Either no levels match this course filter, or database configurations are yet to be populated. Click load template to begin.
                  </p>
                </div>
                <div className="flex justify-center gap-3">
                  <button
                    onClick={() => { resetForm(); loadTemplate(); setActiveTab('form'); }}
                    className="bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold px-4 py-2 rounded-lg transition shadow-sm"
                  >
                    Load Master Template
                  </button>
                  <button
                    onClick={() => { resetForm(); setActiveTab('form'); }}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs font-semibold px-4 py-2 rounded-lg transition"
                  >
                    Draft from Scratch
                  </button>
                </div>
              </div>

            ) : viewLayout === 'grid' ? (
              
              /* Adaptive Premium Cards Grid View */
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fadeIn">
                {filteredLevels.map((level) => {
                  const associatedCourse = courses.find(c => c.dbKey === level.courseKey);
                  return (
                    <div 
                      key={level.id} 
                      className="p-1 bg-white border border-slate-200 rounded-3xl overflow-hidden relative shadow-md hover:shadow-lg hover:scale-[1.01] hover:border-slate-300 transition-all duration-300 group flex flex-col justify-between"
                    >
                      {/* Shadow Ambient Layer */}
                      <div 
                        className="absolute -inset-10 opacity-20 blur-3xl rounded-full group-hover:opacity-30 transition duration-500 pointer-events-none"
                        style={{ backgroundColor: level.accentGlow || 'rgba(244, 63, 94, 0.08)' }}
                      />

                      {/* Inner content box */}
                      <div className={`relative bg-white border ${level.accentBorder || 'border-slate-200'} rounded-[22px] p-6 space-y-6 flex-1 flex flex-col justify-between overflow-hidden h-full`}>
                        
                        {/* Top Header Card Info */}
                        <div className="space-y-4">
                          <div className="flex items-center justify-between gap-3">
                            <span className={`px-3 py-1 bg-gradient-to-r ${level.color || 'from-slate-600 to-slate-800'} text-[11px] font-bold tracking-wider uppercase rounded-full text-white shadow-sm`}>
                              {level.badge}
                            </span>
                            {level.estimatedTime && (
                              <div className="flex items-center gap-1 text-slate-500 text-xs font-semibold">
                                <Clock className="w-3.5 h-3.5 text-slate-400" />
                                <span>{level.estimatedTime}</span>
                              </div>
                            )}
                          </div>

                          <div className="space-y-1">
                            {/* Course name ribbon */}
                            <span className="text-[9px] uppercase tracking-widest font-extrabold text-rose-600 block">
                              {associatedCourse ? associatedCourse.title : 'Uncategorized Course'}
                            </span>
                            <h4 className="text-xl font-extrabold text-slate-950 tracking-tight group-hover:text-rose-600 transition-colors">
                              {level.title}
                            </h4>
                            <p className="text-xs text-slate-600 leading-relaxed">
                              {level.description}
                            </p>
                          </div>
                        </div>

                        {/* Modules list snippet */}
                        {Array.isArray(level.modules) && level.modules.length > 0 && (
                          <div className="space-y-2.5 pt-2">
                            <div className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                              <span className="w-3 h-px bg-slate-200"></span>
                              Syllabus Focus ({level.modules.length})
                            </div>
                            <ul className="space-y-1.5">
                              {level.modules.map((m, index) => (
                                <li key={index} className="flex items-start gap-2 text-xs text-slate-700">
                                  <span className="p-0.5 rounded bg-slate-50 border border-slate-200 text-rose-500 mt-0.5 shrink-0">
                                    <Check className="w-2.5 h-2.5" />
                                  </span>
                                  <span className="leading-normal truncate font-medium" title={m}>{m}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Action Triggers footer */}
                        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                          <span className="text-[9px] text-slate-400 font-mono select-none">
                            REF: {level.id.substring(0, 10)}...
                          </span>
                          
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => handleEdit(level)}
                              className="p-2 hover:bg-slate-50 rounded-lg text-slate-500 hover:text-slate-900 transition flex items-center gap-1.5 text-xs font-semibold border border-transparent hover:border-slate-200"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              Edit
                            </button>
                            <button
                              onClick={() => triggerDelete(level)}
                              className="p-2 hover:bg-rose-50 rounded-lg text-slate-500 hover:text-rose-600 transition flex items-center gap-1.5 text-xs font-semibold"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Delete
                            </button>
                          </div>
                        </div>

                      </div>
                    </div>
                  );
                })}
              </div>

            ) : (

              /* Compact Table/List Layout */
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm animate-fadeIn">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50">
                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Curriculum Tier</th>
                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Assigned Course</th>
                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Badge Label</th>
                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Modules count</th>
                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Duration Target</th>
                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredLevels.map((level) => {
                        const associatedCourse = courses.find(c => c.dbKey === level.courseKey);
                        return (
                          <tr key={level.id} className="hover:bg-slate-50/50 transition group">
                            <td className="px-6 py-4">
                              <div className="space-y-1">
                                <span className="font-bold text-slate-900 group-hover:text-rose-600 transition-colors">{level.title}</span>
                                <p className="text-xs text-slate-500 max-w-xs truncate">{level.description}</p>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-xs font-semibold text-slate-600">
                              {associatedCourse ? associatedCourse.title : (
                                <span className="text-slate-400 italic font-normal">None assigned</span>
                              )}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase rounded bg-gradient-to-r ${level.color || 'from-slate-600 to-slate-800'} text-white shadow-sm`}>
                                {level.badge}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-slate-600 font-mono text-xs font-semibold">
                              {Array.isArray(level.modules) ? level.modules.length : 0} syllabus modules
                            </td>
                            <td className="px-6 py-4 text-slate-500 text-xs whitespace-nowrap font-medium">
                              {level.estimatedTime || 'N/A'}
                            </td>
                            <td className="px-6 py-4 text-right whitespace-nowrap">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => handleEdit(level)}
                                  className="p-1.5 bg-slate-50 hover:bg-slate-100 rounded border border-slate-200 text-slate-600 hover:text-slate-900 transition"
                                  title="Edit Entry"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => triggerDelete(level)}
                                  className="p-1.5 bg-rose-50 hover:bg-rose-100 rounded border border-rose-100 text-rose-600 hover:text-rose-700 transition"
                                  title="Delete Entry"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

            )}

          </div>
        )}

      </main>

      {/* Database Metadata Footnote */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-6 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between text-xs text-slate-400 gap-4 font-medium">
          <p>© 2026 Curriculum Sync Studio. Realtime Database platform setup.</p>
          <div className="flex items-center gap-3">
            <span className="font-mono text-slate-500 bg-slate-50 px-2 py-1 rounded border border-slate-200">
              Database: {firebaseConfig.databaseURL}
            </span>
          </div>
        </div>
      </footer>

    </div>
  );
}