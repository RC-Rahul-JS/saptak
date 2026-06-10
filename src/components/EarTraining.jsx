import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Play, 
  RotateCcw, 
  Volume2, 
  Settings, 
  Flame, 
  SkipForward, 
  Check, 
  X, 
  Radio, 
  Music, 
  Activity,
  Sliders, 
  ChevronRight, 
  Coins, 
  Info,
  SlidersHorizontal,
  Wind,
  Compass,
  ArrowRightLeft
} from 'lucide-react';

// Shuddha Swaras (Bilawal Thaat / Major Scale equivalent)
const SHUDDHA_SWARAS = [
  { id: 'sa1', name: 'Sa', ratio: 1.0, description: 'Shadj', type: 'shuddha' },
  { id: 're',  name: 'Re', ratio: 9/8, description: 'Rishabh', type: 'shuddha' },
  { id: 'ga',  name: 'Ga', ratio: 5/4, description: 'Gandhar', type: 'shuddha' },
  { id: 'ma',  name: 'Ma', ratio: 4/3, description: 'Madhyam', type: 'shuddha' },
  { id: 'pa',  name: 'Pa', ratio: 3/2, description: 'Pancham', type: 'shuddha' },
  { id: 'dha', name: 'Dha', ratio: 5/3, description: 'Dhaivat', type: 'shuddha' },
  { id: 'ni',  name: 'Ni', ratio: 15/8, description: 'Nishad', type: 'shuddha' },
  { id: 'sa2', name: "Sa'", ratio: 2.0, description: 'Tar Shadj', type: 'shuddha' }
];

// Vikrit Swaras: Komal (Flat) and Teevra (Sharp) Notes
const VIKRIT_SWARAS = [
  { id: 're_k', name: 're̲', ratio: 16/15, description: 'Komal Re', type: 'komal' },
  { id: 'ga_k', name: 'ga̲', ratio: 6/5, description: 'Komal Ga', type: 'komal' },
  { id: 'ma_t', name: "Ma'", ratio: 45/32, description: 'Teevra Ma', type: 'teevra' },
  { id: 'dha_k', name: 'dha̲', ratio: 8/5, description: 'Komal Dha', type: 'komal' },
  { id: 'ni_k', name: 'ni̲', ratio: 9/5, description: 'Komal Ni', type: 'komal' }
];

// Base pitch configurations (Root Note frequencies)
const PITCHES = {
  'C4': 261.63,
  'C#4': 277.18,
  'D4': 293.66,
  'D#4': 311.13,
  'E4': 329.63,
  'F4': 349.23,
  'G4': 392.00,
  'A4': 440.00
};

