import React, { useState, useEffect, useRef } from 'react';
import { 
  X, ChevronLeft, ChevronRight, Camera, MapPin, Calendar 
} from 'lucide-react';
import Navbar from './Navbar';

// Firebase Core Library
import { initializeApp } from 'firebase/app';

// Firebase Realtime Database Modular SDK
import { 
  getDatabase, 
  ref as dbRef, 
  push, 
  remove, 
  onValue 
} from 'firebase/database';

const INITIAL_PINS = [
  {
    id: '1',
    title: 'Serene Alpine Reflection',
    url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=85',
    date: '2026-03-15',
    location: 'Dolomites, Italy',
    description: 'A crisp morning reflection of high jagged mountain peaks cast perfectly onto the crystal-clear emerald waters of a hidden alpine lagoon.',
  },
  {
    id: '12',
    title: 'Wild Red Fox Spring Field',
    url: 'https://images.unsplash.com/photo-1470240731273-7821a6eeb6bd?auto=format&fit=crop&w=800&q=85',
    date: '2026-05-15',
    location: 'Yukon, Canada',
    description: 'An extraordinary moment capturing a wild red fox curiously pausing in a field of wild spring flowers against a dark forest canvas.',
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

// Check if environment config override exists, otherwise use user's custom config
const activeFirebaseConfig = typeof __firebase_config !== 'undefined' 
  ? JSON.parse(__firebase_config) 
  : firebaseConfig;

const app = initializeApp(activeFirebaseConfig);
const db = getDatabase(app);

export default function App() {
  // const [pins] = useState(INITIAL_PINS);
  const [pins, setPins] = useState(INITIAL_PINS);
  const [activePinIndex, setActivePinIndex] = useState(null);
  const touchStartX = useRef(null);


    useEffect(() => {
      // Set up Realtime Database reference path with sanitized App ID
      const rtdbRef = dbRef(db, `gallery`);
  
      // Listen to changes in real-time
      const unsubscribe = onValue(rtdbRef, 
        (snapshot) => {
          // setIsConnected(true);
          const data = snapshot.val();
          
          let cloudPins = [];
          if (data) {
            // Parse objects and inject key as unique ID
            cloudPins = Object.keys(data).map(key => ({
              id: key,
              ...data[key]
            }));
          }
  
          // Merge initial fallback designs if database is completely empty
          const mergedPins = cloudPins.length > 0 ? cloudPins : INITIAL_PINS;
          
          // Custom in-memory chronological sort (descending order)
          mergedPins.sort((a, b) => new Date(b.date) - new Date(a.date));
          setPins(mergedPins);
        },
        (error) => {
          console.error("Realtime Database sync subscription error:", error);
          // setIsConnected(false);
        }
      );
  
      return () => unsubscribe();
    }, []);


  useEffect(() => {
    const handleKeyDown = (e) => {
      if (activePinIndex === null) return;
      if (e.key === 'Escape') setActivePinIndex(null);
      if (e.key === 'ArrowRight') handleNextPin();
      if (e.key === 'ArrowLeft') handlePrevPin();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activePinIndex]);

  const handleNextPin = () => {
    setActivePinIndex(prev => (prev === null || prev === pins.length - 1) ? 0 : prev + 1);
  };

  const handlePrevPin = () => {
    setActivePinIndex(prev => (prev === null || prev === 0) ? pins.length - 1 : prev - 1);
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX.current - touchEndX;
    if (diff > 50) handleNextPin();
    if (diff < -50) handlePrevPin();
    touchStartX.current = null;
  };

  const activePin = activePinIndex !== null ? pins[activePinIndex] : null;

  return (
    <div className="min-h-screen bg-white text-zinc-900 font-sans antialiased pb-24 transition-colors duration-350">
      
      {/* Elegant Minimal Header */}
      <Navbar/>

      {}
      <main className="max-w-[1600px] mx-auto px-6 sm:px-8 md:px-12 mt-30">
        <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-6 space-y-6 [column-fill:_balance]">
          {pins.map((pin, index) => {
            return (
              <article
                key={pin.id}
                onClick={() => setActivePinIndex(index)}
                className="break-inside-avoid inline-block w-full bg-white rounded-2xl overflow-hidden group cursor-pointer transition-all duration-300 relative border border-transparent hover:shadow-xl mb-6"
              >
                {/* Pin Image Container (Action Buttons completely removed) */}
                <div className="relative overflow-hidden bg-zinc-50 rounded-2xl">
                  <img
                    src={pin.url}
                    alt={pin.title}
                    loading="lazy"
                    className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-[1.025]"
                  />

                  {/* Soft overlay on hover */}
                  <div className="absolute inset-0 bg-black/[0.02] opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                </div>

                {/* Minimalist Pin Title Strip below image */}
                <div className="pt-3 px-1">
                  <h3 className="font-bold text-zinc-800 text-xs leading-snug line-clamp-1 group-hover:text-zinc-500 transition">
                    {pin.title}
                  </h3>
                  <span className="text-[10px] text-zinc-400 mt-1 block uppercase tracking-wider">{pin.category}</span>
                </div>

              </article>
            );
          })}
        </div>
      </main>

      {}
      {activePin && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/85 backdrop-blur-md animate-fade-in"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onClick={() => setActivePinIndex(null)}
        >
          {/* Card Frame */}
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl w-full max-w-4xl max-h-[92vh] mx-4 overflow-hidden flex flex-col md:flex-row shadow-2xl relative border border-zinc-100 animate-scale-up"
          >
            {/* Close Button */}
            <button 
              onClick={() => setActivePinIndex(null)}
              className="absolute top-4 left-4 p-2.5 bg-white/90 backdrop-blur hover:bg-zinc-100 rounded-full transition z-35 shadow border border-zinc-100 text-zinc-700"
              title="Close Details"
            >
              <X size={16} />
            </button>

            {/* Photo Preview Pane */}
            <div className="w-full md:w-1/2 bg-zinc-50 flex items-center justify-center relative p-2 min-h-[35vh] md:min-h-[50vh] max-h-[45vh] md:max-h-[92vh] overflow-hidden border-b md:border-b-0 md:border-r border-zinc-100">
              <img
                src={activePin.url}
                alt={activePin.title}
                className="w-full h-full object-contain rounded-2xl md:rounded-l-3xl"
              />

              {/* Navigation arrows inside image frame */}
              <button
                onClick={(e) => { e.stopPropagation(); handlePrevPin(); }}
                className="absolute left-3 p-2 rounded-full bg-white/85 hover:bg-white text-zinc-800 transition z-20 shadow border border-zinc-100"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); handleNextPin(); }}
                className="absolute right-3 p-2 rounded-full bg-white/85 hover:bg-white text-zinc-800 transition z-20 shadow border border-zinc-100"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            {/* Information Column (All Action Buttons like Save & Share are removed) */}
            <div className="w-full md:w-1/2 p-6 md:p-8 overflow-y-auto flex flex-col justify-between max-h-[45vh] md:max-h-[92vh] bg-white">
              <div className="pt-6">
                
                {/* Category & Date */}
                <div className="flex items-center justify-between text-[10px] text-zinc-400 uppercase tracking-widest font-semibold mb-4">

                  <span className="flex items-center gap-1">
                    <Calendar size={11} /> {activePin.date}
                  </span>
                </div>

                {/* Title & Description */}
                <h2 className="text-xl font-bold text-zinc-950 leading-tight mb-3">
                  {activePin.title}
                </h2>
                <p className="text-zinc-500 text-xs leading-relaxed mb-6 font-light">
                  {activePin.description}
                </p>

                {/* Shooting details */}
                <div className="bg-zinc-50 border border-zinc-100 rounded-2xl p-4 space-y-2 mb-6">
                  <h4 className="text-[9px] font-bold uppercase tracking-wider text-zinc-400">Location</h4>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                
                    <div className="flex items-center gap-1.5 text-zinc-650">
                      <MapPin size={12} className="text-zinc-400" />
                      <span className="truncate">{activePin.location}</span>
                    </div>
                  </div>
                </div>

                {/* Category tags */}
               

              </div>

            

            </div>

          </div>
        </div>
      )}

      {/* Clean Aesthetic Footer */}
      <footer className="mt-20 text-center text-zinc-300 text-[10px] font-medium tracking-widest uppercase">
        <p>© 2026 Vista Studio. Minimalist presentation layout.</p>
      </footer>
    </div>
  );
}