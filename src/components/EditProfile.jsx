import React, { useState, useEffect, useRef } from 'react';
import { 
  GraduationCap, 
  RotateCw, 
  Wand2, 
  Camera, 
  Star, 
  Signature, 
  AtSign, 
  Image as ImageIcon, 
  Hash, 
  Medal, 
  Mail, 
  Phone, 
  Cake, 
  Key, 
  Eye, 
  EyeOff, 
  RotateCcw, 
  CloudUpload, 
  CheckCircle, 
  AlertTriangle, 
  Info, 
  X, 
  Loader2 
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getDatabase, ref, get, set, update } from 'firebase/database';
import { getStorage, ref as sRef, uploadBytes, getDownloadURL } from 'firebase/storage';
import Navbar from './Navbar';

// ----------------------------------------------------
// Firebase Configuration Setup
// ----------------------------------------------------
const firebaseConfig = {
  apiKey: "AIzaSyDk9vUqCKBguWOCv-X0sWnwfVSaxNvBhZQ",
  authDomain: "chatapp-b2b2d.firebaseapp.com",
  databaseURL: "https://chatapp-b2b2d-default-rtdb.firebaseio.com",
  projectId: "chatapp-b2b2d",
  storageBucket: "chatapp-b2b2d.firebasestorage.app",
  messagingSenderId: "712285334500",
  appId: "1:712285334500:web:94cdc923ec7ccce21835f1",
  measurementId: "G-H6CMLTNT6B"
};

// Initialize Firebase SDK instances
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const storage = getStorage(app);

