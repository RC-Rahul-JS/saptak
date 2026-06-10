import React, { useState, useEffect } from "react";
import {
  Music,
  Plus,
  Trash2,
  Pencil,
  CheckCircle2,
  AlertTriangle,
  X,
  Layers,
  Upload,
  Link2,
  Image as ImageIcon,
  ChevronRight
} from "lucide-react";

import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getDatabase,
  ref,
  push,
  set,
  onValue,
  remove
} from "firebase/database";
import {
  getStorage,
  ref as storageRef,
  uploadBytes,
  getDownloadURL
} from "firebase/storage";

import AdminNavbar from "./AdminNavbar";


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
const storage = getStorage(app);

const COLOR_PRESETS = [
  { id: "purple", label: "Neon Amethyst", value: "from-indigo-600 via-purple-600 to-pink-600", accent: "text-purple-600", bg: "bg-purple-50", border: "border-purple-200" },
  { id: "rose", label: "Sunset Rose", value: "from-rose-500 via-pink-600 to-orange-500", accent: "text-rose-600", bg: "bg-rose-50", border: "border-rose-200" },
  { id: "ocean", label: "Cyan Breeze", value: "from-cyan-500 via-blue-600 to-indigo-600", accent: "text-cyan-600", bg: "bg-cyan-50", border: "border-cyan-200" },
  { id: "mint", label: "Emerald Mint", value: "from-emerald-500 via-teal-600 to-cyan-600", accent: "text-emerald-600", bg: "bg-emerald-50", border: "border-emerald-200" },
  { id: "gold", label: "Volcanic Amber", value: "from-amber-500 via-red-600 to-yellow-500", accent: "text-amber-600", bg: "bg-amber-50", border: "border-amber-200" }
];

