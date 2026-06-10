import React, { useState, useRef, useEffect } from 'react';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getDatabase, ref, set, onValue, push, remove, get } from 'firebase/database';
import { getStorage, ref as sRef, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { 
  Heart, 
  MessageCircle, 
  Play, 
  Pause, 
  Video, 
  Image as ImageIcon, 
  Music, 
  FileText, 
  Send, 
  Sparkles, 
  Compass, 
  Plus, 
  Trash2, 
  Search, 
  X, 
  ChevronDown, 
  ChevronUp, 
  CornerDownRight,
  User,
  Check,
  Radio,
  Volume2,
  VolumeX,
  UploadCloud,
  Loader2,
  Zap,
  Users
} from 'lucide-react';
import Navbar from './Navbar';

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

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const db = getDatabase(app);
const storage = getStorage(app);

const getOrCreateUserId = () => {
  let id = localStorage.getItem("userId");
  if (!id) {
    id = "user_" + Math.random().toString(36).substring(2, 11);
    localStorage.setItem("userId", id);
  }
  return id;
};

const currentUserId = getOrCreateUserId();

const formatTimeAgo = (timestamp) => {
  if (!timestamp) return 'Just now';
  const now = Date.now();
  const diffMs = now - timestamp;
  const diffSecs = Math.floor(diffMs / 1000);
  
  if (diffSecs < 10) return 'Just now';
  if (diffSecs < 60) return `${diffSecs}s ago`;
  
  const diffMins = Math.floor(diffSecs / 60);
  if (diffMins < 60) return `${diffMins}m ago`;
  
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
};

const formatAudioTime = (seconds) => {
  if (isNaN(seconds) || seconds === null) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
};

const formatFileSize = (bytes) => {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

const compressImage = (file, maxWidth = 1200, maxHeight = 1200, quality = 0.75) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (blob) {
              const compressedFile = new File([blob], file.name.replace(/\.[^/.]+$/, "") + "_compressed.jpg", {
                type: 'image/jpeg',
                lastModified: Date.now()
              });
              resolve({
                file: compressedFile,
                originalSize: file.size,
                compressedSize: compressedFile.size
              });
            } else {
              reject(new Error("Canvas blob conversion failed"));
            }
          },
          'image/jpeg',
          quality
        );
      };
      img.onerror = (err) => reject(err);
    };
    reader.onerror = (err) => reject(err);
  });
};

const compressVideo = (file, maxWidth = 640, maxHeight = 360, bitrate = 800000) => {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.src = URL.createObjectURL(file);
    video.muted = true;
    video.playsInline = true;
    video.setAttribute('webkit-playsinline', 'true');
    
    video.onloadedmetadata = () => {
      let width = video.videoWidth || 640;
      let height = video.videoHeight || 360;
      
      if (width > height) {
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }
      
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      const stream = canvas.captureStream(20);
      
      let options = { mimeType: 'video/webm;codecs=vp8', videoBitsPerSecond: bitrate };
      if (!MediaRecorder.isTypeSupported(options.mimeType)) {
        options = { mimeType: 'video/webm', videoBitsPerSecond: bitrate };
      }
      if (!MediaRecorder.isTypeSupported(options.mimeType)) {
        options = { videoBitsPerSecond: bitrate };
      }
      
      try {
        const mediaRecorder = new MediaRecorder(stream, options);
        const chunks = [];
        mediaRecorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) chunks.push(e.data);
        };
        
        mediaRecorder.onstop = () => {
          const blob = new Blob(chunks, { type: 'video/webm' });
          const compressedFile = new File([blob], file.name.replace(/\.[^/.]+$/, "") + "_compressed.webm", {
            type: 'video/webm',
            lastModified: Date.now()
          });
          
          resolve({
            file: compressedFile,
            originalSize: file.size,
            compressedSize: compressedFile.size
          });
          
          URL.revokeObjectURL(video.src);
        };
        
        mediaRecorder.start();
        video.play();
        
        const drawFrame = () => {
          if (!video.paused && !video.ended) {
            ctx.drawImage(video, 0, 0, width, height);
            requestAnimationFrame(drawFrame);
          }
        };
        
        video.onplay = () => {
          drawFrame();
        };
        
        const recordDuration = (video.duration && isFinite(video.duration)) ? video.duration : 60;
        setTimeout(() => {
          if (mediaRecorder.state === 'recording') {
            video.pause();
            mediaRecorder.stop();
          }
        }, recordDuration * 1000);
        
      } catch (err) {
        reject(err);
      }
    };
    
    video.onerror = (err) => reject(err);
  });
};


function SimpleAudioPlayer({ src, title, audioDuration }) {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
  }, [src]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().then(() => {
        setIsPlaying(true);
      }).catch(err => {
        console.error("Audio playback error:", err);
      });
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration || 0);
    }
  };

  const handleScrub = (e) => {
    const value = parseFloat(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = value;
      setCurrentTime(value);
    }
  };

  const toggleMute = () => {
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  return (
    <div className="glass-panel rounded-2xl p-4 flex flex-col gap-3 border-white/90 shadow-sm relative overflow-hidden mt-3">
      <div className="absolute inset-0 bg-gradient-to-r from-pink-500/5 to-purple-500/5 pointer-events-none" />
      
      <audio 
        ref={audioRef}
        src={src}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={() => setIsPlaying(false)}
        preload="none"
      />

      <div className="flex items-center gap-4 relative z-10">
        <button 
          onClick={togglePlay}
          className={`w-11 h-11 rounded-full flex items-center justify-center transition-all shadow-md shrink-0 ${
            isPlaying 
            ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white animate-pulse' 
            : 'bg-white text-purple-600 hover:bg-purple-600 hover:text-white border border-purple-100'
          }`}
        >
          {isPlaying ? (
            <Pause className="w-5 h-5 fill-current" />
          ) : (
            <Play className="w-5 h-5 fill-current translate-x-0.5" />
          )}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <p className="text-xs font-extrabold text-slate-800 truncate">{title || 'Acoustic Soundtrack'}</p>
            <button 
              type="button"
              onClick={toggleMute} 
              className="text-slate-400 hover:text-purple-600 p-1"
              title={isMuted ? "Unmute" : "Mute"}
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
          
          <div className="flex items-center gap-2 mt-2">
            <input 
              type="range"
              min="0"
              max={duration || 100}
              value={currentTime}
              onChange={handleScrub}
              className="w-full h-1 bg-indigo-900/10 rounded-lg appearance-none cursor-pointer accent-purple-600 transition-all focus:outline-none"
              style={{
                background: `linear-gradient(to right, #9333ea 0%, #9333ea ${(currentTime / (duration || 100)) * 100}%, #e2e8f0 ${(currentTime / (duration || 100)) * 100}%, #e2e8f0 100%)`
              }}
            />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between text-[10px] text-slate-500 font-bold font-mono px-1">
        <span>{formatAudioTime(currentTime)}</span>
        <span>{duration ? formatAudioTime(duration) : (audioDuration || "3:30")}</span>
      </div>
    </div>
  );
}