export default function App() {
  // ----------------------------------------------------
  // Local & Remote State hooks
  // ----------------------------------------------------
  const [userId, setUserId] = useState(() => {
    return localStorage.getItem("userId") || "-OuDgsiun4o6RfWfT-Wz";
  });
  const [userIdInput, setUserIdInput] = useState(userId);
  
  const [formValues, setFormValues] = useState({
    name: "",
    username: "",
    email: "",
    mobile: "",
    age: "",
    password: "",
    avatar: "",
    handle: "",
    badge: "",
    createdAt: null,
    updatedAt: null
  });

  const [originalData, setOriginalData] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [toasts, setToasts] = useState([]);

  const fileInputRef = useRef(null);

  // Synchronize dynamic active user profile on load or swap
  useEffect(() => {
    fetchUserProfile(userId);
  }, [userId]);

  // ----------------------------------------------------
  // Toast System Notifications Handler
  // ----------------------------------------------------
  const addToast = (message, type = "success") => {
    const id = Date.now() + Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
    
    // Auto remove after 5.5s
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 5500);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // ----------------------------------------------------
  // Database Operations (Read/Write)
  // ----------------------------------------------------
  const fetchUserProfile = async (targetId) => {
    const userRef = ref(db, `users/${targetId}`);
    try {
      const snapshot = await get(userRef);
      if (snapshot.exists()) {
        const data = snapshot.val();
        setOriginalData(data);
        setFormValues({
          name: data.name || "",
          username: data.username || "",
          email: data.email || "",
          mobile: data.mobile || "",
          age: data.age || "",
          password: data.password || "",
          avatar: data.avatar || "",
          handle: data.handle || "",
          badge: data.badge || "",
          createdAt: data.createdAt || null,
          updatedAt: data.updatedAt || null
        });
        addToast(`Profile loaded successfully for: ${data.name || targetId}`, "success");
      } else {
        setOriginalData(null);
        setFormValues({
          name: "",
          username: "",
          email: "",
          mobile: "",
          age: "",
          password: "",
          avatar: "",
          handle: "",
          badge: "",
          createdAt: null,
          updatedAt: null
        });
        addToast(`No active database node found at users/${targetId}. Press 'Fill Default Mock Data' to design instantly.`, "warning");
      }
    } catch (error) {
      console.error("Firebase Read Error:", error);
      addToast("Database communication failure. Please check connection.", "error");
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setIsSaving(true);

    const updateTime = Date.now();
    const creationTime = formValues.createdAt || Date.now();

    const payload = {
      id: userId,
      name: formValues.name.trim(),
      username: formValues.username.trim(),
      email: formValues.email.trim(),
      mobile: formValues.mobile.trim(),
      age: formValues.age.toString().trim(),
      password: formValues.password,
      avatar: formValues.avatar.trim(),
      handle: formValues.handle.trim(),
      badge: formValues.badge.trim(),
      updatedAt: updateTime,
      createdAt: creationTime
    };

    try {
      const userRef = ref(db, `users/${userId}`);
      await update(userRef, payload);
      
      setOriginalData(payload);
      setFormValues(prev => ({
        ...prev,
        updatedAt: updateTime,
        createdAt: creationTime
      }));
      
      addToast("Profile successfully committed to Firebase Realtime Database!", "success");
    } catch (error) {
      console.error("Firebase Update Error:", error);
      addToast("Save failed! Ensure write nodes are accessible.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleLoadUserContext = () => {
    const cleanId = userIdInput.trim();
    if (cleanId) {
      setUserId(cleanId);
      localStorage.setItem("userId", cleanId);
    } else {
      addToast("Please input a valid User ID hash before resolving context.", "warning");
    }
  };

  const handleResetForm = () => {
    if (originalData) {
      setFormValues({
        name: originalData.name || "",
        username: originalData.username || "",
        email: originalData.email || "",
        mobile: originalData.mobile || "",
        age: originalData.age || "",
        password: originalData.password || "",
        avatar: originalData.avatar || "",
        handle: originalData.handle || "",
        badge: originalData.badge || "",
        createdAt: originalData.createdAt || null,
        updatedAt: originalData.updatedAt || null
      });
      addToast("Form reverted to latest saved dataset.", "info");
    } else {
      setFormValues({
        name: "",
        username: "",
        email: "",
        mobile: "",
        age: "",
        password: "",
        avatar: "",
        handle: "",
        badge: "",
        createdAt: null,
        updatedAt: null
      });
      addToast("Form fields wiped clean.", "info");
    }
  };

  const handleInjectMockData = () => {
    const mockPayload = {
      name: "Subhas ",
      username: "subhas",
      email: "subhas@gmail.com",
      mobile: "+919244377106",
      age: "25",
      password: "subhas",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80",
      handle: "@janedoe_creative",
      badge: "Fluid Creator"
    };

    setFormValues(prev => ({
      ...prev,
      ...mockPayload
    }));

    addToast("Populated interface defaults! Hit 'Save' to commit variables.", "info");
  };

  // ----------------------------------------------------
  // Client-Side Image Resizer & Storage Upload Engine
  // ----------------------------------------------------
  const compressImage = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target.result;
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const MAX_SIZE = 400; // Optimal profile thumbnail boundaries
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_SIZE) {
              height *= MAX_SIZE / width;
              width = MAX_SIZE;
            }
          } else {
            if (height > MAX_SIZE) {
              width *= MAX_SIZE / height;
              height = MAX_SIZE;
            }
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, width, height);

          canvas.toBlob((blob) => {
            if (blob) resolve(blob);
            else reject(new Error("Browser Canvas compression failed."));
          }, "image/jpeg", 0.75);
        };
        img.onerror = (err) => reject(err);
      };
      reader.onerror = (err) => reject(err);
    });
  };

  const processAvatarSelection = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      addToast("Invalid file! Select a standard image format (JPG/PNG/WEBP).", "error");
      return;
    }

    setIsUploading(true);
    addToast("Compressing profile photo in-browser...", "info");

    try {
      const compressedBlob = await compressImage(file);
      addToast("Uploading to Firebase Storage cluster...", "info");

      const storageRef = sRef(storage, `avatars/${userId}.jpg`);
      await uploadBytes(storageRef, compressedBlob);

      const downloadUrl = await getDownloadURL(storageRef);
      setFormValues(prev => ({
        ...prev,
        avatar: downloadUrl
      }));

      addToast("Avatar uploaded successfully! Commit form changes to save permanently.", "success");
    } catch (error) {
      console.error("Storage upload failure:", error);
      addToast(`Photo storage error: ${error.message}`, "error");
    } finally {
      setIsUploading(false);
    }
  };

  const handleInputChange = (field, val) => {
    setFormValues(prev => ({
      ...prev,
      [field]: val
    }));
  };

  // Avatar helper card logic
  const renderAvatarContent = () => {
    if (isUploading) {
      return (
        <div className="absolute inset-0 bg-slate-900/60 flex flex-col items-center justify-center text-white gap-1.5 z-10">
          <Loader2 className="w-6 h-6 animate-spin text-white" />
          <span className="text-[9px] uppercase tracking-wider font-semibold">Uploading</span>
        </div>
      );
    }
    if (formValues.avatar && formValues.avatar.trim().startsWith("http")) {
      return <img src={formValues.avatar.trim()} alt="Avatar" className="w-full h-full object-cover" />;
    }
    if (formValues.name && formValues.name.trim().length > 0) {
      return formValues.name.trim().charAt(0).toUpperCase();
    }
    return "?";
  };

  return (
    <div className="min-h-screen flex flex-col text-slate-800 relative overflow-x-hidden bg-slate-50">
      
      {/* Premium Fluid Keyframe Styles Injection */}
      <style>{`
        body {
          background: linear-gradient(135deg, #f0f4ff 0%, #f8fafc 50%, #fff1f2 100%);
        }
        .glass-panel {
          background: rgba(255, 255, 255, 0.45);
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
          border: 1px solid rgba(255, 255, 255, 0.6);
          box-shadow: 0 20px 40px rgba(15, 23, 42, 0.04);
        }
        .glass-header {
          background: rgba(255, 255, 255, 0.6);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border-bottom: 1px solid rgba(255, 255, 255, 0.4);
        }
        .glass-input {
          background: rgba(255, 255, 255, 0.4);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          border: 1px solid rgba(15, 23, 42, 0.08);
          color: #0f172a;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .glass-input::placeholder {
          color: rgba(71, 85, 105, 0.5);
        }
        .glass-input:focus {
          background: rgba(255, 255, 255, 0.75);
          border-color: rgba(99, 102, 241, 0.4);
          box-shadow: 0 0 20px rgba(99, 102, 241, 0.15);
          outline: none;
        }
        @keyframes float-fluid-1 {
          0%, 100% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -40px) scale(1.1); }
          66% { transform: translate(-20px, 30px) scale(0.95); }
        }
        @keyframes float-fluid-2 {
          0%, 100% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(-40px, 30px) scale(0.9); }
          66% { transform: translate(30px, -20px) scale(1.15); }
        }
        @keyframes float-fluid-3 {
          0%, 100% { transform: translate(0px, 0px) scale(1); }
          50% { transform: translate(40px, 15px) scale(1.05); }
        }
        .liquid-blob-1 {
          animation: float-fluid-1 18s infinite ease-in-out;
          background: linear-gradient(135deg, #c7d2fe 0%, #818cf8 100%);
        }
        .liquid-blob-2 {
          animation: float-fluid-2 22s infinite ease-in-out;
          background: linear-gradient(135deg, #fbcfe8 0%, #f43f5e 100%);
        }
        .liquid-blob-3 {
          animation: float-fluid-3 15s infinite ease-in-out;
          background: linear-gradient(135deg, #cffafe 0%, #3b82f6 100%);
        }
      `}</style>

      {/* Floating Dynamic Liquid Blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[10%] left-[5%] w-[40vw] h-[40vw] max-w-[500px] max-h-[500px] rounded-full filter blur-[100px] opacity-[0.18] liquid-blob-1"></div>
        <div className="absolute bottom-[20%] right-[10%] w-[35vw] h-[35vw] max-w-[450px] max-h-[450px] rounded-full filter blur-[110px] opacity-[0.15] liquid-blob-2"></div>
        <div className="absolute top-[45%] left-[40%] w-[30vw] h-[30vw] max-w-[380px] max-h-[380px] rounded-full filter blur-[120px] opacity-[0.12] liquid-blob-3"></div>
      </div>

      {/* Notifications Portal Container */}
      <div className="fixed top-5 right-5 z-50 flex flex-col gap-3 pointer-events-none max-w-sm w-full px-4">
        {toasts.map(toast => (
          <div 
            key={toast.id} 
            className="flex items-center gap-3 p-4 rounded-xl shadow-xl border bg-white/95 text-sm font-medium transition-all duration-350 transform translate-x-0 pointer-events-auto backdrop-blur-md border-slate-200/60"
          >
            <div className={`p-2 rounded-lg border ${
              toast.type === 'warning' ? 'text-amber-600 bg-amber-50 border-amber-100/50' :
              toast.type === 'error' ? 'text-rose-600 bg-rose-50 border-rose-100/50' :
              toast.type === 'info' ? 'text-indigo-600 bg-indigo-50 border-indigo-100/50' :
              'text-emerald-600 bg-emerald-50 border-emerald-100/50'
            }`}>
              {toast.type === 'warning' && <AlertTriangle className="w-4 h-4" />}
              {toast.type === 'error' && <AlertTriangle className="w-4 h-4" />}
              {toast.type === 'info' && <Info className="w-4 h-4" />}
              {toast.type === 'success' && <CheckCircle className="w-4 h-4" />}
            </div>
            <div className="text-slate-700 flex-1 text-xs leading-relaxed">{toast.message}</div>
            <button onClick={() => removeToast(toast.id)} className="text-slate-400 hover:text-slate-600 focus:outline-none ml-2">
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Upload trigger hook */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={processAvatarSelection} 
        accept="image/*" 
        className="hidden" 
      />

        <div className="mb-18"><Navbar/></div> {/* Spacer for fixed navbar */}
      

      {/* Main Content Workspace */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        

        {/* Dashboard Grid split */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
          {/* Column A: Summary details column */}
          <div className="lg:col-span-1 space-y-6">
            <div className="glass-panel rounded-2xl p-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/30 rounded-full filter blur-xl -mr-10 -mt-10 pointer-events-none"></div>
              
              <div className="relative z-10 flex flex-col items-center text-center">
                {/* Clickable interactive photo card */}
                <div 
                  onClick={() => fileInputRef.current.click()}
                  className="relative group cursor-pointer" 
                  title="Click to upload profile photo"
                >
                  <div className="w-24 h-24 rounded-2xl bg-gradient-to-tr from-indigo-500 to-pink-500 text-white font-bold text-3xl flex items-center justify-center shadow-lg shadow-indigo-500/10 border-2 border-white/80 transition-transform group-hover:scale-105 duration-300 overflow-hidden relative">
                    {renderAvatarContent()}
                  </div>
                  
                  {/* Overlay on hover */}
                  <div className="absolute inset-0 bg-slate-900/40 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center text-white text-[10px] font-bold tracking-wider uppercase gap-1">
                    <Camera className="w-4 h-4" />
                    <span>Upload</span>
                  </div>
                  <div className="absolute -bottom-1 -right-1 bg-emerald-500 border-2 border-white w-5 h-5 rounded-full" title="Active Context Account"></div>
                </div>

                <h2 className="text-xl font-bold text-slate-950 mt-4">{formValues.name || "New Account"}</h2>
                <p className="text-sm text-slate-500 font-medium mt-0.5">@{formValues.username || "anonymous"}</p>
                
                {formValues.handle && (
                  <p className="text-xs text-indigo-600 font-semibold mt-1.5 bg-indigo-50/80 px-2.5 py-0.5 rounded-full border border-indigo-100/50">
                    {formValues.handle}
                  </p>
                )}
                
                {formValues.badge && (
                  <div className="mt-3.5 flex flex-wrap justify-center gap-1.5">
                    <div className="px-3.5 py-1 rounded-full bg-pink-50 border border-pink-100 text-pink-600 text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5">
                      <Star className="w-3 h-3" />
                      <span>{formValues.badge}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Metadata Node summary */}
            <div className="glass-panel rounded-2xl p-5 text-xs space-y-3">
              <div className="flex justify-between items-center py-1.5 border-b border-slate-200/50">
                <span className="text-slate-500 font-semibold uppercase tracking-wider">Created On</span>
                <span className="text-slate-800 font-medium">
                  {formValues.createdAt ? new Date(formValues.createdAt).toLocaleDateString("en-IN", {
                    day: "2-digit", month: "short", year: "numeric"
                  }) : "N/A"}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-semibold uppercase tracking-wider">Last Updated</span>
                <span className="text-slate-800 font-medium">
                  {formValues.updatedAt ? new Date(formValues.updatedAt).toLocaleDateString("en-IN", {
                    day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit"
                  }) : "Never"}
                </span>
              </div>
            </div>
          </div>

          {/* Column B: Primary Form Data Panel */}
          <div className="lg:col-span-2">
            <div className="glass-panel rounded-2xl overflow-hidden">
              <div className="border-b border-slate-200/50 bg-white/20 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <Signature className="w-4 h-4 text-indigo-600" />
                  <h3 className="font-bold text-slate-900 text-lg">Update Profile Fields</h3>
                </div>

                 
              </div>

              {/* Form details wrapper */}
              <form onSubmit={handleSaveProfile} className="p-6 sm:p-8 space-y-6">
                
                {/* Primary Group */}
                <div>
                  <h4 className="text-xs font-bold text-indigo-600 uppercase tracking-widest mb-4 flex items-center gap-3">
                    <span className="h-px bg-slate-200/80 flex-grow"></span>
                    Primary Identity
                    <span class="h-px bg-slate-200/80 flex-grow"></span>
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Full Name</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                          <Signature className="w-4 h-4" />
                        </div>
                        <input 
                          type="text" 
                          disabled={true}
                          value={formValues.name}
                          onChange={(e) => handleInputChange('name', e.target.value)}
                          className="pl-10 w-full rounded-xl px-4 py-3 text-sm glass-input"
                          placeholder="Your Full Name"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Username</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                          <AtSign className="w-4 h-4" />
                        </div>
                        <input 
                          type="text" 
                          disabled={true}
                          value={formValues.username}
                          onChange={(e) => handleInputChange('username', e.target.value)}
                          className="pl-10 w-full rounded-xl px-4 py-3 text-sm glass-input"
                          placeholder="username"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Social Customization */}
                <div className="pt-2">
                  <h4 className="text-xs font-bold text-pink-600 uppercase tracking-widest mb-4 flex items-center gap-3">
                    <span className="h-px bg-slate-200/80 flex-grow"></span>
                    Creative & Social Customization
                    <span class="h-px bg-slate-200/80 flex-grow"></span>
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div className="md:col-span-2">
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Profile Image</label>
                      <div className="flex gap-2.5">
                        {/* <div className="relative flex-grow">
                          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                            <ImageIcon className="w-4 h-4" />
                          </div>
                          <input 
                          disabled={true}
                            type="url" 
                            value={formValues.avatar}
                            onChange={(e) => handleInputChange('avatar', e.target.value)}
                            className="pl-10 w-full rounded-xl px-4 py-3 text-sm glass-input text-ellipsis"
                            placeholder="https://images.unsplash.com/..."
                          />
                        </div> */}
                        <button 
                          type="button" 
                          onClick={() => fileInputRef.current.click()}
                          className="pl-10 w-full rounded-xl px-4 py-3 text-sm glass-input text-ellipsis bg-white/60 hover:bg-indigo-50 hover:text-indigo-600 text-slate-700 font-semibold text-xs px-4 rounded-xl border border-slate-200/80 transition-all flex items-center justify-center gap-1.5 whitespace-nowrap active:scale-95"
                        >
                          <CloudUpload className="w-4 h-4 text-pink-500" />
                          <span>Upload Local File</span>
                        </button>
                      </div>
                      {/* <p className="text-[9px] text-slate-400 mt-1">Upload JPEG/PNG. Images are compressed in-browser and hosted securely on Firebase Storage.</p> */}
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Creative Handle</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                          <Hash className="w-4 h-4" />
                        </div>
                        <input 
                          type="text" 
                          value={formValues.handle}
                          onChange={(e) => handleInputChange('handle', e.target.value)}
                          className="pl-10 w-full rounded-xl px-4 py-3 text-sm glass-input"
                          placeholder="@username_creative"
                        />
                      </div>
                    </div>

                    <div className="md:col-span-3">
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Profile Badge Title</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                          <Medal className="w-4 h-4" />
                        </div>
                        <input 
                          type="text" 
                          value={formValues.badge}
                          onChange={(e) => handleInputChange('badge', e.target.value)}
                          className="pl-10 w-full rounded-xl px-4 py-3 text-sm glass-input"
                          placeholder="e.g. Fluid Creator"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Contact Demographics */}
                <div className="pt-2">
                  <h4 class="text-xs font-bold text-indigo-600 uppercase tracking-widest mb-4 flex items-center gap-3">
                    <span className="h-px bg-slate-200/80 flex-grow"></span>
                    Contact & Demographics
                    <span className="h-px bg-slate-200/80 flex-grow"></span>
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Email Address</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                          <Mail className="w-4 h-4" />
                        </div>
                        <input 
                          type="email" 
                          required
                          value={formValues.email}
                          onChange={(e) => handleInputChange('email', e.target.value)}
                          className="pl-10 w-full rounded-xl px-4 py-3 text-sm glass-input"
                          placeholder="email@example.com"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Mobile Number</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                          <Phone className="w-4 h-4" />
                        </div>
                        <input 
                          type="tel" 
                          required
                          value={formValues.mobile}
                          onChange={(e) => handleInputChange('mobile', e.target.value)}
                          className="pl-10 w-full rounded-xl px-4 py-3 text-sm glass-input"
                          placeholder="+919999999999"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Age</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                          <Cake className="w-4 h-4" />
                        </div>
                        <input 
                          type="number" 
                          required
                          min="1" 
                          max="120"
                          value={formValues.age}
                          onChange={(e) => handleInputChange('age', e.target.value)}
                          className="pl-10 w-full rounded-xl px-4 py-3 text-sm glass-input"
                          placeholder="e.g. 25"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Credentials & Protection */}
                <div className="pt-2">
                  <h4 className="text-xs font-bold text-rose-500 uppercase tracking-widest mb-4 flex items-center gap-3">
                    <span className="h-px bg-slate-200/80 flex-grow"></span>
                    Credentials & Security
                    <span className="h-px bg-slate-200/80 flex-grow"></span>
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Portal Access Password</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                          <Key className="w-4 h-4" />
                        </div>
                        <input 
                          type={passwordVisible ? "text" : "password"} 
                          required
                          value={formValues.password}
                          onChange={(e) => handleInputChange('password', e.target.value)}
                          className="pl-10 pr-10 w-full rounded-xl px-4 py-3 text-sm glass-input"
                          placeholder="••••••••"
                        />
                        <button 
                          type="button" 
                          onClick={() => setPasswordVisible(!passwordVisible)}
                          className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-450 hover:text-indigo-600 transition-colors"
                        >
                          {passwordVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Submissions Action Row */}
                <div className="pt-6 border-t border-slate-200/50 flex flex-col sm:flex-row sm:justify-end gap-3">
                  <button 
                    type="button" 
                    onClick={handleResetForm}
                    className="px-5 py-3 rounded-xl border border-slate-200/80 text-slate-700 font-semibold text-sm hover:bg-white/40 transition-all flex items-center justify-center gap-2 active:scale-95"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Reset Changes
                  </button>
                  <button 
                    type="submit" 
                    disabled={isSaving}
                    className="px-7 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/10 transition-all hover:shadow-xl hover:shadow-indigo-600/20 flex items-center justify-center gap-2 active:scale-95 disabled:opacity-80"
                  >
                    {isSaving ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <CloudUpload className="w-4 h-4" />
                    )}
                    Save Profile Changes
                  </button>
                </div>

              </form>
            </div>
          </div>

        </div>
      </main>

      {/* Footer details */}
      <footer className="border-t border-slate-200/50 bg-white/20 mt-12 py-6 relative z-10 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center sm:flex sm:justify-between sm:items-center">
          <p className="text-xs text-slate-400">
            &copy; 2026 EduPortal. Connected to project: <code className="bg-white/40 px-1.5 py-0.5 rounded border border-slate-200/50 text-slate-500 text-[11px]">chatapp-b2b2d</code>
          </p>
          <div className="mt-2 sm:mt-0 flex justify-center gap-4 text-xs font-semibold text-slate-400">
            <span className="text-emerald-500 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Online
            </span>
            <span>Version 4.0.0 (React)</span>
          </div>
        </div>
      </footer>
    </div>
  );
}