import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Square, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  HelpCircle, 
  Layers, 
  Sliders, 
  Music, 
  Compass,
  ChevronRight,
  ChevronLeft,
  Settings,
  Activity
} from 'lucide-react';

// Frequencies for Base C3 (130.81 Hz) through B3
const PITCH_BASE_FREQS = {
  'C': 130.81,   // Safed 1
  'C#': 138.59,  // Kali 1
  'D': 146.83,   // Safed 2
  'D#': 155.56,  // Kali 2
  'E': 164.81,   // Safed 3
  'F': 174.61,   // Safed 4
  'F#': 185.00,  // Kali 3
  'G': 196.00,   // Safed 5
  'G#': 207.65,  // Kali 4
  'A': 220.00,   // Safed 6
  'A#': 233.08,  // Kali 5
  'B': 246.94    // Safed 7
};

const PITCH_LABELS = {
  'C': 'Safed 1', 'C#': 'Kali 1', 'D': 'Safed 2', 'D#': 'Kali 2',
  'E': 'Safed 3', 'F': 'Safed 4', 'F#': 'Kali 3', 'G': 'Safed 5',
  'G#': 'Kali 4', 'A': 'Safed 6', 'A#': 'Kali 5', 'B': 'Safed 7'
};

// Swara semitone offsets from Sa (0)
const SWARA_MAP = [
  { label: 'Sa', offset: 0, type: 'shuddh' },
  { label: 're', offset: 1, type: 'komal' },
  { label: 'Re', offset: 2, type: 'shuddh' },
  { label: 'ga', offset: 3, type: 'komal' },
  { label: 'Ga', offset: 4, type: 'shuddh' },
  { label: 'ma', offset: 5, type: 'shuddh' },
  { label: 'Ma', offset: 6, type: 'teevra' },
  { label: 'Pa', offset: 7, type: 'shuddh' },
  { label: 'dha', offset: 8, type: 'komal' },
  { label: 'Dha', offset: 9, type: 'shuddh' },
  { label: 'ni', offset: 10, type: 'komal' },
  { label: 'Ni', offset: 11, type: 'shuddh' }
];

// Ragas configuration
const RAGAS = [
  {
    name: 'Bihag',
    thaat: 'Bilawal',
    mood: 'Romantic / Midnight',
    swaras: [0, 2, 4, 5, 6, 7, 9, 11],
    primary: 'Ga & Ni',
    defaultTanpura: 'Pa',
    desc: 'Audav-Sampoorna. Playful, midnight mood with sharp Ma accent.'
  },
  {
    name: 'Bilawal',
    thaat: 'Bilawal',
    mood: 'Bright / Morning',
    swaras: [0, 2, 4, 5, 7, 9, 11],
    primary: 'Dha & Ga',
    defaultTanpura: 'Pa',
    desc: 'The foundational natural scale of North Indian classical music.'
  },
  {
    name: 'Bhairav',
    thaat: 'Bhairav',
    mood: 'Devotional / Dawn',
    swaras: [0, 1, 4, 5, 7, 8, 11],
    primary: 'dha & re',
    defaultTanpura: 'Pa',
    desc: 'Deeply meditative dawn raga with heavy, vibrating komal notes.'
  },
  {
    name: 'Bhairavi',
    thaat: 'Bhairavi',
    mood: 'Compassionate / Finale',
    swaras: [0, 1, 3, 5, 7, 8, 10],
    primary: 'ma & Sa',
    defaultTanpura: 'Ma',
    desc: 'Universally loved, peaceful, performed as a concluding raga.'
  },
  {
    name: 'Bhimpalasi',
    thaat: 'Kafi',
    mood: 'Melancholic / Afternoon',
    swaras: [0, 2, 3, 5, 7, 9, 10],
    primary: 'ma & Sa',
    defaultTanpura: 'Pa',
    desc: 'Graceful afternoon raga representing yearning and quiet strength.'
  },
  {
    name: 'Bhatiyar',
    thaat: 'Marwa',
    mood: 'Mystical / Dawn transition',
    swaras: [0, 1, 4, 5, 6, 7, 9, 11],
    primary: 'Sa & Pa',
    defaultTanpura: 'Pa',
    desc: 'Intricate pre-dawn melody combining elements of Bhairav and Marwa.'
  },
  {
    name: 'Hindol',
    thaat: 'Kalyan',
    mood: 'Spring / Sunrise celebration',
    swaras: [0, 4, 6, 9, 11],
    primary: 'Dha & Ga',
    defaultTanpura: 'Ni',
    desc: 'Vibrant pentatonic raga associated with spring and the swing festival.'
  },
  {
    name: 'Hameer',
    thaat: 'Kalyan',
    mood: 'Heroic / Evening',
    swaras: [0, 2, 4, 5, 6, 7, 9, 11],
    primary: 'Dha & Re',
    defaultTanpura: 'Pa',
    desc: 'Energetic, complex, and full of majestic, bold phrases.'
  },
  {
    name: 'Yaman',
    thaat: 'Kalyan',
    mood: 'Peace / Evening initiation',
    swaras: [0, 2, 4, 6, 7, 9, 11],
    primary: 'Ga & Ni',
    defaultTanpura: 'Pa',
    desc: 'Majestic evening raga with Teevra Ma, symbolizing grace and light.'
  },
  {
    name: 'Kafi',
    thaat: 'Kafi',
    mood: 'Festive / Spring evening',
    swaras: [0, 2, 3, 5, 7, 9, 10],
    primary: 'Pa & Sa',
    defaultTanpura: 'Pa',
    desc: 'Expressive and romantic scale, central to classical semi-classical folk.'
  },
  {
    name: 'Marwa',
    thaat: 'Marwa',
    mood: 'Anxiety & Beauty / Sunset',
    swaras: [0, 1, 4, 6, 9, 11],
    primary: 're & Dha',
    defaultTanpura: 'Ni',
    desc: 'Haunting sunset raga expressing tension, longing, and mystery.'
  },
  {
    name: 'Darbari',
    thaat: 'Asavari',
    mood: 'Royalty / Late Night',
    swaras: [0, 2, 3, 5, 7, 8, 10],
    primary: 'Re & Pa',
    defaultTanpura: 'Pa',
    desc: 'Deep, majestic late-night raga created by Tansen for Emperor Akbar.'
  }
];

// Indian Classical Rhythm Cycles (Talas)
const TALAS = [
  {
    name: 'Teental',
    beats: 16,
    subdivisions: [4, 4, 4, 4],
    bols: ['Dha', 'Dhin', 'Dhin', 'Dha', 'Dha', 'Dhin', 'Dhin', 'Dha', 'Dha', 'Tin', 'Tin', 'Ta', 'Ta', 'Dhin', 'Dhin', 'Dha'],
    types: ['sam', 'tali', 'tali', 'tali', 'tali', 'tali', 'tali', 'tali', 'khali', 'tali', 'tali', 'tali', 'tali', 'tali', 'tali', 'tali'],
    structure: '4+4+4+4 (Sam on 1, Tali on 5 & 13, Khali on 9)'
  },
  {
    name: 'Keherwa',
    beats: 8,
    subdivisions: [4, 4],
    bols: ['Dha', 'Ge', 'Na', 'Ti', 'Na', 'Ke', 'Dhi', 'Na'],
    types: ['sam', 'tali', 'tali', 'tali', 'khali', 'tali', 'tali', 'tali'],
    structure: '4+4 (Sam on 1, Khali on 5)'
  },
  {
    name: 'Dadra',
    beats: 6,
    subdivisions: [3, 3],
    bols: ['Dha', 'Dhi', 'Na', 'Dha', 'Tu', 'Na'],
    types: ['sam', 'tali', 'tali', 'khali', 'tali', 'tali'],
    structure: '3+3 (Sam on 1, Khali on 4)'
  },
  {
    name: 'Rupak',
    beats: 7,
    subdivisions: [3, 2, 2],
    bols: ['Tin', 'Tin', 'Na', 'Dhin', 'Na', 'Dhin', 'Na'],
    types: ['khali', 'tali', 'tali', 'tali', 'tali', 'tali', 'tali'], // Rupak starts on Khali/Sam
    structure: '3+2+2 (Unique: Khali/Sam on 1, Tali on 4 & 6)'
  },
  {
    name: 'Ektaal',
    beats: 12,
    subdivisions: [2, 2, 2, 2, 2, 2],
    bols: ['Dhin', 'Dhin', 'Dha', 'Ge', 'Tin', 'Tin', 'Ta', 'Ke', 'Dhin', 'Na', 'Dha', 'Ge'],
    types: ['sam', 'tali', 'khali', 'tali', 'tali', 'khali', 'tali', 'tali', 'tali', 'tali', 'tali', 'tali'],
    structure: '2+2+2+2+2+2 (Sam on 1, Tali on 5,9,11, Khali on 3 & 7)'
  }
];

