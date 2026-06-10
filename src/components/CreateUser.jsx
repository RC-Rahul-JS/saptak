import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import { 
  getDatabase, 
  ref, 
  onValue, 
  push, 
  set, 
  update, 
  remove, 
  serverTimestamp 
} from 'firebase/database';
import { 
  UserPlus, 
  Users, 
  Mail, 
  Phone, 
  Trash2, 
  Edit3, 
  ShieldCheck, 
  Loader2, 
  X,
  User,
  Search,
  Lock,
  AlertCircle,
  ChevronRight,
  Fingerprint,
  BookOpen,
  GraduationCap,
  Sparkles,
  Layers,
  Filter
} from 'lucide-react';

// Firebase Config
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

import AdminNavbar from './AdminNavbar';
// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// Self-contained elegant Admin Navbar showing statistics & real-time counts
// function AdminNavbar({ metrics }) {
//   return (
//     <header className="bg-white border-b border-slate-200 sticky top-0 z-40 backdrop-blur-md bg-white/95">
//       <div className="max-w-6xl mx-auto px-4 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-4">
//         <div className="flex items-center gap-3">
//           <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white flex items-center justify-center font-bold shadow-md shadow-indigo-100">
//             <Sparkles size={18} />
//           </div>
//           <div className="text-center sm:text-left">
//             <h1 className="font-extrabold text-slate-800 tracking-tight text-sm uppercase">Academix Portal</h1>
//             <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Control Panel & Realtime Registry</p>
//           </div>
//         </div>
        
//         {/* Real-time Dashboard Metrics */}
//         <div className="flex flex-wrap items-center justify-center gap-2">
//           <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100 text-xs font-semibold text-slate-600">
//             <Users size={13} className="text-indigo-500" />
//             <span>Total: {metrics.total}</span>
//           </div>
//           <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100 text-xs font-semibold text-slate-600">
//             <span className="w-2 h-2 rounded-full bg-blue-500"></span>
//             <span>M: {metrics.male}</span>
//           </div>
//           <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100 text-xs font-semibold text-slate-600">
//             <span className="w-2 h-2 rounded-full bg-pink-500"></span>
//             <span>F: {metrics.female}</span>
//           </div>
//           <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100 text-xs font-semibold text-slate-600">
//             <BookOpen size={13} className="text-emerald-500" />
//             <span>Subjects: {metrics.subjects}</span>
//           </div>
//           <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100 text-xs font-semibold text-slate-600">
//             <Layers size={13} className="text-amber-500" />
//             <span>Branches: {metrics.branches}</span>
//           </div>
//         </div>
//       </div>
//     </header>
//   );
// }