const PRESET_IMAGES = [
  { id: "piano", label: "Elegant Grand Piano", url: "https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?q=80&w=800&auto=format&fit=crop" },
  { id: "guitar", label: "Vintage Electric Guitar", url: "https://images.unsplash.com/photo-1510915361894-db8b60106cb1?q=80&w=800&auto=format&fit=crop" },
  { id: "studio", label: "Pro Mixing Studio", url: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?q=80&w=800&auto=format&fit=crop" },
  { id: "drums", label: "Rock Drums Session", url: "https://images.unsplash.com/photo-1519892300165-cb5542fb47c7?q=80&w=800&auto=format&fit=crop" },
  { id: "deck", label: "Live DJ Controllers", url: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=800&auto=format&fit=crop" }
];

export default function App() {
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState("");
  const [courses, setCourses] = useState([]);
  const [activeTab, setActiveTab] = useState("create"); // "create" | "explore"
  const [selectedColor, setSelectedColor] = useState(COLOR_PRESETS[0]);
  const [editingKey, setEditingKey] = useState(null); 
  
  // Local File and image selection states
  const [imageTab, setImageTab] = useState("preset"); // "preset" | "upload" | "url"
  const [customUrlInput, setCustomUrlInput] = useState("");
  const [selectedFile, setSelectedFile] = useState(null); // Tracks raw File object for storage upload

  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success" // "success" | "error" | "info"
  });

  const [formData, setFormData] = useState({
    title: "",
    instructor: "",
    description: "",
    image: PRESET_IMAGES[0].url // Default Preset Image
  });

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

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast(prev => ({ ...prev, show: false }));
    }, 4000);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleDelete = async (dbKey) => {
    try {
      await remove(ref(db, `courses/${dbKey}`));
      showToast("Course removed from database!", "info");
      if (editingKey === dbKey) {
        cancelEdit();
      }
    } catch (error) {
      showToast("Could not delete course from database", "error");
    }
  };

  const handleStartEdit = (course) => {
    setEditingKey(course.dbKey);
    setFormData({
      title: course.title,
      instructor: course.instructor,
      description: course.description,
      image: course.image || PRESET_IMAGES[0].url,
    });
    
    const foundColor = COLOR_PRESETS.find(c => c.value === course.color) || COLOR_PRESETS[0];
    setSelectedColor(foundColor);
    setSelectedFile(null); // Clear previous selection
    
    const isPreset = PRESET_IMAGES.some(img => img.url === course.image);
    if (!isPreset && course.image) {
      if (course.image.includes("firebasestorage.googleapis.com")) {
        setImageTab("upload");
      } else {
        setImageTab("url");
        setCustomUrlInput(course.image);
      }
    } else {
      setImageTab("preset");
    }

    setActiveTab("create");
    showToast("Loaded course details into workspace", "info");
  };

  const cancelEdit = () => {
    setEditingKey(null);
    setFormData({
      title: "",
      instructor: "",
      description: "",
      image: PRESET_IMAGES[0].url,
    });
    setCustomUrlInput("");
    setSelectedFile(null);
    setImageTab("preset");
    showToast("Editor cleared", "info");
  };

  const handleImageSelected = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Store raw file in local state to upload on form submit
    setSelectedFile(file);

    // Read file locally purely for immediate preview card rendering
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData(prev => ({ ...prev, image: reader.result }));
      showToast("Local photo prepared for upload!", "info");
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.title.trim() ||
      !formData.instructor.trim() ||
      !formData.description.trim()
    ) {
      showToast("Please fill in all required fields", "error");
      return;
    }

    try {
      setLoading(true);
      let finalImageUrl = formData.image;

      // Upload file to storage if a local upload has been staged
      if (imageTab === "upload" && selectedFile) {
        setUploadProgress("Uploading cover image...");
        const path = `course_covers/${Date.now()}_${selectedFile.name}`;
        const fileRef = storageRef(storage, path);
        
        const uploadResult = await uploadBytes(fileRef, selectedFile);
        finalImageUrl = await getDownloadURL(uploadResult.ref);
        setUploadProgress("");
        showToast("Cover photo uploaded to Storage successfully!", "success");
      }

      if (editingKey) {
        const finalData = {
          id: courses.find(c => c.dbKey === editingKey)?.id || Date.now(),
          dbKey: editingKey,
          title: formData.title,
          instructor: formData.instructor,
          color: selectedColor.value,
          image: finalImageUrl,
          description: formData.description,
          updatedAt: new Date().toISOString(),
        };

        await set(ref(db, `courses/${editingKey}`), finalData);
        showToast("Course revised and synchronized live!");
        setEditingKey(null);
      } else {
        const courseRef = push(ref(db, "courses"));

        const finalData = {
          id: Date.now(),
          dbKey: courseRef.key,
          title: formData.title,
          instructor: formData.instructor,
          color: selectedColor.value,
          image: finalImageUrl,
          description: formData.description,
          updatedAt: new Date().toISOString(),
        };

        await set(courseRef, finalData);
        showToast("New Masterclass published live to directory!");
      }

      // Reset Form State
      setFormData({
        title: "",
        instructor: "",
        description: "",
        image: PRESET_IMAGES[0].url,
      });
      setCustomUrlInput("");
      setSelectedFile(null);
      setImageTab("preset");

    } catch (error) {
      console.error(error);
      showToast("Sync failed: " + error.message, "error");
    } finally {
      setLoading(false);
      setUploadProgress("");
    }
  };

  return (
    <>
      <AdminNavbar />
      
      {/* Redesigned to Light Theme background palette */}
      <div className="min-h-screen bg-slate-50 text-zinc-800 font-sans selection:bg-indigo-100 selection:text-indigo-900">
        
        {/* Toast Banner formatted for light mode */}
        {toast.show && (
          <div className="fixed top-6 right-6 z-50 flex items-center gap-3 bg-white border border-zinc-200 px-5 py-4 rounded-2xl shadow-xl animate-in slide-in-from-top-4 duration-300 backdrop-blur-xl">
            {toast.type === "success" && <CheckCircle2 className="text-emerald-500 w-5 h-5" />}
            {toast.type === "error" && <AlertTriangle className="text-red-500 w-5 h-5" />}
            {toast.type === "info" && <Music className="text-indigo-500 w-5 h-5" />}
            <div className="text-sm font-semibold text-zinc-900">{toast.message}</div>
            <button onClick={() => setToast(prev => ({ ...prev, show: false }))} className="text-zinc-400 hover:text-zinc-600 ml-2">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Workspace Sub Header Panels in Light Mode */}
        <header className="border-b border-zinc-200 bg-white/60 backdrop-blur-md sticky top-[73px] z-40">
          <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            
            <div className="flex items-center gap-2">
              <span className="text-sm text-zinc-400 font-medium">Dashboard</span>
              <ChevronRight className="w-4 h-4 text-zinc-300" />
              <span className="text-sm text-zinc-700 font-semibold">{activeTab === "create" ? "Creator Panel" : "Active Feed"}</span>
            </div>

            <div className="flex bg-zinc-100/80 p-1.5 rounded-xl border border-zinc-200">
              <button
                onClick={() => setActiveTab("create")}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-all duration-200 flex items-center gap-2 ${
                  activeTab === "create"
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/15"
                    : "text-zinc-500 hover:text-zinc-900"
                }`}
              >
                <Plus className="w-3.5 h-3.5" />
                {editingKey ? "Active Editor Mode" : "Course Creator Workspace"}
              </button>
              <button
                onClick={() => setActiveTab("explore")}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-all duration-200 flex items-center gap-2 ${
                  activeTab === "explore"
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/15"
                    : "text-zinc-500 hover:text-zinc-900"
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                Active Feed Explorer
                {courses.length > 0 && (
                  <span className="ml-1 px-2 py-0.5 bg-zinc-200/80 text-indigo-700 rounded-full text-[10px] font-extrabold border border-zinc-300/60">
                    {courses.length}
                  </span>
                )}
              </button>
            </div>
          </div>
        </header>

        {}
        {/* Main Workspace Layout */}
        <main className="max-w-7xl mx-auto px-6 py-8">
          {activeTab === "create" ? (
            <div className="grid lg:grid-cols-12 gap-8 items-start">
              
              {/* Left Column: Form Input Block */}
              <div className="lg:col-span-7 bg-white border border-zinc-200 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
                
                {editingKey && (
                  <div className="p-4 bg-amber-50 border border-amber-200 text-amber-800 rounded-2xl text-sm flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Pencil className="w-4 h-4 text-amber-600 animate-pulse" />
                      <span>Currently Editing: <strong className="text-zinc-900">{formData.title || "Untitled Masterclass"}</strong></span>
                    </div>
                    <button
                      type="button"
                      onClick={cancelEdit}
                      className="text-xs bg-amber-100 hover:bg-amber-200 text-amber-900 px-3 py-1.5 rounded-lg font-bold transition"
                    >
                      Reset Workspace
                    </button>
                  </div>
                )}

                <div>
                  <h2 className="text-2xl font-extrabold text-zinc-900 flex items-center gap-2">
                    {editingKey ? "Update Published Course" : "Launch Premium Music Course"}
                  </h2>
                  <p className="text-zinc-500 text-xs mt-1 leading-relaxed">
                    Configure structural content, design your card headers using uploaded cover artwork, and publish directly to Firebase Realtime Database.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  
                  {/* Basic Credentials in Light Theme Inputs */}
                  <div className="grid md:grid-cols-2 gap-5">
                    <div>
                      <label className="text-zinc-500 text-xs font-semibold uppercase tracking-wider block mb-2">
                        Course Title
                      </label>
                      <input
                        type="text"
                        name="title"
                        placeholder="e.g. Cinematic Piano Masterclass"
                        value={formData.title}
                        onChange={handleChange}
                        className="w-full bg-zinc-50 hover:bg-zinc-100 focus:bg-white border border-zinc-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400"
                        required
                      />
                    </div>

                    <div>
                      <label className="text-zinc-500 text-xs font-semibold uppercase tracking-wider block mb-2">
                        Lead Instructor
                      </label>
                      <input
                        type="text"
                        name="instructor"
                        placeholder="e.g. Professor Clara Oswald"
                        value={formData.instructor}
                        onChange={handleChange}
                        className="w-full bg-zinc-50 hover:bg-zinc-100 focus:bg-white border border-zinc-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400"
                        required
                      />
                    </div>
                  </div>

                  {/* Theme Palette Selection */}
                  <div>
                    <label className="text-zinc-500 text-xs font-semibold uppercase tracking-wider block mb-3">
                      Visual Palette Accents
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                      {COLOR_PRESETS.map((color) => {
                        const isSelected = selectedColor.id === color.id;
                        return (
                          <button
                            type="button"
                            key={color.id}
                            onClick={() => setSelectedColor(color)}
                            className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-2 transition duration-200 ${
                              isSelected 
                                ? "bg-zinc-50 border-zinc-400 text-zinc-900" 
                                : "bg-white border-zinc-200 text-zinc-500 hover:border-zinc-300"
                            }`}
                          >
                            <span className={`w-5 h-5 rounded-full bg-gradient-to-r ${color.value} shadow-sm`} />
                            <span className="text-[10px] font-bold truncate w-full text-center">{color.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Cover Artwork Studio with Storage Upload Rules */}
                  <div className="p-5 bg-zinc-50 border border-zinc-200 rounded-2xl space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <ImageIcon className="w-4 h-4 text-indigo-500" />
                        <span className="text-xs font-bold uppercase tracking-wider text-zinc-700">Cover Artwork Studio</span>
                      </div>
                      <span className="text-[10px] text-zinc-400 font-semibold">Firebase Storage enabled</span>
                    </div>

                    {/* Selector Options */}
                    <div className="flex border-b border-zinc-200 gap-1">
                      <button
                        type="button"
                        onClick={() => setImageTab("preset")}
                        className={`px-3 py-2 text-xs font-bold border-b-2 transition-all ${
                          imageTab === "preset" ? "border-indigo-600 text-indigo-600" : "border-transparent text-zinc-400 hover:text-zinc-600"
                        }`}
                      >
                        Presets
                      </button>
                      <button
                        type="button"
                        onClick={() => setImageTab("upload")}
                        className={`px-3 py-2 text-xs font-bold border-b-2 transition-all ${
                          imageTab === "upload" ? "border-indigo-600 text-indigo-600" : "border-transparent text-zinc-400 hover:text-zinc-600"
                        }`}
                      >
                        Upload Local
                      </button>
                      <button
                        type="button"
                        onClick={() => setImageTab("url")}
                        className={`px-3 py-2 text-xs font-bold border-b-2 transition-all ${
                          imageTab === "url" ? "border-indigo-600 text-indigo-600" : "border-transparent text-zinc-400 hover:text-zinc-600"
                        }`}
                      >
                        Custom URL
                      </button>
                    </div>

                    {/* Image Selector Dynamic Interfaces */}
                    {imageTab === "preset" && (
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                          {PRESET_IMAGES.map((img) => {
                            const isChosen = formData.image === img.url;
                            return (
                              <button
                                type="button"
                                key={img.id}
                                onClick={() => {
                                  setSelectedFile(null);
                                  setFormData(prev => ({ ...prev, image: img.url }));
                                }}
                                className={`group relative rounded-xl overflow-hidden aspect-video border transition ${
                                  isChosen ? "border-indigo-500 ring-2 ring-indigo-500/20" : "border-zinc-200 hover:border-zinc-300"
                                }`}
                              >
                                <img
                                  src={img.url}
                                  alt={img.label}
                                  className="w-full h-full object-cover transition duration-300 group-hover:scale-105"
                                  onError={(e) => {
                                    e.target.src = "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=800";
                                  }}
                                />
                                <div className="absolute inset-0 bg-white/80 flex items-end justify-center p-1 opacity-0 group-hover:opacity-100 transition duration-200">
                                  <span className="text-[8px] text-zinc-900 font-bold truncate w-full text-center">{img.label}</span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {imageTab === "upload" && (
                      <div className="space-y-3">
                        <p className="text-[10px] text-zinc-500 leading-normal font-medium">
                          Select a cover image file. When publishing, the photo will be loaded securely to the **Firebase Cloud Storage bucket** rather than inside the Realtime Database.
                        </p>
                        <div className="flex items-center justify-center w-full">
                          <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-zinc-200 border-dashed rounded-xl cursor-pointer bg-white hover:bg-zinc-50 hover:border-zinc-300 transition">
                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                              <Upload className="w-8 h-8 text-zinc-400 mb-2" />
                              <p className="text-xs text-zinc-600 font-bold mb-1">
                                {selectedFile ? `Selected: ${selectedFile.name}` : "Click to select custom cover"}
                              </p>
                              <p className="text-[9px] text-zinc-400">Supports PNG, JPG, JPEG, WEBP</p>
                            </div>
                            <input
                              type="file"
                              className="hidden"
                              accept="image/*"
                              onChange={handleImageSelected}
                            />
                          </label>
                        </div>
                      </div>
                    )}

                    {imageTab === "url" && (
                      <div className="space-y-3">
                        <label className="text-zinc-500 text-[10px] block font-semibold uppercase tracking-wider">
                          Absolute Image URL
                        </label>
                        <div className="relative">
                          <Link2 className="absolute left-3 top-3.5 w-4 h-4 text-zinc-400" />
                          <input
                            type="url"
                            placeholder="e.g. https://images.unsplash.com/your-custom-image-path..."
                            value={customUrlInput}
                            onChange={(e) => {
                              setSelectedFile(null);
                              setCustomUrlInput(e.target.value);
                              setFormData(prev => ({ ...prev, image: e.target.value }));
                            }}
                            className="w-full bg-white border border-zinc-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl pl-10 pr-4 py-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Brief Syllabus Description */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-zinc-500 text-xs font-semibold block uppercase tracking-wider">Brief Curriculum Summary</label>
                      <span className="text-[10px] text-zinc-400 font-semibold">Live updating fallback</span>
                    </div>
                    <textarea
                      rows="4"
                      name="description"
                      placeholder="Enter a fully detailed course syllabus summary..."
                      value={formData.description}
                      onChange={handleChange}
                      className="w-full bg-zinc-50 hover:bg-zinc-100 focus:bg-white border border-zinc-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-2xl px-4 py-3 text-sm text-zinc-900 outline-none resize-none transition placeholder:text-zinc-400"
                      required
                    />
                  </div>

                  {/* Submit Block */}
                  <div className="flex gap-4">
                    {editingKey && (
                      <button
                        type="button"
                        onClick={cancelEdit}
                        className="flex-1 py-4 rounded-2xl border border-zinc-200 hover:border-zinc-300 bg-white text-zinc-500 hover:text-zinc-800 font-bold transition duration-150 text-sm"
                      >
                        Cancel Revisions
                      </button>
                    )}
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex-[2] py-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-750 active:scale-[0.99] transition duration-150 text-white font-bold flex items-center justify-center gap-2 shadow-md shadow-indigo-600/10 disabled:opacity-50 disabled:pointer-events-none text-sm"
                    >
                      {loading ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          <span>{uploadProgress || "Publishing Masterclass Sync..."}</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-5 h-5" />
                          {editingKey ? "Save Revisions Live" : "Publish Music Class"}
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>

              {}
              {/* Right Column: Live Sticky Card Preview */}
              <div className="lg:col-span-5 lg:sticky lg:top-40 space-y-5">
                
                <div className="flex items-center justify-between px-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-2 w-2 relative">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                    </span>
                    <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest font-mono">
                      Dynamic Cover Preview
                    </span>
                  </div>
                  <span className="text-[10px] text-zinc-500 bg-white border border-zinc-200 px-3 py-0.5 rounded-full font-medium shadow-sm">
                    Keystroke reactive
                  </span>
                </div>

                {/* Dynamic Card Container in Light theme */}
                <div className="group relative rounded-3xl overflow-hidden bg-white border border-zinc-200 shadow-lg transition duration-300 hover:-translate-y-1">
                  
                  {/* Card Header Background Image */}
                  <div className="h-44 bg-zinc-100 relative overflow-hidden">
                    <img
                      src={formData.image}
                      alt={formData.title}
                      className="w-full h-full object-cover transition duration-500 group-hover:scale-105"
                      onError={(e) => {
                        e.target.src = "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=800";
                      }}
                    />
                    
                    {/* Dark gradient overlay on photo to protect white text legibility */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/35" />

                    <div className="absolute bottom-4 left-4 z-10">
                      <p className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">
                        {formData.instructor || "Lead Maestro Instructor"}
                      </p>
                    </div>
                  </div>

                  <div className="p-6 space-y-4">
                    <div>
                      <h3 className="text-lg font-bold text-zinc-900 tracking-tight leading-snug truncate">
                        {formData.title || "Untitled Masterclass Syllabus"}
                      </h3>
                      <p className="text-zinc-500 text-xs mt-2 line-clamp-4 min-h-[64px] leading-relaxed">
                        {formData.description || "Start providing a beautiful description of the course elements on the editor workspace. Your updated syllabus description will instantly compile right here."}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-zinc-200 p-5 rounded-2xl text-[11px] space-y-2 text-zinc-500 leading-normal shadow-sm">
                  <div className="font-bold text-zinc-900 flex items-center gap-1.5 mb-1 text-xs">
                    <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600" />
                    Premium CMS Cover Rules:
                  </div>
                  <p>1. Uploaded cover images are encoded and held securely in **Firebase Storage** buckets.</p>
                  <p>2. Pre-populated stock presets provide instant lightweight image choices with reliable CDN access.</p>
                </div>

              </div>
            </div>
          ) : (
            
            /* Database Realtime Explorer Feed */
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm">
                <div>
                  <h2 className="text-2xl font-bold text-zinc-900 flex items-center gap-2">
                    Realtime Course Catalog Feed
                  </h2>
                  <p className="text-zinc-500 text-xs mt-1">
                    Direct access to the Firebase Realtime database directory. Changes from any active editor will synchronize instantly.
                  </p>
                </div>
                <div className="bg-zinc-50 px-4 py-2.5 rounded-xl border border-zinc-200 flex items-center gap-2">
                  <span className="text-xs text-zinc-500 font-bold">Active System Classes:</span>
                  <span className="text-sm font-black text-indigo-600">{courses.length}</span>
                </div>
              </div>

              {courses.length === 0 ? (
                <div className="text-center py-20 bg-white border border-dashed border-zinc-200 rounded-3xl shadow-sm">
                  <BookOpen className="w-12 h-12 text-zinc-300 mx-auto mb-4" />
                  <h3 className="text-lg font-bold text-zinc-700">No active directory entries</h3>
                  <p className="text-zinc-400 text-xs max-w-sm mx-auto mt-1 leading-normal font-medium">
                    Get started by heading over to the Course Creator Panel workspace and launching your first masterclass directory.
                  </p>
                  <button
                    onClick={() => setActiveTab("create")}
                    className="mt-6 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-750 transition rounded-xl text-white font-bold text-xs inline-flex items-center gap-2 shadow-lg shadow-indigo-600/15"
                  >
                    <Plus className="w-4 h-4" /> Go Launch Studio
                  </button>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {courses.map((course) => (
                    <div
                      key={course.dbKey}
                      className="group relative rounded-3xl overflow-hidden bg-white border border-zinc-200 hover:border-zinc-300 transition duration-300 flex flex-col justify-between shadow-sm hover:shadow-md"
                    >
                      
                      {/* Image Header */}
                      <div className="h-40 bg-zinc-100 relative overflow-hidden">
                        <img
                          src={course.image || PRESET_IMAGES[0].url}
                          alt={course.title}
                          className="w-full h-full object-cover transition duration-500 group-hover:scale-105"
                          onError={(e) => {
                            e.target.src = "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=800";
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30" />

                        <div className="absolute bottom-4 left-4 z-10">
                          <p className="text-[10px] font-black text-indigo-300 uppercase tracking-widest truncate max-w-[200px]">
                            {course.instructor}
                          </p>
                        </div>
                      </div>

                      {/* Info & Metadata Details */}
                      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-2">
                          <div className="flex justify-between items-start gap-2">
                            <h3 className="text-base font-bold text-zinc-900 group-hover:text-indigo-600 transition truncate flex-1">
                              {course.title}
                            </h3>
                            {editingKey === course.dbKey && (
                              <span className="text-[8px] bg-amber-50 text-amber-700 border border-amber-200 px-1.5 py-0.5 rounded font-black uppercase animate-pulse">
                                Editing
                              </span>
                            )}
                          </div>
                          <p className="text-zinc-500 text-xs line-clamp-3 min-h-[48px] leading-relaxed">
                            {course.description}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-zinc-100 flex justify-between items-center">
                          <span className="text-[9px] text-zinc-400 font-mono tracking-wider font-semibold">
                            DB_ID: {course.dbKey.substring(0, 10)}...
                          </span>
                          
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleStartEdit(course)}
                              className="text-zinc-400 hover:text-amber-600 p-1.5 hover:bg-amber-50 rounded-lg transition duration-150 flex items-center gap-1 text-xs font-bold"
                              title="Edit Details"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                            
                            <button
                              onClick={() => handleDelete(course.dbKey)}
                              className="text-zinc-400 hover:text-red-500 p-1.5 hover:bg-red-50 rounded-lg transition duration-150 flex items-center gap-1 text-xs font-bold"
                              title="Delete from Live Database"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </div>

                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>

        <footer className="border-t border-zinc-200 bg-white mt-20">
          <div className="max-w-7xl mx-auto px-6 py-8 text-center text-zinc-400 text-xs font-semibold">
            <p>© 2026 BeatLab Studio Systems. Realtime Database Feed active.</p>
          </div>
        </footer>

      </div>
    </>
  );
}