export default function App() {
  const [posts, setPosts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [feedView, setFeedView] = useState('global'); // 'global' or 'my-posts'

  const [currentUser, setCurrentUser] = useState({
    name: 'Jane Doe',
    handle: '@janedoe_creative',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    badge: 'Fluid Creator'
  });
  const [userLikes, setUserLikes] = useState({});

  // LikedBy Detail Modal states
  const [activeLikerPostId, setActiveLikerPostId] = useState(null);
  const [likersList, setLikersList] = useState([]);

  // Profile Editor Modal states
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState('');
  const [editHandle, setEditHandle] = useState('');
  const [editAvatar, setEditAvatar] = useState('');
  const [editBadge, setEditBadge] = useState('');

  // Draft Creator states
  const [isCreatingPost, setIsCreatingPost] = useState(false);
  const [newPostType, setNewPostType] = useState('text');
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostMedia, setNewPostMedia] = useState('');
  const [newPostAudioTitle, setNewPostAudioTitle] = useState('');
  const [newPostTags, setNewPostTags] = useState('');
  
  // Comments draw states
  const [activeCommentPostId, setActiveCommentPostId] = useState(null);
  const [commentInputs, setCommentInputs] = useState({});

  // Threaded nested comments states
  const [activeReplyCommentId, setActiveReplyCommentId] = useState(null);
  const [replyInputs, setReplyInputs] = useState({});
  const [collapsedComments, setCollapsedComments] = useState({});

  // Toast notifications
  const [notification, setNotification] = useState(null);

  // Live heart-beat timers refresh counter
  const [timeTick, setTimeTick] = useState(0);

  // Storage uploads and live compressor telemetry trackers
  const [uploading, setUploading] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [compressionStats, setCompressionStats] = useState(null);

  // 15-second background updates call for dynamic timings refresh
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeTick(prev => prev + 1);
    }, 15000); 
    return () => clearInterval(timer);
  }, []);


   const fetchUserProfile = async (targetId) => {
      const userRef = ref(db, `users/${targetId}`);
      try {
        const snapshot = await get(userRef);
        if (snapshot.exists()) {
          const data = snapshot.val();
          setCurrentUser({
    name: data.name || "",
    handle: data.handle || "",
    avatar: data.avatar || "",
    badge: data.badge || ""
  });
        } else {
          setCurrentUser({
    name: "",
    handle:  "",
    avatar: "",
    badge: ""
  });
        }
      } catch (error) {
        console.error("Firebase Read Error:", error);
      }
    };

    useEffect(() => {
      fetchUserProfile(currentUserId);
    }, [currentUserId]);


  useEffect(() => {
    const postsRef = ref(db, 'posts');

    const unsubPosts = onValue(postsRef, (snapshot) => {
      if (snapshot.exists()) {
        const rawPosts = snapshot.val();
        const now = Date.now();
        const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000; 

        const parsed = Object.entries(rawPosts).reduce((acc, [id, val]) => {
          const createdAt = val.createdAt || (id.startsWith('post_') ? parseInt(id.replace('post_', '')) : now);
          
          if (now - createdAt > ONE_WEEK_MS) {
            remove(ref(db, `posts/${id}`));
            return acc; 
          }

          const commentsArray = val.comments 
            ? Object.entries(val.comments).map(([cId, cVal]) => {
                const commentCreatedAt = cVal.createdAt || now;
                return {
                  id: cId,
                  ...cVal,
                  createdAt: commentCreatedAt,
                  replies: cVal.replies 
                    ? Object.entries(cVal.replies).map(([rId, rVal]) => ({
                        id: rId,
                        ...rVal,
                        createdAt: rVal.createdAt || now
                      }))
                    : []
                };
              })
            : [];

          // Map dynamic LikedBy profiles safely
          const likedByArray = val.likedBy
            ? Object.entries(val.likedBy).map(([uId, uVal]) => ({
                userId: uId,
                name: uVal.name || 'Anonymous User',
                avatar: uVal.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'
              }))
            : [];

          acc.push({
            id,
            type: val.type || 'text',
            authorId: val.authorId || null, 
            author: val.author || { name: 'Anonymous', avatar: '', badge: 'Guest' },
            content: val.content || '',
            mediaUrl: val.mediaUrl || '',
            audioTitle: val.audioTitle,
            audioDuration: val.audioDuration,
            tags: val.tags || [],
            likes: val.likes || 0,
            likedBy: likedByArray,
            createdAt: createdAt,
            comments: commentsArray
          });
          return acc;
        }, []);
        
        parsed.sort((a, b) => b.createdAt - a.createdAt);
        setPosts(parsed);
      } else {
       
      }
    });

    return () => {
      unsubPosts();
    };
  }, []);

  const handleFileUpload = async (e, target = 'post') => {
    const originalFile = e.target.files[0];
    if (!originalFile) return;

    setUploading(true);
    setUploadProgress(0);
    setCompressionStats(null);

    let fileToUpload = originalFile;

    if (originalFile.type.startsWith('image/')) {
      setCompressing(true);
      try {
        const result = await compressImage(originalFile);
        fileToUpload = result.file;
        
        const savedPercentage = Math.round(((result.originalSize - result.compressedSize) / result.originalSize) * 100);
        setCompressionStats({
          originalSize: result.originalSize,
          compressedSize: result.compressedSize,
          savedPercentage: Math.max(0, savedPercentage)
        });
        
        triggerNotification(`Vibe Compressed! Saved ${Math.max(0, savedPercentage)}% space.`);
      } catch (err) {
        console.warn("Image compression skipped:", err);
      } finally {
        setCompressing(false);
      }
    } 
    else if (originalFile.type.startsWith('video/')) {
      setCompressing(true);
      try {
        const result = await compressVideo(originalFile);
        fileToUpload = result.file;
        
        const savedPercentage = Math.round(((result.originalSize - result.compressedSize) / result.originalSize) * 100);
        setCompressionStats({
          originalSize: result.originalSize,
          compressedSize: result.compressedSize,
          savedPercentage: Math.max(0, savedPercentage)
        });
        
        triggerNotification(`Video optimized successfully! Saved ${Math.max(0, savedPercentage)}% space.`);
      } catch (err) {
        console.warn("Video compression skipped:", err);
      } finally {
        setCompressing(false);
      }
    }

    const maxSize = 15 * 1024 * 1024;
    if (fileToUpload.size > maxSize) {
      triggerNotification("The file is too heavy! Limit is 15MB.");
      setUploading(false);
      return;
    }

    const fileExt = fileToUpload.name.split('.').pop();
    const filePath = `${target}s/${currentUserId}/${Date.now()}.${fileExt}`;
    const storageReference = sRef(storage, filePath);
    
    const uploadTask = uploadBytesResumable(storageReference, fileToUpload);

    uploadTask.on('state_changed', 
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        setUploadProgress(Math.round(progress));
      }, 
      (error) => {
        console.error("Firebase Storage Upload Error:", error);
        triggerNotification(`Upload failed: ${error.message}`);
        setUploading(false);
      }, 
      () => {
        getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
          if (target === 'profile') {
            setEditAvatar(downloadURL);
            triggerNotification("Profile picture successfully configured!");
          } else {
            setNewPostMedia(downloadURL);
            triggerNotification("Aesthetic uploaded to Cloud Storage!");
          }
          setUploading(false);
        });
      }
    );
          setUploading(false);

  };

  // const handleLike = (postId) => {
  //   const isLiked = !!userLikes[postId];
  //   const newLikeStatus = !isLiked;

  //   // 1. Update Current User's Likes Map
  //   set(ref(db, `users/${currentUserId}/likes/${postId}`), newLikeStatus ? true : null);

  //   // 2. Write display name and avatar into posts/${postId}/likedBy/${userId}
  //   const likedByRef = ref(db, `posts/${postId}/likedBy/${currentUserId}`);
  //   set(likedByRef, newLikeStatus ? {
  //     name: currentUser.name,
  //     avatar: currentUser.avatar
  //   } : null);

  //   // 3. Update numerical likes tally for older versions and seeder compatibility
  //   const postLikesRef = ref(db, `posts/${postId}/likes`);
  //   get(postLikesRef).then(snapshot => {
  //     const currentCount = snapshot.val() || 0;
  //     set(postLikesRef, Math.max(0, newLikeStatus ? currentCount + 1 : currentCount - 1));
  //   });
  // };
  const handleLike = (postId) => {
  const isLiked = !!userLikes[postId];
  const newLikeStatus = !isLiked;

  // UI update instantly
  setUserLikes(prev => ({
    ...prev,
    [postId]: newLikeStatus
  }));

  set(ref(db, `users/${currentUserId}/likes/${postId}`),
      newLikeStatus ? true : null);

  const likedByRef = ref(db, `posts/${postId}/likedBy/${currentUserId}`);
  set(likedByRef, newLikeStatus ? {
    name: currentUser.name,
    avatar: currentUser.avatar
  } : null);

     const postLikesRef = ref(db, `posts/${postId}/likes`);
    get(postLikesRef).then(snapshot => {
      const currentCount = snapshot.val() || 0;
      set(postLikesRef, Math.max(0, newLikeStatus ? currentCount + 1 : currentCount - 1));
    });
};


