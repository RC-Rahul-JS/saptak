// App.jsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./components/LoginPage";
import HomePage from "./components/HomePage";
import CreateUser from "./components/CreateUser";
import CourseDetails from "./components/CourseDetails";
import EditPage from "./components/EditPage";
import LessionDetails from "./components/LessionDetails";
import UploadLession from "./components/UploadLession";
import CreateCourse from "./components/CreateCourse";
import Accessbility from "./components/Accessbility";
import FeeHistory from "./components/FeeHistory";
import FeeForm from "./components/FeeForm";
import Attandence from "./components/Attandence";
import AttandenceView from "./components/AttandenceView";
import Gallery from "./components/Gallery";
import AdminGallery from "./components/AdminGallery";
import Category from "./components/Category";
import CreateCategory from "./components/CreateCategory";

import React, { useEffect, useState } from "react";
import MyCourses from "./components/MyCourses";

import { requestNotificationPermission } from "./notification";
import { ref, update } from "firebase/database";
import { db } from "./firebase";
import Social from "./components/Social";
import EditProfile from "./components/EditProfile";
import Ishala from "./components/Ishala";

import ScrollToTop from "./ScrollToTop";
import EarTraining from "./components/EarTraining";

function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/login" replace />;
}

function AdminRoute({ children }) {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  if (!token) return <Navigate to="/login" replace />;
  if (role !== "admin") return <Navigate to="/" replace />;

  return children;
}

const InstallPopup = ({ visible, onInstall, onClose }) => {
  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-md px-4 z-[9999] animate-fade-in">
      <div className="relative overflow-hidden bg-white/80 backdrop-blur-xl rounded-2xl p-5 shadow-[0_20px_50px_rgba(0,0,0,0.15)] border border-white/40 flex items-center justify-between gap-4">
        
        {/* Subtle background glow for a premium feel */}
        <div className="absolute -top-10 -left-10 w-24 h-24 bg-purple-400/20 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-10 -right-10 w-24 h-24 bg-pink-400/20 rounded-full blur-2xl pointer-events-none" />

        {/* App Info Section */}
        <div className="flex items-center gap-3.5 z-10">
          {/* App Icon Placeholder */}
          <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/30">
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
            </svg>
          </div>
          
          <div>
            <h3 className="text-base font-bold text-gray-900 tracking-tight leading-snug">
              Saptak Music
            </h3>
            <p className="text-xs font-medium text-gray-500 flex items-center gap-1.5 mt-0.5">
              <span>Fast</span>
              <span className="w-1 h-1 rounded-full bg-gray-300" />
              <span>Full screen</span>
              {/* <span className="w-1 h-1 rounded-full bg-gray-300" />
              <span>Offline</span> */}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 z-10 shrink-0">
          <button
            onClick={onClose}
            className="px-3.5 py-2 text-xs font-semibold rounded-xl text-gray-500 hover:text-gray-800 hover:bg-gray-100/80 transition-all duration-200 active:scale-95"
          >
            Later
          </button>

          <button
            onClick={onInstall}
            className="px-4 py-2.5 text-xs font-bold rounded-xl bg-gray-950 text-white shadow-md hover:bg-purple-600 hover:shadow-purple-500/20 transition-all duration-300 active:scale-95"
          >
            Install
          </button>
        </div>

      </div>
    </div>
  );
};





export default function App() {
  const token = localStorage.getItem("token");



   const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showInstallPopup, setShowInstallPopup] = useState(false);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstallPopup(true);
    };

    window.addEventListener("beforeinstallprompt", handler);

    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    setShowInstallPopup(false);
  };





  return (
    <>
    {/* <button
  onClick={async () => {
    try {
      const fcmToken = await requestNotificationPermission();

      console.log("FCM Token:", fcmToken);

      if (!fcmToken) {
        alert("Token not generated");
        return;
      }

      const userId = localStorage.getItem("userId");

      await update(ref(db, `users/${userId}`), {
        fcmToken,
        fcmUpdatedAt: Date.now(),
      });

      alert("Notification enabled");
    } catch (err) {
      console.error(err);
    }
  }}
>
  Enable Notifications
</button> */}
    <BrowserRouter>
    <ScrollToTop />
      <Routes>
        {!token ? (
          <>
            <Route path="/login" element={<LoginPage />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </>
        ) : (
          <>
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <HomePage />
                   <InstallPopup
        visible={showInstallPopup}
        onInstall={handleInstall}
        onClose={() => setShowInstallPopup(false)}
      />
                </ProtectedRoute>
              }
            />

            <Route
              path="/course/:id"
              element={
                <ProtectedRoute>
                  <CourseDetails />
                </ProtectedRoute>
              }
            />

            <Route
              path="/users"
              element={
                <ProtectedRoute>
                  <CourseDetails />
                </ProtectedRoute>
              }
            />

             <Route
              path="/lessons/:id"
              element={
                <ProtectedRoute>
                  <LessionDetails />
                </ProtectedRoute>
              }
            />

            <Route
              path="/fee-history"
              element={
                <ProtectedRoute>
                  <FeeHistory />
                </ProtectedRoute>
              }
            />
            <Route
              path="/gallery"
              element={
                <ProtectedRoute>
                  <Gallery />
                </ProtectedRoute>
              }
            />
            <Route
              path="/attandence-history"
              element={
                <ProtectedRoute>
                  <AttandenceView />
                </ProtectedRoute>
              }
            />
            <Route
              path="/category/:id"
              element={
                <ProtectedRoute>
                  <Category />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-courses"
              element={
                <ProtectedRoute>
                  <MyCourses />
                </ProtectedRoute>
              }
            />
            <Route
              path="/social"
              element={
                <ProtectedRoute>
                  <Social />
                </ProtectedRoute>
              }
            />
            <Route
              path="/ear-training"
              element={
                <ProtectedRoute>
                  <EarTraining />
                </ProtectedRoute>
              }
            />
            <Route
              path="/edit-profile"
              element={
                <ProtectedRoute>
                  <EditProfile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/ishala"
              element={
                <ProtectedRoute>
                  <Ishala/>
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <CreateUser />
                </AdminRoute>
              }
            />

            <Route
              path="/edit"
              element={
                <AdminRoute>
                  <EditPage />
                </AdminRoute>
              }
            />

            <Route
              path="/upload"
              element={
                <AdminRoute>
                  <UploadLession />
                </AdminRoute>
              }
            />

            <Route
              path="/create-course"
              element={
                <AdminRoute>
                  <CreateCourse />
                </AdminRoute>
              }
            />

            <Route
              path="/accessibility"
              element={
                <AdminRoute>
                  <Accessbility />
                </AdminRoute>
              }
            />

            <Route
              path="/fee-order"
              element={
                <AdminRoute>
                  <FeeForm />
                </AdminRoute>
              }
            />
            <Route
              path="/attandence"
              element={
                <AdminRoute>
                  <Attandence />
                </AdminRoute>
              }
            />
            <Route
              path="/admin-gallery"
              element={
                <AdminRoute>
                  <AdminGallery />
                </AdminRoute>
              }
            />
            <Route
              path="/create-category"
              element={
                <AdminRoute>
                  <CreateCategory />
                </AdminRoute>
              }
            />


            <Route path="*" element={<Navigate to="/" replace />} />
          </>
        )}
      </Routes>
    </BrowserRouter>
    </>
  );
}