export default function App() {
  const [score, setScore] = useState(100); // Starting coin balance
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [basePitch, setBasePitch] = useState('C4');
  const [instrument, setInstrument] = useState('harmonium'); // 'harmonium' | 'flute' | 'sine'
  const [includeKomal, setIncludeKomal] = useState(false); // Toggle with Komal & Teevra Swaras
  
  const [currentSwar, setCurrentSwar] = useState(null);
  const [gameState, setGameState] = useState('idle'); // 'idle' | 'playing' | 'waiting' | 'result'
  const [userGuess, setUserGuess] = useState(null); // The swar clicked by user
  const [pulseScale, setPulseScale] = useState(1);
  const [visualizerActive, setVisualizerActive] = useState(false);
  const [audioSpeed, setAudioSpeed] = useState(1.2); // Default note length
  const [volume, setVolume] = useState(0.5);

  // Overlays
  const [showSettings, setShowSettings] = useState(false);
  const [showDroneCenter, setShowDroneCenter] = useState(false);

  // Continuous Sound States
  const [tanpuraActive, setTanpuraActive] = useState(false);
  const [tanpuraTuning, setTanpuraTuning] = useState('Pa'); // 'Pa' | 'Ma' | 'Ni'
  const [tanpuraVolume, setTanpuraVolume] = useState(0.25);
  const [infiniteSustain, setInfiniteSustain] = useState(false); // Keeps mystery swar playing continuously

  // Audio refs
  const audioCtxRef = useRef(null);
  const tanpuraIntervalRef = useRef(null);
  const tanpuraNodesRef = useRef([]); // To track active Tanpura oscillator nodes for instant stopping
  const tanpuraGainNodeRef = useRef(null); // Master Tanpura gain node
  const activeSwarNodesRef = useRef([]); // To track and cut off active sustaining guess notes
  const [notification, setNotification] = useState(null);

  // Sort combined notes dynamically depending on Komal selection
  const getActiveSwaras = useCallback(() => {
    if (!includeKomal) {
      return SHUDDHA_SWARAS;
    }
    return [...SHUDDHA_SWARAS, ...VIKRIT_SWARAS].sort((a, b) => a.ratio - b.ratio);
  }, [includeKomal]);

  // Helper: Trigger custom notification banner
  const triggerNotification = (message, type = 'info') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 2500);
  };

  // Initialize or get audio context
  const getAudioContext = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  };

  // Stop any active continuous/sustaining guess notes
  const stopActiveSwar = useCallback(() => {
    const ctx = audioCtxRef.current;
    if (!ctx) return;
    const now = ctx.currentTime;
    
    activeSwarNodesRef.current.forEach(node => {
      try {
        node.gainNode.gain.setValueAtTime(node.gainNode.gain.value, now);
        node.gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        
        setTimeout(() => {
          try {
            node.oscillators.forEach(osc => {
              try {
                osc.stop();
              } catch (err) {}
            });
          } catch (e) {}
        }, 350);
      } catch (e) {
        console.error("Error stopping sustaining oscillator:", e);
      }
    });
    activeSwarNodesRef.current = [];
  }, []);

  // Create & Play Sound Synthesizer Engine
  const playSynthesizedNote = useCallback((freq, duration = 1.0, inst = instrument, forceSustain = false) => {
    try {
      stopActiveSwar();

      const ctx = getAudioContext();
      const now = ctx.currentTime;
      
      const mainGain = ctx.createGain();
      mainGain.gain.setValueAtTime(0, now);
      
      const targetVolume = volume * 0.4; 
      const isSustained = infiniteSustain || forceSustain;

      let oscillators = [];

      if (inst === 'flute') {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        // Vibrato (LFO)
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.value = 5.5; 
        lfoGain.gain.value = freq * 0.012; 
        
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        
        osc.connect(mainGain);
        
        osc.start(now);
        lfo.start(now);

        if (isSustained) {
          mainGain.gain.linearRampToValueAtTime(targetVolume, now + 0.25);
        } else {
          mainGain.gain.linearRampToValueAtTime(targetVolume, now + 0.15);
          mainGain.gain.setValueAtTime(targetVolume, now + duration - 0.2);
          mainGain.gain.exponentialRampToValueAtTime(0.001, now + duration);
          osc.stop(now + duration);
          lfo.stop(now + duration);
        }

        oscillators.push(osc, lfo);

      } else if (inst === 'harmonium') {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();

        osc1.type = 'sawtooth';
        osc1.frequency.setValueAtTime(freq, now);

        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(freq * 1.5, now);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(800, now); 
        filter.Q.setValueAtTime(1.5, now);

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(mainGain);

        osc1.start(now);
        osc2.start(now);

        if (isSustained) {
          mainGain.gain.linearRampToValueAtTime(targetVolume * 1.2, now + 0.15);
        } else {
          mainGain.gain.linearRampToValueAtTime(targetVolume * 1.2, now + 0.08);
          mainGain.gain.setValueAtTime(targetVolume * 1.2, now + duration - 0.15);
          mainGain.gain.exponentialRampToValueAtTime(0.001, now + duration);
          osc1.stop(now + duration);
          osc2.stop(now + duration);
        }

        oscillators.push(osc1, osc2);

      } else {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        osc.connect(mainGain);
        osc.start(now);

        if (isSustained) {
          mainGain.gain.linearRampToValueAtTime(targetVolume, now + 0.15);
        } else {
          mainGain.gain.linearRampToValueAtTime(targetVolume, now + 0.05);
          mainGain.gain.setValueAtTime(targetVolume, now + duration - 0.1);
          mainGain.gain.exponentialRampToValueAtTime(0.001, now + duration);
          osc.stop(now + duration);
        }

        oscillators.push(osc);
      }

      mainGain.connect(ctx.destination);

      if (isSustained) {
        activeSwarNodesRef.current.push({ oscillators, gainNode: mainGain });
      }

      setVisualizerActive(true);
      setPulseScale(1.15);
      setTimeout(() => {
        setPulseScale(1.0);
      }, 180);

      if (!isSustained) {
        setTimeout(() => {
          setVisualizerActive(false);
        }, duration * 1000);
      }

    } catch (err) {
      console.error("Audio Web API initialization failed:", err);
    }
  }, [instrument, volume, infiniteSustain, stopActiveSwar]);

  const playSfx = (type) => {
    try {
      const ctx = getAudioContext();
      const now = ctx.currentTime;
      const sfxGain = ctx.createGain();
      sfxGain.gain.setValueAtTime(volume * 0.2, now);

      if (type === 'success') {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        osc1.type = 'sine';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(523.25, now); 
        osc1.frequency.setValueAtTime(783.99, now + 0.08); 
        osc2.frequency.setValueAtTime(1046.50, now + 0.16); 

        sfxGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc1.connect(sfxGain);
        osc2.connect(sfxGain);
        
        osc1.start(now);
        osc2.start(now + 0.08);
        osc1.stop(now + 0.5);
        osc2.stop(now + 0.5);
      } else if (type === 'fail') {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(80, now + 0.35);

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(250, now);

        sfxGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        osc.connect(filter);
        filter.connect(sfxGain);
        
        osc.start(now);
        osc.stop(now + 0.45);
      }
      sfxGain.connect(ctx.destination);
    } catch (e) {}
  };

  const getSwarFrequency = useCallback((swarObj) => {
    const baseFreq = PITCHES[basePitch];
    return baseFreq * swarObj.ratio;
  }, [basePitch]);

  const getTanpuraGainNode = useCallback(() => {
    const ctx = getAudioContext();
    if (!tanpuraGainNodeRef.current) {
      tanpuraGainNodeRef.current = ctx.createGain();
      tanpuraGainNodeRef.current.connect(ctx.destination);
    }
    tanpuraGainNodeRef.current.gain.setValueAtTime(tanpuraVolume, ctx.currentTime);
    return tanpuraGainNodeRef.current;
  }, [tanpuraVolume]);

  const pluckTanpuraString = useCallback((freq, delay, duration) => {
    try {
      const ctx = getAudioContext();
      const now = ctx.currentTime + delay;
      const masterGain = getTanpuraGainNode();

      const stringGain = ctx.createGain();
      stringGain.gain.setValueAtTime(0, now);
      stringGain.gain.linearRampToValueAtTime(0.2, now + 0.15); 
      stringGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      const oscSaw = ctx.createOscillator();
      const oscSine = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();

      oscSaw.type = 'sawtooth';
      oscSaw.frequency.setValueAtTime(freq, now);
      oscSaw.detune.setValueAtTime(Math.random() * 8 - 4, now); 

      oscSine.type = 'sine';
      oscSine.frequency.setValueAtTime(freq, now);
      oscSine.detune.setValueAtTime(Math.random() * 6 - 3, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(450, now);
      filter.Q.setValueAtTime(2.0, now);

      oscSaw.connect(filter);
      oscSine.connect(filter);
      filter.connect(stringGain);
      stringGain.connect(masterGain);

      oscSaw.start(now);
      oscSine.start(now);
      oscSaw.stop(now + duration);
      oscSine.stop(now + duration);

      tanpuraNodesRef.current.push({ oscSaw, oscSine, stringGain, stopTime: now + duration });
    } catch (e) {
      console.error("Failed to play Tanpura string:", e);
    }
  }, [getTanpuraGainNode]);

  const runTanpuraCycle = useCallback(() => {
    const baseFreq = PITCHES[basePitch];
    const duration = 4.2;

    let string1Freq = baseFreq * 0.75; 
    if (tanpuraTuning === 'Ma') {
      string1Freq = baseFreq * (4/3) * 0.5; 
    } else if (tanpuraTuning === 'Ni') {
      string1Freq = baseFreq * (15/8) * 0.5; 
    }

    const string2Freq = baseFreq; 
    const string3Freq = baseFreq; 
    const string4Freq = baseFreq * 0.5; 

    pluckTanpuraString(string1Freq, 0.0, duration);
    pluckTanpuraString(string2Freq, 1.2, duration);
    pluckTanpuraString(string3Freq, 2.4, duration);
    pluckTanpuraString(string4Freq, 3.6, duration);

  }, [basePitch, tanpuraTuning, pluckTanpuraString]);

  useEffect(() => {
    if (tanpuraIntervalRef.current) {
      clearInterval(tanpuraIntervalRef.current);
    }

    if (tanpuraActive) {
      getAudioContext();
      runTanpuraCycle();
      tanpuraIntervalRef.current = setInterval(() => {
        runTanpuraCycle();
      }, 4800);
    } else {
      tanpuraNodesRef.current.forEach(node => {
        try {
          node.oscSaw.disconnect();
          node.oscSine.disconnect();
          node.stringGain.disconnect();
        } catch (e) {}
      });
      tanpuraNodesRef.current = [];
    }

    return () => {
      if (tanpuraIntervalRef.current) clearInterval(tanpuraIntervalRef.current);
    };
  }, [tanpuraActive, runTanpuraCycle]);

  useEffect(() => {
    if (tanpuraGainNodeRef.current && audioCtxRef.current) {
      tanpuraGainNodeRef.current.gain.setValueAtTime(tanpuraVolume, audioCtxRef.current.currentTime);
    }
  }, [tanpuraVolume]);

  const startNextTurn = useCallback(() => {
    setGameState('playing');
    setUserGuess(null);

    const activePool = getActiveSwaras();
    const randomIndex = Math.floor(Math.random() * activePool.length);
    const chosenSwar = activePool[randomIndex];
    setCurrentSwar(chosenSwar);

    setTimeout(() => {
      const frequency = getSwarFrequency(chosenSwar);
      playSynthesizedNote(frequency, audioSpeed, instrument);
      setGameState('waiting');
    }, 450);
  }, [getActiveSwaras, getSwarFrequency, playSynthesizedNote, audioSpeed, instrument]);

  const replaySwar = () => {
    if (!currentSwar) return;
    const frequency = getSwarFrequency(currentSwar);
    playSynthesizedNote(frequency, audioSpeed, instrument);
  };

  const playScaleSequence = async () => {
    if (gameState === 'playing') return;
    setGameState('playing');
    getAudioContext();
    stopActiveSwar();

    triggerNotification(
      includeKomal 
        ? "Playing Chromatic Aaroh & Avroh 🎼" 
        : "Playing Shuddha Aaroh & Avroh 🎵", 
      "info"
    );

    const activeScale = getActiveSwaras();
    const noteDuration = 0.55;
    
    for (let i = 0; i < activeScale.length; i++) {
      const freq = getSwarFrequency(activeScale[i]);
      playSynthesizedNote(freq, noteDuration, instrument, true);
      await new Promise(resolve => setTimeout(resolve, (noteDuration + 0.08) * 1000));
    }

    await new Promise(resolve => setTimeout(resolve, 200));

    for (let i = activeScale.length - 1; i >= 0; i--) {
      const freq = getSwarFrequency(activeScale[i]);
      playSynthesizedNote(freq, noteDuration, instrument, true);
      await new Promise(resolve => setTimeout(resolve, (noteDuration + 0.08) * 1000));
    }

    stopActiveSwar();
    setGameState('idle');
  };

  const handleUserGuess = (selectedSwar) => {
    if (gameState !== 'waiting' || userGuess !== null) return;

    setUserGuess(selectedSwar);
    setGameState('result');
    stopActiveSwar(); 

    const isCorrect = selectedSwar.id === currentSwar.id;

    if (isCorrect) {
      playSfx('success');
      const earnedCoins = 10;
      setScore(prev => prev + earnedCoins);
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      if (nextStreak > bestStreak) setBestStreak(nextStreak);
      
      triggerNotification(`Correct! +${earnedCoins} Coins ✨`, 'success');

      setTimeout(() => {
        startNextTurn();
      }, 1500);
    } else {
      playSfx('fail');
      const penaltyCoins = 5;
      setScore(prev => Math.max(0, prev - penaltyCoins));
      setStreak(0);

      triggerNotification(`Incorrect! It was ${currentSwar.name} ❌`, 'error');

      setTimeout(() => {
        startNextTurn();
      }, 2300);
    }
  };

  useEffect(() => {
    return () => {
      stopActiveSwar();
      if (tanpuraIntervalRef.current) clearInterval(tanpuraIntervalRef.current);
    };
  }, [stopActiveSwar]);

  return (
    <div className="h-screen w-screen bg-slate-950 text-white font-sans flex flex-col justify-between overflow-hidden relative selection:bg-amber-500 selection:text-slate-900">
      
      {/* Toast Notification Banner */}
      {notification && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 transition-all duration-300 w-[90%] max-w-sm">
          <div className={`px-4 py-2.5 rounded-2xl shadow-2xl flex items-center justify-center gap-2 border text-xs sm:text-sm font-semibold text-center ${
            notification.type === 'success' ? 'bg-emerald-950/95 border-emerald-500/50 text-emerald-300' :
            notification.type === 'error' ? 'bg-rose-950/95 border-rose-500/50 text-rose-300' :
            'bg-slate-900/95 border-amber-500/30 text-amber-200'
          }`}>
            {notification.type === 'success' && <Check className="w-4 h-4 text-emerald-400" />}
            {notification.type === 'error' && <X className="w-4 h-4 text-rose-400" />}
            {notification.type === 'info' && <Info className="w-4 h-4 text-amber-400" />}
            <span>{notification.message}</span>
          </div>
        </div>
      )}

      {/* Modern Dashboard Header */}
      <header className="border-b border-slate-900 bg-slate-950/60 backdrop-blur-md px-4 py-3 flex-shrink-0 z-20">
        <div className="max-w-xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-gradient-to-tr from-amber-600 to-amber-400 rounded-full flex items-center justify-center shadow-lg shadow-amber-500/10">
             <img 
                  src='/icons/hero.png'
                  alt="Saptak Music Logo Image" 
                  className="w-full h-full object-cover rounded-xl"
                  onError={() => setUseExternalLogo(false)} // Fall back to SVG if image fails
                />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-wide bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent">
                Swar Sadhana
              </h1>
              <p className="text-[9px] text-slate-400 uppercase tracking-widest font-semibold leading-none">Riyaz Console</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Balance Score */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1 flex items-center gap-1.5 shadow-sm">
              <Coins className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-xs font-bold text-amber-200 leading-none">{score}</span>
            </div>

            {/* Streak Tracker */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1 flex items-center gap-1.5 shadow-sm">
              <Flame className="w-3.5 h-3.5 text-orange-500" />
              <span className="text-xs font-bold text-orange-400 leading-none">{streak}</span>
            </div>

            {/* Quick Drone Control Toggle */}
            <button
              onClick={() => { setShowDroneCenter(true); setShowSettings(false); }}
              className="p-1.5 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-300 flex items-center justify-center transition-colors"
              title="Drone Center"
            >
              <Radio className="w-4 h-4 text-amber-400" />
            </button>

            {/* Quick Settings Panel Toggle */}
            <button
              onClick={() => { setShowSettings(true); setShowDroneCenter(false); }}
              className="p-1.5 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-300 flex items-center justify-center transition-colors"
              title="Settings"
            >
              <Settings className="w-4 h-4 text-slate-300" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Single-Screen Viewport Frame */}
      <main className="flex-1 flex flex-col justify-between items-center px-4 py-1.5 min-h-0 w-full max-w-xl mx-auto">
        
        {/* Dynamic Glowing Stage Visualizer */}
        <div className="flex-1 flex flex-col justify-center items-center relative overflow-hidden min-h-0 py-1.5 w-full">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(245,158,11,0.03)_0%,rgba(0,0,0,0)_70%)] pointer-events-none" />

          {/* Interactive Mandala Backdrop - Slightly scaled down to accommodate larger keyboard keys */}
          <div className="w-36 h-36 xs:w-44 xs:h-44 sm:w-50 sm:h-50 relative flex items-center justify-center">
            
            {/* Multi-layered Pulsing Radar Rings */}
            <div className={`absolute inset-0 rounded-full border border-dashed border-amber-500/10 transition-all duration-500 ${visualizerActive ? 'animate-ping scale-110 opacity-30' : 'scale-100 opacity-5'}`} />
            <div className={`absolute inset-4 rounded-full border border-double border-orange-500/10 transition-all duration-700 ${visualizerActive ? 'scale-105 opacity-40' : 'scale-100 opacity-10'}`} />

            {/* Vector Sacred Geometry SVG */}
            <svg 
              style={{ transform: `scale(${pulseScale})` }} 
              className={`w-28 h-28 xs:w-36 xs:h-36 sm:w-42 sm:h-42 text-amber-500/20 absolute transition-transform duration-300 ease-out ${(gameState === 'playing' || visualizerActive) ? 'animate-spin-slow' : ''}`}
              viewBox="0 0 100 100"
              fill="none" 
              stroke="currentColor" 
              strokeWidth="0.8"
            >
              <circle cx="50" cy="50" r="45" strokeDasharray="2 2"/>
              <circle cx="50" cy="50" r="35" />
              {[...Array(12)].map((_, i) => (
                <path 
                  key={i} 
                  d="M50 50 Q 35 15, 50 5 Q 65 15, 50 50" 
                  transform={`rotate(${i * 30} 50 50)`} 
                />
              ))}
              <circle cx="50" cy="50" r="8" className="fill-amber-500/5"/>
            </svg>

            {/* Central Master Orb Controller Button */}
            <button
              onClick={gameState === 'idle' ? startNextTurn : replaySwar}
              disabled={gameState === 'playing'}
              className={`absolute w-22 h-22 xs:w-26 xs:h-26 sm:w-30 sm:h-30 rounded-full flex flex-col items-center justify-center transition-all duration-300 shadow-2xl ${
                gameState === 'waiting'
                  ? 'bg-amber-500/10 hover:bg-amber-500/20 border-2 border-amber-500 text-amber-300 ring-4 ring-amber-500/5'
                  : 'bg-gradient-to-tr from-amber-600 to-orange-500 hover:from-amber-500 hover:to-orange-400 text-slate-950 font-black'
              }`}
            >
              {gameState === 'idle' && (
                <div className="flex flex-col items-center leading-none">
                  <Play className="w-7 h-7 stroke-[2.5]" />
                  <span className="text-[9px] uppercase tracking-wider font-extrabold mt-1">Start</span>
                </div>
              )}
              {gameState === 'playing' && (
                <div className="flex flex-col items-center leading-none">
                  <div className="flex gap-0.5 items-end justify-center h-5 mb-1.5">
                    <span className="w-1 bg-slate-900 rounded-full h-3.5 animate-pulse" />
                    <span className="w-1 bg-slate-900 rounded-full h-5 animate-pulse delay-75" />
                    <span className="w-1 bg-slate-900 rounded-full h-3 animate-pulse delay-150" />
                  </div>
                  <span className="text-[8px] uppercase tracking-widest font-extrabold">Listening</span>
                </div>
              )}
              {gameState === 'waiting' && (
                <div className="flex flex-col items-center leading-none">
                  <Volume2 className="w-7 h-7 stroke-[2] animate-pulse" />
                  <span className="text-[8px] uppercase tracking-widest font-extrabold mt-1 text-slate-300">Replay</span>
                </div>
              )}
              {gameState === 'result' && (
                <div className="flex flex-col items-center text-white leading-none">
                  <Activity className="w-7 h-7 animate-pulse text-slate-950" />
                  <span className="text-[8px] uppercase tracking-widest font-extrabold mt-1 text-slate-950">Next</span>
                </div>
              )}
            </button>
          </div>

          {/* Dynamic Stage Labels */}
          <div className="text-center mt-2.5 z-10 px-2 min-h-10 flex flex-col justify-center">
            {gameState === 'idle' && (
              <div>
                <p className="text-slate-400 text-xs font-medium">To begin your riyaz, hit the central button</p>
                <p className="text-amber-500/80 text-[10px] mt-1 flex items-center justify-center gap-1">
                  Base Reference Key: <span className="font-bold underline">{basePitch}</span>
                </p>
              </div>
            )}
            {gameState === 'playing' && (
              <p className="text-amber-400 font-bold text-xs tracking-widest animate-pulse flex items-center justify-center gap-1.5">
                <Activity className="w-4 h-4 animate-spin-slow text-amber-500" />
                Synthesizing Pitch...
              </p>
            )}
            {gameState === 'waiting' && (
              <div>
                <p className="text-slate-300 font-bold text-xs leading-tight">
                  Swar is ready. Tap your guess below!
                </p>
                {infiniteSustain && (
                  <span className="text-[9px] text-amber-400 block mt-0.5 animate-pulse">
                    ✨ Continuous Note Sustain Mode Active
                  </span>
                )}
              </div>
            )}
            {gameState === 'result' && currentSwar && (
              <div className="animate-fadeIn flex flex-col items-center">
                <span className="text-[9px] uppercase tracking-wider text-slate-500 font-bold block leading-none mb-1">Correct Answer</span>
                <span className="inline-flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/30 text-amber-300 px-3.5 py-0.5 rounded-full font-black text-sm">
                  <Music className="w-3.5 h-3.5 text-amber-500" />
                  {currentSwar.name} ({currentSwar.description})
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Console Action Dashboard - Dual Buttons - Enlarged slightly */}
        <div className="w-full flex gap-2 mb-2 flex-shrink-0">
          <button
            onClick={playScaleSequence}
            disabled={gameState === 'playing'}
            className="flex-1 py-2.5 px-4 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-xl flex items-center justify-center gap-1.5 transition-all text-xs xs:text-sm font-bold text-slate-200 disabled:opacity-50"
          >
            <Music className="w-4 h-4 text-amber-400" />
            Play Scale Sequence
          </button>
          
          {gameState === 'idle' ? (
            <button
              onClick={startNextTurn}
              className="flex-1 py-2.5 px-4 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 rounded-xl flex items-center justify-center gap-1.5 transition-all text-xs xs:text-sm font-extrabold shadow-lg shadow-orange-500/10"
            >
              <Play className="w-4 h-4 stroke-[2.5]" />
              Begin Game
            </button>
          ) : (
            <button
              onClick={() => {
                if(score >= 2) {
                  setScore(prev => prev - 2);
                  stopActiveSwar();
                  triggerNotification("Skipped Note! (-2 Coins)", "info");
                  startNextTurn();
                } else {
                  triggerNotification("Need 2 Coins to skip!", "error");
                }
              }}
              disabled={gameState === 'playing'}
              className="flex-1 py-2.5 px-4 bg-slate-900/60 hover:bg-slate-900 border border-slate-850 text-rose-400 rounded-xl flex items-center justify-center gap-1.5 transition-all text-xs xs:text-sm font-bold disabled:opacity-40"
            >
              <SkipForward className="w-4 h-4 text-rose-500" />
              Skip Note (-2 🪙)
            </button>
          )}
        </div>

        {/* Tactile Sargam Keyboard Interface - Enlarged keys for tactile feedback */}
        <div className="w-full bg-slate-900/40 border border-slate-900 rounded-2xl p-2.5 flex-shrink-0">
          <div className="flex items-center justify-between mb-1.5 px-1">
            <span className="text-[10px] uppercase tracking-wider text-slate-500 font-extrabold flex items-center gap-1">
              <Sliders className="w-3.5 h-3.5 text-slate-500" />
              Select Sargam Degree
            </span>
            <span className="text-[9px] uppercase tracking-wider text-amber-500/80 font-black">
              {includeKomal ? '12-Swar Chromatic' : '8-Swar Bilawal'}
            </span>
          </div>
          
          <div className="grid grid-cols-4 gap-2">
            {getActiveSwaras().map((swar) => {
              let baseBtnColor = "bg-slate-900/90 border-slate-800 hover:bg-slate-850 hover:border-slate-700 text-slate-200";
              
              if (swar.type === 'komal') {
                baseBtnColor = "bg-orange-950/20 border-orange-900/40 hover:bg-orange-900/30 hover:border-orange-700/60 text-orange-200";
              } else if (swar.type === 'teevra') {
                baseBtnColor = "bg-purple-950/20 border-purple-900/40 hover:bg-purple-900/30 hover:border-purple-700/60 text-purple-200";
              }

              let btnStyle = `${baseBtnColor} shadow-md`;
              let successFlash = false;
              let failureFlash = false;

              if (userGuess) {
                const isGuessedSwar = userGuess.id === swar.id;
                const isCorrectSwar = currentSwar && currentSwar.id === swar.id;

                if (isCorrectSwar) {
                  btnStyle = "bg-emerald-500/20 border-emerald-500 text-emerald-300 font-extrabold ring-2 ring-emerald-500/10";
                  successFlash = true;
                } else if (isGuessedSwar && !isCorrectSwar) {
                  btnStyle = "bg-rose-500/20 border-rose-500 text-rose-400 font-extrabold ring-2 ring-rose-500/10";
                  failureFlash = true;
                } else {
                  btnStyle = "bg-slate-950/40 border-slate-950 text-slate-600 opacity-40";
                }
              }

              return (
                <button
                  key={swar.id}
                  onClick={() => handleUserGuess(swar)}
                  disabled={gameState !== 'waiting' || userGuess !== null}
                  className={`py-3.5 xs:py-4 px-1.5 rounded-xl border flex flex-col items-center justify-center transition-all duration-150 relative overflow-hidden ${btnStyle}`}
                >
                  {successFlash && <span className="absolute inset-0 bg-emerald-500/10 animate-pulse pointer-events-none" />}
                  {failureFlash && <span className="absolute inset-0 bg-rose-500/10 animate-pulse pointer-events-none" />}

                  <span className="text-[8px] xs:text-[9px] text-slate-500 font-extrabold leading-none select-none uppercase tracking-wide truncate max-w-full">
                    {swar.description}
                  </span>
                  
                  <span className="text-base xs:text-lg sm:text-xl font-black tracking-wide leading-tight select-none my-1">
                    {swar.name}
                  </span>

                  <span className="text-[8px] xs:text-[9px] text-slate-600 leading-none select-none font-mono">
                    x{swar.ratio.toFixed(2)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

      </main>

      {/* Standardized Small Screen Footer */}
      <footer className="w-full border-t border-slate-950 bg-slate-950 text-center py-2 flex-shrink-0 z-10">
        <p className="text-[9px] text-slate-500">
          Swar Sadhanariyaz hub. Locked single-screen view console.
        </p>
      </footer>

      {/* Elegant Overlay Drawer Settings Panel */}
      {showSettings && (
        <div className="absolute inset-0 z-40 bg-slate-950/85 backdrop-blur-md flex flex-col justify-end transition-all">
          <div className="absolute inset-0" onClick={() => setShowSettings(false)} />
          <div className="bg-slate-900 border-t border-slate-800 rounded-t-3xl p-5 relative z-10 w-full max-w-xl mx-auto shadow-2xl animate-slide-up">
            <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-2">
              <h3 className="text-sm font-black text-amber-400 flex items-center gap-1.5">
                <SlidersHorizontal className="w-4 h-4 text-amber-400" />
                Customize Riyaz Setup
              </h3>
              <button 
                onClick={() => setShowSettings(false)}
                className="text-slate-400 hover:text-white text-xs bg-slate-800 hover:bg-slate-750 px-2.5 py-1 rounded-lg transition-colors font-semibold"
              >
                Close
              </button>
            </div>

            <div className="space-y-4 text-xs">
              {/* Instrument Synthesizer Engine */}
              <div>
                <label className="text-[10px] text-slate-400 uppercase tracking-wider block mb-1.5 font-bold">Sound Engine</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'harmonium', label: 'Harmonium', icon: <Sliders className="w-3.5 h-3.5" /> },
                    { id: 'flute', label: 'Flute', icon: <Wind className="w-3.5 h-3.5" /> },
                    { id: 'sine', label: 'Sine Wave', icon: <Activity className="w-3.5 h-3.5" /> }
                  ].map(instOpt => (
                    <button
                      key={instOpt.id}
                      onClick={() => setInstrument(instOpt.id)}
                      className={`py-1.5 rounded-xl border text-[10px] font-semibold flex items-center justify-center gap-1.5 transition-all ${
                        instrument === instOpt.id
                          ? 'bg-amber-500/20 border-amber-500 text-amber-200'
                          : 'bg-slate-950/40 border-slate-800 text-slate-400'
                      }`}
                    >
                      {instOpt.icon}
                      {instOpt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Base Transpose Selection */}
              <div>
                <label className="text-[10px] text-slate-400 uppercase tracking-wider block mb-1.5 font-bold">Base Pitch Root (Sa)</label>
                <div className="grid grid-cols-4 gap-1.5">
                  {Object.keys(PITCHES).map(pitchKey => (
                    <button
                      key={pitchKey}
                      onClick={() => {
                        setBasePitch(pitchKey);
                        triggerNotification(`Base pitch root updated to ${pitchKey}`, 'info');
                      }}
                      className={`py-1 rounded border text-[10px] font-bold transition-all ${
                        basePitch === pitchKey
                          ? 'bg-amber-500/20 border-amber-500 text-amber-200'
                          : 'bg-slate-950/40 border-slate-800 text-slate-400'
                      }`}
                    >
                      {pitchKey}
                    </button>
                  ))}
                </div>
              </div>

              {/* Configuration Sliders */}
              <div className="space-y-3 pt-1">
                <div>
                  <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                    <span>Note Length Duration: {audioSpeed}s</span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="2.5"
                    step="0.1"
                    value={audioSpeed}
                    disabled={infiniteSustain}
                    onChange={(e) => setAudioSpeed(parseFloat(e.target.value))}
                    className="w-full accent-amber-500 bg-slate-950 h-1.5 rounded-lg cursor-pointer"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                    <span>Main Synthesizer Volume: {Math.round(volume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.1"
                    max="1.0"
                    step="0.05"
                    value={volume}
                    onChange={(e) => setVolume(parseFloat(e.target.value))}
                    className="w-full accent-amber-500 bg-slate-950 h-1.5 rounded-lg cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Elegant Drone Center Overlay Panel */}
      {showDroneCenter && (
        <div className="absolute inset-0 z-40 bg-slate-950/85 backdrop-blur-md flex flex-col justify-end transition-all">
          <div className="absolute inset-0" onClick={() => setShowDroneCenter(false)} />
          <div className="bg-slate-900 border-t border-slate-800 rounded-t-3xl p-5 relative z-10 w-full max-w-xl mx-auto shadow-2xl animate-slide-up">
            <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-2">
              <h3 className="text-sm font-black text-amber-400 flex items-center gap-1.5">
                <Radio className="w-4 h-4 text-amber-400" />
                Drone Center Configuration
              </h3>
              <button 
                onClick={() => setShowDroneCenter(false)}
                className="text-slate-400 hover:text-white text-xs bg-slate-800 hover:bg-slate-750 px-2.5 py-1 rounded-lg transition-colors font-semibold"
              >
                Close
              </button>
            </div>

            <div className="space-y-4 text-xs">
              
              {/* Scale Complexity Switch */}
              <div className="flex items-center justify-between bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                <div>
                  <span className="text-[10px] text-slate-300 font-bold block">Vikrit (Chromatic) Swaras</span>
                  <p className="text-[8px] text-slate-500">Injects Komal & Teevra degrees into practice pools</p>
                </div>
                <button
                  onClick={() => {
                    setIncludeKomal(!includeKomal);
                    triggerNotification(
                      !includeKomal 
                        ? "12-Swar Chromatic scale enabled! 🎼" 
                        : "8-Swar Shuddha scale active.", 
                      "success"
                    );
                  }}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-bold tracking-wider transition-all border flex items-center gap-1 ${
                    includeKomal 
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/50' 
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}
                >
                  <ArrowRightLeft className="w-3 h-3" />
                  {includeKomal ? '12-Swar' : 'Shuddha Only'}
                </button>
              </div>

              {/* Tanpura Drone Loops */}
              <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <span className="text-[10px] text-slate-300 font-bold block">Tanpura Pluck Generator</span>
                    <p className="text-[8px] text-slate-500">Continuous 4-string pluck references</p>
                  </div>
                  <button
                    onClick={() => {
                      setTanpuraActive(!tanpuraActive);
                      triggerNotification(!tanpuraActive ? "Tanpura looping active" : "Tanpura drone stopped", "info");
                    }}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${
                      tanpuraActive ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {tanpuraActive ? 'Loop Active' : 'Loop Offline'}
                  </button>
                </div>

                {tanpuraActive && (
                  <div className="space-y-2.5 pt-1.5 border-t border-slate-900 mt-2 animate-fadeIn">
                    <div className="grid grid-cols-3 gap-1">
                      {['Pa', 'Ma', 'Ni'].map((tuning) => (
                        <button
                          key={tuning}
                          onClick={() => setTanpuraTuning(tuning)}
                          className={`py-1 rounded text-[9px] font-bold border transition-all ${
                            tanpuraTuning === tuning 
                              ? 'bg-amber-500/20 border-amber-500 text-amber-300' 
                              : 'bg-slate-900 text-slate-500 border-transparent'
                          }`}
                        >
                          {tuning} Tuning
                        </button>
                      ))}
                    </div>
                    <div>
                      <div className="flex justify-between text-[9px] text-slate-500">
                        <span>Drone Volume Level</span>
                        <span>{Math.round(tanpuraVolume * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min="0.05"
                        max="0.8"
                        step="0.05"
                        value={tanpuraVolume}
                        onChange={(e) => setTanpuraVolume(parseFloat(e.target.value))}
                        className="w-full accent-amber-500 bg-slate-900 h-1.5 rounded-lg cursor-pointer"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Note Sustain Mode */}
              <div className="flex items-center justify-between bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                <div>
                  <span className="text-[10px] text-slate-300 font-bold block">Infinite Note Sustain</span>
                  <p className="text-[8px] text-slate-500">Keeps guess targets active continuously</p>
                </div>
                <button
                  onClick={() => {
                    setInfiniteSustain(!infiniteSustain);
                    if (infiniteSustain) {
                      stopActiveSwar();
                    } else {
                      triggerNotification("Swar set to sustain continuously", "success");
                    }
                  }}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all border ${
                    infiniteSustain 
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/50' 
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}
                >
                  {infiniteSustain ? 'Sustain Active' : 'Sustain Off'}
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}