export default function App() {
  // --- STATE ---
  const [selectedPitch, setSelectedPitch] = useState('C');
  const [selectedRaga, setSelectedRaga] = useState(RAGAS[0]);
  
  // Surmandal Settings
  const [masterVolume, setMasterVolume] = useState(0.85);
  const [decayTime, setDecayTime] = useState(2.8);
  const [soundTimbre, setSoundTimbre] = useState('bronze'); // bronze | silk | santoor
  const [strumSpeed, setStrumSpeed] = useState(110);
  const [strumPattern, setStrumPattern] = useState('sweep-up');
  const [isAutoStrumming, setIsAutoStrumming] = useState(false);
  const [lastPluckedString, setLastPluckedString] = useState(null);
  const [vibratingStrings, setVibratingStrings] = useState({});
  const [notification, setNotification] = useState('Welcome! Experience the Surmandal, Tanpura & Tabla Orchestra.');

  // Tanpura Settings
  const [isTanpuraActive, setIsTanpuraActive] = useState(false);
  const [tanpuraVolume, setTanpuraVolume] = useState(0.5);
  const [tanpuraTuningMode, setTanpuraTuningMode] = useState('Pa');
  const [tanpuraTempo, setTanpuraTempo] = useState(1000); // ms between plucks
  const [activeTanpuraString, setActiveTanpuraString] = useState(null);
  const [jawariBuzz, setJawariBuzz] = useState(0.65);

  // Tabla Settings
  const [selectedTala, setSelectedTala] = useState(TALAS[0]);
  const [isTablaActive, setIsTablaActive] = useState(false);
  const [tablaBPM, setTablaBPM] = useState(110);
  const [tablaVolume, setTablaVolume] = useState(0.7);
  const [currentBeat, setCurrentBeat] = useState(0);
  const [activeDrumLeftTrigger, setActiveDrumLeftTrigger] = useState(false);
  const [activeDrumRightTrigger, setActiveDrumRightTrigger] = useState(false);
  const [lastTablaStroke, setLastTablaStroke] = useState('');

  // Scroll Refs
  const pitchScrollRef = useRef(null);
  const ragaScrollRef = useRef(null);

  // Audio Context & Sequencer Refs
  const audioCtxRef = useRef(null);
  const masterGainRef = useRef(null);
  const autoStrumTimerRef = useRef(null);
  const tanpuraTimerRef = useRef(null);
  const tanpuraNextPluckIndexRef = useRef(0);

  // Tabla Lookahead Scheduler Refs
  const tablaTimerRef = useRef(null);
  const nextBeatTimeRef = useRef(0);
  const beatIndexRef = useRef(0);

  const initAudio = () => {
    if (!audioCtxRef.current) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      audioCtxRef.current = new AudioContext();
      
      // Master Gain setup
      masterGainRef.current = audioCtxRef.current.createGain();
      masterGainRef.current.gain.setValueAtTime(masterVolume, audioCtxRef.current.currentTime);
      masterGainRef.current.connect(audioCtxRef.current.destination);
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
  };

  // Sync Master Volume
  useEffect(() => {
    if (masterGainRef.current && audioCtxRef.current) {
      masterGainRef.current.gain.setValueAtTime(masterVolume, audioCtxRef.current.currentTime);
    }
  }, [masterVolume]);

  // Adjust Tanpura tuning mode based on chosen Raga defaults
  useEffect(() => {
    if (selectedRaga) {
      setTanpuraTuningMode(selectedRaga.defaultTanpura);
    }
  }, [selectedRaga]);

  // Handle Tanpura lifecycle
  useEffect(() => {
    if (isTanpuraActive) {
      stopTanpuraCycle();
      startTanpuraCycle();
    } else {
      stopTanpuraCycle();
    }
  }, [isTanpuraActive, selectedPitch, tanpuraTuningMode, tanpuraTempo]);

  // Handle Tabla Sequencer lifecycle
  useEffect(() => {
    if (isTablaActive) {
      stopTablaSequencer();
      startTablaSequencer();
    } else {
      stopTablaSequencer();
    }
  }, [isTablaActive, selectedTala, tablaBPM]);

  useEffect(() => {
    return () => {
      stopTanpuraCycle();
      stopAutoStrum();
      stopTablaSequencer();
    };
  }, []);

  // Plucks an individual Tanpura string with realistic rich Jawari buzzing
  const pluckTanpuraString = (stringIndex, frequency) => {
    initAudio();
    const ctx = audioCtxRef.current;
    if (!ctx) return;

    const now = ctx.currentTime;
    const stringGain = ctx.createGain();
    stringGain.gain.setValueAtTime(0, now);
    stringGain.gain.linearRampToValueAtTime(tanpuraVolume * 0.65, now + 0.015);
    stringGain.gain.exponentialRampToValueAtTime(0.0001, now + 4.2);

    const cabinetFilter = ctx.createBiquadFilter();
    cabinetFilter.type = 'bandpass';
    cabinetFilter.frequency.setValueAtTime(270, now);
    cabinetFilter.Q.setValueAtTime(1.9, now);

    stringGain.connect(cabinetFilter);
    cabinetFilter.connect(masterGainRef.current);

    // Jawari FM modeling
    const oscCarrier = ctx.createOscillator();
    oscCarrier.type = 'sawtooth';
    oscCarrier.frequency.setValueAtTime(frequency, now);

    const oscModulator = ctx.createOscillator();
    oscModulator.type = 'triangle';
    oscModulator.frequency.setValueAtTime(frequency * 2.01, now); 

    const modulatorGain = ctx.createGain();
    modulatorGain.gain.setValueAtTime(frequency * jawariBuzz * 1.4, now);
    modulatorGain.gain.exponentialRampToValueAtTime(0.01, now + 2.5);

    oscModulator.connect(modulatorGain);
    modulatorGain.connect(oscCarrier.frequency);

    // Sub-oscillator for warmth
    const subOsc = ctx.createOscillator();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(frequency, now);
    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.3, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 3.5);
    subOsc.connect(subGain);
    subGain.connect(stringGain);

    oscCarrier.connect(stringGain);

    oscCarrier.start(now);
    oscModulator.start(now);
    subOsc.start(now);

    oscCarrier.stop(now + 4.5);
    oscModulator.stop(now + 4.5);
    subOsc.stop(now + 4.5);

    setActiveTanpuraString(stringIndex);
    setTimeout(() => {
      setActiveTanpuraString(prev => prev === stringIndex ? null : prev);
    }, tanpuraTempo * 0.9);
  };

  const startTanpuraCycle = () => {
    initAudio();
    const baseFreq = PITCH_BASE_FREQS[selectedPitch];
    
    let string1Freq = baseFreq * 0.75; // Lower Pa
    if (tanpuraTuningMode === 'Ma') {
      string1Freq = baseFreq * 0.667; // Lower Ma
    } else if (tanpuraTuningMode === 'Ni') {
      string1Freq = baseFreq * 0.9375; // Lower Ni
    }

    const stringsTuning = [
      string1Freq,
      baseFreq,
      baseFreq * 1.002, // slightly detuned for chorus
      baseFreq * 0.5    // Low octave root
    ];

    tanpuraNextPluckIndexRef.current = 0;

    const scheduleNextPluck = () => {
      const idx = tanpuraNextPluckIndexRef.current;
      pluckTanpuraString(idx, stringsTuning[idx]);
      tanpuraNextPluckIndexRef.current = (idx + 1) % 4;
      tanpuraTimerRef.current = setTimeout(scheduleNextPluck, tanpuraTempo);
    };

    scheduleNextPluck();
  };

  const stopTanpuraCycle = () => {
    if (tanpuraTimerRef.current) {
      clearTimeout(tanpuraTimerRef.current);
      tanpuraTimerRef.current = null;
    }
    setActiveTanpuraString(null);
  };

  // Pure Sound Synthesis of classical Indian Tabla strokes
  const playTablaSynthStroke = (stroke, time = null) => {
    initAudio();
    const ctx = audioCtxRef.current;
    if (!ctx) return;

    const playTime = time || ctx.currentTime;
    const baseFreq = PITCH_BASE_FREQS[selectedPitch] * 2; // Dayan tuned to base vocal Pitch

    // Master stroke envelope
    const strokeGain = ctx.createGain();
    strokeGain.gain.setValueAtTime(0, playTime);
    
    // Distinguish stroke synthesis characters
    const isBayan = ['Dha', 'Dhin', 'Ge', 'Ghe'].includes(stroke);
    const isDayanOpen = ['Tin', 'Tun', 'Na', 'Ta', 'Dha', 'Dhin'].includes(stroke);
    const isClosed = ['Ke', 'Ka', 'Ti', 'Ki'].includes(stroke);

    if (isClosed) {
      // 1. DAMPENED FLAT SLAP (Ke/Ka/Ti/Ki)
      strokeGain.gain.linearRampToValueAtTime(tablaVolume * 0.55, playTime + 0.002);
      strokeGain.gain.exponentialRampToValueAtTime(0.0001, playTime + 0.06);

      // Bandpass noise click
      const noiseLength = ctx.sampleRate * 0.05;
      const noiseBuffer = ctx.createBuffer(1, noiseLength, ctx.sampleRate);
      const noiseData = noiseBuffer.getChannelData(0);
      for (let i = 0; i < noiseLength; i++) {
        noiseData[i] = Math.random() * 2 - 1;
      }
      const noiseNode = ctx.createBufferSource();
      noiseNode.buffer = noiseBuffer;

      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = 'bandpass';
      noiseFilter.frequency.setValueAtTime(450, playTime);
      noiseFilter.Q.setValueAtTime(2.5, playTime);

      noiseNode.connect(noiseFilter);
      noiseFilter.connect(strokeGain);
      strokeGain.connect(masterGainRef.current);

      noiseNode.start(playTime);
      noiseNode.stop(playTime + 0.06);

      // Visual trigger dispatcher
      if (!time) {
        setActiveDrumLeftTrigger(true);
        setTimeout(() => setActiveDrumLeftTrigger(false), 80);
      }
    }

    if (isBayan && !isClosed) {
      // 2. BAYAN RESONANT BASS WITH SLIDE (Ghe/Ge/Dha/Dhin)
      const bayanGain = ctx.createGain();
      bayanGain.gain.setValueAtTime(0, playTime);
      bayanGain.gain.linearRampToValueAtTime(tablaVolume * 0.85, playTime + 0.006);
      bayanGain.gain.exponentialRampToValueAtTime(0.0001, playTime + 0.48);

      const oscBass = ctx.createOscillator();
      oscBass.type = 'sine';
      
      // Dynamic pitch sliding upward (mimics squeezing palm technique)
      oscBass.frequency.setValueAtTime(68, playTime);
      oscBass.frequency.exponentialRampToValueAtTime(115, playTime + 0.18);

      const filterBass = ctx.createBiquadFilter();
      filterBass.type = 'lowpass';
      filterBass.frequency.setValueAtTime(140, playTime);

      oscBass.connect(filterBass);
      filterBass.connect(bayanGain);
      bayanGain.connect(masterGainRef.current);

      oscBass.start(playTime);
      oscBass.stop(playTime + 0.5);

      if (!time) {
        setActiveDrumLeftTrigger(true);
        setTimeout(() => setActiveDrumLeftTrigger(false), 120);
      }
    }

    if (isDayanOpen && !isClosed) {
      // 3. DAYAN RESONANT SINGER TREBLE DRUM (Tin/Tun/Na/Ta/Dha/Dhin)
      const dayanGain = ctx.createGain();
      dayanGain.gain.setValueAtTime(0, playTime);
      
      const decay = stroke === 'Tun' ? 0.45 : stroke === 'Tin' ? 0.35 : 0.22;
      dayanGain.gain.linearRampToValueAtTime(tablaVolume * 0.75, playTime + 0.004);
      dayanGain.gain.exponentialRampToValueAtTime(0.0001, playTime + decay);

      // Dayan resonates in perfect pitch to the singer's scale
      const oscPitch = ctx.createOscillator();
      oscPitch.type = stroke === 'Tun' ? 'triangle' : 'sine';
      oscPitch.frequency.setValueAtTime(baseFreq, playTime);

      // Overtones
      const oscOvertone = ctx.createOscillator();
      oscOvertone.type = 'sine';
      oscOvertone.frequency.setValueAtTime(baseFreq * 2.005, playTime);
      
      const overtoneGain = ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.2, playTime);
      overtoneGain.gain.exponentialRampToValueAtTime(0.001, playTime + decay * 0.5);

      // Sharp metallic attack click (rim strike)
      const attackLength = ctx.sampleRate * 0.01;
      const attackBuffer = ctx.createBuffer(1, attackLength, ctx.sampleRate);
      const attackData = attackBuffer.getChannelData(0);
      for (let i = 0; i < attackLength; i++) {
        attackData[i] = Math.random() * 2 - 1;
      }
      const attackNode = ctx.createBufferSource();
      attackNode.buffer = attackBuffer;

      const attackFilter = ctx.createBiquadFilter();
      attackFilter.type = 'highpass';
      attackFilter.frequency.setValueAtTime(1200, playTime);

      const attackGainNode = ctx.createGain();
      attackGainNode.gain.setValueAtTime(0.35, playTime);
      attackGainNode.gain.exponentialRampToValueAtTime(0.001, playTime + 0.01);

      attackNode.connect(attackFilter);
      attackFilter.connect(attackGainNode);
      attackGainNode.connect(dayanGain);

      oscOvertone.connect(overtoneGain);
      overtoneGain.connect(dayanGain);
      oscPitch.connect(dayanGain);
      
      dayanGain.connect(masterGainRef.current);

      oscPitch.start(playTime);
      oscOvertone.start(playTime);
      attackNode.start(playTime);

      oscPitch.stop(playTime + decay + 0.1);
      oscOvertone.stop(playTime + decay + 0.1);
      attackNode.stop(playTime + 0.03);

      if (!time) {
        setActiveDrumRightTrigger(true);
        setTimeout(() => setActiveDrumRightTrigger(false), 100);
      }
    }

    // Capture stroke metadata for UI display
    if (!time) {
      setLastTablaStroke(stroke);
    }
  };

  // Look-Ahead Rhythm Scheduler for stable, non-drifting Tala playbacks
  const startTablaSequencer = () => {
    initAudio();
    const ctx = audioCtxRef.current;
    if (!ctx) return;

    nextBeatTimeRef.current = ctx.currentTime + 0.05;
    beatIndexRef.current = 0;

    const scheduler = () => {
      // While there are notes to play before the next interval lookahead
      while (nextBeatTimeRef.current < ctx.currentTime + 0.1) {
        scheduleBeat(beatIndexRef.current, nextBeatTimeRef.current);
        advanceBeat();
      }
      tablaTimerRef.current = setTimeout(scheduler, 25);
    };

    const scheduleBeat = (beatIdx, time) => {
      const stroke = selectedTala.bols[beatIdx];
      playTablaSynthStroke(stroke, time);

      // Synchronize visual beat counter with Audio thread scheduling
      const delay = (time - ctx.currentTime) * 1000;
      setTimeout(() => {
        setCurrentBeat(beatIdx);
        setLastTablaStroke(stroke);
        
        // Flash visual triggers corresponding to drum side
        const leftStrokes = ['Dha', 'Dhin', 'Ge', 'Ghe', 'Ke', 'Ka'];
        const rightStrokes = ['Dha', 'Dhin', 'Tin', 'Tun', 'Na', 'Ta', 'Ti'];
        if (leftStrokes.includes(stroke)) {
          setActiveDrumLeftTrigger(true);
          setTimeout(() => setActiveDrumLeftTrigger(false), 90);
        }
        if (rightStrokes.includes(stroke)) {
          setActiveDrumRightTrigger(true);
          setTimeout(() => setActiveDrumRightTrigger(false), 90);
        }
      }, Math.max(0, delay));
    };

    const advanceBeat = () => {
      const secondsPerBeat = 60.0 / tablaBPM;
      nextBeatTimeRef.current += secondsPerBeat;
      beatIndexRef.current = (beatIndexRef.current + 1) % selectedTala.beats;
    };

    scheduler();
    setNotification(`Tabla rhythmic cycle configured: Playing ${selectedTala.name} (${selectedTala.beats} Matras) at ${tablaBPM} BPM.`);
  };

  const stopTablaSequencer = () => {
    if (tablaTimerRef.current) {
      clearTimeout(tablaTimerRef.current);
      tablaTimerRef.current = null;
    }
  };

  // Trigger a single Surmandal String Pluck
  const pluckString = (frequency, index) => {
    initAudio();
    const ctx = audioCtxRef.current;
    if (!ctx) return;

    const now = ctx.currentTime;
    const voiceGain = ctx.createGain();
    voiceGain.gain.setValueAtTime(0, now);
    voiceGain.gain.linearRampToValueAtTime(0.85, now + 0.005);
    voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + decayTime);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(soundTimbre === 'bronze' ? 4200 : soundTimbre === 'silk' ? 1900 : 6600, now);
    lowpass.Q.setValueAtTime(1.1, now);

    voiceGain.connect(lowpass);
    lowpass.connect(masterGainRef.current);

    let osc1, osc2, osc3;
    
    if (soundTimbre === 'bronze') {
      osc1 = ctx.createOscillator();
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(frequency, now);
      osc1.frequency.exponentialRampToValueAtTime(frequency * 0.998, now + 0.15);

      osc2 = ctx.createOscillator();
      osc2.type = 'sawtooth';
      osc2.frequency.setValueAtTime(frequency * 2, now);
      const osc2Gain = ctx.createGain();
      osc2Gain.gain.setValueAtTime(0.25, now);
      osc2Gain.gain.exponentialRampToValueAtTime(0.001, now + decayTime * 0.4);
      osc2.connect(osc2Gain);
      osc2Gain.connect(voiceGain);

      osc3 = ctx.createOscillator();
      osc3.type = 'sine';
      osc3.frequency.setValueAtTime(frequency * 3, now);
      const osc3Gain = ctx.createGain();
      osc3Gain.gain.setValueAtTime(0.15, now);
      osc3Gain.gain.exponentialRampToValueAtTime(0.001, now + decayTime * 0.25);
      osc3.connect(osc3Gain);
      osc3Gain.connect(voiceGain);
    } else if (soundTimbre === 'silk') {
      osc1 = ctx.createOscillator();
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(frequency, now);

      osc2 = ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(frequency * 2, now);
      const osc2Gain = ctx.createGain();
      osc2Gain.gain.setValueAtTime(0.35, now);
      osc2Gain.gain.exponentialRampToValueAtTime(0.001, now + decayTime * 0.3);
      osc2.connect(osc2Gain);
      osc2Gain.connect(voiceGain);
    } else {
      osc1 = ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(frequency, now);

      osc2 = ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(frequency * 3, now);
      const osc2Gain = ctx.createGain();
      osc2Gain.gain.setValueAtTime(0.4, now);
      osc2Gain.gain.exponentialRampToValueAtTime(0.001, now + decayTime * 0.15);
      osc2.connect(osc2Gain);
      osc2Gain.connect(voiceGain);
    }

    const osc1Gain = ctx.createGain();
    osc1Gain.gain.setValueAtTime(0.8, now);
    osc1Gain.gain.exponentialRampToValueAtTime(0.001, now + decayTime * 0.9);
    osc1.connect(osc1Gain);
    osc1Gain.connect(voiceGain);

    const noiseLength = ctx.sampleRate * 0.012;
    const noiseBuffer = ctx.createBuffer(1, noiseLength, ctx.sampleRate);
    const noiseData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < noiseLength; i++) {
      noiseData[i] = Math.random() * 2 - 1;
    }
    const noiseNode = ctx.createBufferSource();
    noiseNode.buffer = noiseBuffer;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(2200, now);
    noiseFilter.Q.setValueAtTime(4, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.35, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.012);

    noiseNode.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(voiceGain);

    osc1.start(now);
    if (osc2) osc2.start(now);
    if (osc3) osc3.start(now);
    noiseNode.start(now);

    osc1.stop(now + decayTime + 0.1);
    if (osc2) osc2.stop(now + decayTime + 0.1);
    if (osc3) osc3.stop(now + decayTime + 0.1);
    noiseNode.stop(now + 0.05);

    setLastPluckedString(index);
    setVibratingStrings(prev => ({ ...prev, [index]: true }));
    setTimeout(() => {
      setVibratingStrings(prev => ({ ...prev, [index]: false }));
    }, 1200);
  };

  // Generate 21-string harp spanning across 3 saptaks (octaves)
  const generateInstrumentStrings = () => {
    const baseFreq = PITCH_BASE_FREQS[selectedPitch];
    const notesInRaga = selectedRaga.swaras;
    const resultStrings = [];

    const octaves = [
      { name: 'mandra', multiplier: 0.5, labelDot: '̣' },
      { name: 'madhya', multiplier: 1.0, labelDot: '' },
      { name: 'taar', multiplier: 2.0, labelDot: '̇' }
    ];

    let globalIndex = 0;
    octaves.forEach((oct) => {
      notesInRaga.forEach((swaraOffset) => {
        const swaraObj = SWARA_MAP.find(s => s.offset === swaraOffset) || { label: 'Sa', type: 'shuddh' };
        const frequency = baseFreq * oct.multiplier * Math.pow(2, swaraOffset / 12);
        
        const thickness = Math.max(1, 4.2 - (globalIndex * 0.15));
        const tensionLength = 100 - (globalIndex * 2.4);

        resultStrings.push({
          id: globalIndex,
          swara: swaraObj.label,
          type: swaraObj.type,
          octaveLabel: `${swaraObj.label}${oct.labelDot}`,
          octaveName: oct.name,
          frequency: parseFloat(frequency.toFixed(2)),
          thickness: parseFloat(thickness.toFixed(1)),
          length: parseFloat(tensionLength.toFixed(1))
        });
        globalIndex++;
      });
    });

    return resultStrings;
  };

  const instrumentStrings = generateInstrumentStrings();

  const playAutoStrum = () => {
    initAudio();
    if (isAutoStrumming) {
      stopAutoStrum();
      return;
    }

    setIsAutoStrumming(true);
    let sequence = [...instrumentStrings];

    if (strumPattern === 'sweep-down') {
      sequence.reverse();
    } else if (strumPattern === 'cascade') {
      sequence = [];
      const mid = Math.floor(instrumentStrings.length / 2);
      for (let i = 0; i < mid; i++) {
        sequence.push(instrumentStrings[instrumentStrings.length - 1 - i]);
        sequence.push(instrumentStrings[i]);
      }
    } else if (strumPattern === 'wave') {
      const leftToRight = [...instrumentStrings];
      const rightToLeft = [...instrumentStrings].reverse();
      sequence = [...leftToRight, ...rightToLeft];
    } else if (strumPattern === 'ambient') {
      const playAmbientStep = () => {
        const randIndex = Math.floor(Math.random() * instrumentStrings.length);
        pluckString(instrumentStrings[randIndex].frequency, randIndex);
        const nextSpeed = strumSpeed * (1.6 + Math.random() * 2);
        autoStrumTimerRef.current = setTimeout(playAmbientStep, nextSpeed);
      };
      playAmbientStep();
      setNotification(`Ambient soundscape streaming in ${selectedRaga.name}...`);
      return;
    }

    let currentStep = 0;
    setNotification(`Sweeping Surmandal strings in ${selectedRaga.name}!`);

    const playStrumStep = () => {
      if (currentStep < sequence.length) {
        const activeStr = sequence[currentStep];
        pluckString(activeStr.frequency, activeStr.id);
        currentStep++;
        autoStrumTimerRef.current = setTimeout(playStrumStep, strumSpeed);
      } else {
        setIsAutoStrumming(false);
        setNotification('Flourish completed. Swipe to create more!');
      }
    };

    playStrumStep();
  };

  const stopAutoStrum = () => {
    if (autoStrumTimerRef.current) {
      clearTimeout(autoStrumTimerRef.current);
      autoStrumTimerRef.current = null;
    }
    setIsAutoStrumming(false);
  };

  // Scroll utilities
  const scrollContainer = (ref, direction) => {
    if (ref.current) {
      const scrollAmt = direction === 'left' ? -220 : 220;
      ref.current.scrollBy({ left: scrollAmt, behavior: 'smooth' });
    }
  };

  // Drag-pluck event variables
  const isDragging = useRef(false);
  const previouslyPluckedId = useRef(null);

  const handlePointerDown = (id, freq) => {
    isDragging.current = true;
    previouslyPluckedId.current = id;
    pluckString(freq, id);
  };

  const handlePointerEnter = (id, freq) => {
    if (isDragging.current && previouslyPluckedId.current !== id) {
      previouslyPluckedId.current = id;
      pluckString(freq, id);
    }
  };

  const handlePointerUpGlobal = () => {
    isDragging.current = false;
    previouslyPluckedId.current = null;
  };

  useEffect(() => {
    window.addEventListener('pointerup', handlePointerUpGlobal);
    return () => {
      window.removeEventListener('pointerup', handlePointerUpGlobal);
    };
  }, []);

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col font-sans select-none overflow-x-hidden pb-10">
      
      {/* HEADER BAR */}
      <header className="border-b border-amber-950/40 bg-stone-900/80 backdrop-blur px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-600/10 rounded-xl border border-amber-500/30 shadow-inner">
            <Music className="w-6 h-6 text-amber-500 animate-pulse" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-yellow-500">
              SvaraMandal & Rhythm Pro
            </h1>
            <p className="text-xs text-stone-400 font-mono">Surmandal, Tanpura & Tabla Grand Ensemble</p>
          </div>
        </div>

        {/* Master Controls */}
        <div className="flex flex-wrap items-center gap-4 w-full md:w-auto justify-end">
          {/* Master Volume */}
          <div className="flex items-center gap-2 bg-stone-950/60 px-3 py-1.5 rounded-lg border border-stone-800 w-full sm:w-auto">
            {masterVolume === 0 ? (
              <VolumeX className="w-4 h-4 text-stone-500" />
            ) : (
              <Volume2 className="w-4 h-4 text-amber-500" />
            )}
            <input 
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={masterVolume}
              onChange={(e) => setMasterVolume(parseFloat(e.target.value))}
              className="w-24 h-1 accent-amber-500 bg-stone-700 rounded-lg cursor-pointer"
              title="Master Volume"
            />
            <span className="text-xs font-mono text-stone-400 w-8 text-right">
              {Math.round(masterVolume * 100)}%
            </span>
          </div>

          {/* Tanpura Master Toggle */}
          <button
            onClick={() => setIsTanpuraActive(!isTanpuraActive)}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg border text-sm font-medium transition-all duration-300 w-full sm:w-auto justify-center ${
              isTanpuraActive 
                ? 'bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-300 border-amber-500/60 shadow-lg shadow-amber-500/10' 
                : 'bg-stone-900 text-stone-300 border-stone-800 hover:border-stone-700'
            }`}
          >
            <Activity className={`w-4 h-4 ${isTanpuraActive ? 'animate-pulse text-amber-400' : ''}`} />
            <span>Tanpura {isTanpuraActive ? 'ON' : 'OFF'}</span>
          </button>
        </div>
      </header>

      {/* STATUS NOTIFICATION BAR */}
      <div className="bg-amber-950/25 border-b border-amber-900/30 px-6 py-2.5 flex items-center justify-between text-xs font-mono text-amber-300/90">
        <div className="flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
          <span className="truncate">{notification}</span>
        </div>
        <div className="hidden lg:flex items-center gap-4 shrink-0">
          <span>Pitch: <strong className="text-white">{selectedPitch}</strong></span>
          <span>Raga: <strong className="text-white">{selectedRaga.name}</strong></span>
          <span>Tala Cycle: <strong className="text-amber-400">{selectedTala.name} ({selectedTala.beats})</strong></span>
        </div>
      </div>

      {/* MAIN LAYOUT WRAPPER */}
      <main className="max-w-7xl mx-auto px-4 md:px-6 py-6 flex flex-col gap-6 w-full flex-grow">

        {/* 1. HORIZONTAL PITCH KEYS SELECTOR */}
        <div className="bg-stone-900/50 border border-stone-800/80 rounded-2xl p-4 shadow-sm relative">
          <div className="flex items-center justify-between mb-3 px-1">
            <div className="flex items-center gap-2 text-stone-400 text-xs font-mono tracking-wider uppercase">
              <Compass className="w-4 h-4 text-amber-500" />
              <span>Select Fundamental Key Pitch (Sa)</span>
            </div>
            <div className="flex gap-1">
              <button 
                onClick={() => scrollContainer(pitchScrollRef, 'left')} 
                className="p-1 hover:bg-stone-800 rounded text-stone-400 hover:text-white"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button 
                onClick={() => scrollContainer(pitchScrollRef, 'right')} 
                className="p-1 hover:bg-stone-800 rounded text-stone-400 hover:text-white"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div 
            ref={pitchScrollRef}
            className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-stone-800 scrollbar-track-transparent select-none cursor-grab active:cursor-grabbing snap-x"
          >
            {Object.keys(PITCH_BASE_FREQS).map((pitch) => {
              const isSelected = selectedPitch === pitch;
              return (
                <button
                  key={pitch}
                  onClick={() => setSelectedPitch(pitch)}
                  className={`flex-none w-24 px-3 py-2.5 rounded-xl border text-center transition-all duration-200 snap-center ${
                    isSelected 
                      ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-lg shadow-amber-500/5 scale-[1.02]' 
                      : 'bg-stone-900/80 border-stone-800 hover:border-stone-700 text-stone-300 hover:bg-stone-800'
                  }`}
                >
                  <div className="font-bold text-lg font-mono">{pitch}</div>
                  <div className="text-[10px] text-stone-400 mt-1 truncate">{PITCH_LABELS[pitch]}</div>
                  <div className="text-[9px] text-stone-500 font-mono mt-0.5">{PITCH_BASE_FREQS[pitch]} Hz</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. CLASSICAL RAGA SELECTOR */}
        <div className="bg-stone-900/50 border border-stone-800/80 rounded-2xl p-4 shadow-sm relative">
          <div className="flex items-center justify-between mb-3 px-1">
            <div className="flex items-center gap-2 text-stone-400 text-xs font-mono tracking-wider uppercase">
              <Sliders className="w-4 h-4 text-amber-500" />
              <span>Select Raga Preset</span>
            </div>
            <div className="flex gap-1">
              <button 
                onClick={() => scrollContainer(ragaScrollRef, 'left')} 
                className="p-1 hover:bg-stone-800 rounded text-stone-400 hover:text-white"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button 
                onClick={() => scrollContainer(ragaScrollRef, 'right')} 
                className="p-1 hover:bg-stone-800 rounded text-stone-400 hover:text-white"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div 
            ref={ragaScrollRef}
            className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-stone-800 scrollbar-track-transparent select-none cursor-grab active:cursor-grabbing snap-x"
          >
            {RAGAS.map((raga) => {
              const isSelected = selectedRaga.name === raga.name;
              return (
                <button
                  key={raga.name}
                  onClick={() => setSelectedRaga(raga)}
                  className={`flex-none w-52 p-4 rounded-xl border text-left transition-all duration-200 snap-center flex flex-col justify-between ${
                    isSelected 
                      ? 'bg-amber-500/20 border-amber-500 text-amber-200 shadow-lg shadow-amber-500/5 scale-[1.01]' 
                      : 'bg-stone-900/80 border-stone-800 hover:border-stone-700 text-stone-300 hover:bg-stone-800'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between">
                      <span className="font-bold text-base tracking-wide text-amber-100">{raga.name}</span>
                      <span className="text-[9px] px-1.5 py-0.5 bg-stone-950/60 text-stone-400 rounded-md uppercase font-mono">
                        {raga.thaat}
                      </span>
                    </div>
                    <p className="text-[10px] text-stone-400 font-mono mt-1 italic line-clamp-1">{raga.mood}</p>
                  </div>
                  
                  <div className="mt-3 pt-2 border-t border-stone-800/85 flex items-center justify-between text-[10px] text-stone-500">
                    <span>Swaras: {raga.swaras.length}</span>
                    <span className="text-amber-400 font-semibold">{raga.primary}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. THREE-WAY CONSOLE (Surmandal, Tanpura & Tabla) */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
          
          {/* INSTRUMENT COLUMNS (Cols 1-3) */}
          <div className="lg:col-span-3 flex flex-col gap-6">
            
            {/* SURMANDAL PANEL */}
            <div className="bg-gradient-to-b from-stone-900 to-stone-950 border border-amber-950/30 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
              <div className="absolute inset-0 bg-stone-900/40 mix-blend-color-burn pointer-events-none" />
              <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-amber-950/10 to-transparent pointer-events-none" />
              
              {/* Wooden Rosette */}
              <div className="absolute left-1/4 top-1/2 -translate-y-1/2 w-32 h-32 rounded-full bg-stone-950 border-4 border-amber-900/40 shadow-inner flex items-center justify-center pointer-events-none opacity-40">
                <div className="w-24 h-24 rounded-full border border-dashed border-amber-800/40 flex items-center justify-center" />
              </div>

              <div className="relative z-10 flex justify-between items-center mb-2 px-1">
                <div>
                  <span className="text-[10px] tracking-widest text-amber-500 font-mono block uppercase">Interactive Surmandal Tuning</span>
                  <span className="text-stone-300 font-bold text-sm">
                    {selectedRaga.name} Tuning • {selectedPitch} Pitch
                  </span>
                </div>
                <div className="text-[10px] text-stone-400 text-right">
                  <span className="hidden md:inline">Slide/Drag mouse across strings to play</span>
                  <span className="md:hidden">Swipe finger across strings to play</span>
                </div>
              </div>

              {/* Zither string board frame */}
              <div className="relative min-h-[340px] md:min-h-[400px] bg-stone-950/80 border-y border-r-4 border-l border-amber-900/30 rounded-2xl p-4 flex flex-col justify-between overflow-hidden shadow-2xl">
                
                {/* Tuning Pins */}
                <div className="absolute top-0 inset-x-0 h-8 bg-stone-900/70 border-b border-amber-900/30 flex justify-between px-6 items-center z-10">
                  <span className="text-[8px] font-mono uppercase text-stone-500">Tuning Pins</span>
                  <div className="flex gap-1.5 md:gap-3.5 pr-4">
                    {instrumentStrings.map((str) => (
                      <div key={str.id} className="w-1.5 h-1.5 bg-stone-700 border border-stone-500 rounded-full" />
                    ))}
                  </div>
                </div>

                <div className="flex h-full min-h-[270px] md:min-h-[330px] mt-8 justify-between items-end relative px-4">
                  {instrumentStrings.map((str, index) => {
                    const isVibrating = vibratingStrings[str.id];
                    const isLastPlucked = lastPluckedString === str.id;
                    const heightPercent = str.length;

                    return (
                      <div
                        key={str.id}
                        onPointerDown={() => handlePointerDown(str.id, str.frequency)}
                        onPointerEnter={() => handlePointerEnter(str.id, str.frequency)}
                        className="group relative flex flex-col items-center cursor-pointer h-full select-none"
                        style={{ width: `${100 / instrumentStrings.length}%` }}
                      >
                        <div className="absolute inset-0 z-20 hover:bg-amber-500/5 transition-colors" />
                        <div className="absolute bottom-0 w-1.5 h-1.5 bg-amber-800 border border-amber-600 rounded-sm z-10" />

                        <div
                          className={`absolute bottom-1 bg-gradient-to-b from-stone-400 via-amber-200 to-amber-100/80 transition-all duration-75 z-10 rounded-full ${
                            isVibrating 
                              ? 'animate-shake' 
                              : isLastPlucked 
                              ? 'ring-2 ring-amber-400/40 shadow-lg shadow-amber-400/10' 
                              : 'opacity-85'
                          }`}
                          style={{
                            width: `${str.thickness}px`,
                            height: `${heightPercent}%`,
                            boxShadow: isLastPlucked ? '0 0 10px rgba(245, 158, 11, 0.6)' : 'none'
                          }}
                        />

                        {/* Swara Labels */}
                        <div 
                          className={`absolute bottom-3 text-[9px] md:text-xs font-bold font-mono py-1 px-1 rounded transition-colors pointer-events-none z-30 select-none ${
                            isLastPlucked 
                              ? 'bg-amber-500 text-stone-950 scale-110 shadow' 
                              : str.type === 'komal' 
                              ? 'text-stone-400' 
                              : 'text-amber-100'
                          }`}
                        >
                          {str.octaveLabel}
                        </div>
                        <div className="absolute inset-y-0 w-1 bg-amber-400/10 opacity-0 group-hover:opacity-100 blur transition-opacity" />
                      </div>
                    );
                  })}
                </div>

                <div className="h-6 bg-stone-900/60 border-t border-stone-800 flex items-center justify-between px-4 text-[8px] font-mono text-stone-500 uppercase mt-2">
                  <span>Mandra (Low)</span>
                  <span>Madhya (Mid)</span>
                  <span>Taar (High)</span>
                </div>
              </div>
            </div>

            {/* NEW ADDITION: SYNTHESIZED TABLA MODULE & TALA DISPLAY */}
            <div className="bg-gradient-to-b from-stone-900 via-stone-950/40 to-stone-900 border border-amber-900/40 rounded-3xl p-6 shadow-xl relative overflow-hidden">
              <div className="absolute inset-0 bg-stone-950/20 pointer-events-none" />
              
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
                <div>
                  <span className="text-[10px] tracking-widest text-amber-500 font-mono block uppercase font-bold">Rhythmic Accents & Talas</span>
                  <h3 className="text-stone-200 font-bold text-lg flex items-center gap-2">
                    <Activity className="w-5 h-5 text-amber-500" />
                    Interactive Physical Tabla Sampler
                  </h3>
                </div>

                {/* Tabla Loop Controls */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1.5 p-1 bg-stone-950 rounded-lg border border-stone-800">
                    {TALAS.map((tala) => (
                      <button
                        key={tala.name}
                        onClick={() => setSelectedTala(tala)}
                        className={`text-[10px] font-mono font-bold px-3 py-1.5 rounded transition-all ${
                          selectedTala.name === tala.name 
                            ? 'bg-amber-500 text-stone-950 shadow' 
                            : 'text-stone-400 hover:text-white'
                        }`}
                      >
                        {tala.name}
                      </button>
                    ))}
                  </div>

                  {/* Play / Stop Tabla */}
                  <button
                    onClick={() => setIsTablaActive(!isTablaActive)}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold font-mono transition-all border ${
                      isTablaActive 
                        ? 'bg-red-500 border-red-400 text-white shadow-md shadow-red-500/10' 
                        : 'bg-amber-500/20 border-amber-500/55 text-amber-300'
                    }`}
                  >
                    {isTablaActive ? 'Stop Tabla' : 'Play Tabla'}
                  </button>
                </div>
              </div>

              {/* TALA CYCLE CHRONOLOGY / TRACKER */}
              <div className="bg-stone-950 p-4 rounded-2xl border border-stone-800/80 mb-6">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-[10px] font-mono text-stone-500 uppercase tracking-wider">
                    {selectedTala.name} Cycle Tracker ({selectedTala.structure})
                  </span>
                  {lastTablaStroke && (
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/35 text-amber-400 animate-pulse">
                      Current Stroke: <strong>{lastTablaStroke}</strong>
                    </span>
                  )}
                </div>

                {/* Progress Nodes Display */}
                <div className="grid grid-cols-4 sm:grid-cols-8 lg:grid-cols-16 gap-1.5">
                  {Array.from({ length: selectedTala.beats }).map((_, i) => {
                    const isActive = currentBeat === i && isTablaActive;
                    const type = selectedTala.types[i];
                    const bol = selectedTala.bols[i];
                    
                    let nodeAccentClass = 'border-stone-800 text-stone-400';
                    if (type === 'sam') {
                      nodeAccentClass = 'border-red-500/40 text-red-400 bg-red-950/10';
                    } else if (type === 'khali') {
                      nodeAccentClass = 'border-blue-500/40 text-blue-400 bg-blue-950/10';
                    }

                    return (
                      <div
                        key={i}
                        className={`flex flex-col items-center justify-between p-2 rounded-lg border text-center font-mono transition-all duration-100 ${
                          isActive 
                            ? 'bg-amber-500 border-amber-400 text-stone-950 scale-105 shadow-lg shadow-amber-500/10 z-10' 
                            : nodeAccentClass
                        }`}
                      >
                        <span className="text-[9px] block text-stone-500 uppercase font-bold">
                          {type === 'sam' ? 'X (Sam)' : type === 'khali' ? '0' : i + 1}
                        </span>
                        <span className="text-xs font-bold tracking-tight mt-1 truncate max-w-full">
                          {bol}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* DUAL INTERACTIVE TABLA DRUMS */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-stone-950/85 border border-stone-800 rounded-3xl p-6">
                
                {/* 1. BAYAN (Bass Drum - Left Hand) */}
                <div className="flex flex-col items-center">
                  <span className="text-xs font-mono text-stone-400 mb-3 uppercase tracking-wide">Bayan (Bass Drum)</span>
                  <div className="relative w-48 h-48 sm:w-56 sm:h-56 rounded-full bg-gradient-to-br from-stone-800 via-stone-700 to-stone-900 border-8 border-stone-950 flex items-center justify-center shadow-2xl overflow-hidden cursor-pointer group">
                    {/* Ring highlight on trigger */}
                    <div className={`absolute inset-0 bg-amber-500/15 rounded-full transition-all duration-75 pointer-events-none ${
                      activeDrumLeftTrigger ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
                    }`} />

                    {/* Outer skin ring - triggers open Ghe bass stroke */}
                    <button
                      onClick={() => playTablaSynthStroke('Ghe')}
                      className="absolute inset-4 rounded-full border-4 border-dashed border-stone-600 flex items-center justify-center hover:bg-stone-800/20 active:scale-98 transition-all"
                    >
                      <span className="text-[10px] font-mono text-stone-400 font-bold tracking-wider group-hover:text-amber-400/60">
                        GHE / GE (Bass)
                      </span>
                    </button>

                    {/* Shunted off-center Syahi (Black center patch) - triggers damp flat strike */}
                    <button
                      onClick={() => playTablaSynthStroke('Ke')}
                      className="absolute w-20 h-20 bg-stone-900 rounded-full border-4 border-stone-950 translate-x-4 -translate-y-2 hover:bg-black active:scale-95 transition-all shadow-inner"
                    >
                      <span className="text-[9px] font-mono text-stone-400 font-semibold uppercase absolute inset-0 flex items-center justify-center select-none">
                        KE / KA
                      </span>
                    </button>
                  </div>
                </div>

                {/* 2. DAYAN (Treble Drum - Right Hand) */}
                <div className="flex flex-col items-center">
                  <span className="text-xs font-mono text-stone-400 mb-3 uppercase tracking-wide">Dayan (Treble Drum)</span>
                  <div className="relative w-40 h-40 sm:w-48 sm:h-48 rounded-full bg-gradient-to-b from-amber-900/60 to-stone-800 border-8 border-stone-950 flex items-center justify-center shadow-2xl overflow-hidden cursor-pointer group">
                    {/* Ring highlight on trigger */}
                    <div className={`absolute inset-0 bg-amber-500/15 rounded-full transition-all duration-75 pointer-events-none ${
                      activeDrumRightTrigger ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
                    }`} />

                    {/* Outer Kinar rim ring - triggers Na/Ta strokes */}
                    <button
                      onClick={() => playTablaSynthStroke('Na')}
                      className="absolute inset-1.5 rounded-full border border-amber-950 flex items-center justify-center hover:bg-stone-800/10 active:scale-98 transition-all"
                    >
                      <span className="text-[9px] font-mono text-stone-500 uppercase tracking-widest absolute top-2 select-none">
                        Na / Ta
                      </span>
                    </button>

                    {/* Middle Maidan ring - triggers open resonant Tun stroke */}
                    <button
                      onClick={() => playTablaSynthStroke('Tun')}
                      className="absolute inset-6 rounded-full border-2 border-stone-600/50 flex items-center justify-center hover:bg-stone-800/20 active:scale-98 transition-all"
                    >
                      <span className="text-[9px] font-mono text-stone-400 uppercase tracking-wider absolute bottom-2 select-none">
                        Tun (Open)
                      </span>
                    </button>

                    {/* Pure centered Syahi (Black spot) - triggers ringing Tin stroke */}
                    <button
                      onClick={() => playTablaSynthStroke('Tin')}
                      className="absolute w-16 h-16 bg-stone-950 rounded-full border-4 border-stone-900 flex items-center justify-center hover:bg-black active:scale-95 transition-all shadow-inner"
                    >
                      <span className="text-[9px] font-mono text-stone-300 font-bold uppercase select-none">
                        Tin
                      </span>
                    </button>
                  </div>
                </div>

              </div>
              <div className="mt-3 text-center md:text-left text-[10px] font-mono text-stone-500">
                <span>* Tip: Tap the different rings of the Dayan (treble) and Bayan (bass) drums to explore traditional manual strokes!</span>
              </div>
            </div>

            {/* CLASSICAL TANPURA COMPANION INTERACTIVE DRONE */}
            <div className="bg-gradient-to-r from-stone-900 via-amber-950/15 to-stone-900 border border-amber-900/40 rounded-3xl p-6 shadow-xl relative overflow-hidden">
              <div className="absolute inset-0 bg-stone-950/20 pointer-events-none" />
              
              <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-4">
                <div>
                  <span className="text-[10px] tracking-widest text-amber-500 font-mono block uppercase">Traditional Tanpura Accompaniment</span>
                  <h3 className="text-stone-200 font-bold text-lg flex items-center gap-2">
                    <Layers className="w-5 h-5 text-amber-500" />
                    Interactive 4-String Tanpura Gourd
                  </h3>
                </div>
                
                {/* Tanpura Tuning Presets */}
                <div className="flex items-center gap-1.5 p-1 bg-stone-950 rounded-lg border border-stone-800">
                  {['Pa', 'Ma', 'Ni'].map((tuning) => (
                    <button
                      key={tuning}
                      onClick={() => setTanpuraTuningMode(tuning)}
                      className={`text-[10px] font-mono font-bold px-3 py-1.5 rounded transition-all ${
                        tanpuraTuningMode === tuning 
                          ? 'bg-amber-500 text-stone-950 shadow' 
                          : 'text-stone-400 hover:text-white'
                      }`}
                    >
                      {tuning === 'Pa' ? 'Pa (Fifth)' : tuning === 'Ma' ? 'Ma (Fourth)' : 'Ni (Seventh)'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tanpura String Bridge board */}
              <div className="grid grid-cols-4 gap-4 relative bg-stone-950/90 border border-stone-800 p-6 rounded-2xl">
                
                {/* Simulated Bridge Jawari Bone Plate design */}
                <div className="absolute top-1/2 left-0 right-0 h-10 bg-amber-950/20 border-y border-amber-800/30 flex items-center justify-center pointer-events-none">
                  <span className="text-[8px] tracking-wider font-mono uppercase text-amber-600/60">JAWARI RESONATOR PLATE</span>
                </div>

                {[0, 1, 2, 3].map((stringIndex) => {
                  const isActive = activeTanpuraString === stringIndex;
                  const labels = [tanpuraTuningMode, 'Sa', 'Sa', 'Kharaj Sa'];
                  const octaves = ['Madhya', 'Madhya', 'Madhya', 'Mandra'];
                  
                  return (
                    <button
                      key={stringIndex}
                      onClick={() => {
                        const baseFreq = PITCH_BASE_FREQS[selectedPitch];
                        let stringFreq = baseFreq * 0.75;
                        if (tanpuraTuningMode === 'Ma') stringFreq = baseFreq * 0.667;
                        else if (tanpuraTuningMode === 'Ni') stringFreq = baseFreq * 0.9375;

                        const pitches = [
                          stringFreq,
                          baseFreq,
                          baseFreq * 1.002,
                          baseFreq * 0.5
                        ];
                        pluckTanpuraString(stringIndex, pitches[stringIndex]);
                      }}
                      className={`group relative h-40 rounded-xl border flex flex-col justify-between p-3 transition-all ${
                        isActive 
                          ? 'bg-amber-950/30 border-amber-500 shadow-lg shadow-amber-500/10 scale-[1.01]' 
                          : 'bg-stone-900/50 border-stone-800 hover:border-stone-700 hover:bg-stone-900'
                      }`}
                    >
                      {/* String Visual */}
                      <div className="absolute inset-x-0 top-0 bottom-0 flex justify-center pointer-events-none">
                        <div 
                          className={`w-[2px] h-full bg-gradient-to-b from-stone-400 via-amber-200 to-amber-600 transition-all ${
                            isActive ? 'animate-shake opacity-100 ring-1 ring-amber-400/50' : 'opacity-70 group-hover:opacity-100'
                          }`}
                        />
                      </div>

                      {/* Header metadata */}
                      <div className="relative z-10 flex justify-between items-center w-full">
                        <span className="text-[9px] font-mono text-stone-500 font-semibold">String {stringIndex + 1}</span>
                        <div className={`w-2 h-2 rounded-full border border-stone-800 ${isActive ? 'bg-amber-500 animate-ping' : 'bg-stone-950'}`} />
                      </div>

                      {/* Dynamic label */}
                      <div className="relative z-10 text-center w-full">
                        <div className={`font-bold font-mono text-sm tracking-wide ${isActive ? 'text-amber-400' : 'text-stone-300'}`}>
                          {labels[stringIndex]}
                        </div>
                        <div className="text-[8px] text-stone-500 mt-0.5 uppercase tracking-tight">{octaves[stringIndex]}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

          </div>

          {/* SIDEBAR RAGA & ACCOMPANY CABINET (Col 4) */}
          <div className="flex flex-col gap-6">
            
            {/* RAGA METRICS */}
            <div className="bg-gradient-to-b from-stone-900 to-stone-950 border border-stone-800 rounded-2xl p-5 shadow-sm">
              <h2 className="text-amber-400 font-bold text-lg mb-1 flex items-center gap-1.5">
                {selectedRaga.name}
              </h2>
              <div className="inline-block px-2 py-0.5 bg-amber-500/10 text-amber-400 text-[10px] rounded border border-amber-500/25 font-mono uppercase mb-3">
                Thaat: {selectedRaga.thaat}
              </div>

              <p className="text-xs text-stone-300 leading-relaxed mb-4">
                {selectedRaga.desc}
              </p>

              <div className="space-y-2 border-t border-stone-800 pt-3">
                <div className="flex justify-between text-xs">
                  <span className="text-stone-500">Scale Mood:</span>
                  <span className="text-stone-300 font-medium">{selectedRaga.mood}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-stone-500">Predominant notes:</span>
                  <span className="text-amber-300 font-bold">{selectedRaga.primary}</span>
                </div>
              </div>
            </div>

            {/* TABLA ENGINE CONTROLLERS */}
            <div className="bg-gradient-to-b from-stone-900 to-stone-950 border border-stone-800 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex items-center gap-2 border-b border-stone-800 pb-2">
                <Settings className="w-4 h-4 text-amber-500 animate-spin" />
                <h3 className="text-xs font-semibold text-stone-200 uppercase tracking-wider font-mono">
                  Tabla Engine Config
                </h3>
              </div>

              {/* Tempo BPM slider */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-stone-400">Tabla Tempo (BPM)</span>
                  <span className="text-stone-300 font-mono">{tablaBPM} BPM</span>
                </div>
                <input
                  type="range"
                  min="60"
                  max="190"
                  step="2"
                  value={tablaBPM}
                  onChange={(e) => setTablaBPM(parseInt(e.target.value))}
                  className="w-full h-1 accent-amber-500 bg-stone-800 rounded-lg cursor-pointer"
                />
              </div>

              {/* Tabla Volume */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-stone-400">Tabla Volume</span>
                  <span className="text-stone-300 font-mono">{Math.round(tablaVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1.5"
                  step="0.05"
                  value={tablaVolume}
                  onChange={(e) => setTablaVolume(parseFloat(e.target.value))}
                  className="w-full h-1 accent-amber-500 bg-stone-800 rounded-lg cursor-pointer"
                />
              </div>
            </div>

            {/* TANPURA ACCENT CONTROLLER SECTION */}
            <div className="bg-gradient-to-b from-stone-900 to-stone-950 border border-amber-950/20 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex items-center gap-2 border-b border-stone-800 pb-2">
                <Sliders className="w-4 h-4 text-amber-500" />
                <h3 className="text-xs font-semibold text-stone-200 uppercase tracking-wider font-mono">
                  Tanpura Drone Config
                </h3>
              </div>

              {/* Jawari Buzz Adjuster */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-stone-400">Jawari Thread Buzz</span>
                  <span className="text-stone-300 font-mono">{Math.round(jawariBuzz * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="1.5"
                  step="0.05"
                  value={jawariBuzz}
                  onChange={(e) => setJawariBuzz(parseFloat(e.target.value))}
                  className="w-full h-1 accent-amber-500 bg-stone-800 rounded-lg cursor-pointer"
                />
              </div>

              {/* Tanpura Cycle Tempo Speed */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-stone-400">Plucking Speed</span>
                  <span className="text-stone-300 font-mono">{(tanpuraTempo / 1000).toFixed(1)}s</span>
                </div>
                <input
                  type="range"
                  min="500"
                  max="2200"
                  step="100"
                  value={tanpuraTempo}
                  onChange={(e) => setTanpuraTempo(parseInt(e.target.value))}
                  className="w-full h-1 accent-amber-500 bg-stone-800 rounded-lg cursor-pointer"
                />
              </div>

              {/* Tanpura specific Volume slider */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-stone-400">Tanpura Volume</span>
                  <span className="text-stone-300 font-mono">{Math.round(tanpuraVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1.5"
                  step="0.05"
                  value={tanpuraVolume}
                  onChange={(e) => setTanpuraVolume(parseFloat(e.target.value))}
                  className="w-full h-1 accent-amber-500 bg-stone-800 rounded-lg cursor-pointer"
                />
              </div>
            </div>

            {/* TIMBRE & ACOUSTIC MODELS */}
            <div className="bg-stone-900/50 border border-stone-800 rounded-2xl p-5 shadow-sm space-y-4">
              <h3 className="text-xs font-semibold text-stone-200 uppercase tracking-wider font-mono">
                Surmandal Voice Timbre
              </h3>
              
              <div>
                <label className="text-[10px] text-stone-400 block mb-2 font-medium">Timbre Model</label>
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-stone-950 rounded-lg border border-stone-800">
                  <button
                    onClick={() => setSoundTimbre('bronze')}
                    className={`text-[10px] font-bold py-1.5 rounded transition-all ${
                      soundTimbre === 'bronze' 
                        ? 'bg-amber-500 text-stone-950 shadow' 
                        : 'text-stone-400 hover:text-white hover:bg-stone-900'
                    }`}
                  >
                    Bronze
                  </button>
                  <button
                    onClick={() => setSoundTimbre('silk')}
                    className={`text-[10px] font-bold py-1.5 rounded transition-all ${
                      soundTimbre === 'silk' 
                        ? 'bg-amber-500 text-stone-950 shadow' 
                        : 'text-stone-400 hover:text-white hover:bg-stone-900'
                    }`}
                  >
                    Silk
                  </button>
                  <button
                    onClick={() => setSoundTimbre('santoor')}
                    className={`text-[10px] font-bold py-1.5 rounded transition-all ${
                      soundTimbre === 'santoor' 
                        ? 'bg-amber-500 text-stone-950 shadow' 
                        : 'text-stone-400 hover:text-white hover:bg-stone-900'
                    }`}
                  >
                    Mallet
                  </button>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-stone-400">Resonator Decay</span>
                  <span className="text-stone-300 font-mono">{decayTime}s</span>
                </div>
                <input
                  type="range"
                  min="0.8"
                  max="4.5"
                  step="0.1"
                  value={decayTime}
                  onChange={(e) => setDecayTime(parseFloat(e.target.value))}
                  className="w-full h-1 accent-amber-500 bg-stone-800 rounded-lg cursor-pointer"
                />
              </div>
            </div>

            {/* AUTO-STRUM SEQUENCER CONTROLS */}
            <div className="bg-stone-900/50 border border-stone-800 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex items-center gap-2 border-b border-stone-800 pb-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <h3 className="text-xs font-semibold text-stone-200 uppercase tracking-wider font-mono">
                  Zither Auto Strummer
                </h3>
              </div>

              <div>
                <label className="text-xs text-stone-400 block mb-2 font-medium">Strum Sweep Pattern</label>
                <select
                  value={strumPattern}
                  onChange={(e) => setStrumPattern(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-800 text-stone-200 rounded-lg py-1.5 px-3 text-xs outline-none focus:border-amber-500 cursor-pointer"
                >
                  <option value="sweep-up">Up Sweep (Low to High)</option>
                  <option value="sweep-down">Down Sweep (High to Low)</option>
                  <option value="cascade">Cascading Alternations</option>
                  <option value="wave">Oscillating Wave</option>
                  <option value="ambient">Meditative Ambient Cascade</option>
                </select>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-stone-400">Strum Speed Delay</span>
                  <span className="text-stone-300 font-mono">{strumSpeed}ms</span>
                </div>
                <input
                  type="range"
                  min="40"
                  max="350"
                  step="10"
                  value={strumSpeed}
                  onChange={(e) => setStrumSpeed(parseInt(e.target.value))}
                  className="w-full h-1 accent-amber-500 bg-stone-800 rounded-lg cursor-pointer"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={playAutoStrum}
                  className={`flex-grow py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md ${
                    isAutoStrumming 
                      ? 'bg-red-500 text-white hover:bg-red-600' 
                      : 'bg-amber-500 text-stone-950 hover:bg-amber-400'
                  }`}
                >
                  {isAutoStrumming ? (
                    <>
                      <Square className="w-3.5 h-3.5 fill-current" /> Stop Strum
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" /> Sweep Surmandal
                    </>
                  )}
                </button>
              </div>
            </div>

          </div>
        </div>

      </main>

      {/* FOOTER */}
      <footer className="text-center text-stone-600 text-[10px] font-mono mt-auto max-w-7xl mx-auto px-6 pt-10 border-t border-stone-900/80 w-full flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span>© 2026 SvaraMandal & Rhythm Pro classical accompanist ensemble.</span>
        </div>
        <div className="flex gap-4">
          <span className="hover:text-stone-400 cursor-pointer">Physical Buzz & Drum Synthesis v4.0</span>
          <span>•</span>
          <span className="hover:text-stone-400 cursor-pointer">Symphonic Ensemble Mode</span>
        </div>
      </footer>

      {/* STYLE KEYFRAMES FOR PHYSICAL SHAKE AND VIBRATIONS */}
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10% { transform: translateX(-3px) rotate(-0.5deg); }
          20% { transform: translateX(2.5px) rotate(0.4deg); }
          30% { transform: translateX(-2px) rotate(-0.3deg); }
          40% { transform: translateX(1.5px) rotate(0.2deg); }
          50% { transform: translateX(-1px) rotate(-0.1deg); }
          60% { transform: translateX(0.8px) rotate(0.05deg); }
          70% { transform: translateX(-0.5px); }
          80% { transform: translateX(0.3px); }
          90% { transform: translateX(-0.1px); }
        }
        .animate-shake {
          animation: shake 1.2s cubic-bezier(.36,.07,.19,.97) both;
        }
        .scrollbar-thin::-webkit-scrollbar {
          height: 5px;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb {
          background-color: #44403c;
          border-radius: 4px;
        }
        .scrollbar-thin::-webkit-scrollbar-track {
          background: transparent;
        }
      `}</style>
    </div>
  );
}