export default function App() {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBranchFilter, setSelectedBranchFilter] = useState('All'); // Branch filter selection state
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  const [dbError, setDbError] = useState(null);
  const [userToDelete, setUserToDelete] = useState(null); // Custom confirmation modal state
  
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    mobile: '',
    password: '',
    gender: 'Male',
    role: 'user',
    age: '',
    subject: '',
    branch: 'Branch 1' // Defaulting to first option
  });

  useEffect(() => {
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

  // Compute live statistics for header
  const metrics = useMemo(() => {
    const total = users.length;
    const male = users.filter(u => u.gender === 'Male').length;
    const female = users.filter(u => u.gender === 'Female').length;
    const uniqueSubjects = new Set(users.map(u => u.subject?.trim().toLowerCase()).filter(Boolean));
    const uniqueBranches = new Set(users.map(u => u.branch?.trim().toLowerCase()).filter(Boolean));
    return {
      total,
      male,
      female,
      subjects: uniqueSubjects.size,
      branches: uniqueBranches.size || 0
    };
  }, [users]);

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    // Auto format username to remove spaces and keep lowercase
    if (name === 'username') {
      const formattedValue = value.replace(/\s+/g, '').toLowerCase();
      setFormData(prev => ({ ...prev, [name]: formattedValue }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const resetForm = () => {
    setFormData({ 
      name: '', 
      username: '',
      email: '', 
      mobile: '', 
      password: '', 
      gender: 'Male', 
      age: '', 
      role: 'user',
      subject: '',
      branch: 'Branch 1' 
    });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const dbPath = `/users`;
      
      if (editingId) {
        const userRef = ref(db, `${dbPath}/${editingId}`);
        await update(userRef, {
          ...formData,
          updatedAt: serverTimestamp()
        });
        showToast("Profile updated successfully.");
      } else {
        const usersRef = ref(db, dbPath);
        const newUserRef = push(usersRef);
        await set(newUserRef, {
          ...formData,
          createdAt: serverTimestamp()
        });
        showToast("User registered successfully.");
      }
      resetForm();
    } catch (error) {
      console.error("Submit error:", error);
      showToast("Operation failed. Check database permission rules.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!userToDelete) return;
    
    try {
      const dbPath = `/users/${userToDelete.id}`;
      await remove(ref(db, dbPath));
      showToast(`Record for ${userToDelete.name} has been removed.`);
    } catch (error) {
      showToast("Action failed.", "error");
    } finally {
      setUserToDelete(null);
    }
  };

  // Combine live text search and branch toggle filters
  const filteredUsers = useMemo(() => {
    return users.filter(u => {
      const matchesSearch = 
        u.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
        u.username?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.subject?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.branch?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesBranch = 
        selectedBranchFilter === 'All' || 
        (u.branch || 'Branch 1') === selectedBranchFilter;

      return matchesSearch && matchesBranch;
    });
  }, [users, searchQuery, selectedBranchFilter]);

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 text-[13px] antialiased">
      {/* Self-contained dynamic navigation metrics banner */}
      {/* <AdminNavbar metrics={metrics} /> */}

      <AdminNavbar/>
    
      <div className="max-w-6xl mx-auto px-4 py-8">
        
        {/* Warning Alert if connection fails */}
        {dbError && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl flex items-center gap-3">
            <AlertCircle className="shrink-0 text-rose-500" size={18} />
            <div>
              <p className="font-bold">Realtime Database connection issue</p>
              <p className="text-xs text-rose-600">Please verify your Firebase Security Rules are open for reading and writing. Error: {dbError}</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Form Panel */}
          <section className="lg:col-span-5">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden sticky top-24">
              <div className="bg-slate-50 px-4 py-3.5 border-b border-slate-200 flex items-center justify-between">
                <h2 className="font-bold text-slate-700 flex items-center gap-2 uppercase tracking-tight">
                  {editingId ? <Edit3 size={15} className="text-amber-500" /> : <UserPlus size={15} className="text-indigo-500" />}
                  {editingId ? 'Modify User Profile' : 'Register New User'}
                </h2>
                {editingId && (
                  <button onClick={resetForm} className="text-slate-400 hover:text-slate-600 bg-slate-200/50 hover:bg-slate-200 p-1 rounded transition-colors">
                    <X size={14} />
                  </button>
                )}
              </div>

              <form onSubmit={handleSubmit} className="p-5 space-y-4">
                
                {/* Field: Name & Username */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase ml-0.5">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-300" size={14} />
                      <input 
                        type="text" 
                        name="name" 
                        required 
                        value={formData.name} 
                        onChange={handleInputChange}
                        className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all"
                        placeholder="e.g. Alex Rivera" 
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase ml-0.5">Username</label>
                    <div className="relative">
                      <Fingerprint className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-300" size={14} />
                      <input 
                        type="text" 
                        name="username" 
                        required 
                        value={formData.username} 
                        onChange={handleInputChange}
                        className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all font-mono text-xs"
                        placeholder="alexrivera" 
                      />
                    </div>
                  </div>
                </div>

                {/* Field: Age & Gender */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase ml-0.5">Age</label>
                    <input 
                      type="number" 
                      name="age" 
                      required 
                      value={formData.age} 
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all"
                      placeholder="Age" 
                      min="1"
                      max="120"
                    />
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase ml-0.5">Gender</label>
                    <div className="relative">
                      <select 
                        name="gender" 
                        value={formData.gender} 
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all appearance-none cursor-pointer"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400">
                        <ChevronRight size={12} className="rotate-90" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Grid Field: Academic Subject & Selected Branch */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase ml-0.5">Academic Subject</label>
                    <div className="relative">
                      <BookOpen className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-300" size={14} />
                      <input 
                        type="text" 
                        name="subject" 
                        required 
                        value={formData.subject} 
                        onChange={handleInputChange}
                        className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all"
                        placeholder="e.g. Mathematics" 
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase ml-0.5">Branch Office / Location</label>
                    <div className="relative">
                      <Layers className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-300" size={14} />
                      <select 
                        name="branch" 
                        value={formData.branch || 'Branch 1'} 
                        onChange={handleInputChange}
                        className="w-full pl-8 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all appearance-none cursor-pointer"
                      >
                        <option value="Branch 1">Branch 1</option>
                        <option value="Branch 2">Branch 2</option>
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-400">
                        <ChevronRight size={12} className="rotate-90" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Field: Contact Information (Mobile & Email) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase ml-0.5">Mobile Number</label>
                    <div className="relative">
                      <Phone className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-300" size={14} />
                      <input 
                        type="tel" 
                        name="mobile" 
                        required 
                        value={formData.mobile} 
                        onChange={handleInputChange}
                        className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all"
                        placeholder="+1 (555) 000-0000" 
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase ml-0.5">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-300" size={14} />
                      <input 
                        type="email" 
                        name="email" 
                        required 
                        value={formData.email} 
                        onChange={handleInputChange}
                        className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all"
                        placeholder="alex@example.com" 
                      />
                    </div>
                  </div>
                </div>

                {/* Field: Password */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase ml-0.5">Security Password</label>
                  <div className="relative">
                    <Lock className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-300" size={14} />
                    <input 
                      type="password" 
                      name="password" 
                      required 
                      value={formData.password} 
                      onChange={handleInputChange}
                      className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all"
                      placeholder="••••••••" 
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-slate-900 hover:bg-indigo-600 disabled:bg-slate-200 text-white font-bold py-3 rounded-lg transition-all shadow-md flex items-center justify-center gap-2 text-[10px] uppercase tracking-wider"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={14} className="animate-spin" />
                        Processing...
                      </>
                    ) : editingId ? (
                      'Apply Profile Changes'
                    ) : (
                      'Create Profile'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </section>

          {/* List Panel */}
          <section className="lg:col-span-7 space-y-4">
            
            {/* Live Search, Branch Segment Filters, and Status */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 space-y-3.5">
              
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <div className="relative w-full sm:flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
                  <input 
                    type="text"
                    placeholder="Search by name, email, username, or subject..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all text-xs"
                  />
                  {searchQuery && (
                    <button 
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
                <div className="shrink-0 text-[10px] font-black text-slate-400 uppercase bg-slate-50 px-3 py-2 rounded-lg border border-slate-100 w-full sm:w-auto text-center tracking-wider">
                  Found {filteredUsers.length} records
                </div>
              </div>

              {/* Branch Filter Tabs Bar */}
              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 mr-2">
                  <Filter size={11} className="text-slate-400" />
                  Branch Filter:
                </span>
                <div className="inline-flex p-0.5 bg-slate-100 rounded-lg">
                  {['All', 'Branch 1', 'Branch 2'].map((branchOpt) => (
                    <button
                      key={branchOpt}
                      type="button"
                      onClick={() => setSelectedBranchFilter(branchOpt)}
                      className={`px-3 py-1 text-[10px] font-black uppercase tracking-wider rounded-md transition-all ${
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

            {/* Users Table */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">User Identity</th>
                      <th className="px-4 py-3.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Metadata & Contact</th>
                      <th className="px-4 py-3.5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {isLoading ? (
                      <tr>
                        <td colSpan="3" className="px-4 py-20 text-center">
                          <Loader2 className="animate-spin mx-auto text-indigo-500 mb-3" size={26} />
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">Synchronizing with Database...</span>
                        </td>
                      </tr>
                    ) : filteredUsers.length === 0 ? (
                      <tr>
                        <td colSpan="3" className="px-4 py-16 text-center text-slate-400">
                          <AlertCircle size={24} className="mx-auto text-slate-300 mb-2" />
                          <p className="font-bold text-slate-500">No matching records found</p>
                          <p className="text-xs text-slate-400 mt-0.5">Try changing your filters or add a new record.</p>
                        </td>
                      </tr>
                    ) : (
                      filteredUsers.map((u) => (
                        <tr key={u.id} className="group hover:bg-slate-50/50 transition-all">
                          {/* User Identity Column */}
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-600 text-white flex items-center justify-center font-black text-sm shadow-sm group-hover:scale-105 transition-transform relative">
                                {u.name ? u.name.charAt(0).toUpperCase() : '?'}
                                <span className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white flex items-center justify-center text-[8px] font-bold ${
                                  u.gender === 'Female' ? 'bg-pink-500' : u.gender === 'Male' ? 'bg-blue-500' : 'bg-slate-500'
                                }`}>
                                  {u.gender === 'Female' ? 'F' : u.gender === 'Male' ? 'M' : 'O'}
                                </span>
                              </div>
                              <div>
                                <div className="font-bold text-slate-800 leading-snug hover:text-indigo-600 transition-colors flex items-center gap-1">
                                  {u.name}
                                </div>
                                <div className="font-mono text-[11px] text-indigo-500 font-semibold lowercase">
                                  @{u.username || 'no-username'}
                                </div>
                                <div className="text-[10px] text-slate-400 flex items-center gap-1 font-bold uppercase mt-0.5">
                                  {u.gender} • {u.age} Yrs
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* Subject, Branch & Contacts Column */}
                          <td className="px-4 py-4">
                            {/* Badges */}
                            <div className="flex flex-wrap gap-1 mb-2">
                              {/* Subject Badge */}
                              <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-100 uppercase">
                                <GraduationCap size={10} />
                                {u.subject || 'Not Assigned'}
                              </span>

                              {/* Branch Badge */}
                              <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-100 uppercase">
                                <Layers size={10} />
                                {u.branch || 'Branch 1'}
                              </span>
                            </div>

                            {/* Contact Links */}
                            <div className="space-y-0.5 text-xs text-slate-500">
                              <div className="flex items-center gap-1">
                                <Phone size={10} className="text-slate-400" />
                                <span>{u.mobile}</span>
                              </div>
                              <div className="flex items-center gap-1 text-[11px] text-slate-400">
                                <Mail size={10} className="text-slate-300" />
                                <span className="truncate max-w-[150px]">{u.email}</span>
                              </div>
                            </div>
                          </td>

                          {/* Actions Column */}
                          <td className="px-4 py-4 text-right">
                            <div className="flex justify-end gap-1.5 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                              <button 
                                onClick={() => { 
                                  setEditingId(u.id); 
                                  setFormData({
                                    ...u,
                                    branch: u.branch || 'Branch 1' 
                                  }); 
                                  window.scrollTo({ top: 0, behavior: 'smooth' });
                                }} 
                                className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-slate-100 rounded-lg border border-transparent hover:border-slate-200 transition-all"
                                title="Edit Record"
                              >
                                <Edit3 size={13} />
                              </button>
                              <button 
                                onClick={() => setUserToDelete(u)} // Trigger custom warning modal
                                className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg border border-transparent hover:border-rose-100 transition-all"
                                title="Delete Record"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

        </div>

        {/* Custom Confirmation Alert Modal */}
        {userToDelete && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-xl border border-slate-100 max-w-sm w-full overflow-hidden transform scale-in duration-200">
              <div className="p-6">
                <div className="w-12 h-12 rounded-full bg-rose-50 border border-rose-100 text-rose-600 flex items-center justify-center mb-4">
                  <AlertCircle size={24} />
                </div>
                <h3 className="text-sm font-black text-slate-900 mb-1.5 uppercase tracking-wide">Confirm Deletion</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Are you sure you want to permanently delete user <span className="font-bold text-slate-800">{userToDelete.name}</span> (<span className="font-mono text-indigo-500">@{userToDelete.username || 'no-username'}</span>)? 
                  All related system data will be immediately and irrevocably deleted.
                </p>
              </div>
              <div className="bg-slate-50 px-6 py-4 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setUserToDelete(null)}
                  className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-600 font-bold text-[10px] uppercase tracking-wider transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDeleteConfirm}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-[10px] uppercase tracking-wider rounded-lg shadow-sm shadow-rose-100 transition-colors"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Global Toast Alert */}
        {toast.show && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
            <div className={`px-5 py-2.5 rounded-full shadow-lg border border-white/25 backdrop-blur-md text-white text-[10px] font-bold flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2 ${
              toast.type === 'success' ? 'bg-indigo-600' : 'bg-rose-600'
            }`}>
              {toast.type === 'success' ? <ShieldCheck size={14} /> : <AlertCircle size={14} />}
              {toast.message}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}