import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, Pause, Volume2, RotateCcw, Image as ImageIcon, Video, 
  Music, Sliders, RefreshCw, Layers, Sparkles, ChevronRight, 
  Heart, Share2, HelpCircle, FileText, Check, Award, Eye, Download,
  SlidersHorizontal, Radio, Maximize2, Minimize2, FastForward, X, ChevronLeft
} from 'lucide-react';

import { useNavigate, useParams } from "react-router-dom";
import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getDatabase,
  ref,
  onValue,
} from "firebase/database";

import Navbar from './Navbar';

// Sleek Footer Component
function Footer() {
  return (
    <footer className="border-t border-slate-100 bg-white/50 py-8 px-6 mt-20">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-400 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-900">Unified Studio Player</span>
          <span>© {new Date().getFullYear()} All Rights Reserved.</span>
        </div>
        <div className="flex gap-4">
          <span className="hover:text-indigo-500 cursor-pointer transition">Terms</span>
          <span className="hover:text-indigo-500 cursor-pointer transition">Privacy Policy</span>
        </div>
      </div>
    </footer>
  );
}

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

/**
 * Utility function to parse and extract standard YouTube Embed URLs
 * from either direct links, sharing links, or raw iframe strings.
 */
const extractYouTubeEmbedUrl = (input) => {
  if (!input) return "";

  const trimmed = input.trim();

  // 1. If it's a full iframe block, parse out the 'src' attribute
  if (trimmed.startsWith("<iframe") || trimmed.includes("src=")) {
    const srcMatch = trimmed.match(/src=["']([^"']+)["']/);
    if (srcMatch && srcMatch[1]) {
      return srcMatch[1];
    }
  }

  // 2. Extract 11-digit video identifier from standard URLs
  const ytRegex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
  const match = trimmed.match(ytRegex);
  
  if (match && match[1]) {
    return `https://www.youtube.com/embed/${match[1]}`;
  }

  // 3. Fallback standard protocol check
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }

  // Final default video source
  return "https://www.youtube.com/embed/pSuPAkeUYFw";
};

