import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Camera, 
  MapPin, 
  Calendar, 
  Plus, 
  Upload, 
  Image as ImageIcon,
  Compass,
  Heart,
  Grid,
  Cloud,
  CloudLightning,
  Trash2,
  FileImage
} from 'lucide-react';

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

// Firebase Storage Modular SDK
import {
  getStorage,
  ref as storageRef,
  uploadBytes,
  getDownloadURL,
  deleteObject
} from 'firebase/storage';
import AdminNavbar from './AdminNavbar';

// Initial fallback showcase imagery if Database is empty
const INITIAL_PINS = [
  {
    id: 'initial-1',
    title: 'Serene Alpine Reflection',
    url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=85',
    date: '2026-03-15',
    location: 'Dolomites, Italy',
    description: 'A crisp morning reflection of high jagged mountain peaks cast perfectly onto the crystal-clear emerald waters of a hidden alpine lagoon.',
    isStatic: true
  },
  {
    id: 'initial-2',
    title: 'Wild Red Fox Spring Field',
    url: 'https://images.unsplash.com/photo-1470240731273-7821a6eeb6bd?auto=format&fit=crop&w=800&q=85',
    date: '2026-05-15',
    location: 'Yukon, Canada',
    description: 'An extraordinary moment capturing a wild red fox curiously pausing in a field of wild spring flowers against a dark forest canvas.',
    isStatic: true
  },
  {
    id: 'initial-3',
    title: 'Misty Redwood Cathedrals',
    url: 'https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=800&q=85',
    date: '2026-04-10',
    location: 'California, USA',
    description: 'Towering redwood giants emerging from the morning coastal fog, casting long architectural shadows onto the fern-covered forest floor.',
    isStatic: true
  }
];

// Firebase Configuration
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
const db = getDatabase(app); // Initialized Realtime Database directly without auth
const storage = getStorage(app); // Initialized Firebase Storage directly without auth
const appId = typeof __app_id !== 'undefined' ? __app_id : 'vista-studio';

