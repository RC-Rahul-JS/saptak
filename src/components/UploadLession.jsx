import React, { useEffect, useState, useRef } from "react";
import { initializeApp } from "firebase/app";
import {
  getDatabase,
  push,
  ref,
  set,
  get,
  remove,
  onValue
} from "firebase/database";
import {
  getStorage,
  ref as storageRef,
  uploadBytes,
  getDownloadURL,
  deleteObject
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

// Graceful Initialization
let app, db, storage, isFirebaseActive = false;
try {
  app = initializeApp(firebaseConfig);
  db = getDatabase(app);
  storage = getStorage(app);
  isFirebaseActive = true;
} catch (err) {
  console.warn("Firebase failed to initialize. Falling back to local offline mode.", err);
}

const Icons = {
  Video: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
  ),
  Audio: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" /></svg>
  ),
  Image: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
  ),
  Trash: () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
  ),
  Edit: () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
  ),
  Plus: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
  ),
  Search: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
  ),
  Close: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
  ),
  Folder: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>
  ),
  Check: () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
  ),
  XCircle: () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
  ),
  Database: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" /></svg>
  ),
  Bookmark: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" /></svg>
  )
};

const extractYouTubeEmbedUrl = (input) => {
  if (!input) return "";

  const trimmed = input.trim();

  if (trimmed.startsWith("<iframe") || trimmed.includes("src=")) {
    const srcMatch = trimmed.match(/src=["']([^"']+)["']/);
    if (srcMatch && srcMatch[1]) {
      return srcMatch[1];
    }
  }

  const ytRegex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
  const match = trimmed.match(ytRegex);
  
  if (match && match[1]) {
    return `https://www.youtube.com/embed/${match[1]}`;
  }

  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }

  return "https://www.youtube.com/embed/pSuPAkeUYFw";
};