const App = () => {
  const { id } = useParams();
  const [MEDIA_PRESETS, setMEDIA_PRESETS] = useState({});
  const [activeImage, setActiveImage] = useState({});
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isFavorite, setIsFavorite] = useState(false);

  // Sync content with Realtime Database entry
  useEffect(() => {
    const coursesRef = ref(db, `media/${id}`);
    
    const unsubscribe = onValue(coursesRef, (snapshot) => {
      const courseData = snapshot.val();
      if (courseData) {
        setMEDIA_PRESETS(courseData);
        // Safely set the initial active image if images exist
        if (courseData.images && courseData.images.length > 0) {
          setActiveImage(courseData.images[0]);
        }
      }
    });
    
    return () => unsubscribe();
  }, [id]);

  // Image Lightbox States
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  // HTML5 Audio Player States
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [audioVolume, setAudioVolume] = useState(0.7);
  const [audioProgress, setAudioProgress] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioLoaded, setAudioLoaded] = useState(false);
  const [audioError, setAudioError] = useState(false);

  // Reference elements
  const audioRef = useRef(null);
  const waveCanvasRef = useRef(null);

  // Sync Audio state triggers
  const handleToggleAudio = () => {
    if (!audioRef.current) return;
    if (isAudioPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(e => console.log("Audio Play Blocked: ", e));
    }
    setIsAudioPlaying(!isAudioPlaying);
  };

  const handleAudioTimeUpdate = () => {
    if (!audioRef.current) return;
    const current = audioRef.current.currentTime;
    const duration = audioRef.current.duration || 0;
    setAudioCurrentTime(current);
    if (duration > 0) {
      setAudioProgress((current / duration) * 100);
    }
  };

  const handleAudioLoadedMetadata = () => {
    if (!audioRef.current) return;
    setAudioDuration(audioRef.current.duration);
    setAudioLoaded(true);
  };

  const handleAudioSeek = (e) => {
    if (!audioRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    audioRef.current.currentTime = pos * audioRef.current.duration;
    setAudioProgress(pos * 100);
  };

  const handleAudioVolumeChange = (e) => {
    const vol = parseFloat(e.target.value);
    setAudioVolume(vol);
    if (audioRef.current) {
      audioRef.current.volume = vol;
    }
  };

  // Open Lightbox at active image index
  const handleOpenLightbox = () => {
    if (!MEDIA_PRESETS.images || MEDIA_PRESETS.images.length === 0) return;
    const currentIndex = MEDIA_PRESETS.images.findIndex(img => img.id === activeImage.id);
    setLightboxIndex(currentIndex !== -1 ? currentIndex : 0);
    setIsLightboxOpen(true);
  };

  // Navigate images within Lightbox
  const handlePrevImage = (e) => {
    e.stopPropagation();
    if (!MEDIA_PRESETS.images) return;
    setLightboxIndex((prev) => (prev === 0 ? MEDIA_PRESETS.images.length - 1 : prev - 1));
  };

  const handleNextImage = (e) => {
    e.stopPropagation();
    if (!MEDIA_PRESETS.images) return;
    setLightboxIndex((prev) => (prev === MEDIA_PRESETS.images.length - 1 ? 0 : prev + 1));
  };

  // Keyboard navigation for Lightbox
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isLightboxOpen) return;
      if (e.key === 'Escape') setIsLightboxOpen(false);
      if (e.key === 'ArrowLeft') handlePrevImage(e);
      if (e.key === 'ArrowRight') handleNextImage(e);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLightboxOpen, MEDIA_PRESETS.images]);

  // Sync active image if lightbox changes
  useEffect(() => {
    if (isLightboxOpen && MEDIA_PRESETS.images && MEDIA_PRESETS.images[lightboxIndex]) {
      setActiveImage(MEDIA_PRESETS.images[lightboxIndex]);
    }
  }, [lightboxIndex, isLightboxOpen, MEDIA_PRESETS.images]);

  // Formatting seconds into minutes
  const formatTime = (timeInSecs) => {
    if (isNaN(timeInSecs)) return "0:00";
    const minutes = Math.floor(timeInSecs / 60);
    const seconds = Math.floor(timeInSecs % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  // Real-time canvas waveform visualizer
  useEffect(() => {
    let animationId;
    let offset = 0;
    
    const drawWave = () => {
      const canvas = waveCanvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        const width = canvas.width = canvas.offsetWidth;
        const height = canvas.height = canvas.offsetHeight;
        
        ctx.clearRect(0, 0, width, height);
        
        let intensity = 2.0;
        if (isAudioPlaying) intensity = 18.0;
        
        // Waveform rendering 1 (Indigo)
        ctx.strokeStyle = 'rgba(99, 102, 241, 0.7)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let x = 0; x < width; x++) {
          const y = (height / 2) + Math.sin(x * 0.025 + offset) * intensity * Math.sin(x * 0.004);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Waveform rendering 2 (Rose/Pink)
        ctx.strokeStyle = 'rgba(236, 72, 153, 0.6)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let x = 0; x < width; x++) {
          const y = (height / 2) + Math.cos(x * 0.035 - offset * 0.8) * (intensity * 0.7) * Math.sin(x * 0.006);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        
        offset += isAudioPlaying ? 0.09 : 0.015;
      }
      animationId = requestAnimationFrame(drawWave);
    };
    
    drawWave();
    return () => cancelAnimationFrame(animationId);
  }, [isAudioPlaying]);

  return (
    <div className="min-h-screen bg-[#FDFEFE] font-sans text-slate-900 selection:bg-indigo-100 selection:text-indigo-900 relative overflow-x-hidden">
      
      {/* Dynamic Ambient Background Gradients */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-[-10%] left-[-5%] w-[55%] h-[55%] bg-indigo-200/25 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-5%] right-[-5%] w-[50%] h-[50%] bg-pink-100/20 rounded-full blur-[110px]" />
        <div className="absolute top-[35%] right-[15%] w-[35%] h-[35%] bg-cyan-100/25 rounded-full blur-[100px]" />
      </div>

      <Navbar/>

      {/* Main Responsive Grid Container */}
      <main className="max-w-7xl mx-auto px-6 pt-28 pb-20 md:pt-32">
        {activeTab === 'dashboard' ? (
          <div className="space-y-10 animate-in fade-in duration-500">
            
            {/* Core Workspace Sections Grid */}
            <div className="grid lg:grid-cols-12 gap-8 items-start">
              
              {/* LEFT COLUMN: Responsive YouTube Player and Audio Setup */}
              {(MEDIA_PRESETS.audioUrl || MEDIA_PRESETS.videoUrl) && (
                <div className="lg:col-span-7 space-y-8">
                  
                  {/* 1. INTERACTIVE YOUTUBE EMBED PLAYER */}
                  {MEDIA_PRESETS.videoUrl && (
                    <div className="bg-slate-950 rounded-[2.5rem] overflow-hidden shadow-2xl relative border border-slate-800 flex flex-col justify-between">
                      
                      {/* Aspect Ratio Embed Container */}
                      <div className="relative aspect-video bg-slate-900 overflow-hidden">
                        
                        {/* YouTube Interactive Iframe Embed */}
                        <iframe
                          className="absolute top-0 left-0 w-full h-full border-0 rounded-t-[2.5rem]"
                          src={extractYouTubeEmbedUrl(MEDIA_PRESETS.videoUrl)}
                          title={MEDIA_PRESETS.title || "YouTube video player"}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          referrerPolicy="strict-origin-when-cross-origin"
                          allowFullScreen
                        ></iframe>

                        {/* Overlaid Badges */}
                        <div className="absolute top-4 left-4 z-20 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-xl text-[9px] font-black text-white uppercase tracking-widest flex items-center gap-2 border border-white/5 pointer-events-none">
                          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                          Interactive Stream
                        </div>

                        <div className="absolute top-4 right-4 z-20 bg-indigo-600/90 backdrop-blur-md px-3 py-1.5 rounded-xl text-[9px] font-black text-white uppercase tracking-widest flex items-center gap-1.5 shadow-md pointer-events-none">
                          <Video className="w-3.5 h-3.5" /> Course Lecture
                        </div>
                      </div>

                      {/* Video Deck Control Labeling */}
                      <div className="bg-slate-900 p-6 border-t border-slate-800 space-y-2 relative z-20">
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Video Stream Asset</p>
                            <h4 className="text-sm font-black text-white truncate max-w-sm sm:max-w-md">
                              {MEDIA_PRESETS.title || "Lecture Video Course Video"}
                            </h4>
                          </div>
                          <span className="text-[9px] bg-slate-800 border border-slate-700/50 text-slate-300 px-2.5 py-1 rounded-lg uppercase font-black tracking-wide">
                            YouTube Player
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 2. ADVANCED LIVE AUDIO PLAYBACK DECK */}
                  {MEDIA_PRESETS.audioUrl && (
                    <div className="bg-white/40 backdrop-blur-2xl border border-white p-6 md:p-8 rounded-[2.5rem] shadow-xl shadow-slate-200/40 relative">
                      
                      {/* Hidden Native Audio Element */}
                      <audio 
                        ref={audioRef}
                        src={MEDIA_PRESETS.audioUrl}
                        onTimeUpdate={handleAudioTimeUpdate}
                        onLoadedMetadata={handleAudioLoadedMetadata}
                        onError={() => setAudioError(true)}
                        loop
                      />

                      {/* Header labels */}
                      <div className="flex justify-between items-start mb-6">
                        <div>
                          <span className="px-2.5 py-1 bg-indigo-50 text-indigo-600 rounded-lg text-[9px] font-black uppercase tracking-widest inline-block mb-1">
                            High-Fidelity Audio Deck
                          </span>
                          <h3 className="text-lg font-black text-slate-900 tracking-tight">SoundHelix - Master Mix Vol. 1</h3>
                        </div>
                        <Radio className={`w-5 h-5 ${isAudioPlaying ? 'text-indigo-600 animate-pulse' : 'text-slate-400'}`} />
                      </div>

                      {/* Canvas Waveform Visualizer Wrapper */}
                      <div className="h-20 bg-slate-950 rounded-2xl border border-slate-800 relative overflow-hidden flex items-center justify-center mb-6">
                        <canvas ref={waveCanvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
                        <div className="absolute bottom-2 right-4 text-[8px] font-black uppercase tracking-widest text-slate-500">
                          Live Wave Spectrogram
                        </div>
                      </div>

                      {/* Audio Controls and Interactive Timeline */}
                      <div className="space-y-4">
                        
                        {/* Progress Slider */}
                        <div className="space-y-1">
                          <div 
                            onClick={handleAudioSeek}
                            className="relative h-2 bg-slate-200 rounded-full overflow-hidden cursor-pointer"
                          >
                            <div 
                              className="absolute top-0 left-0 h-full bg-gradient-to-r from-indigo-500 to-pink-500 rounded-full"
                              style={{ width: `${audioProgress}%` }}
                            />
                          </div>
                          <div className="flex justify-between items-center text-[10px] font-black uppercase text-slate-400 tracking-wider">
                            <span>{formatTime(audioCurrentTime)}</span>
                            <span>{formatTime(audioDuration)}</span>
                          </div>
                        </div>

                        {/* Command bar */}
                        <div className="flex items-center justify-between gap-4 flex-wrap pt-2">
                          <div className="flex items-center gap-3">
                            <button 
                              onClick={handleToggleAudio}
                              className="p-4 bg-slate-950 text-white rounded-2xl hover:bg-indigo-600 transition-all hover:scale-105 active:scale-95 shadow-md"
                            >
                              {isAudioPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                            </button>

                            <button 
                              onClick={() => {
                                if (audioRef.current) audioRef.current.currentTime = 0;
                              }}
                              className="p-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors"
                              title="Restart Audio"
                            >
                              <RotateCcw className="w-4 h-4" />
                            </button>
                          </div>

                          {/* Master audio deck slider */}
                          <div className="flex items-center gap-2 bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-xl">
                            <Volume2 className="w-4 h-4 text-slate-400" />
                            <input 
                              type="range" 
                              min="0" 
                              max="1" 
                              step="0.05"
                              value={audioVolume} 
                              onChange={handleAudioVolumeChange}
                              className="w-20 md:w-24 accent-slate-900 cursor-pointer h-1 rounded-full bg-slate-200"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* RIGHT COLUMN: Image Studio Board */}
              <div className="lg:col-span-5 space-y-8">
                
                {/* 3. INTERACTIVE VISUAL STUDIO (IMAGE GALLERY PREVIEW) */}
                <div className="bg-white/40 backdrop-blur-2xl border border-white p-6 md:p-8 rounded-[2.5rem] shadow-xl shadow-slate-200/40 space-y-6">
                  
                  {/* <div className="flex justify-between items-start">
                    <div>
                      <span className="px-2.5 py-1 bg-pink-50 text-pink-600 rounded-lg text-[9px] font-black uppercase tracking-widest inline-block mb-1">
                        Visualizer Studio
                      </span>
                      <h3 className="text-xl font-black text-slate-900 tracking-tight">Active Canvas Board</h3>
                    </div>
                    
                    <button 
                      onClick={() => setIsFavorite(!isFavorite)}
                      className={`p-3 rounded-2xl border transition-all ${isFavorite ? 'bg-pink-50 border-pink-100 text-pink-600' : 'bg-white/60 border-slate-100 text-slate-400 hover:text-slate-900'}`}
                    >
                      <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
                    </button>
                  </div> */}

                  {/* Preset Selector */}
                  {MEDIA_PRESETS.images && MEDIA_PRESETS.images.length > 0 && (
                    <div className="grid grid-cols-3 gap-3">
                      {MEDIA_PRESETS.images.map((img) => (
                        <button 
                          key={img.id}
                          onClick={() => setActiveImage(img)}
                          className={`relative rounded-2xl overflow-hidden aspect-video border transition-all ${activeImage.id === img.id ? 'border-indigo-500 scale-[1.03] ring-2 ring-indigo-500/20' : 'border-slate-200 opacity-60 hover:opacity-100'}`}
                        >
                          <img src={img.url} alt={img.title} className="w-full h-full object-cover" />
                          <div className="absolute inset-x-0 bottom-0 bg-slate-950/70 p-1 text-center">
                            <p className="text-[7px] font-black text-white truncate uppercase">{img.title}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Live Rendered Featured Image with Click-to-Expand HUD */}
                  {activeImage && activeImage.url && (
                    <div 
                      onClick={handleOpenLightbox}
                      className="relative rounded-[2rem] overflow-hidden aspect-[4/3] shadow-lg border border-slate-200 bg-slate-950 flex items-center justify-center cursor-pointer group/canvas"
                    >
                      <img 
                        src={activeImage.url} 
                        alt={activeImage.title || "Course Graphic"}
                        className="w-full h-full object-cover transition-all duration-500 group-hover/canvas:scale-105"
                      />

                      {/* Expand Hover Overlay */}
                      <div className="absolute inset-0 bg-slate-950/30 opacity-0 group-hover/canvas:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                        <div className="bg-white/90 backdrop-blur-md p-4 rounded-full shadow-2xl scale-75 group-hover/canvas:scale-100 transition-all duration-300">
                          <Maximize2 className="w-6 h-6 text-slate-950" />
                        </div>
                      </div>
                      
                      {/* Image Meta HUD */}
                      <div className="absolute bottom-4 left-4 right-4 bg-slate-950/80 backdrop-blur-md p-3 rounded-2xl border border-white/5 flex justify-between items-center text-white z-10">
                        <div>
                          <p className="text-[8px] font-black tracking-widest text-indigo-400 uppercase">Selected Photo</p>
                          <h4 className="text-xs font-black truncate">{activeImage.title || "Untitled Graphic"}</h4>
                        </div>
                        <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">By {activeImage.author || "Unknown"}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

          </div>
        ) : (
          
          /* Technical Documentation View */
          <div className="max-w-3xl mx-auto bg-white border border-slate-100 p-8 md:p-12 rounded-[3.5rem] shadow-xl space-y-8 animate-in fade-in duration-500">
            <div>
              <span className="px-2.5 py-1 bg-slate-900 text-white rounded-lg text-[9px] font-black uppercase tracking-widest inline-block mb-1">
                Studio Specifications
              </span>
              <h2 className="text-3xl font-black text-slate-950 tracking-tighter">Unified Media Engine Roadmap</h2>
            </div>

            <div className="space-y-6 text-sm text-slate-600 leading-relaxed font-medium">
              <p>
                Our media core dynamically couples localized streaming elements with hardware-accelerated filters. These interfaces adhere strictly to CSS paint pipelines and native oscillator architectures.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <h4 className="font-black text-slate-900 text-xs uppercase tracking-wider mb-2">1. Dynamic Projections</h4>
                  <p className="text-[11px] text-slate-500">Adapts instantly to graphic contexts using premium metadata fields with zero image performance overheads.</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <h4 className="font-black text-slate-900 text-xs uppercase tracking-wider mb-2">2. Visual Spectrum</h4>
                  <p className="text-[11px] text-slate-500">HTML5 Canvas render cycles synchronized via animation loops providing persistent feedback variables.</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <h4 className="font-black text-slate-900 text-xs uppercase tracking-wider mb-2">3. Tone Synthesis</h4>
                  <p className="text-[11px] text-slate-500">Generates custom Sine waveforms smoothly avoiding bulky external dependencies and player lag.</p>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-100">
                <button 
                  onClick={() => setActiveTab('dashboard')}
                  className="bg-slate-950 text-white px-6 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600 transition-colors"
                >
                  Return to Playroom
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Immersive Lightbox Modal */}
      {isLightboxOpen && MEDIA_PRESETS.images && MEDIA_PRESETS.images[lightboxIndex] && (
        <div 
          className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-xl flex flex-col items-center justify-between p-6 md:p-10 select-none animate-in fade-in duration-300"
          onClick={() => setIsLightboxOpen(false)}
        >
          {/* Top Control Bar */}
          <div className="w-full max-w-7xl flex justify-between items-center z-10">
            <div className="flex items-center gap-3">
              <span className="bg-white/10 text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                {lightboxIndex + 1} of {MEDIA_PRESETS.images.length}
              </span>
              <span className="hidden md:inline text-xs font-medium text-slate-400">
                Use ← and → keys to browse
              </span>
            </div>
            
            <button 
              onClick={() => setIsLightboxOpen(false)}
              className="p-3 bg-white/10 hover:bg-white text-white hover:text-slate-950 rounded-2xl transition-all shadow-md flex items-center justify-center hover:scale-105"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Core Layout containing Image + Carousel Nav arrows */}
          <div className="relative w-full max-w-5xl flex-grow flex items-center justify-center py-4" onClick={(e) => e.stopPropagation()}>
            
            {/* Previous Control Button */}
            <button 
              onClick={handlePrevImage}
              className="absolute left-0 md:-left-16 z-20 p-4 bg-white/5 hover:bg-white text-white hover:text-slate-950 rounded-2xl transition-all shadow-lg flex items-center justify-center hover:scale-110 border border-white/10"
              aria-label="Previous Image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            {/* Display Target Image */}
            <div className="relative max-h-[70vh] rounded-3xl overflow-hidden shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)] border border-white/10 max-w-full flex items-center justify-center">
              <img 
                src={MEDIA_PRESETS.images[lightboxIndex].url} 
                alt={MEDIA_PRESETS.images[lightboxIndex].title}
                className="max-h-[70vh] object-contain select-none"
              />
            </div>

            {/* Next Control Button */}
            <button 
              onClick={handleNextImage}
              className="absolute right-0 md:-right-16 z-20 p-4 bg-white/5 hover:bg-white text-white hover:text-slate-950 rounded-2xl transition-all shadow-lg flex items-center justify-center hover:scale-110 border border-white/10"
              aria-label="Next Image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          {/* Bottom Information Bar */}
          <div className="w-full max-w-2xl bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 md:p-6 text-center z-10" onClick={(e) => e.stopPropagation()}>
            <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-1">PROJECTION ACTIVE</p>
            <h3 className="text-lg md:text-xl font-black text-white leading-tight mb-1">{MEDIA_PRESETS.images[lightboxIndex].title}</h3>
            <p className="text-xs text-slate-400">Captured by {MEDIA_PRESETS.images[lightboxIndex].author}</p>
          </div>
        </div>
      )}

      <Footer/>
    </div>
  );
};

export default App;