useEffect(() => {
  const likesRef = ref(db, `users/${currentUserId}/likes`);

  return onValue(likesRef, (snapshot) => {
    setUserLikes(snapshot.val() || {});
  });
}, []);

  const handleCommentSubmit = (postId) => {
    const text = commentInputs[postId]?.trim();
    if (!text) return;

    const commentsListRef = ref(db, `posts/${postId}/comments`);
    const newCommentRef = push(commentsListRef);
    
    set(newCommentRef, {
      authorId: currentUserId, // Delete option ensure karne ke liye authorId store karein
      author: currentUser.name,
      avatar: currentUser.avatar,
      text: text,
      createdAt: Date.now(), 
      replies: {}
    }).then(() => {
      setCommentInputs({ ...commentInputs, [postId]: '' });
      triggerNotification('Real-time comment shared!');
    });
  };

  const handleReplySubmit = (postId, commentId) => {
    const text = replyInputs[commentId]?.trim();
    if (!text) return;

    const replyListRef = ref(db, `posts/${postId}/comments/${commentId}/replies`);
    const newReplyRef = push(replyListRef);

    set(newReplyRef, {
      authorId: currentUserId, // Delete option ensure karne ke liye authorId store karein
      author: currentUser.name,
      avatar: currentUser.avatar,
      text: text,
      createdAt: Date.now() 
    }).then(() => {
      setReplyInputs({ ...replyInputs, [commentId]: '' });
      setActiveReplyCommentId(null);
      triggerNotification('Threaded reply published live!');
    });
  };

  const handleDeleteComment = (postId, commentId) => {
    remove(ref(db, `posts/${postId}/comments/${commentId}`))
      .then(() => {
        triggerNotification('Comment deleted successfully.');
      });
  };

  const handleDeleteReply = (postId, commentId, replyId) => {
    remove(ref(db, `posts/${postId}/comments/${commentId}/replies/${replyId}`))
      .then(() => {
        triggerNotification('Reply deleted successfully.');
      });
  };

  const toggleRepliesCollapse = (commentId) => {
    setCollapsedComments(prev => ({
      ...prev,
      [commentId]: !prev[commentId]
    }));
  };

  const handleCreatePost = (e) => {
    e.preventDefault();
    if (uploading) {
      triggerNotification('Please wait for the media file to upload!');
      return;
    }
    if (!newPostContent.trim()) {
      triggerNotification('A description is required first!');
      return;
    }

    let finalMedia = newPostMedia;
    if (!finalMedia) {
      if (newPostType === 'image') {
        finalMedia = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80';
      } else if (newPostType === 'video') {
        finalMedia = 'https://assets.mixkit.co/videos/preview/mixkit-forest-stream-in-the-sunlight-529-large.mp4';
      } else if (newPostType === 'audio') {
        finalMedia = 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3';
      }
    }

    const uniquePostId = "post_" + Date.now();
    const newPostData = {
      type: newPostType,
      authorId: currentUserId, 
      author: {
        name: currentUser.name,
        handle: currentUser.handle,
        avatar: currentUser.avatar,
        badge: currentUser.badge
      },
      content: newPostContent,
      mediaUrl: finalMedia,
      audioTitle: newPostType === 'audio' ? (newPostAudioTitle || 'Liquid Ambient Space') : null,
      audioDuration: newPostType === 'audio' ? '3:45' : null,
      // tags: newPostTags ? newPostTags.split(',').map(t => t.trim()) : ['Glassmorphic', 'LiquidUI', 'FluidArts'],
      likes: 0,
      createdAt: Date.now(), 
      comments: {}
    };

    set(ref(db, `posts/${uniquePostId}`), newPostData)
      .then(() => {
        setIsCreatingPost(false);
        setNewPostContent('');
        setNewPostMedia('');
        setNewPostAudioTitle('');
        setNewPostTags('');
        setCompressionStats(null);
        setFeedView('my-posts'); 
        triggerNotification('New aesthetic published to your timeline!');
      })
      .catch((err) => {
        console.error("Post Creation Error:", err);
        triggerNotification('Error broadcasting post to Database.');
      });
  };

  const handleDeletePost = (postId) => {
    remove(ref(db, `posts/${postId}`))
      .then(() => {
        triggerNotification('Vibe deleted successfully.');
      });
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!editName.trim()) return;

    set(ref(db, `users/${currentUserId}/profile`), {
      name: editName.trim(),
      handle: editHandle.trim() || "@creative_soul",
      avatar: editAvatar.trim() || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80",
      badge: editBadge.trim() || "Fluid Artist"
    }).then(() => {
      setIsEditingProfile(false);
      triggerNotification('Identity transformed in real-time!');
    });
  };

  const filteredPosts = posts.filter(post => {
    if (feedView === 'my-posts' && post.authorId !== currentUserId) {
      return false;
    }
    return searchQuery === '' || 
      post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.author.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
  });

  return (
    <div className="min-h-screen bg-gradient-to-tr from-slate-100 via-[#e0f2fe] to-[#faf5ff] text-slate-800 flex flex-col font-sans pb-10 relative overflow-hidden">
      
      {/* Dynamic Animated Liquid Glass Styles */}
      <style>{`
        @keyframes morph-one {
          0%, 100% { border-radius: 42% 58% 70% 30% / 45% 45% 55% 55%; transform: translate(0, 0) scale(1); }
          33% { border-radius: 70% 30% 52% 48% / 60% 40% 60% 40%; transform: translate(5%, -5%) scale(1.1); }
          66% { border-radius: 50% 50% 30% 70% / 40% 60% 30% 70%; transform: translate(-3%, 7%) scale(0.95); }
        }
        @keyframes morph-two {
          0%, 100% { border-radius: 50% 50% 30% 70% / 50% 60% 40% 60%; transform: translate(0, 0) scale(1); }
          50% { border-radius: 30% 70% 70% 30% / 60% 30% 70% 40%; transform: translate(-8%, 5%) scale(1.15); }
        }
        .liquid-blob-1 {
          animation: morph-one 18s ease-in-out infinite alternate;
        }
        .liquid-blob-2 {
          animation: morph-two 22s ease-in-out infinite alternate;
        }
        .glass-panel {
          background: rgba(255, 255, 255, 0.45);
          backdrop-filter: blur(24px) saturate(180%);
          -webkit-backdrop-filter: blur(24px) saturate(180%);
          border: 1px solid rgba(255, 255, 255, 0.65);
          box-shadow: 0 8px 32px 0 rgba(142, 120, 240, 0.05);
        }
        .glass-panel-heavy {
          background: rgba(255, 255, 255, 0.6);
          backdrop-filter: blur(30px) saturate(200%);
          -webkit-backdrop-filter: blur(30px) saturate(200%);
          border: 1px solid rgba(255, 255, 255, 0.8);
          box-shadow: 0 12px 40px 0 rgba(142, 120, 240, 0.08);
        }
        .glass-button {
          background: rgba(255, 255, 255, 0.55);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.7);
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .glass-button:hover {
          background: rgba(255, 255, 255, 0.85);
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(139, 92, 246, 0.12);
        }
        .glass-input {
          background: rgba(255, 255, 255, 0.4);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          border: 1px solid rgba(255, 255, 255, 0.6);
          transition: all 0.25s ease;
        }
        .glass-input:focus {
          background: rgba(255, 255, 255, 0.85);
          border-color: rgba(167, 139, 250, 0.8);
          box-shadow: 0 0 0 4px rgba(167, 139, 250, 0.15);
        }
        input[type="range"]::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: #7c3aed;
          cursor: pointer;
          transition: transform 0.1s ease;
        }
        input[type="range"]::-webkit-slider-thumb:hover {
          transform: scale(1.3);
        }
      `}</style>

      {/* Floating Liquid Gradients Background Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] bg-gradient-to-tr from-purple-300 via-pink-200 to-indigo-300 rounded-[40%] blur-[100px] opacity-60 pointer-events-none z-0 liquid-blob-1" />
      <div className="absolute bottom-[10%] right-[-10%] w-[55vw] h-[55vw] bg-gradient-to-br from-cyan-200 via-purple-200 to-amber-100 rounded-[50%] blur-[120px] opacity-50 pointer-events-none z-0 liquid-blob-2" />

      {/* Floating Glass Notification Toast */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-white/75 backdrop-blur-xl border border-white/80 px-6 py-4 rounded-2xl shadow-[0_20px_50px_rgba(139,92,246,0.15)] text-sm font-medium text-purple-800 animate-slide-in">
          <Sparkles className="w-5 h-5 text-purple-600 animate-pulse" />
          {notification}
        </div>
      )}

      {}
      {activeLikerPostId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/30 backdrop-blur-sm">
          <div className="glass-panel-heavy rounded-3xl p-6 w-full max-w-sm shadow-2xl relative animate-slide-in">
            <button 
              onClick={() => setActiveLikerPostId(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-1 rounded-full hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-sm font-extrabold text-slate-800 mb-4 flex items-center gap-2">
              <Users className="w-4 h-4 text-purple-600" />
              Who Liked This Vibe
            </h3>
            <div className="space-y-3 max-h-[250px] overflow-y-auto pr-1">
              {likersList.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-4">No likes yet. Be the first!</p>
              ) : (
                likersList.map((liker) => (
                  <div key={liker.userId} className="flex items-center gap-3 bg-white/50 p-2 rounded-xl border border-white/40">
                    <img 
                      src={liker.avatar} 
                      alt={liker.name} 
                      className="w-8 h-8 rounded-full object-cover border-2 border-white shadow-sm"
                      onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'; }}
                    />
                    <span className="text-xs font-bold text-slate-800">{liker.name}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Live Profile Customizer Glass Modal */}
      {isEditingProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md">
          <div className="glass-panel-heavy rounded-3xl p-6 w-full max-w-md shadow-2xl relative animate-slide-in">
            <button 
              onClick={() => setIsEditingProfile(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-1 rounded-full hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
            
            <h2 className="text-lg font-extrabold text-slate-800 mb-4 flex items-center gap-2">
              <User className="w-5 h-5 text-purple-600" />
              Morph Creator Identity
            </h2>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-[10px] text-purple-900/60 font-bold uppercase mb-1.5 px-1">Creator Profile Image</label>
                <div className="flex items-center gap-4 mt-1.5">
                  <img 
                    src={editAvatar || currentUser.avatar} 
                    className="w-12 h-12 rounded-full object-cover border-2 border-purple-500 shadow-md bg-slate-100" 
                    onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'; }}
                  />
                  <div className="flex-1">
                    <label className="cursor-pointer glass-button flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold text-purple-700">
                      <UploadCloud className="w-4 h-4" />
                      <span>Upload to Storage</span>
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={(e) => handleFileUpload(e, 'profile')} 
                        className="hidden" 
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-purple-900/60 font-bold uppercase mb-1.5 px-1">Display Name</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="Jane Doe"
                  className="w-full glass-input rounded-xl px-4 py-2.5 text-xs text-slate-800 outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] text-purple-900/60 font-bold uppercase mb-1.5 px-1">User Handle</label>
                <input
                  type="text"
                  required
                  value={editHandle}
                  onChange={(e) => setEditHandle(e.target.value)}
                  placeholder="@janedoe_creative"
                  className="w-full glass-input rounded-xl px-4 py-2.5 text-xs text-slate-800 outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] text-purple-900/60 font-bold uppercase mb-1.5 px-1">Aesthetic Avatar URL (Alternative)</label>
                <input
                  type="text"
                  value={editAvatar}
                  onChange={(e) => setEditAvatar(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full glass-input rounded-xl px-4 py-2.5 text-xs text-slate-800 outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] text-purple-900/60 font-bold uppercase mb-1.5 px-1">Creator Badge</label>
                <input
                  type="text"
                  value={editBadge}
                  onChange={(e) => setEditBadge(e.target.value)}
                  placeholder="Fluid Artist"
                  className="w-full glass-input rounded-xl px-4 py-2.5 text-xs text-slate-800 outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditingProfile(false)}
                  className="px-5 py-2.5 bg-white/40 border border-white/60 hover:bg-white/85 rounded-xl text-xs font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-550 text-xs font-extrabold rounded-xl text-white shadow-lg shadow-purple-500/15 flex items-center gap-2"
                >
                  <span>Sync Profile</span>
                  <Check className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


      <div className="mb-18">
<Navbar/>
      </div>
      

      {/* Modern Sticky Navigation Header */}
      {/* <header className="sticky top-0 z-40 bg-white/35 backdrop-blur-2xl border-b border-white/60 px-4 lg:px-8 py-4 flex items-center justify-between shadow-[0_4px_30px_rgba(0,0,0,0.03)]"> */}
        {/* <div className="flex items-center gap-3">
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl blur opacity-40 group-hover:opacity-75 transition duration-500"></div>
            <div className="relative bg-white/90 p-2.5 rounded-2xl shadow-md border border-white flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-purple-700 via-indigo-600 to-pink-700">
              AETHERA
            </h1>
            <p className="text-[10px] text-indigo-900/60 tracking-widest font-bold uppercase">The Live Canvas</p>
          </div>
        </div> */}

        {/* Global Search bar */}
        {/* <div className="hidden md:flex items-center gap-2.5 glass-input rounded-full px-5 py-2.5 w-96">
          <Search className="w-4 h-4 text-purple-900/40" />
          <input 
            type="text" 
            placeholder="Search posts, hashtags..." 
            className="bg-transparent border-none outline-none text-xs text-slate-800 placeholder-slate-400 w-full font-medium"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <X className="w-3.5 h-3.5 text-slate-400 cursor-pointer hover:text-slate-600" onClick={() => setSearchQuery('')} />
          )}
        </div> */}

        {/* User Account Capsule */}
        {/* <button 
          onClick={() => setIsEditingProfile(true)}
          className="flex items-center gap-3 bg-white/50 backdrop-blur-md border border-white/85 px-4 py-2 rounded-full shadow-[0_4px_12px_rgba(0,0,0,0.03)] hover:scale-[1.03] active:scale-[0.98] transition-all text-left"
          title="Customize Creator Identity"
        >
          <div className="relative">
            <img 
              src={currentUser.avatar} 
              alt={currentUser.name} 
              className="w-8 h-8 rounded-full object-cover border-2 border-white shadow-sm"
              onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'; }}
            />
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-450 border-2 border-white rounded-full" />
          </div>
          <div className="hidden sm:block">
            <p className="font-bold text-slate-800 text-xs leading-none">{currentUser.name}</p>
            <span className="text-[9px] text-purple-700 font-bold uppercase tracking-wider">{currentUser.badge}</span>
          </div>
        </button> */}
      {/* </header> */}

      {/* Main Container */}
      <main className="max-w-3xl w-full mx-auto px-4 mt-8 flex-1 flex flex-col gap-8 z-10">

        {/* Quick Search for Mobile Screens */}
        <div className="md:hidden flex items-center gap-2.5 glass-panel px-4 py-3 rounded-2xl w-full">
          <Search className="w-4 h-4 text-purple-900/40" />
          <input 
            type="text" 
            placeholder="Search vibes..." 
            className="bg-transparent border-none outline-none text-xs text-slate-800 placeholder-slate-400 w-full"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Glass Draft Creator Block */}
        <div className="glass-panel-heavy rounded-3xl p-5 shadow-[0_15px_40px_-5px_rgba(0,0,0,0.04)] relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-200/40 blur-3xl rounded-full pointer-events-none" />
          
          {!isCreatingPost ? (
            <div className="flex items-center gap-4">
              <img 
                src={currentUser.avatar} 
                className="w-11 h-11 rounded-full object-cover border-2 border-white shadow-sm"
                onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'; }}
              />
              <button 
                onClick={() => setIsCreatingPost(true)}
                className="flex-1 glass-input hover:bg-white/60 text-slate-500 hover:text-slate-800 px-5 py-3.5 rounded-2xl text-left text-xs font-semibold transition-all flex items-center justify-between"
              >
                <span>Draft a new visual aesthetic or audio wave...</span>
                <Plus className="w-4 h-4 text-purple-600" />
              </button>
            </div>
          ) : (
            <form onSubmit={handleCreatePost} className="space-y-4">
              <div className="flex items-center justify-between border-b border-white/80 pb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-600" />
                  <span className="text-xs font-bold text-slate-800 tracking-wide">Publish a New Vibe</span>
                </div>
                <button 
                  type="button" 
                  onClick={() => {
                    setIsCreatingPost(false);
                    setCompressionStats(null);
                  }}
                  className="text-slate-400 hover:text-slate-700 transition-all p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Form Content Type Selection */}
              <div className="grid grid-cols-4 gap-2">
                {[
                  { type: 'text', label: 'Text', icon: FileText },
                  { type: 'image', label: 'Image', icon: ImageIcon },
                  { type: 'video', label: 'Video', icon: Video },
                  { type: 'audio', label: 'Audio', icon: Music },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.type}
                      type="button"
                      onClick={() => {
                        setNewPostType(item.type);
                        setNewPostMedia(''); 
                        setCompressionStats(null);
                      }}
                      className={`flex flex-col sm:flex-row items-center justify-center gap-2 py-2.5 px-2 rounded-2xl text-[10px] font-extrabold tracking-wider uppercase border transition-all ${
                        newPostType === item.type 
                        ? 'bg-purple-600/90 border-transparent text-white shadow-lg shadow-purple-500/15' 
                        : 'glass-button text-slate-600 hover:text-slate-800'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Main Text Content */}
              <div>
                <textarea
                  required
                  placeholder="Describe your design, fluid state, philosophy, or soundtrack vibe..."
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  rows={3}
                  className="w-full glass-input rounded-2xl px-4 py-3 text-xs text-slate-800 placeholder-slate-400 outline-none resize-none transition-all"
                />
              </div>

              {/* Unique Firebase Storage Upload Field with compression engine */}
              {newPostType !== 'text' && (
                <div className="p-4 bg-white/35 rounded-2xl border border-white/60 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-purple-900/60 font-extrabold uppercase tracking-wider flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5 text-amber-500 fill-current animate-pulse" />
                      Smart Storage Uploader
                    </span>
                    {compressing && (
                      <span className="text-[10px] text-indigo-700 font-extrabold flex items-center gap-1">
                        <Loader2 className="w-3 h-3 animate-spin" />
                        Optimizing Video Bitrate...
                      </span>
                    )}
                    {uploading && !compressing && (
                      <span className="text-[10px] text-purple-700 font-extrabold flex items-center gap-1">
                        <Loader2 className="w-3 h-3 animate-spin" />
                        Uploading to Firebase ({uploadProgress}%)
                      </span>
                    )}
                  </div>
                  
                  <label className="relative cursor-pointer flex flex-col items-center justify-center gap-2 border-2 border-dashed border-purple-200 hover:border-purple-400 rounded-xl p-5 bg-white/20 hover:bg-white/40 transition-all text-center">
                    <UploadCloud className={`w-8 h-8 text-purple-500 ${uploading ? 'animate-bounce' : ''}`} />
                    <span className="text-xs font-bold text-slate-700">
                      {newPostMedia ? "✓ File uploaded successfully" : `Choose local ${newPostType} file`}
                    </span>
                    <span className="text-[9px] text-slate-450 font-semibold uppercase">
                      {newPostType === 'image' && 'Automatic 75% canvas compression applied'}
                      {newPostType === 'video' && 'Automatic bitstream optimization applied (No Crops!)'}
                      {newPostType === 'audio' && 'Up to 15MB limit'}
                    </span>
                    <input 
                      type="file" 
                      accept={newPostType === 'image' ? 'image/*' : newPostType === 'video' ? 'video/*' : 'audio/*'} 
                      onChange={(e) => handleFileUpload(e, 'post')} 
                      className="hidden" 
                      disabled={uploading || compressing}
                    />
                  </label>

                  {/* UI Compression stats display card */}
                  {compressionStats && (
                    <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3 flex items-center justify-between text-xs font-bold text-emerald-800 animate-slide-in">
                      <div className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span>Optimized File: {formatFileSize(compressionStats.compressedSize)}</span>
                      </div>
                      <span className="bg-emerald-500/20 px-2 py-0.5 rounded-lg text-[10px]">
                        Saved {compressionStats.savedPercentage}% Space
                      </span>
                    </div>
                  )}

                  {uploading && (
                    <div className="w-full h-1.5 bg-purple-900/10 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 transition-all duration-300" 
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  )}

                  <div className="text-center text-[9px] text-slate-400 font-extrabold tracking-widest uppercase">— OR —</div>

                  <div>
                    <label className="block text-[10px] text-purple-900/60 font-bold uppercase mb-1 px-1">Paste Direct Media URL Instead</label>
                    <input
                      type="text"
                      placeholder={
                        newPostType === 'image' 
                          ? "e.g. https://images.unsplash.com/..." 
                          : newPostType === 'video' 
                          ? "e.g. MP4 stream URL..." 
                          : "e.g. https://www.soundhelix.com/..."
                      }
                      value={newPostMedia}
                      onChange={(e) => setNewPostMedia(e.target.value)}
                      className="w-full glass-input rounded-xl px-4 py-2.5 text-xs text-slate-800 placeholder-slate-400 outline-none transition-all"
                      disabled={uploading || compressing}
                    />
                  </div>
                </div>
              )}

              {/* Extra soundtrack fields */}
              {newPostType === 'audio' && (
                <div>
                  <label className="block text-[10px] text-purple-900/60 font-bold uppercase mb-1.5 px-1">Audio Track Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Twilight Synth Wave"
                    value={newPostAudioTitle}
                    onChange={(e) => setNewPostAudioTitle(e.target.value)}
                    className="w-full glass-input rounded-xl px-4 py-3 text-xs text-slate-800 placeholder-slate-400 outline-none transition-all"
                  />
                </div>
              )}

              {/* Tag Selection Row */}
              <div>
                <label className="block text-[10px] text-purple-900/60 font-bold uppercase mb-1.5 px-1">Hashtags (comma separated)</label>
                <input
                  type="text"
                  placeholder="e.g. Waveforms, Dreamscape, Glassmorphism"
                  value={newPostTags}
                  onChange={(e) => setNewPostTags(e.target.value)}
                  className="w-full glass-input rounded-xl px-4 py-3 text-xs text-slate-800 placeholder-slate-400 outline-none transition-all"
                />
              </div>

              {/* Form Actions Buttons */}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreatingPost(false);
                    setCompressionStats(null);
                  }}
                  className="px-5 py-2.5 bg-white/40 border border-white/60 hover:bg-white/80 rounded-xl text-xs font-bold text-slate-600 transition-all"
                  disabled={uploading || compressing}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-550 text-xs font-extrabold rounded-xl text-white shadow-lg shadow-purple-500/15 transition-all flex items-center gap-2"
                  disabled={uploading || compressing}
                >
                  {compressing ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Optimizing...</span>
                    </>
                  ) : uploading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Uploading...</span>
                    </>
                  ) : (
                    <>
                      <span>Cast Aesthetic</span>
                      <Send className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Tab switch button section */}
        <div className="flex justify-center mb-2">
          <div className="flex p-1 bg-white/30 backdrop-blur-md rounded-2xl border border-white/50 shadow-sm">
            <button
              onClick={() => setFeedView('global')}
              className={`px-6 py-2.5 rounded-xl text-xs font-extrabold transition-all duration-300 flex items-center gap-2 ${
                feedView === 'global'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-500/20 scale-[1.02]'
                  : 'text-slate-600 hover:text-slate-800 hover:bg-white/40'
              }`}
            >
              <Compass className="w-4 h-4" />
              <span>Global Flow</span>
            </button>
            <button
              onClick={() => setFeedView('my-posts')}
              className={`px-6 py-2.5 rounded-xl text-xs font-extrabold transition-all duration-300 flex items-center gap-2 ${
                feedView === 'my-posts'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-500/20 scale-[1.02]'
                  : 'text-slate-600 hover:text-slate-800 hover:bg-white/40'
              }`}
            >
              <Radio className="w-4 h-4" />
              <span>My Vibes</span>
            </button>
          </div>
        </div>

        {}
        <div className="flex flex-col gap-6">
          {filteredPosts.length === 0 ? (
            <div className="glass-panel-heavy rounded-3xl p-12 text-center flex flex-col items-center justify-center">
              <Compass className="w-12 h-12 text-purple-300 mb-3 animate-pulse" />
              <p className="text-slate-700 text-sm font-bold">
                {feedView === 'my-posts' ? 'You haven’t cast any vibes yet' : 'No aesthetic vibes match your search'}
              </p>
              <p className="text-xs text-slate-400 mt-1.5">
                {feedView === 'my-posts' ? 'Draft your first creative post above to get started!' : 'Try searching another tag or seed a new wave!'}
              </p>
              {feedView === 'my-posts' && (
                <button
                  onClick={() => setIsCreatingPost(true)}
                  className="mt-4 px-5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-550 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Draft a Vibe</span>
                </button>
              )}
            </div>
          ) : (
            filteredPosts.map(post => {
              const totalCommentsAndReplies = post.comments.reduce((acc, c) => acc + 1 + (c.replies ? c.replies.length : 0), 0);
              const hasLiked = !!userLikes[post.id];

              return (
                <article 
                  key={post.id} 
                  className="glass-panel rounded-3xl p-6 transition-all duration-300 hover:shadow-[0_20px_50px_rgba(139,92,246,0.06)] relative group border-white/70"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-100/30 blur-2xl rounded-full pointer-events-none group-hover:scale-110 transition-transform duration-700" />
                  
                  {/* Post Card Header */}
                  <div className="flex items-start justify-between relative z-10">
                    <div className="flex items-center gap-3.5">
                      <div className="relative">
                        <img 
                          src={post.author?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'} 
                          alt={post.author?.name} 
                          className="w-11 h-11 rounded-full object-cover border-2 border-white shadow-sm"
                          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'; }}
                        />
                        <div className="absolute -bottom-1 -right-1 bg-white/95 p-1 rounded-full border border-purple-100 shadow-md">
                          {post.type === 'image' && <ImageIcon className="w-3 h-3 text-purple-600" />}
                          {post.type === 'video' && <Video className="w-3 h-3 text-indigo-600" />}
                          {post.type === 'audio' && <Music className="w-3 h-3 text-pink-600" />}
                          {post.type === 'text' && <FileText className="w-3 h-3 text-amber-500" />}
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-xs font-extrabold text-slate-800">{post.author?.name || 'Anonymous'}</h4>
                          {post.authorId === currentUserId && (
                            <span className="text-[9px] bg-indigo-600/10 text-indigo-700 font-extrabold px-1.5 py-0.5 rounded-md border border-indigo-200/40 uppercase tracking-wide">
                              You
                            </span>
                          )}
                          <span className="text-[9px] bg-purple-500/10 text-purple-700 font-extrabold px-2 py-0.5 rounded-lg border border-purple-200/40 uppercase tracking-wide">
                            {post.author?.badge || 'Creator'}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500/80 font-semibold">{post.author?.handle || '@creative'} • {formatTimeAgo(post.createdAt)}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {(post.authorId === currentUserId ||
  localStorage.getItem("role") === "admin") && (
  <button
    onClick={() => handleDeletePost(post.id)}
    className="text-slate-400 hover:text-rose-600 p-2 rounded-xl transition-all hover:bg-rose-50"
    title="Evaporate Vibe"
  >
    <Trash2 className="w-4 h-4" />
  </button>
)}
                    </div>
                  </div>

                  {/* Post Content Text */}
                  <p className="text-xs text-slate-700 leading-relaxed mt-4 whitespace-pre-wrap font-semibold relative z-10">
                    {post.content}
                  </p>

                  {/* Media render components */}
                  <div className="mt-4 relative z-10">
                    
                    {/* IMAGE RENDER */}
                    {post.type === 'image' && (
                      <div className="relative overflow-hidden rounded-2xl border-2 border-white shadow-[0_10px_30px_rgba(0,0,0,0.03)] aspect-[16/10] bg-slate-50">
                        <img 
                          src={post.mediaUrl} 
                          alt="Post Media" 
                          className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-700"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/15 to-transparent pointer-events-none" />
                      </div>
                    )}

                    {/* VIDEO RENDER */}
                    {post.type === 'video' && (
                      <div className="relative overflow-hidden rounded-2xl border-2 border-white aspect-video bg-slate-900 shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
                        <video 
                          src={post.mediaUrl} 
                          controls
                          className="w-full h-full object-cover"
                          preload="none"
                        />
                      </div>
                    )}

                    {/* Simple Audio Player sub-component render */}
                    {post.type === 'audio' && (
                      <SimpleAudioPlayer 
                        src={post.mediaUrl}
                        title={post.audioTitle}
                        audioDuration={post.audioDuration}
                      />
                    )}
                  </div>

                  {/* Hashtags Row */}
                  {/* <div className="flex flex-wrap gap-1.5 mt-4 relative z-10">
                    {(post.tags || []).map((tag, idx) => (
                      <span key={idx} className="text-[10px] text-indigo-700 font-extrabold bg-indigo-50/60 backdrop-blur-sm px-2.5 py-1 rounded-xl border border-white/50">
                        #{tag}
                      </span>
                    ))}
                  </div> */}

                  {post.likedBy && post.likedBy.length > 0 && (
                    <div className="flex items-center gap-2 mt-4 px-1 text-[11px] text-slate-600 relative z-10">
                      <button 
                        type="button"
                        onClick={() => {
                          setLikersList(post.likedBy);
                          setActiveLikerPostId(post.id);
                        }}
                        className="flex -space-x-1.5 overflow-hidden transition-transform hover:scale-[1.04]"
                        title="View list of likers"
                      >
                        {post.likedBy.slice(0, 3).map((liker) => (
                          <img
                            key={liker.userId}
                            src={liker.avatar}
                            alt={liker.name}
                            className="inline-block h-5.5 w-5.5 rounded-full ring-2 ring-white object-cover shadow-sm bg-slate-100"
                          />
                        ))}
                      </button>
                      <span className="font-semibold text-slate-550">
                        {post.likedBy.length === 1 ? (
                          <>Liked by <button onClick={() => { setLikersList(post.likedBy); setActiveLikerPostId(post.id); }} className="font-extrabold text-slate-800 hover:underline">{post.likedBy[0].name}</button></>
                        ) : post.likedBy.length === 2 ? (
                          <>Liked by <button onClick={() => { setLikersList(post.likedBy); setActiveLikerPostId(post.id); }} className="font-extrabold text-slate-800 hover:underline">{post.likedBy[0].name}</button> and <button onClick={() => { setLikersList(post.likedBy); setActiveLikerPostId(post.id); }} className="font-extrabold text-slate-800 hover:underline">{post.likedBy[1].name}</button></>
                        ) : (
                          <>Liked by <button onClick={() => { setLikersList(post.likedBy); setActiveLikerPostId(post.id); }} className="font-extrabold text-slate-800 hover:underline">{post.likedBy[0].name}</button> and <button onClick={() => { setLikersList(post.likedBy); setActiveLikerPostId(post.id); }} className="font-extrabold text-slate-800 hover:underline">{post.likedBy.length - 1} others</button></>
                        )}
                      </span>
                    </div>
                  )}

                  {/* Post Interactions Action Row */}
                  <div className="flex items-center justify-start gap-8 border-t border-white/60 mt-4 pt-4 relative z-10">
                    
                    <button 
                      onClick={() => handleLike(post.id)}
                      className={`flex items-center gap-2 text-xs font-bold transition-colors ${
                        hasLiked ? 'text-pink-600' : 'text-slate-500 hover:text-pink-500'
                      }`}
                    >
                      <Heart className={`w-4 h-4 transition-all ${hasLiked ? 'fill-current scale-110 text-pink-600' : ''}`} />
                      <span>{post.likes || 0}</span>
                    </button>

                    <button 
                      onClick={() => setActiveCommentPostId(activeCommentPostId === post.id ? null : post.id)}
                      className={`flex items-center gap-2 text-xs font-bold transition-colors ${
                        activeCommentPostId === post.id ? 'text-purple-700' : 'text-slate-500 hover:text-purple-600'
                      }`}
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>{totalCommentsAndReplies} Comments</span>
                    </button>
                  </div>

                  {/* Interactive Dynamic Comments Drawer */}
                  {activeCommentPostId === post.id && (
                    <div className="border-t border-white/60 mt-4 pt-5 space-y-4 relative z-10">
                      
                      {/* Threaded comments rendering tree */}
                      {(post.comments || []).length > 0 && (
                        <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1">
                          {post.comments.map(comment => {
                            const hasReplies = comment.replies && comment.replies.length > 0;
                            const isCollapsed = collapsedComments[comment.id];

                            return (
                              <div key={comment.id} className="group/comment relative">
                                {/* Vertical Thread lines visual connector */}
                                {hasReplies && !isCollapsed && (
                                  <div className="absolute left-[15px] top-10 bottom-4 w-0.5 bg-indigo-100 group-hover/comment:bg-purple-300 transition-colors" />
                                )}

                                {/* Main comment body */}
                                <div className="flex gap-3 bg-white/45 backdrop-blur-md p-3 rounded-2xl border border-white/60 hover:bg-white/70 transition-all shadow-[0_4px_12px_rgba(0,0,0,0.01)]">
                                  <img 
                                    src={comment.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'} 
                                    className="w-8 h-8 rounded-full object-cover border-2 border-white shadow-sm shrink-0"
                                    onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'; }}
                                  />
                                  <div className="flex-1 text-left">
                                    <div className="flex items-center justify-between">
                                      <span className="text-[11px] font-extrabold text-slate-800">{comment.author}</span>
                                      <div className="flex items-center gap-2">
                                        <span className="text-[9px] text-slate-400 font-bold">{formatTimeAgo(comment.createdAt)}</span>
                                        {(comment.authorId === currentUserId ||
  localStorage.getItem("role") === "admin") && (
  <button
    onClick={() => handleDeleteComment(post.id, comment.id)}
    className="text-slate-400 hover:text-rose-600 transition-colors p-0.5 rounded hover:bg-rose-50"
    title="Delete Comment"
  >
    <Trash2 className="w-3.5 h-3.5" />
  </button>
)}
                                      </div>
                                    </div>
                                    
                                    <p className="text-[11px] text-slate-700 mt-1 leading-relaxed font-semibold">{comment.text}</p>
                                    
                                    <div className="flex items-center gap-3 mt-2">
                                      <button 
                                        onClick={() => setActiveReplyCommentId(activeReplyCommentId === comment.id ? null : comment.id)}
                                        className={`flex items-center gap-1 text-[10px] font-bold ${
                                          activeReplyCommentId === comment.id ? 'text-purple-600' : 'text-slate-500 hover:text-purple-600'
                                        } transition-colors`}
                                      >
                                        <CornerDownRight className="w-3 h-3" />
                                        Reply
                                      </button>

                                      {hasReplies && (
                                        <button 
                                          onClick={() => toggleRepliesCollapse(comment.id)}
                                          className="flex items-center gap-1 text-[10px] text-indigo-700 hover:text-indigo-950 font-bold transition-colors ml-1"
                                        >
                                          {isCollapsed ? (
                                            <>
                                              <ChevronDown className="w-3.5 h-3.5" />
                                              Show {comment.replies.length} replies
                                            </>
                                          ) : (
                                            <>
                                              <ChevronUp className="w-3.5 h-3.5" />
                                              Hide replies
                                            </>
                                          )}
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                </div>

                                {/* Dynamic Reply input form */}
                                {activeReplyCommentId === comment.id && (
                                  <div className="flex gap-2 ml-8 mt-3 bg-white/60 p-2.5 rounded-2xl border border-purple-200/40 shadow-sm animate-slide-in">
                                    <input
                                      type="text"
                                      placeholder={`Reply to ${comment.author}...`}
                                      value={replyInputs[comment.id] || ''}
                                      onChange={(e) => setReplyInputs({ ...replyInputs, [comment.id]: e.target.value })}
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') handleReplySubmit(post.id, comment.id);
                                      }}
                                      className="flex-1 bg-white/70 border border-white focus:border-purple-400 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder-slate-400 outline-none transition-all"
                                    />
                                    <button
                                      onClick={() => handleReplySubmit(post.id, comment.id)}
                                      className="px-3 bg-purple-600 hover:bg-purple-500 text-white text-xs font-extrabold rounded-xl transition-all flex items-center justify-center gap-1"
                                    >
                                      <Send className="w-3 h-3" />
                                    </button>
                                    <button 
                                      onClick={() => setActiveReplyCommentId(null)}
                                      className="p-2 bg-white hover:bg-slate-100 text-slate-400 hover:text-slate-600 border border-slate-200/60 rounded-xl"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                )}

                                {/* Render nested threaded replies under main comment */}
                                {hasReplies && !isCollapsed && (
                                  <div className="mt-2.5 ml-8 space-y-2 border-l-2 border-indigo-200 pl-4 animate-slide-in">
                                    {comment.replies.map(reply => (
                                      <div 
                                        key={reply.id} 
                                        className="flex gap-2.5 bg-white/30 backdrop-blur-sm p-2.5 rounded-xl border border-white/50 hover:bg-white/50 transition-all shadow-[0_2px_8px_rgba(0,0,0,0.01)]"
                                      >
                                        <img 
                                          src={reply.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'} 
                                          className="w-6 h-6 rounded-full object-cover border border-white shrink-0"
                                          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'; }}
                                        />
                                        <div className="flex-1 text-left">
                                          <div className="flex items-center justify-between">
                                            <span className="text-[10px] font-extrabold text-slate-800">{reply.author}</span>
                                            <div className="flex items-center gap-2">
                                              <span className="text-[8px] text-slate-400">{formatTimeAgo(reply.createdAt)}</span>
                                              {(reply.authorId === currentUserId ||
  localStorage.getItem("role") === "admin") && (
  <button
    onClick={() => handleDeleteReply(post.id, comment.id, reply.id)}
    className="text-slate-400 hover:text-rose-600 transition-colors p-0.5 rounded hover:bg-rose-50"
    title="Delete Reply"
  >
    <Trash2 className="w-3 h-3" />
  </button>
)}
                                            </div>
                                          </div>
                                          <p className="text-[11px] text-slate-700 mt-0.5 leading-relaxed font-semibold">{reply.text}</p>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}

                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Comment Input box */}
                      <div className="flex gap-2.5 mt-3">
                        <input
                          type="text"
                          placeholder="Cast a design critique or vibe check..."
                          value={commentInputs[post.id] || ''}
                          onChange={(e) => setCommentInputs({ ...commentInputs, [post.id]: e.target.value })}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleCommentSubmit(post.id);
                          }}
                          className="flex-1 glass-input rounded-2xl px-4 py-2.5 text-xs text-slate-800 placeholder-slate-400 outline-none transition-all"
                        />
                        <button
                          onClick={() => handleCommentSubmit(post.id)}
                          className="px-4.5 bg-purple-50 hover:bg-purple-600 text-purple-700 hover:text-white rounded-2xl transition-all border border-purple-200/50 flex items-center justify-center font-bold"
                        >
                          <Send className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                </article>
              );
            })
          )}
        </div>

        {/* Minimal platform credit footer */}
        <footer className="mt-8 border-t border-white/60 pt-6 text-center relative z-10">
          <p className="text-[10px] text-indigo-950/50 leading-relaxed max-w-lg mx-auto font-bold">
            Aethera Platform v12.0. Synced dynamically with Firebase Realtime Database and Firebase Storage. Client-side canvas image/video compression, live saving telemetry, customizable avatar storage, interactive Liker list modal and high-fidelity isolated playback controls.
          </p>
        </footer>

      </main>
    </div>
  );
}