// Sanitize appId for Realtime Database keys (remove forbidden characters: ., #, $, [, ])
const sanitizedAppId = appId.replace(/[.#$[\]]/g, '_');

// Generates an elegant, fully in-memory temporary session ID (completely bypasses localStorage)
const generateSessionUserId = () => {
  return 'session_user_' + Math.random().toString(36).substring(2, 11);
};

// Elegant Consolidated Navbar
function Navbar({ onUploadClick, isConnected }) {
  return (
    <>
    <AdminNavbar/>


        {/* Sync Status & Action Controls */}
        <div className="flex items-center gap-4, mt-5 ml-10">
          
         

          <button 
            onClick={onUploadClick}
            disabled={!isConnected}
            className="sm:flex items-center gap-2 px-4 py-2 rounded-full bg-zinc-950 text-white text-xs font-semibold tracking-wider uppercase shadow-sm hover:bg-zinc-800 disabled:bg-zinc-300 disabled:cursor-not-allowed transition-all duration-300"
          >
            <Upload size={13} />
            <span>Upload Pin</span>
          </button>
        </div>
    </>
  );
}

export default function App() {
  const [pins, setPins] = useState([]);
  const [localUserId] = useState(() => generateSessionUserId());
  const [isConnected, setIsConnected] = useState(false);
  
  const [activePinIndex, setActivePinIndex] = useState(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const touchStartX = useRef(null);

  // Upload Form States
  const [newTitle, setNewTitle] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [newImageFile, setNewImageFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgressText, setUploadProgressText] = useState('');

  // Real-time Database Subscription (Connects immediately on component mount)
  useEffect(() => {
    // Set up Realtime Database reference path with sanitized App ID
    const rtdbRef = dbRef(db, `gallery`);

    // Listen to changes in real-time
    const unsubscribe = onValue(rtdbRef, 
      (snapshot) => {
        setIsConnected(true);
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
        setIsConnected(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (activePinIndex === null) return;
      if (e.key === 'Escape') setActivePinIndex(null);
      if (e.key === 'ArrowRight') handleNextPin();
      if (e.key === 'ArrowLeft') handlePrevPin();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activePinIndex, pins]);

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

  // Local File Upload processing to Base64 (for UI preview only, actual File object stored in state)
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file) => {
    setNewImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
      setNewImageUrl('');
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      processFile(file);
    }
  };

  // Submit and upload Pin to Realtime Database & Firebase Storage
  const handleCreatePin = async (e) => {
    e.preventDefault();
    setIsUploading(true);

    let imageSource = 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=800&q=80';
    let storagePath = null;

    try {
      // 1. If we have a local raw file, upload it directly to Firebase Storage first!
      if (newImageFile) {
        setUploadProgressText('Uploading asset to cloud...');
        const uniqueFileName = `${Date.now()}_${newImageFile.name.replace(/[^a-zA-Z0-9.]/g, '_')}`;
        const fileRef = storageRef(storage, `gallery/${uniqueFileName}`);
        
        // Upload bytes to bucket
        const uploadResult = await uploadBytes(fileRef, newImageFile);
        // Extract permanent accessible Download URL
        imageSource = await getDownloadURL(uploadResult.ref);
        storagePath = fileRef.fullPath; // Store path reference for later cleanup
      } else if (newImageUrl) {
        imageSource = newImageUrl;
      }

      setUploadProgressText('Publishing inspiration data...');

      const newPin = {
        title: newTitle.trim() || 'Untitled Capture',
        url: imageSource,
        date: newDate || new Date().toISOString().split('T')[0],
        location: newLocation.trim() || 'Unknown Location',
        description: newDescription.trim() || 'No description provided.',
        ownerId: localUserId, // Track session ownership strictly in memory
        createdAt: new Date().toISOString()
      };

      // Store storage path metadata so we can delete the file from the bucket later
      if (storagePath) {
        newPin.storagePath = storagePath;
      }

      // 2. Push metadata record into Realtime Database
      const rtdbRefPath = dbRef(db, `gallery`);
      await push(rtdbRefPath, newPin);
      
      resetUploadForm();
      setIsUploadOpen(false);
    } catch (err) {
      console.error("Error creating Realtime Database record or uploading to Storage:", err);
    } finally {
      setIsUploading(false);
      setUploadProgressText('');
    }
  };

  // Delete dynamic custom pin from Realtime Database and Firebase Storage
  const handleDeletePin = async (pinId, event) => {
    if (event) event.stopPropagation();

    try {
      // Find the target pin metadata object
      const pinToDelete = pins.find(p => p.id === pinId);
      
      // 1. If the pin has a stored file inside Firebase Storage, delete it first
      if (pinToDelete && pinToDelete.storagePath) {
        const fileRef = storageRef(storage, pinToDelete.storagePath);
        await deleteObject(fileRef).catch(err => {
          console.warn("Storage object may already have been deleted or doesn't exist:", err);
        });
      }

      // 2. Remove the metadata node reference from Realtime Database
      const pinRefPath = dbRef(db, `gallery/${pinId}`);
      await remove(pinRefPath);
      
      // Close lightbox detail frame if the currently deleted pin is currently opened
      if (activePinIndex !== null && pins[activePinIndex]?.id === pinId) {
        setActivePinIndex(null);
      }
    } catch (err) {
      console.error("Error deleting Realtime Database document/storage object:", err);
    }
  };

  const resetUploadForm = () => {
    setNewTitle('');
    setNewLocation('');
    setNewDescription('');
    setNewDate(new Date().toISOString().split('T')[0]);
    setNewImageUrl('');
    setImagePreview('');
    setNewImageFile(null);
  };

  const activePin = activePinIndex !== null ? pins[activePinIndex] : null;

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 font-sans antialiased pb-24 transition-colors duration-350">
      
      {/* Elegant Minimal Header */}
      <Navbar 
        onUploadClick={() => setIsUploadOpen(true)} 
        isConnected={isConnected} 
      />

      {/* Main Board Section */}
      <main className="max-w-[1600px] mx-auto px-6 sm:px-8 md:px-12 pt-5">
        
        {/* Board stats / Intro heading */}
        <div className="mb-10 text-center sm:text-left flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[10px] text-zinc-400 uppercase tracking-[0.3em] font-bold mb-1">Inspirational Canvas</p>
            <h2 className="text-2xl font-light text-zinc-900 tracking-tight">Your Curated Collection</h2>
          </div>
          <p className="text-xs text-zinc-400 italic">
            Showing {pins.length} gorgeous live entries
          </p>
        </div>

        {pins.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center bg-white rounded-3xl border border-dashed border-zinc-200 px-6">
            <div className="w-16 h-16 rounded-full bg-zinc-50 flex items-center justify-center mb-4">
              <ImageIcon className="text-zinc-300 w-8 h-8" />
            </div>
            <h3 className="text-zinc-800 font-bold text-sm mb-1">Your board is currently empty</h3>
            <p className="text-zinc-400 text-xs max-w-xs mb-6">Create and upload custom beautiful high-resolution image pins to personalize your studio wall.</p>
            <button 
              onClick={() => setIsUploadOpen(true)}
              disabled={!isConnected}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-zinc-950 text-white text-xs font-semibold tracking-wider uppercase hover:bg-zinc-800 transition disabled:bg-zinc-300"
            >
              <Plus size={14} />
              <span>Create First Pin</span>
            </button>
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-6 space-y-6 [column-fill:_balance]">
            {pins.map((pin, index) => {
              const isOwner = pin.ownerId === localUserId;
              return (
                <article
                  key={pin.id || index}
                  onClick={() => setActivePinIndex(index)}
                  className="break-inside-avoid inline-block w-full bg-white rounded-3xl overflow-hidden group cursor-pointer transition-all duration-300 relative border border-zinc-100 hover:border-zinc-200/80 hover:shadow-xl mb-6"
                >
                  {/* Pin Image Container */}
                  <div className="relative overflow-hidden bg-zinc-50">
                    <img
                      src={pin.url}
                      alt={pin.title}
                      loading="lazy"
                      className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-[1.025]"
                    />

                    {/* Soft overlay on hover */}
                    <div className="absolute inset-0 bg-black/[0.02] opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

                    {/* Owner deletion option */}
                    {/* {isOwner && ( */}
                      <button
                        onClick={(e) => handleDeletePin(pin.id, e)}
                        className="absolute bottom-3 right-3 p-2 rounded-full bg-white/90 backdrop-blur hover:bg-red-50 hover:text-red-600 text-zinc-500 shadow-sm border border-zinc-100 transition z-10 opacity-0 group-hover:opacity-100"
                        title="Delete Pin"
                      >
                        <Trash2 size={13} />
                      </button>
                    {/* )} */}
                  </div>

                  {/* Minimalist Pin Title Strip below image */}
                  <div className="py-4 px-4">
                    <h3 className="font-bold text-zinc-800 text-xs leading-snug line-clamp-1 group-hover:text-zinc-500 transition">
                      {pin.title}
                    </h3>
                    <div className="flex items-center justify-between mt-1.5">
                      <span className="text-[10px] text-zinc-400 flex items-center gap-1">
                        <MapPin size={9} />
                        {pin.location}
                      </span>
                    </div>
                  </div>

                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Floating Action Button (FAB) for Mobile Viewports */}
      <button 
        onClick={() => setIsUploadOpen(true)}
        disabled={!isConnected}
        className="sm:hidden fixed bottom-6 right-6 p-4 rounded-full bg-zinc-950 text-white shadow-lg active:scale-95 transition-transform duration-100 z-40 flex items-center justify-center disabled:bg-zinc-300"
        aria-label="Upload New Pin"
      >
        <Plus size={24} />
      </button>

      {/* Upload Pin Modal */}
      {isUploadOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/70 backdrop-blur-md"
          onClick={() => setIsUploadOpen(false)}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl w-full max-w-2xl max-h-[92vh] mx-4 overflow-hidden flex flex-col shadow-2xl relative border border-zinc-100 animate-scale-up"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-zinc-950 tracking-wider uppercase">Create Elegant Pin</h3>
                <p className="text-[10px] text-zinc-400">Add beautiful visual inspirations to the live gallery</p>
              </div>
              <button 
                onClick={() => setIsUploadOpen(false)}
                className="p-1.5 hover:bg-zinc-100 rounded-full text-zinc-400 hover:text-zinc-700 transition"
              >
                <X size={18} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleCreatePin} className="flex-1 overflow-y-auto p-6 space-y-6">
              
              {/* Image Input Selection Block */}
              <div className="space-y-2">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400">Pin Image</label>
                
                {imagePreview ? (
                  <div className="relative rounded-2xl overflow-hidden bg-zinc-50 border border-zinc-100 max-h-64 flex items-center justify-center">
                    <img src={imagePreview} alt="Preview" className="max-h-64 object-contain w-full" />
                    <button
                      type="button"
                      disabled={isUploading}
                      onClick={() => { setImagePreview(''); setNewImageFile(null); }}
                      className="absolute top-3 right-3 p-1.5 bg-black/60 hover:bg-black/80 rounded-full text-white transition shadow-md disabled:bg-zinc-400"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    {/* Drag-n-drop File Upload */}
                    <div 
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      className={`md:col-span-3 border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition ${
                        isDragging ? 'border-zinc-950 bg-zinc-50/55' : 'border-zinc-200 hover:border-zinc-400'
                      }`}
                      onClick={() => !isUploading && document.getElementById('file-upload').click()}
                    >
                      <Upload className="text-zinc-400 mb-2 w-6 h-6" />
                      <span className="text-xs font-bold text-zinc-800 mb-0.5">Drag & Drop Image</span>
                      <span className="text-[10px] text-zinc-400">or click to browse local files</span>
                      <input 
                        type="file" 
                        id="file-upload" 
                        accept="image/*" 
                        className="hidden" 
                        disabled={isUploading}
                        onChange={handleFileChange} 
                      />
                    </div>

                    {/* Divider for alternatives */}
                    <div className="flex md:flex-col items-center justify-center text-[10px] text-zinc-400 uppercase tracking-widest font-bold">
                      <span className="bg-white px-2">or</span>
                    </div>

                    {/* Image URL fallback */}
                    <div className="md:col-span-1 md:grow flex flex-col justify-center space-y-2">
                      <span className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider block">External URL</span>
                      <input 
                        type="url" 
                        placeholder="Paste image link..."
                        value={newImageUrl}
                        disabled={isUploading}
                        onChange={(e) => {
                          setNewImageUrl(e.target.value);
                          setImagePreview(e.target.value);
                        }}
                        className="w-full text-xs px-3 py-2 border border-zinc-200 rounded-xl focus:outline-none focus:border-zinc-400 disabled:bg-zinc-100"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* General Metadata Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400">Pin Title</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Serene Forest Retreat" 
                    value={newTitle}
                    disabled={isUploading}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full text-xs px-3.5 py-2.5 border border-zinc-200 rounded-xl focus:outline-none focus:border-zinc-950 bg-zinc-50/30 disabled:opacity-60"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400">Location</label>
                  <div className="relative">
                    <MapPin size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
                    <input 
                      type="text" 
                      placeholder="e.g. Vancouver, Canada" 
                      value={newLocation}
                      disabled={isUploading}
                      onChange={(e) => setNewLocation(e.target.value)}
                      className="w-full text-xs pl-9 pr-3.5 py-2.5 border border-zinc-200 rounded-xl focus:outline-none focus:border-zinc-950 bg-zinc-50/30 disabled:opacity-60"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400">Date Logged</label>
                  <div className="relative">
                    <Calendar size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
                    <input 
                      type="date" 
                      value={newDate}
                      disabled={isUploading}
                      onChange={(e) => setNewDate(e.target.value)}
                      className="w-full text-xs pl-9 pr-3.5 py-2.5 border border-zinc-200 rounded-xl focus:outline-none focus:border-zinc-950 bg-zinc-50/30 text-zinc-700 disabled:opacity-60"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400">Description</label>
                <textarea 
                  rows={3}
                  placeholder="Capture the story, details, and atmosphere behind this shot..." 
                  value={newDescription}
                  disabled={isUploading}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 border border-zinc-200 rounded-xl focus:outline-none focus:border-zinc-950 bg-zinc-50/30 resize-none disabled:opacity-60"
                />
              </div>

            </form>

            {/* Footer buttons */}
            <div className="px-6 py-4 border-t border-zinc-100 bg-zinc-50/80 flex items-center justify-between gap-3">
              <span className="text-[10px] text-zinc-500 italic font-medium">
                {uploadProgressText}
              </span>
              <div className="flex items-center gap-3">
                <button 
                  type="button"
                  disabled={isUploading}
                  onClick={() => setIsUploadOpen(false)}
                  className="px-4 py-2 rounded-full text-zinc-500 hover:text-zinc-800 text-xs font-semibold uppercase tracking-wider transition disabled:opacity-30"
                >
                  Cancel
                </button>
                <button 
                  type="button"
                  disabled={isUploading}
                  onClick={handleCreatePin}
                  className="px-5 py-2.5 rounded-full bg-zinc-950 text-white text-xs font-semibold tracking-wider uppercase shadow-sm hover:bg-zinc-850 transition disabled:bg-zinc-400"
                >
                  {isUploading ? 'Working...' : 'Publish Pin'}
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Lightbox / Details Modal */}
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
              className="absolute top-4 left-4 p-2.5 bg-white/90 backdrop-blur hover:bg-zinc-100 rounded-full transition z-30 shadow border border-zinc-100 text-zinc-700"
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

            {/* Information Column */}
            <div className="w-full md:w-1/2 p-6 md:p-8 overflow-y-auto flex flex-col justify-between max-h-[45vh] md:max-h-[92vh] bg-white">
              <div className="pt-6">
                
                {/* Category & Date */}
                <div className="flex items-center justify-between text-[10px] text-zinc-400 uppercase tracking-widest font-semibold mb-4">
                  <span className="flex items-center gap-1">
                    <Calendar size={11} /> {activePin.date}
                  </span>
                  
                  {/* Delete Option directly inside Lightbox info panel if user owns it */}
                  {/* {activePin.ownerId === localUserId && ( */}
                    <button
                      onClick={(e) => handleDeletePin(activePin.id, e)}
                      className="flex items-center gap-1 text-red-500 hover:text-red-700 transition font-bold tracking-widest uppercase text-[9px]"
                      title="Permanently remove pin"
                    >
                      <Trash2 size={11} />
                      <span>Remove Pin</span>
                    </button>
                  {/* )} */}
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
                  <div className="grid grid-cols-1 gap-2 text-xs">
                    <div className="flex items-center gap-1.5 text-zinc-700">
                      <MapPin size={12} className="text-zinc-400" />
                      <span className="truncate">{activePin.location}</span>
                    </div>
                  </div>
                </div>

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