export default function App() {
  const [courses, setCourses] = useState([]);
  const [levels, setLevels] = useState([]);
  const [mediaList, setMediaList] = useState([]);
  
  // Form input states
  const [title, setTitle] = useState("");
  const [indexNumber, setIndexNumber] = useState(""); // State for Order / Index positioning
  const [selectedCourse, setSelectedCourse] = useState("");
  const [selectedLevel, setSelectedLevel] = useState("");
  const [videoUrlInput, setVideoUrlInput] = useState("");
  const [audio, setAudio] = useState(null);
  const [images, setImages] = useState([]);
  
  // Tracking current action states
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingMediaId, setEditingMediaId] = useState(null);
  
  // Existing files during edit mode
  const [existingAudioUrl, setExistingAudioUrl] = useState("");
  const [existingImages, setExistingImages] = useState([]);

  // Database Connection Indicator & Mock Fallback State
  const [usingMock, setUsingMock] = useState(!isFirebaseActive);
  
  // New Course & Level Modal states
  const [courseInput, setCourseInput] = useState("");
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [levelInput, setLevelInput] = useState("");
  const [showLevelModal, setShowLevelModal] = useState(false);

  // Search and Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCourse, setFilterCourse] = useState("");
  const [filterLevel, setFilterLevel] = useState("");
  
  // Custom Toast system
  const [toast, setToast] = useState({ show: false, message: "", type: "success" });
  
  // Custom confirmation modal
  const [confirmDelete, setConfirmDelete] = useState({ show: false, id: null });

  // Refs for focusing & scrolling
  const formRef = useRef(null);

  const mockCourses = [
    { firebaseId: "course1", title: "Introduction to React Basics" },
    { firebaseId: "course2", title: "Advanced CSS and Tailwind Frameworks" },
    { firebaseId: "course3", title: "Full Stack Database Integration" }
  ];

  const mockLevels = [
    { firebaseId: "level1", title: "Chapter 1: React State Hooks Setup", courseKey: "course1" },
    { firebaseId: "level2", title: "Chapter 2: Managing Context APIs", courseKey: "course1" },
    { firebaseId: "level3", title: "Chapter 1: Layout Grid Systems", courseKey: "course2" },
    { firebaseId: "level4", title: "Chapter 2: Fluid Flex-basis Properties", courseKey: "course2" },
    { firebaseId: "level5", title: "Chapter 1: Relational Architecture", courseKey: "course3" }
  ];

  const mockMedia = [
    {
      firebaseId: "media1",
      title: "React Functional Hooks Demonstration",
      indexNumber: 1,
      courseKey: "course1",
      courseTitle: "Introduction to React Basics",
      levelId: "level1",
      levelTitle: "Chapter 1: React State Hooks Setup",
      videoUrl: "https://www.youtube.com/embed/pSuPAkeUYFw?si=GXLdaauYFcLqVw5k",
      audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
      images: [
        { id: "img1", title: "React State Architecture", author: "Alex Mercer", url: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&auto=format&fit=crop&q=60" },
        { id: "img2", title: "Visual Lifecycle Model", author: "Dr. Clara", url: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=600&auto=format&fit=crop&q=60" }
      ],
      createdAt: new Date().toISOString()
    },
    {
      firebaseId: "media2",
      title: "Sleek Component Grid Systems",
      indexNumber: 2,
      courseKey: "course2",
      courseTitle: "Advanced CSS and Tailwind Frameworks",
      levelId: "level3",
      levelTitle: "Chapter 1: Layout Grid Systems",
      videoUrl: "https://www.youtube.com/embed/pSuPAkeUYFw",
      audioUrl: "",
      images: [
        { id: "img3", title: "Wireframe Grid Mockup", author: "Jessie Lin", url: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=600&auto=format&fit=crop&q=60" }
      ],
      createdAt: new Date().toISOString()
    }
  ];

  useEffect(() => {
    if (usingMock) {
      setCourses(mockCourses);
      setLevels(mockLevels);
      setMediaList(mockMedia);
    } else {
      syncDatabase();
    }
  }, [usingMock]);

  // Clean cascading filter: Reset level filter if course filter changes
  useEffect(() => {
    setFilterLevel("");
  }, [filterCourse]);

  const syncDatabase = () => {
    try {
      // Stream Courses
      const courseRef = ref(db, "courses");
      onValue(courseRef, (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.val();
          const list = Object.keys(data).map(key => ({
            firebaseId: key,
            ...data[key]
          }));
          setCourses(list);
        } else {
          setCourses([]);
        }
      }, (error) => {
        showToast("Failed to fetch courses. Falling back to local sandbox mode.", "error");
        setUsingMock(true);
      });

      // Stream Syllabus Levels
      const levelsRef = ref(db, "levels");
      onValue(levelsRef, (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.val();
          const list = Object.keys(data).map(key => ({
            firebaseId: key,
            ...data[key]
          }));
          setLevels(list);
        } else {
          setLevels([]);
        }
      }, (error) => {
        showToast("Failed to fetch curriculum levels.", "error");
      });

      // Stream Media Entry Items
      const mediaRef = ref(db, "media");
      onValue(mediaRef, (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.val();
          const list = Object.keys(data).map(key => ({
            firebaseId: key,
            ...data[key]
          }));
          setMediaList(list);
        } else {
          setMediaList([]);
        }
      }, (error) => {
        showToast("Failed to fetch media entry logs.", "error");
      });
    } catch (err) {
      console.error(err);
      setUsingMock(true);
    }
  };

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast(prev => ({ ...prev, show: false }));
    }, 4500);
  };

  const handleAddCourse = async (e) => {
    e.preventDefault();
    if (!courseInput.trim()) return;

    if (usingMock) {
      const newId = `course_${Date.now()}`;
      const newCourse = { firebaseId: newId, title: courseInput.trim() };
      setCourses(prev => [...prev, newCourse]);
      showToast(`Created Local Course: "${courseInput}"`);
    } else {
      try {
        const courseRef = push(ref(db, "courses"));
        await set(courseRef, { title: courseInput.trim() });
        showToast(`Successfully registered Course to Database!`);
      } catch (error) {
        showToast("Failed to register Course to Firebase.", "error");
      }
    }
    setCourseInput("");
    setShowCourseModal(false);
  };

  const handleAddLevel = async (e) => {
    e.preventDefault();
    if (!levelInput.trim()) return;
    if (!selectedCourse) {
      showToast("Please assign a parent course first.", "error");
      return;
    }

    if (usingMock) {
      const newId = `level_${Date.now()}`;
      const newLevel = { 
        firebaseId: newId, 
        title: levelInput.trim(), 
        courseKey: selectedCourse 
      };
      setLevels(prev => [...prev, newLevel]);
      setSelectedLevel(newId);
      showToast(`Created Local Level: "${levelInput}"`);
    } else {
      try {
        const levelRef = push(ref(db, "levels"));
        await set(levelRef, { 
          title: levelInput.trim(), 
          courseKey: selectedCourse 
        });
        showToast(`Successfully registered Level to Database!`);
      } catch (error) {
        showToast("Failed to deploy Level node to Firebase.", "error");
      }
    }
    setLevelInput("");
    setShowLevelModal(false);
  };

  const uploadFile = async (file, folder) => {
    if (usingMock) {
      return `https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=60`;
    }
    try {
      const uniqueFileName = `${folder}/${Date.now()}-${file.name}`;
      const fileRef = storageRef(storage, uniqueFileName);
      await uploadBytes(fileRef, file);
      return await getDownloadURL(fileRef);
    } catch (err) {
      console.error(err);
      throw new Error(`Failed to upload ${file.name}`);
    }
  };

  const handleImages = (e) => {
    const files = [...e.target.files];
    const formatted = files.map((file, index) => ({
      file,
      preview: URL.createObjectURL(file),
      title: "",
      author: "",
      id: `new-${Date.now()}-${index}`,
    }));
    setImages(prev => [...prev, ...formatted]);
  };

  const updateImageData = (index, field, value) => {
    const updated = [...images];
    updated[index][field] = value;
    setImages(updated);
  };

  const removeImage = (index) => {
    const updated = [...images];
    updated.splice(index, 1);
    setImages(updated);
  };

  const removeExistingImage = (idx) => {
    setExistingImages(prev => prev.filter((_, index) => index !== idx));
  };

  const startEdit = (media) => {
    setIsEditing(true);
    setEditingMediaId(media.firebaseId);
    
    setTitle(media.title);
    setIndexNumber(media.indexNumber !== undefined ? String(media.indexNumber) : "");
    setSelectedCourse(media.courseKey);
    setSelectedLevel(media.levelId || "");
    
    setVideoUrlInput(media.videoUrl || "");
    setExistingAudioUrl(media.audioUrl || "");
    setExistingImages(media.images || []);
    
    setAudio(null);
    setImages([]);

    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    showToast("Loaded entry into active editor.", "info");
  };

  const cancelEdit = () => {
    setIsEditing(false);
    setEditingMediaId(null);
    resetForm();
    showToast("Editing mode cancelled.", "info");
  };

  const resetForm = () => {
    setTitle("");
    setIndexNumber("");
    setSelectedCourse("");
    setSelectedLevel("");
    setVideoUrlInput("");
    setAudio(null);
    setImages([]);
    setExistingAudioUrl("");
    setExistingImages([]);
    setIsEditing(false);
    setEditingMediaId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedCourse) {
      showToast("Please choose or create an associated course first.", "error");
      return;
    }
    if (!selectedLevel) {
      showToast("Please choose or register a syllabus level for this course.", "error");
      return;
    }

    try {
      setLoading(true);

      const finalVideoUrl = extractYouTubeEmbedUrl(videoUrlInput);

      let finalAudioUrl = existingAudioUrl;
      if (audio) {
        showToast("Uploading audio media block...", "info");
        finalAudioUrl = await uploadFile(audio, "audios");
      }

      let uploadedImages = [...existingImages];
      if (images.length > 0) {
        showToast("Compressing and uploading images...", "info");
        for (const item of images) {
          const imageUrl = await uploadFile(item.file, "images");
          uploadedImages.push({
            id: `img-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
            title: item.title || "Untitled Graphic",
            url: imageUrl,
            author: item.author || "Unknown Specialist",
          });
        }
      }

      const courseObj = courses.find(c => c.firebaseId === selectedCourse);
      const levelObj = levels.find(l => l.firebaseId === selectedLevel);
      
      const finalData = {
        title: title.trim(),
        indexNumber: indexNumber !== "" ? Number(indexNumber) : "",
        courseKey: selectedCourse,
        courseTitle: courseObj ? courseObj.title : "Unassigned Course",
        levelId: selectedLevel,
        levelTitle: levelObj ? levelObj.title : "Unassigned Syllabus Level",
        videoUrl: finalVideoUrl,
        audioUrl: finalAudioUrl,
        images: uploadedImages,
        updatedAt: new Date().toISOString(),
        createdAt: isEditing 
          ? (mediaList.find(m => m.firebaseId === editingMediaId)?.createdAt || new Date().toISOString())
          : new Date().toISOString()
      };

      if (usingMock) {
        if (isEditing) {
          setMediaList(prev => prev.map(item => item.firebaseId === editingMediaId ? { ...item, ...finalData } : item));
          showToast("Mock media entry updated successfully!");
        } else {
          const mockId = `media_${Date.now()}`;
          setMediaList(prev => [...prev, { firebaseId: mockId, ...finalData }]);
          showToast("Mock media entry created successfully!");
        }
      } else {
        if (isEditing) {
          const mediaItemRef = ref(db, `media/${editingMediaId}`);
          await set(mediaItemRef, finalData);
          showToast("Database entry modified successfully!");
        } else {
          const newMediaRef = push(ref(db, "media"));
          await set(newMediaRef, finalData);
          showToast("New media bundle deployed to production DB!");
        }
      }

      resetForm();
    } catch (error) {
      console.error(error);
      showToast("Media process operation encountered an error.", "error");
    } finally {
      setLoading(false);
    }
  };

  const triggerDelete = (id) => {
    setConfirmDelete({ show: true, id });
  };

  const confirmAndExecuteDelete = async () => {
    const id = confirmDelete.id;
    if (!id) return;

    try {
      setLoading(true);
      if (usingMock) {
        setMediaList(prev => prev.filter(item => item.firebaseId !== id));
        showToast("Mock entry purged.", "success");
      } else {
        const mediaItemRef = ref(db, `media/${id}`);
        await remove(mediaItemRef);
        showToast("Production entry securely purged.", "success");
      }
    } catch (err) {
      console.error(err);
      showToast("Could not complete database delete query.", "error");
    } finally {
      setLoading(false);
      setConfirmDelete({ show: false, id: null });
    }
  };

  // Perform filtering first
  const filteredMediaList = mediaList.filter(item => {
    if (!item) return false;
    const itemTitle = (item.title || "").toLowerCase();
    const itemCourseTitle = (item.courseTitle || "").toLowerCase();
    const itemLevelTitle = (item.levelTitle || "").toLowerCase();
    const searchVal = (searchQuery || "").toLowerCase();

    const matchesSearch = itemTitle.includes(searchVal) || 
                          itemCourseTitle.includes(searchVal) || 
                          itemLevelTitle.includes(searchVal);
    const matchesCourse = filterCourse === "" || item.courseKey === filterCourse;
    const matchesLevel = filterLevel === "" || item.levelId === filterLevel;
    
    return matchesSearch && matchesCourse && matchesLevel;
  });

  // Sort logically by defined custom Index Number first (with unindexed elements at the bottom)
  const sortedAndFilteredMedia = [...filteredMediaList].sort((a, b) => {
    const valA = a.indexNumber !== undefined && a.indexNumber !== "" ? Number(a.indexNumber) : 999999;
    const valB = b.indexNumber !== undefined && b.indexNumber !== "" ? Number(b.indexNumber) : 999999;
    
    if (valA !== valB) {
      return valA - valB;
    }
    // Fallback to creation date descending
    return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
  });

  // Level Options dynamic subset for current active form
  const activeCourseLevels = levels.filter(lvl => lvl.courseKey === selectedCourse);

  // Level Options dynamic subset for the filter sidebar panel
  const filterCourseLevels = levels.filter(lvl => lvl.courseKey === filterCourse);

  const totalStats = {
    courses: courses.length,
    levels: levels.length,
    bundles: mediaList.length
  };

  return (
    <>
    <AdminNavbar usingMock={usingMock} setUsingMock={setUsingMock} stats={totalStats} />
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-indigo-600 selection:text-white pb-20">
      
      {/* Light-themed Dynamic Toast Popup Notification */}
      {toast.show && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-4 rounded-xl shadow-xl border border-slate-200/80 max-w-md animate-bounce bg-white transition-all">
          {toast.type === "success" && <div className="text-emerald-600"><Icons.Check /></div>}
          {toast.type === "error" && <div className="text-rose-600"><Icons.XCircle /></div>}
          {toast.type === "info" && <div className="text-indigo-600"><Icons.Database /></div>}
          <p className="text-sm font-semibold tracking-wide text-slate-800">{toast.message}</p>
        </div>
      )}

      {/* Light-themed Delete Confirmation Modal Overlay */}
      {confirmDelete.show && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200/60 rounded-2xl max-w-md w-full p-6 shadow-2xl relative animate-in zoom-in-95 duration-250">
            <h3 className="text-xl font-extrabold text-slate-900 mb-2">Delete Media Bundle?</h3>
            <p className="text-slate-600 text-sm mb-6 leading-relaxed">
              This action is permanent. This entry and its references will be detached from your active courses.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setConfirmDelete({ show: false, id: null })}
                className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 transition text-slate-700 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={confirmAndExecuteDelete}
                className="px-5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 transition text-white text-sm font-semibold shadow-md shadow-rose-600/10"
              >
                Delete File
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Light-themed Add Course Modal Popup */}
      {showCourseModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200/60 rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <button 
              onClick={() => setShowCourseModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition"
            >
              <Icons.Close />
            </button>
            <h3 className="text-lg font-extrabold text-slate-900 mb-4 flex items-center gap-2">
              <Icons.Folder /> Register New Course
            </h3>
            <form onSubmit={handleAddCourse}>
              <div className="mb-4">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Course Name</label>
                <input
                  type="text"
                  placeholder="e.g. Advanced System Engineering"
                  value={courseInput}
                  onChange={(e) => setCourseInput(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                  required
                />
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowCourseModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-md shadow-indigo-600/10 transition"
                >
                  Save Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Light-themed Add Syllabus Level Modal Popup */}
      {showLevelModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200/60 rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <button 
              onClick={() => setShowLevelModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition"
            >
              <Icons.Close />
            </button>
            <h3 className="text-lg font-extrabold text-slate-900 mb-4 flex items-center gap-2">
              <Icons.Bookmark /> Create Level Structure Node
            </h3>
            <p className="text-slate-600 text-xs mb-4 leading-relaxed">
              Adding a sub-chapter or module structure level to <strong className="text-slate-800">{courses.find(c => c.firebaseId === selectedCourse)?.title}</strong>.
            </p>
            <form onSubmit={handleAddLevel}>
              <div className="mb-4">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Level Title</label>
                <input
                  type="text"
                  placeholder="e.g. Chapter 1: Introduction Framework Setup"
                  value={levelInput}
                  onChange={(e) => setLevelInput(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                  required
                />
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowLevelModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-md shadow-indigo-600/10 transition"
                >
                  Add Level
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT SIDE: Media Creation/Editing form */}
          <div ref={formRef} className="lg:col-span-5 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-md self-start">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                {isEditing ? (
                  <span className="text-indigo-600 flex items-center gap-2">
                    <Icons.Edit /> Edit Media Asset
                  </span>
                ) : (
                  <span className="text-emerald-600 flex items-center gap-2">
                    <Icons.Plus /> Upload New Media
                  </span>
                )}
              </h2>
              {isEditing && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="text-xs text-rose-600 hover:text-rose-700 font-bold uppercase tracking-wider border border-rose-200 px-2.5 py-1 rounded-md bg-rose-50 transition"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Course Selection Dropdown */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500">1. Select Associated Course</label>
                 
                </div>
                <select
                  value={selectedCourse}
                  onChange={(e) => {
                    setSelectedCourse(e.target.value);
                    setSelectedLevel(""); // reset selected level when course changes
                  }}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-850 focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition cursor-pointer font-medium text-sm"
                  required
                >
                  <option value="" disabled className="text-slate-400">Choose Course...</option>
                  {courses.map((course) => (
                    <option key={course.firebaseId} value={course.firebaseId}>
                      {course.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Dynamic Level Selection Section */}
              <div className={`transition-all duration-300 ${selectedCourse ? 'opacity-100' : 'opacity-50 pointer-events-none'}`}>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    2. Select Course Level Structure
                  </label>
                  
                </div>
                
                {selectedCourse ? (
                  <select
                    value={selectedLevel}
                    onChange={(e) => setSelectedLevel(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-850 focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition cursor-pointer font-medium text-sm"
                    required
                  >
                    <option value="" disabled className="text-slate-400">Choose Syllabus Level...</option>
                    {activeCourseLevels.map((lvl) => (
                      <option key={lvl.firebaseId} value={lvl.firebaseId}>
                        {lvl.title}
                      </option>
                    ))}
                    {activeCourseLevels.length === 0 && (
                      <option disabled value="">(No levels registered yet for this course)</option>
                    )}
                  </select>
                ) : (
                  <div className="w-full px-4 py-3 bg-slate-100/50 border border-dashed border-slate-200 text-slate-400 text-xs rounded-xl flex items-center gap-2 font-medium">
                    <Icons.Bookmark /> Choose a parent course above to unlock level assignment
                  </div>
                )}
              </div>

              {/* Media Title Field & Index Grid */}
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">Media Title</label>
                  <input
                    type="text"
                    placeholder="Provide an engaging title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition text-sm font-medium"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">Index No.</label>
                  <input
                    type="number"
                    placeholder="e.g. 1"
                    value={indexNumber}
                    onChange={(e) => setIndexNumber(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition text-sm font-medium text-center"
                    min="0"
                  />
                </div>
              </div>

              {/* YouTube Embed / Iframe Source section */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80">
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-3 flex items-center gap-1.5">
                  <Icons.Video /> YouTube Video / Embed Snippet
                </label>
                <textarea
                  rows="3"
                  placeholder="Paste YouTube Link or Full Iframe Embed Code..."
                  value={videoUrlInput}
                  onChange={(e) => setVideoUrlInput(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition font-medium"
                />
                <p className="text-[10px] text-slate-500 mt-1.5 leading-relaxed font-medium">
                  Tip: You can paste a simple video link or standard <code className="text-indigo-600">&lt;iframe&gt;</code> code directly.
                </p>

                {/* Staged Youtube Iframe Preview inside the form */}
                {videoUrlInput && (
                  <div className="mt-4">
                    <p className="text-[10px] text-indigo-600 mb-1.5 font-bold uppercase tracking-wider">Live Embed Preview</p>
                    <div className="relative aspect-video rounded-xl overflow-hidden bg-black border border-slate-200">
                      <iframe
                        className="absolute top-0 left-0 w-full h-full"
                        src={extractYouTubeEmbedUrl(videoUrlInput)}
                        title="YouTube Video Preview"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allowFullScreen
                      ></iframe>
                    </div>
                  </div>
                )}
              </div>

              {/* Audio Block Section */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80">
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-3 flex items-center gap-1.5">
                  <Icons.Audio /> Audio Asset File
                </label>
                <input
                  type="file"
                  accept="audio/*"
                  onChange={(e) => setAudio(e.target.files[0])}
                  className="block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-200 file:text-slate-700 hover:file:bg-slate-300 transition cursor-pointer"
                />

                {isEditing && existingAudioUrl && !audio && (
                  <div className="mt-3">
                    <p className="text-[10px] text-slate-500 mb-1 font-semibold uppercase">Current Saved Audio</p>
                    <audio src={existingAudioUrl} controls className="w-full mt-1.5" />
                  </div>
                )}
                {audio && (
                  <div className="mt-3">
                    <p className="text-[10px] text-indigo-600 mb-1 font-semibold uppercase">New Audio Preview Staged</p>
                    <audio src={URL.createObjectURL(audio)} controls className="w-full mt-1.5" />
                  </div>
                )}
              </div>

              {/* Image Attachments Grid */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80">
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-3 flex items-center gap-1.5">
                  <Icons.Image /> Image Attachments Grid
                </label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImages}
                  className="block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-200 file:text-slate-700 hover:file:bg-slate-300 transition cursor-pointer"
                />

                {/* Combined Image list management (Existing + New) */}
                {(existingImages.length > 0 || images.length > 0) && (
                  <div className="mt-4 space-y-3 max-h-80 overflow-y-auto pr-1">
                    <p className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider border-b border-slate-200 pb-1">Image Items Map</p>
                    
                    {/* Existing Images managed */}
                    {existingImages.map((img, idx) => (
                      <div key={img.id} className="flex gap-3 bg-white p-2.5 rounded-lg border border-slate-200 items-center justify-between shadow-sm">
                        <img src={img.url} alt="" className="w-12 h-12 rounded object-cover border border-slate-100" />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-slate-800 font-semibold truncate">{img.title || "Untitled"}</p>
                          <p className="text-[10px] text-slate-500 truncate">By {img.author || "Unknown"}</p>
                          <span className="text-[8px] bg-slate-100 border border-slate-200 px-1 py-0.5 text-slate-600 rounded uppercase font-bold">Saved Asset</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeExistingImage(idx)}
                          className="text-rose-600 hover:text-rose-700 p-1.5 bg-rose-50 hover:bg-rose-100 rounded transition"
                        >
                          <Icons.Trash />
                        </button>
                      </div>
                    ))}

                    {/* Newly staged image entries */}
                    {images.map((item, index) => (
                      <div key={item.id} className="bg-indigo-50/50 p-3 rounded-lg border border-indigo-100 space-y-2">
                        <div className="flex gap-3 items-center justify-between">
                          <img src={item.preview} alt="" className="w-12 h-12 rounded object-cover border border-indigo-100" />
                          <div className="flex-1">
                            <span className="text-[8px] bg-indigo-100 text-indigo-750 px-1.5 py-0.5 rounded uppercase font-bold tracking-wider">Staging Upload</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeImage(index)}
                            className="text-rose-600 hover:text-rose-700 p-1.5 bg-rose-50 hover:bg-rose-100 rounded transition"
                          >
                            <Icons.Trash />
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            placeholder="Image Caption"
                            value={item.title}
                            onChange={(e) => updateImageData(index, "title", e.target.value)}
                            className="px-2 py-1 bg-white border border-slate-200 rounded text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
                          />
                          <input
                            type="text"
                            placeholder="Author Name"
                            value={item.author}
                            onChange={(e) => updateImageData(index, "author", e.target.value)}
                            className="px-2 py-1 bg-white border border-slate-200 rounded text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Submission CTA Trigger */}
              <button
                type="submit"
                disabled={loading}
                className={`w-full py-3.5 px-4 rounded-xl font-bold tracking-wide text-sm flex items-center justify-center gap-2 transition duration-200 shadow-md ${
                  loading
                    ? "bg-indigo-100 text-indigo-400 cursor-not-allowed border border-indigo-200"
                    : isEditing
                    ? "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/10"
                    : "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/10"
                }`}
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-indigo-600" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Processing Stream Upload...
                  </>
                ) : isEditing ? (
                  "Apply Changes & Resave"
                ) : (
                  "Upload Bundle to Production"
                )}
              </button>

            </form>
          </div>

          {/* RIGHT SIDE: Interactive list and search console */}
          <div className="lg:col-span-7 flex flex-col space-y-6">
            
            {/* Filtering Utilities Dashboard with cascading Level filter */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 flex flex-col gap-4 shadow-md">
              
              {/* Dynamic search bar */}
              <div className="relative w-full">
                <span className="absolute inset-y-0 left-3 flex items-center text-slate-400">
                  <Icons.Search />
                </span>
                <input
                  type="text"
                  placeholder="Search media files, levels, courses or authors..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-855 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition font-medium"
                />
              </div>

              {/* Cascade Filter Select Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full">
                
                {/* Course Filter */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Syllabus Course:</span>
                  <select
                    value={filterCourse}
                    onChange={(e) => setFilterCourse(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-semibold cursor-pointer focus:outline-none focus:bg-white focus:border-indigo-500"
                  >
                    <option value="">All Registered Courses</option>
                    {courses.map(course => (
                      <option key={course.firebaseId} value={course.firebaseId}>
                        {course.title}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Level Filter (Disabled until course is chosen) */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Level Structure:</span>
                  <select
                    disabled={!filterCourse}
                    value={filterLevel}
                    onChange={(e) => setFilterLevel(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-semibold cursor-pointer focus:outline-none focus:bg-white focus:border-indigo-500 disabled:opacity-55 disabled:cursor-not-allowed"
                  >
                    <option value="">All Active Levels</option>
                    {filterCourseLevels.map(lvl => (
                      <option key={lvl.firebaseId} value={lvl.firebaseId}>
                        {lvl.title}
                      </option>
                    ))}
                  </select>
                </div>

              </div>

            </div>

            {/* Media Content Grid / Card List */}
            <div className="space-y-4">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-2 px-1">
                Uploaded Records Vault ({sortedAndFilteredMedia.length} Entries)
              </h3>

              {sortedAndFilteredMedia.length === 0 ? (
                <div className="bg-white border border-slate-200/80 rounded-2xl p-12 text-center shadow-sm">
                  <div className="inline-block p-4 rounded-full bg-slate-50 mb-3 text-slate-400">
                    <Icons.Folder />
                  </div>
                  <h4 className="font-bold text-slate-700">No Media Assets Found</h4>
                  <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">Adjust your search parameters, choose another course filter, or generate a brand new deployment block.</p>
                </div>
              ) : (
                sortedAndFilteredMedia.map((media) => (
                  <div 
                    key={media.firebaseId} 
                    className="bg-white hover:bg-slate-50/40 border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition duration-200 group flex flex-col space-y-4"
                  >
                    
                    {/* Header: Title and Course Title */}
                    <div className="flex justify-between items-start gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap gap-2 mb-2">
                          <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-650 border border-indigo-100">
                            {media.courseTitle}
                          </span>
                          
                          {/* Structured Level Badge Display */}
                          {media.levelTitle && (
                            <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                              {media.levelTitle}
                            </span>
                          )}
                        </div>

                        <h4 className="text-base font-bold text-slate-900 tracking-tight leading-snug truncate group-hover:text-indigo-600 transition flex items-center gap-2">
                          {media.indexNumber !== undefined && media.indexNumber !== "" && (
                            <span className="flex-shrink-0 inline-flex items-center justify-center px-2 py-0.5 rounded text-xs font-black bg-indigo-100 text-indigo-700 border border-indigo-200" title={`Sequence Index: ${media.indexNumber}`}>
                              #{media.indexNumber}
                            </span>
                          )}
                          <span className="truncate">{media.title}</span>
                        </h4>
                        <p className="text-[10px] text-slate-400 font-medium mt-1">
                          Deployed on {media.createdAt ? new Date(media.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : "N/A"}
                        </p>
                      </div>

                      {/* Management Trigger actions */}
                      <div className="flex items-center gap-1.5 opacity-100 sm:opacity-0 group-hover:opacity-100 transition duration-150">
                        <button
                          onClick={() => startEdit(media)}
                          className="p-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-lg border border-indigo-100 transition"
                          title="Edit Entry"
                        >
                          <Icons.Edit />
                        </button>
                        <button
                          onClick={() => triggerDelete(media.firebaseId)}
                          className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg border border-rose-100 transition"
                          title="Purge Entry"
                        >
                          <Icons.Trash />
                        </button>
                      </div>
                    </div>

                    {/* Integrated Rich Previews (Responsive YouTube Embed & Audio) */}
                    {(media.videoUrl || media.audioUrl) && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                        {media.videoUrl && (
                          <div className="space-y-1.5">
                            <span className="text-[9px] font-bold tracking-widest text-slate-500 uppercase flex items-center gap-1">
                              <Icons.Video /> Video Feed
                            </span>
                            <div className="relative aspect-video rounded-xl bg-black border border-slate-200 overflow-hidden shadow-sm">
                              <iframe
                                className="absolute top-0 left-0 w-full h-full border-0"
                                src={media.videoUrl}
                                title={media.title || "YouTube video player"}
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                referrerPolicy="strict-origin-when-cross-origin"
                                allowFullScreen
                              ></iframe>
                            </div>
                          </div>
                        )}
                        {media.audioUrl && (
                          <div className="space-y-1.5 flex flex-col justify-end">
                            <span className="text-[9px] font-bold tracking-widest text-slate-500 uppercase flex items-center gap-1">
                              <Icons.Audio /> Audio Asset
                            </span>
                            <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl flex items-center justify-center min-h-[50px] shadow-inner">
                              <audio src={media.audioUrl} controls className="w-full" />
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Embedded Image Slide Carousel / Gallery */}
                    {media.images && media.images.length > 0 && (
                      <div className="pt-2">
                        <span className="text-[9px] font-bold tracking-widest text-slate-500 uppercase mb-2 block flex items-center gap-1">
                          <Icons.Image /> Photo Vault Stack ({media.images.length})
                        </span>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                          {media.images.map((img, i) => (
                            <div key={img.id || i} className="group/item relative rounded-xl border border-slate-200 bg-slate-100 overflow-hidden shadow-sm aspect-[4/3]">
                              <img src={img.url} alt="" className="w-full h-full object-cover group-hover/item:scale-105 transition duration-300" />
                              <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/10 to-transparent flex flex-col justify-end p-2.5 opacity-0 group-hover/item:opacity-100 transition duration-200">
                                <p className="text-[10px] font-bold text-white truncate">{img.title || "Image File"}</p>
                                <p className="text-[8px] text-slate-300 truncate">By {img.author || "Unknown"}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  </div>
                ))
              )}
            </div>

          </div>

        </div>
      </main>
    </div>
    </>
  );
}