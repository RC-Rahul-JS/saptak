import React, { useState } from 'react';
import { 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowRight,
  User
} from 'lucide-react';
import { getDatabase, ref, get } from "firebase/database";
import { initializeApp } from "firebase/app";

// Firebase Configuration from your setup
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

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// This SVG acts as a premium image logo. If you have your own hosting URL (e.g., PNG, SVG, JPG), 
// you can replace this with: <img src="your-image-url.png" alt="SonicCloud Logo" className="w-20 h-20 object-contain" />
const SonicCloudLogo = () => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 120 120" 
    className="w-20 h-20 drop-shadow-lg transform transition-transform duration-500 hover:scale-105"
  >
    <defs>
      {/* Premium Gradients */}
      <linearGradient id="cloudGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#8B5CF6" /> {/* Violet 500 */}
        <stop offset="50%" stopColor="#6366F1" /> {/* Indigo 500 */}
        <stop offset="100%" stopColor="#4F46E5" /> {/* Indigo 600 */}
      </linearGradient>
      <linearGradient id="waveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#F472B6" /> {/* Pink 400 */}
        <stop offset="100%" stopColor="#60A5FA" /> {/* Blue 400 */}
      </linearGradient>
    </defs>
    
    {/* Stylized Cloud Body */}
    <path 
      d="M35 80 A22 22 0 0 1 35 36 A28 28 0 0 1 83 30 A24 24 0 0 1 85 80 Z" 
      fill="url(#cloudGrad)" 
    />
    
    {/* Sound Wave Bars Overlaid in the Middle of the Cloud */}
    <g transform="translate(32, 48)">
      {/* Bar 1 */}
      <rect x="5" y="6" width="4" height="16" rx="2" fill="url(#waveGrad)" className="animate-pulse" style={{ animationDelay: '0.1s' }} />
      {/* Bar 2 */}
      <rect x="13" y="1" width="4" height="26" rx="2" fill="url(#waveGrad)" className="animate-pulse" style={{ animationDelay: '0.3s' }} />
      {/* Bar 3 */}
      <rect x="21" y="8" width="4" height="12" rx="2" fill="#FFFFFF" opacity="0.9" />
      {/* Bar 4 */}
      <rect x="29" y="3" width="4" height="22" rx="2" fill="url(#waveGrad)" className="animate-pulse" style={{ animationDelay: '0.5s' }} />
      {/* Bar 5 */}
      <rect x="37" y="10" width="4" height="8" rx="2" fill="url(#waveGrad)" className="animate-pulse" style={{ animationDelay: '0.2s' }} />
      {/* Bar 6 */}
      <rect x="45" y="4" width="4" height="20" rx="2" fill="url(#waveGrad)" className="animate-pulse" style={{ animationDelay: '0.4s' }} />
      {/* Bar 7 */}
      <rect x="53" y="9" width="4" height="10" rx="2" fill="#FFFFFF" opacity="0.9" />
    </g>
  </svg>
);

const App = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Optional placeholder: If you want to use an external logo image URL, toggle this flag.
  const [useExternalLogo, setUseExternalLogo] = useState(true);
  const [logoImageUrl, setLogoImageUrl] = useState("https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=120&h=120&q=80");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const snapshot = await get(ref(db, "users"));

      if (!snapshot.exists()) {
        setError("No users found");
        setIsLoading(false);
        return;
      }

      const users = snapshot.val();
      
      const matchedEntry = Object.entries(users).find(
        ([key, user]) => user.username === email && user.password === password
      );

      if (!matchedEntry) {
        setError("Invalid credentials");
      } else {
        const [userId, matchedUser] = matchedEntry;

        localStorage.setItem("userId", userId); 
        localStorage.setItem("token", "logged_in");
        localStorage.setItem("role", matchedUser.role || "user");
        localStorage.setItem("name", matchedUser.name || "user");
        localStorage.setItem("mobile", matchedUser.mobile || "user");
        localStorage.setItem("username", matchedUser.username || "user");
        
        window.location.href = "/";
      }
    } catch (err) {
      setError("Login failed. Please verify your connection.");
    }

    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50/50 flex items-center justify-center p-4 font-sans overflow-hidden relative">
      {/* Custom Styles for Button Gradient Background Animation */}
      <style>{`
        @keyframes gradientMove {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .animate-gradient-bg {
          background-size: 200% auto;
          animation: gradientMove 4s ease infinite;
        }
        .animate-gradient-bg-fast {
          background-size: 200% auto;
          animation: gradientMove 1.5s linear infinite;
        }
      `}</style>

      {/* Background Decorative Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-200/40 rounded-full blur-[100px] animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-200/30 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '1s' }}></div>
      
      <div className="w-full max-w-md z-10">
        
        <div className="flex flex-col items-center mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="mb-4 flex items-center justify-center">
            {useExternalLogo ? (
              <div className="w-20 h-20 rounded-2xl overflow-hidden shadow-lg  border border-slate-100 bg-white p-1">
                <img 
                  src='/icons/hero.png'
                  alt="Saptak Music Logo Image" 
                  className="w-full h-full object-cover rounded-xl"
                  onError={() => setUseExternalLogo(false)} // Fall back to SVG if image fails
                />
              </div>
            ) : (
              <div className="cursor-pointer">
                <SonicCloudLogo />
              </div>
            )}
          </div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight text-center">Welcome Back</h1>
          <p className="text-slate-500 mt-2">Log in to your Saptak Music account</p>
        </div>

        <div className="bg-white border border-slate-100 rounded-3xl p-8 shadow-xl shadow-slate-200/50 animate-in fade-in zoom-in-95 duration-500">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Email / Username Field */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 ml-1">Username</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                </div>
                <input
                  type="text"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3.5 bg-slate-50 border border-slate-200 rounded-xl leading-5 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 focus:bg-white transition-all"
                  placeholder="Username"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <div className="flex justify-between items-center ml-1">
                <label className="text-sm font-semibold text-slate-700">Password</label>
                <button type="button" className="text-xs font-medium text-indigo-600 hover:text-indigo-500 transition-colors">Forgot password?</button>
              </div>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-10 py-3.5 bg-slate-50 border border-slate-200 rounded-xl leading-5 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 focus:bg-white transition-all"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
                {error}
              </div>
            )}

            {/* Login Button with Shifting Gradient Animation */}
            <button
              type="submit"
              disabled={isLoading}
              className={`relative w-full flex justify-center items-center py-3.5 px-4 rounded-xl text-sm font-bold text-white transition-all duration-300 shadow-md shadow-indigo-100 disabled:opacity-70 group overflow-hidden mt-2
                bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:shadow-lg hover:shadow-indigo-200
                ${isLoading ? 'animate-gradient-bg-fast' : 'animate-gradient-bg'}
              `}
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <span className="relative z-10 flex items-center gap-2">
                  Log In <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
              )}
            </button>
          </form>
        </div>
        
       

      </div>
    </div>
  );
};

export default App;