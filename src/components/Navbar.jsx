import React, { useState, useRef, useEffect } from 'react';
import { 
  Music, User, Bell, BookOpen, CreditCard, LogOut, ChevronRight, X 
} from 'lucide-react';
import { useNavigate } from "react-router-dom";
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getDatabase, ref, onValue } from 'firebase/database';

// Firebase Configuration Setup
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

// Initialize Firebase App safely to prevent multiple initialization errors
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const db = getDatabase(app);

export default function Navbar({ onNavigate, onLogout }) {
  const navigate = useNavigate();
  const [currentView, setCurrentView] = useState('home');
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  // Initialize state with fallback data from localStorage
  const [profile, setProfile] = useState({
    name: localStorage.getItem("name") || "User",
    mobile: localStorage.getItem("mobile") || "********",
    role: localStorage.getItem("role") || "********",
    avatar: localStorage.getItem("avatar") || ""
  });

  const profileRef = useRef(null);
  const notificationsRef = useRef(null);

  // Set up real-time sync listener on component mount
  useEffect(() => {
    const userId = localStorage.getItem("userId") || "-OuDgsiun4o6RfWfT-Wz";
    if (!userId) return;

    const userRef = ref(db, `users/${userId}`);
    const unsubscribe = onValue(userRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        const updatedProfile = {
          name: data.name || "User",
          mobile: data.mobile || "********",
          role: data.role || "user",
          avatar: data.avatar || ""
        };
        
        setProfile(updatedProfile);

        // Keep local cache up-to-date for legacy non-reactive sections of the app
        localStorage.setItem("name", updatedProfile.name);
        localStorage.setItem("mobile", updatedProfile.mobile);
        localStorage.setItem("role", updatedProfile.role);
        if (updatedProfile.avatar) {
          localStorage.setItem("avatar", updatedProfile.avatar);
        } else {
          localStorage.removeItem("avatar");
        }
      }
    }, (error) => {
      console.error("Firebase read error in Navbar dynamic sync listener:", error);
    });

    return () => unsubscribe();
  }, []);

  // Auto-closes the dropdown menus when a user clicks anywhere outside of them
  useEffect(() => {
    function handleClickOutside(event) {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target)) {
        setIsNotificationsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNavClick = (view) => {
    setCurrentView(view);
    if (onNavigate) onNavigate(view);
    setIsProfileOpen(false);
  };

  const handleActionClick = (action) => {
    setIsProfileOpen(false);
    if (action === 'logout') {
      setShowLogoutConfirm(true);
    } else {
      if (onNavigate) onNavigate(action);
    }
  };

  const confirmLogout = () => {
    setShowLogoutConfirm(false);
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("name");
    localStorage.removeItem("mobile");
    localStorage.removeItem("avatar");
    localStorage.removeItem("userId");
    window.location.href = "/";
    if (onLogout) onLogout();
  };

  // Helper utility to calculate user display letter initials cleanly
  const getInitials = () => {
    return profile.name.trim().split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  };

  return (
    <>
      <nav className="fixed top-4 left-0 right-0 z-50 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-gradient-to-r animate-gradient-bg from-rose-100/90 via-indigo-100/95 to-cyan-100/90 backdrop-blur-2xl border border-pink-200/40 shadow-[0_20px_50px_rgba(244,63,94,0.1)] rounded-[2rem] px-6 py-3 flex items-center justify-between">
            
            {/* Logo Brand Element */}
            <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate('/')}>
              <div className="bg-slate-900 p-2 rounded-xl shadow-lg shadow-slate-200">
                <Music className="text-white w-4 h-4" />
              </div>
              <span className="text-xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-slate-950 to-slate-700">
                Saptak
              </span>
            </div>

            {/* Central Navigation Items */}
            <div className="flex items-center gap-6">
              <div className="hidden lg:flex items-center gap-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                <button 
                  onClick={() => handleNavClick('home')} 
                  className={`${currentView === 'home' ? 'text-indigo-600' : ''} hover:opacity-70 transition-opacity`}
                >
                  Discover
                </button>
                <button 
                  onClick={() => handleNavClick('academy')} 
                  className={`${currentView === 'academy' ? 'text-indigo-600' : ''} hover:opacity-70 transition-opacity`}
                >
                  Academy
                </button>
                <button 
                  onClick={() => handleNavClick('mentors')} 
                  className={`${currentView === 'mentors' ? 'text-indigo-600' : ''} hover:opacity-70 transition-opacity`}
                >
                  Mentors
                </button>
              </div>

              {/* Interactive Bell Icon & Profile Cluster */}
              <div className="flex items-center gap-3 border-l border-slate-200 pl-6">
                
                {/* Notification Bell Menu Container */}
                <div className="relative" ref={notificationsRef}>
                  <button 
                    onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                    className="p-1.5 text-slate-400 hover:text-slate-900 transition-colors relative focus:outline-none"
                  >
                    <Bell className="w-4 h-4" />
                    <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-rose-500 rounded-full border border-white" />
                  </button>

                  {isNotificationsOpen && (
                    <div className="absolute right-0 mt-3 w-80 bg-white/95 backdrop-blur-md border border-slate-100 rounded-3xl shadow-xl p-4 z-50 animate-in fade-in slide-in-from-top-3 duration-200">
                      <div className="flex justify-between items-center mb-3">
                        <h4 className="font-bold text-sm text-slate-800">Notifications</h4>
                        <span className="text-[10px] font-bold bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">New</span>
                      </div>
                      <div className="space-y-2.5">
                        <div className="p-2.5 rounded-2xl bg-indigo-50/50 hover:bg-indigo-50 transition-colors cursor-pointer">
                          <p className="text-xs font-semibold text-slate-700">Concert Piano Live Session</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">Julianne Vance went Live 5m ago</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Profile Wrapper - Dynamic Picture Render Hook */}
                <div className="relative" ref={profileRef}>
                  <div 
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="flex items-center gap-2 bg-white/50 backdrop-blur-md p-1 pr-3 rounded-full border border-slate-200 cursor-pointer hover:bg-white hover:border-indigo-200 transition-all shadow-sm group select-none"
                  >
                    <div className="h-7 w-7 rounded-full bg-gradient-to-tr from-indigo-500 to-indigo-700 flex items-center justify-center overflow-hidden border border-white/50 group-hover:scale-105 transition-transform text-white font-black text-[9px] tracking-normal normal-case">
                      {profile.avatar && profile.avatar.trim().startsWith("http") ? (
                        <img src={profile.avatar.trim()} alt="Avatar capsule" className="w-full h-full object-cover" />
                      ) : (
                        getInitials()
                      )}
                    </div>
                    <span className="text-[10px] font-black text-slate-800 uppercase tracking-wider sm:inline-block">
                      {getInitials()}
                    </span>
                  </div>

                  {/* Profile Modal Card Popup */}
                  {isProfileOpen && (
                    <div className="absolute right-0 mt-3 w-64 bg-white/95 backdrop-blur-xl border border-slate-200/80 rounded-3xl shadow-[0_20px_50px_-12px_rgba(0,0,0,0.12)] overflow-hidden z-50 animate-in fade-in slide-in-from-top-3 duration-200">
                      
                      {/* Floating Header Card Profile Info */}
                      <div className="p-4 border-b border-slate-100 bg-gradient-to-b from-indigo-50/30 to-white">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-2xl bg-indigo-600 flex items-center justify-center text-white font-black text-sm shadow-md overflow-hidden">
                            {profile.avatar && profile.avatar.trim().startsWith("http") ? (
                              <img src={profile.avatar.trim()} alt="Profile view" className="w-full h-full object-cover" />
                            ) : (
                              getInitials()
                            )}
                          </div>
                          <div>
                            <h4 className="font-bold text-sm text-slate-900 leading-tight truncate max-w-[160px]">{profile.name}</h4>
                            <p className="text-[10px] font-medium text-slate-400 mt-0.5">{profile.mobile}</p>
                          </div>
                        </div>
                      </div>

                      {/* Navigation Options Inside Dropdown */}
                      <div className="p-2 space-y-1">
                        {profile.role === 'admin' && (
                          <button 
                            onClick={() => { navigate('/admin'); setIsProfileOpen(false); }}
                            className="w-full flex items-center justify-between p-3 rounded-2xl text-left text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                          >
                            <div className="flex items-center gap-2.5">
                              <BookOpen className="w-4 h-4 opacity-80 text-indigo-500" />
                              <span className="text-xs font-semibold">Admin Panel</span>
                            </div>
                            <ChevronRight className="w-3.5 h-3.5 opacity-40" />
                          </button>
                        )}

                        <button 
                          onClick={() => { navigate('/edit-profile'); setIsProfileOpen(false); }}
                          className="w-full flex items-center justify-between p-3 rounded-2xl text-left text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                        >
                          <div className="flex items-center gap-2.5">
                            <User className="w-4 h-4 opacity-80 text-indigo-500" />
                            <span className="text-xs font-semibold">Update Profile</span>
                          </div>
                          <ChevronRight className="w-3.5 h-3.5 opacity-40" />
                        </button>

                        <button 
                          onClick={() => { navigate('/attandence-history'); setIsProfileOpen(false); }}
                          className="w-full flex items-center justify-between p-3 rounded-2xl text-left text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                        >
                          <div className="flex items-center gap-2.5">
                            <BookOpen className="w-4 h-4 opacity-80 text-indigo-500" />
                            <span className="text-xs font-semibold">My Attendance</span>
                          </div>
                          <ChevronRight className="w-3.5 h-3.5 opacity-40" />
                        </button>

                        <button 
                          onClick={() => { navigate('/fee-history'); setIsProfileOpen(false); }}
                          className="w-full flex items-center justify-between p-3 rounded-2xl text-left text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                        >
                          <div className="flex items-center gap-2.5">
                            <CreditCard className="w-4 h-4 opacity-80 text-indigo-500" />
                            <span className="text-xs font-semibold">Fee History</span>
                          </div>
                          <ChevronRight className="w-3.5 h-3.5 opacity-40" />
                        </button>
                      </div>

                      {/* Bottom Danger Action Panel */}
                      <div className="p-2 border-t border-slate-100 bg-slate-50/50">
                        <button 
                          onClick={() => handleActionClick('logout')}
                          className="w-full flex items-center gap-2.5 p-3 rounded-2xl text-left text-rose-600 hover:bg-rose-50 hover:text-rose-700 transition-colors"
                        >
                          <LogOut className="w-4 h-4" />
                          <span className="text-xs font-bold">Logout</span>
                        </button>
                      </div>

                    </div>
                  )}
                </div>

              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Custom Confirmation Popup Modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 transition-all duration-300">
          <div className="bg-white/95 backdrop-blur-xl border border-slate-200/80 rounded-[2.5rem] p-8 max-w-sm w-full text-center space-y-6 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.15)] relative overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            
            <button 
              onClick={() => setShowLogoutConfirm(false)}
              className="absolute top-5 right-5 p-1.5 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-14 h-14 bg-rose-50 rounded-2xl flex items-center justify-center mx-auto text-rose-500">
              <LogOut className="w-6 h-6" />
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-black text-slate-900 tracking-tight">Confirm Logout</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Are you sure you want to log out of your session? You will need to log back in to access your dashboard and courses.
              </p>
            </div>

            <div className="flex gap-3 pt-2">
              <button 
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-2xl transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={confirmLogout}
                className="flex-1 px-4 py-3 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-2xl transition-colors shadow-md shadow-rose-100"
              >
                Logout
              </button>
            </div>

          </div>
        </div>
      )}

      <style>{`
        @keyframes gradientShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        .animate-gradient-bg {
          background-size: 200% 200%;
          animation: gradientShift 10s ease infinite;
        }
      `}</style>
    </>
  );
}