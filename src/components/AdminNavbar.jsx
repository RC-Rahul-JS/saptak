import React, { useState, useEffect, useRef } from 'react';
import { 
  Compass, 
  Users, 
  Settings, 
  LogOut, 
  Sun, 
  Moon, 
  Menu, 
  X, 
  ChevronDown, 
  ShieldAlert,
  Bell,
  CheckCircle2
} from 'lucide-react';
import { useNavigate } from "react-router-dom";

export default function AdminNavbar() {

    const navigate = useNavigate();
  const [isDark, setIsDark] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null); // 'profile' | 'notifications' | null

  const profileRef = useRef(null);
  const notificationRef = useRef(null);

  useEffect(() => {
    const savedTheme = localStorage.getItem('nexus-admin-theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
      setIsDark(true);
      document.documentElement.classList.add('dark');
    } else {
      setIsDark(false);
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      if (next) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('nexus-admin-theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('nexus-admin-theme', 'light');
      }
      return next;
    });
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        profileRef.current && !profileRef.current.contains(event.target) &&
        notificationRef.current && !notificationRef.current.contains(event.target)
      ) {
        setActiveDropdown(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleDropdown = (menuName) => {
    setActiveDropdown((prev) => (prev === menuName ? null : menuName));
  };

  return (
    <div className="w-full font-sans antialiased text-slate-800 dark:text-slate-100">
      
      {}
      <header 
        className={`fixed top-0 left-0 w-full z-40 transition-all duration-300 ${
          isScrolled 
            ? "border-b border-slate-200/60 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md shadow-sm py-2.5" 
            : "border-b border-slate-100 bg-white dark:bg-slate-900 py-4"
        }`}
      >
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-center justify-between">
            
            {/* Logo area */}
            <div className="flex items-center gap-6">
              <a href="/" className="flex items-center gap-2 group focus:outline-none">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform duration-200">
                  <Compass className="w-4.5 h-4.5" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-black tracking-tight leading-none dark:text-white">
                    Saptak<span className="text-indigo-600 font-extrabold">.</span>
                  </span>
                  <span className="text-[9px] font-bold text-slate-400 tracking-wider uppercase leading-none mt-0.5">Admin Portal</span>
                </div>
              </a>

              {/* Navigation links */}
              <nav className="hidden md:flex items-center gap-1">
                <label 
                  onClick={() => navigate('/admin')}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-500 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400 transition-colors"
                >
                  Users
                </label>
                <label 
                  onClick={() => navigate('/attandence')}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-500 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400 transition-colors"
                >
                  Attandence
                </label>
                <label 
                  onClick={() => navigate('/accessibility')}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-500 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400 transition-colors"
                >
                  Accessibility
                </label>
                <label 
                  onClick={() => navigate('/create-course')}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-500 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400 transition-colors"
                >
                  Courses
                </label>
                <label 
                  onClick={() => navigate('/create-category')}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-500 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400 transition-colors"
                >
                  Levels
                </label>
                <label 
                  onClick={() => navigate('/upload')}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-500 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400 transition-colors"
                >
                  Lessons
                </label>
                <label 
                  onClick={() => navigate('/admin-gallery')}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-500 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400 transition-colors"
                >
                  Gallery
                </label>
                <label 
                  onClick={() => navigate('/fee-order')}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-500 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400 transition-colors"
                >
                  Invoices
                </label>
                
              </nav>
            </div>

            {/* Controls and Profile Actions */}
            <div className="flex items-center gap-3">
         


              {/* Hamburger Button (Mobile viewports) */}
              <button 
                onClick={() => setIsMobileMenuOpen(true)}
                className="p-2 rounded-lg border border-slate-100 hover:border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 focus:outline-none md:hidden"
                aria-expanded="false"
                aria-label="Toggle Admin Menu"
              >
                <Menu className="w-4 h-4" />
              </button>

            </div>

          </div>
        </div>
      </header>

      {}
      <div 
        className={`fixed inset-y-0 right-0 z-50 w-full max-w-xs bg-white dark:bg-slate-900 shadow-2xl border-l border-slate-100 dark:border-slate-800 flex flex-col transform transition-transform duration-300 ease-in-out ${
          isMobileMenuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
              <Compass className="w-3.5 h-3.5" />
            </div>
            <span className="text-xs font-black tracking-tight uppercase">Admin Menu</span>
          </div>
          <button 
            onClick={() => setIsMobileMenuOpen(false)}
            className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 focus:outline-none"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable menu options */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2">
          <label 
       
            onClick={() => {setIsMobileMenuOpen(false);navigate('/admin')}}
            className="flex items-center justify-between p-2.5 rounded-lg text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/40 font-bold text-[11px] uppercase tracking-wider"
          >
            Users
          </label>
           <label 
       
            onClick={() => {setIsMobileMenuOpen(false);navigate('/attandence')}}
            className="flex items-center justify-between p-2.5 rounded-lg text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/40 font-bold text-[11px] uppercase tracking-wider"
          >
            Attandence
          </label>
          <label 
        
            onClick={() => {setIsMobileMenuOpen(false);navigate('/accessibility')}}
            className="flex items-center justify-between p-2.5 rounded-lg text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/40 font-bold text-[11px] uppercase tracking-wider"
          >
            Accessibility
          </label>
          <label 
          
            onClick={() => {setIsMobileMenuOpen(false);navigate('/create-course')}}
            className="flex items-center justify-between p-2.5 rounded-lg text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/40 font-bold text-[11px] uppercase tracking-wider"
          >
            Courses
          </label>
          <label 
          
            onClick={() => {setIsMobileMenuOpen(false);navigate('/create-category')}}
            className="flex items-center justify-between p-2.5 rounded-lg text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/40 font-bold text-[11px] uppercase tracking-wider"
          >
            Levels
          </label> 
          <label 
          
            onClick={() => {setIsMobileMenuOpen(false);navigate('/upload')}}
            className="flex items-center justify-between p-2.5 rounded-lg text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/40 font-bold text-[11px] uppercase tracking-wider"
          >
            Lessons
          </label> 
          <label 
          
            onClick={() => {setIsMobileMenuOpen(false);navigate('/admin-gallery')}}
            className="flex items-center justify-between p-2.5 rounded-lg text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/40 font-bold text-[11px] uppercase tracking-wider"
          >
            Gallery
          </label> 
          <label 
          
            onClick={() => {setIsMobileMenuOpen(false);navigate('/fee-order')}}
            className="flex items-center justify-between p-2.5 rounded-lg text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/40 font-bold text-[11px] uppercase tracking-wider"
          >
            Invoices
          </label>
        </div>

        {/* Drawer footer profile element */}
        
      </div>

      {isMobileMenuOpen && (
        <div 
          onClick={() => setIsMobileMenuOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-sm transition-opacity duration-300"
        ></div>
      )}

      {/* Spacer to push dashboard content smoothly below the fixed header */}
      <div className="h-14 sm:h-16" />

    </div>
  );
}