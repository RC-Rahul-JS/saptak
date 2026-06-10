import React from 'react'
import { 
  Search, User, PlayCircle, Star, Music, Guitar, 
  Drum, Piano, Mic2, Heart, Clock, ChevronRight,
  TrendingUp, Award, Users, BookOpen, Bell,
  Lock, Unlock, X, SlidersHorizontal, Command, ArrowRight,
  ArrowLeft, CheckCircle2, Play, Share2, Calendar,
  MoreVertical, Download, MessageSquare, Headphones, Sliders, Radio
} from 'lucide-react';
const Footer = () => {
  return (
    <footer className="border-t border-slate-100 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2.5">
            <div className="bg-slate-100 p-2 rounded-xl">
              <Music className="text-slate-900 w-4 h-4" />
            </div>
            <span className="text-lg font-black tracking-tighter text-slate-900">Saptak</span>
          </div>
          <div className="flex gap-8 text-[10px] font-black uppercase tracking-widest text-slate-400">
            <a href="#" className="hover:text-indigo-600">Privacy</a>
            <a href="#" className="hover:text-indigo-600">Terms</a>
            <a href="#" className="hover:text-indigo-600">Support</a>
          </div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">© 2026 Saptak Academy</p>
        </div>
      </footer>
  )
}

export default Footer