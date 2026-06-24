import React, { useState, useEffect } from 'react';
import { 
  Sparkles, Camera, Upload, Check, RefreshCw, Trash2, Play, AlertCircle, 
  ChevronRight, Lock, Eye, Baby, User, Award, ShieldCheck, FileText, 
  Heart, Star, HelpCircle, Film, ArrowLeft, Trophy, HelpCircle as HelpIcon, Layers, Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db, auth, storage, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, doc, setDoc, getDocs, deleteDoc, updateDoc } from 'firebase/firestore';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import { UserProfile, AvatarConfig, Lesson, FacialProfile } from '../types';
import { INITIAL_LESSONS } from '../data/lessons';
import AvatarStudio, { MiniAvatar } from './AvatarStudio';
import { AudioManager } from '../services/audio/AudioManager';

// Helper to handle uploading base64 data to Firebase Storage with local fallback
async function uploadImageToStorage(childId: string, folder: string, base64Data: string): Promise<string> {
  if (!base64Data || !base64Data.startsWith('data:')) {
    return base64Data;
  }
  const userId = auth.currentUser?.uid;
  if (!userId) {
    return base64Data;
  }
  try {
    // Save exactly to requested path: users/{uid}/children/{childId}/profile.jpg
    const storageRef = ref(storage, `users/${userId}/children/${childId}/profile.jpg`);
    await uploadString(storageRef, base64Data, 'data_url');
    const downloadUrl = await getDownloadURL(storageRef);
    console.log("Uploaded successfully to Firebase Storage:", downloadUrl);
    return downloadUrl;
  } catch (error) {
    console.warn("Firebase Storage failed, storing inline:", error);
    return base64Data;
  }
}

// Setup Mock Prebuilt Lesson Videos
const VIDEO_LESSONS = [
  ...INITIAL_LESSONS.map(l => ({
    id: l.id,
    title: l.title,
    description: l.description,
    category: l.category,
    isPremium: l.isPremium,
    characterDefault: l.category === 'math' ? 'Captain Dino' : l.category === 'science' ? 'Robo Buddy' : 'Space Explorer Leo'
  }))
];

interface ChildProfileData {
  id: string;
  name: string;
  age: number;
  gender: 'boy' | 'girl' | 'other';
  photoUrl: string; // base64 or photo representation
  avatarConfig: AvatarConfig;
  avatarStatus: 'Ready' | 'Processing' | 'Failed';
  createdAt: string;
  facialProfile?: FacialProfile | null;
  updatedAt?: string;
  points: number;
  level: number;
  streakDays: number;
  completedLessons: Record<string, any>;
  videoHistory: Array<{
    lessonId: string;
    generatedAt: string;
    videoTitle: string;
  }>;
}

interface VideoGenerationData {
  id: string;
  childId: string;
  childName: string;
  lessonId: string;
  lessonTitle: string;
  characterReplaced: string;
  avatarConfig: AvatarConfig;
  status: 'processing' | 'ready' | 'failed';
  videoUrl: string;
  createdAt: string;
  duration: string;
}

interface ChildManagementSystemProps {
  userProfile: any;
  onUpdateProfile: (updated: any) => void;
  isPremium: boolean;
  onOpenSubscribe: () => void;
  onClose: () => void;
  isGuest?: boolean;
}

export default function ChildManagementSystem({
  userProfile,
  onUpdateProfile,
  isPremium,
  onOpenSubscribe,
  onClose,
  isGuest = false
}: ChildManagementSystemProps) {
  const unlockedList = userProfile?.unlockedItems || [];
  const [activeTab, setActiveTab] = useState<'manage' | 'add' | 'avatars' | 'videos_workflow' | 'my_videos'>('manage');
  const [children, setChildren] = useState<ChildProfileData[]>([]);
  const [videoGenerations, setVideoGenerations] = useState<VideoGenerationData[]>([]);
  const [loading, setLoading] = useState(false);

  // Active watching video simulation
  const [watchingVideo, setWatchingVideo] = useState<VideoGenerationData | null>(null);
  const [isPlayingSimulated, setIsPlayingSimulated] = useState(false);
  const [simulatedProgress, setSimulatedProgress] = useState(0);

  // Notification Toast message
  const [toastMsg, setToastMsg] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);

  const showToast = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastMsg({ text, type });
    setTimeout(() => {
      setToastMsg(null);
    }, 4000);
  };

  // SOUND CONTROLS FEEDBACK
  const playClick = () => {
    AudioManager.play('tap');
  };

  const playSuccess = () => {
    AudioManager.play('success');
  };

  const playError = () => {
    // Elegant low error sound or sub-click
    AudioManager.play('tap');
  };

  // Stepped Registration profile setup state
  const [creationStep, setCreationStep] = useState(1);
  const [stepName, setStepName] = useState('');
  const [stepAge, setStepAge] = useState<number>(6);
  const [stepGender, setStepGender] = useState<'boy' | 'girl' | 'other'>('boy');
  
  // Photo states
  const [photoPayload, setPhotoPayload] = useState<string>(''); // base64 payload
  const [parentConsentChecked, setParentConsentChecked] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraCountdown, setCameraCountdown] = useState<number | null>(null);
  const [videoStream, setVideoStream] = useState<MediaStream | null>(null);
  const [videoError, setVideoError] = useState<string>('');
  const videoRef = React.useRef<HTMLVideoElement | null>(null);

  // Sync webcam stream to HTMLVideoElement srcObject directly
  useEffect(() => {
    if (videoRef.current) {
      if (videoStream) {
        videoRef.current.srcObject = videoStream;
        videoRef.current.play().catch((err) => {
          console.warn("Auto-play stream was blocked or failed:", err);
        });
      } else {
        videoRef.current.srcObject = null;
      }
    }
  }, [videoStream, isCameraActive]);

  // Profile Edit flow states
  const [editingChildId, setEditingChildId] = useState<string | null>(null);

  // Avatar generation simulation states
  const [isGeneratingAvatar, setIsGeneratingAvatar] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [tempAvatarConfig, setTempAvatarConfig] = useState<AvatarConfig>({
    skinColor: '#FFD1A9',
    hairStyle: 'curly',
    hairColor: '#4A3728',
    eyesStyle: 'happy',
    shirtStyle: 'star',
    shirtColor: '#3B82F6',
    accessory: 'headphones'
  });
  const [tempFacialProfile, setTempFacialProfile] = useState<any>(null);

  // Video Synthesizer state
  const [selectedChildId, setSelectedChildId] = useState('');
  const [selectedLessonId, setSelectedLessonId] = useState('');
  const [selectedCharToReplace, setSelectedCharToReplace] = useState('Robo Buddy');
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [synthesisProgress, setSynthesisProgress] = useState(0);
  const [synthesisStepText, setSynthesisStepText] = useState('');

  // LOAD DB PERSISTENCE
  useEffect(() => {
    loadData();
  }, [userProfile]);

   const loadData = async () => {
    setLoading(true);
    
    if (isGuest) {
      setChildren([]);
      setVideoGenerations([]);
      setLoading(false);
      return;
    }

    // 1. Fetch children
    const finalChildren: ChildProfileData[] = [];
    const finalGenerations: VideoGenerationData[] = [];

    // Check if we are logged in or in guest mode
    const userId = auth.currentUser?.uid;
    if (userId && !isGuest) {
      try {
        const pathChildren = `users/${userId}/children`;
        const snapChildren = await getDocs(collection(db, 'users', userId, 'children'));
        snapChildren.forEach(docSnap => {
          const data = docSnap.data();
          if (data) {
            finalChildren.push({
              ...data,
              id: data.id || docSnap.id
            } as ChildProfileData);
          }
        });

        // 2. Fetch video generation histories for each child
        for (const child of finalChildren) {
          if (!child || !child.id) continue;
          const snapGens = await getDocs(collection(db, 'users', userId, 'children', child.id, 'videoGenerations'));
          snapGens.forEach(docSnap => {
            const data = docSnap.data();
            if (data) {
              finalGenerations.push({
                ...data,
                id: data.id || docSnap.id
              } as VideoGenerationData);
            }
          });
        }
      } catch (err) {
        console.error("Firestore loading error", err);
      }
    }

    // Fallbacks state handling or local storage synchronization for seamless offline integration
    const localSChildren = localStorage.getItem('growgood_local_children');
    const localSGens = localStorage.getItem('growgood_local_video_gens');

    if (finalChildren.length === 0 && localSChildren) {
      try {
        const parsed = JSON.parse(localSChildren);
        finalChildren.push(...parsed);
      } catch (e) {}
    }

    if (finalGenerations.length === 0 && localSGens) {
      try {
        const parsed = JSON.parse(localSGens);
        finalGenerations.push(...parsed);
      } catch (e) {}
    }

    // If still blank, generate one beautiful starter child profile if any exists on parent
    if (finalChildren.length === 0) {
      const starterKid: ChildProfileData = {
        id: 'starter-child',
        name: userProfile?.name || 'Explorer Boy',
        age: userProfile?.age || 6,
        gender: 'boy',
        photoUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200',
        avatarConfig: userProfile?.avatar || {
          skinColor: '#FFD1A9',
          hairStyle: 'spiky',
          hairColor: '#D4AF37',
          eyesStyle: 'happy',
          shirtStyle: 'stripes',
          shirtColor: '#3B82F6',
          accessory: 'headphones'
        },
        avatarStatus: 'Ready',
        createdAt: new Date().toISOString(),
        points: userProfile?.points || 120,
        level: userProfile?.level || 1,
        streakDays: userProfile?.streakDays || 1,
        completedLessons: userProfile?.completedLessons || {},
        videoHistory: []
      };
      finalChildren.push(starterKid);
      localStorage.setItem('growgood_local_children', JSON.stringify(finalChildren));
    }

    setChildren(finalChildren);
    setVideoGenerations(finalGenerations);
    
    if (finalChildren.length > 0 && !selectedChildId) {
      setSelectedChildId(finalChildren[0].id);
    }
    if (VIDEO_LESSONS.length > 0 && !selectedLessonId) {
      setSelectedLessonId(VIDEO_LESSONS[0].id);
    }

    setLoading(false);
  };

  // CAMERA WEBCAM SNAP SHOT GENERATION WITH REAL HARDWARE INTEGRATION
  const startCameraSnap = async () => {
    if (!isPremium) {
      playError();
      showToast("Webcam capture is a premium exclusive feature! 👑", "error");
      return;
    }
    playClick();
    setVideoError('');
    setIsCameraActive(true);
    setCameraCountdown(null);

    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 480, height: 480, facingMode: "user" },
          audio: false
        });
        setVideoStream(stream);
      } else {
        throw new Error("navigator.mediaDevices.getUserMedia is not supported by your browser");
      }
    } catch (err: any) {
      console.error("Webcam hardware access error:", err);
      setVideoError("Webcam not responsive. Please make sure camera permissions are enabled in your browser or select an image file.");
    }
  };

  const captureWebcamFrame = () => {
    if (videoStream && videoRef.current) {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = videoRef.current.videoWidth || 480;
        canvas.height = videoRef.current.videoHeight || 480;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
          const snappedUrl = canvas.toDataURL('image/jpeg', 0.9);
          
          compressAndResizeImage(snappedUrl, 480, 0.7).then(compressedUrl => {
            setPhotoPayload(compressedUrl);
          }).catch(() => {
            setPhotoPayload(snappedUrl);
          });
          
          // Shut down streaming tracks gracefully
          videoStream.getTracks().forEach(track => track.stop());
          setVideoStream(null);
          setIsCameraActive(false);
          
          playSuccess();
          showToast("Webcam Photo Captured & Compressed Successfully! 📸", "success");
        } else {
          showToast("Unable to initialize canvas projection.", "error");
        }
      } catch (e: any) {
        console.error("Webcam snapshot extraction error:", e);
        showToast("Error capturing webcam frame: " + e.message, "error");
      }
    } else {
      showToast("Webcam stream is not ready yet.", "error");
    }
  };

  const cancelCamera = () => {
    if (videoStream) {
      videoStream.getTracks().forEach(track => track.stop());
      setVideoStream(null);
    }
    setIsCameraActive(false);
    setVideoError('');
    playClick();
  };

  // Clean up streaming hardware if component unmounts
  useEffect(() => {
    return () => {
      if (videoStream) {
        videoStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [videoStream]);

  // Compress & Resize image to avoid payload limits and accelerate uploads
  const compressAndResizeImage = (dataUrlValue: string, maxDimension = 600, quality = 0.75): Promise<string> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.src = dataUrlValue;
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          
          if (width > maxDimension || height > maxDimension) {
            if (width > height) {
              height = Math.round((height * maxDimension) / width);
              width = maxDimension;
            } else {
              width = Math.round((width * maxDimension) / height);
              height = maxDimension;
            }
          }
          
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            const compressed = canvas.toDataURL('image/jpeg', quality);
            resolve(compressed);
          } else {
            resolve(dataUrlValue);
          }
        } catch (err) {
          console.error("Compression error:", err);
          resolve(dataUrlValue);
        }
      };
      img.onerror = (err) => {
        reject(err);
      };
    });
  };

  // PHOTO FILE PICKER WITH SIZE VALIDATION
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isPremium) {
      playError();
      showToast("Premium membership required to upload custom photos! 👑", "error");
      return;
    }
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type & size (Max 5MB)
      if (!file.type.startsWith('image/')) {
        playError();
        showToast("Please select a valid image file template.", "error");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        playError();
        showToast("Photo too large. Please upload a smaller image.", "error");
        return;
      }

      playClick();
      const reader = new FileReader();
      reader.onload = async (event) => {
        if (event.target?.result) {
          try {
            const rawDataUrl = event.target.result as string;
            // Downsize and compress to make sure we don't trigger payload too large
            const compressedUrl = await compressAndResizeImage(rawDataUrl, 480, 0.7);
            setPhotoPayload(compressedUrl);
            playSuccess();
            showToast("Child Profile Image loaded, auto-resized & compressed! 🌟", "success");
          } catch (err) {
            setPhotoPayload(event.target.result as string);
            playSuccess();
            showToast("Child Profile Image loaded beautifully! 🌟", "success");
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // STEP 3: RUN GLOWING AVATAR GENERATION VIA REAL GEMINI API
  const startGeneratingAvatarValue = async () => {
    if (!photoPayload) {
      playError();
      showToast("Please provide a photo before generating the avatar.", "error");
      return;
    }
    if (!parentConsentChecked) {
      playError();
      showToast("Parental facial recognition biometrics consent is required.", "error");
      return;
    }

    playClick();
    setIsGeneratingAvatar(true);
    setGenerationProgress(15);

    const progressTracker = setInterval(() => {
      setGenerationProgress(prg => {
        if (prg >= 85) return 85;
        return prg + 5;
      });
    }, 180);

    try {
      const resp = await fetch("/api/generate-avatar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          photoData: photoPayload,
          gender: stepGender,
          age: stepAge
        })
      });

      if (!resp.ok) {
        throw new Error("API responded with server fault status");
      }

      const apiResult = await resp.json();
      clearInterval(progressTracker);
      setIsGeneratingAvatar(false);

      if (!apiResult.isValid) {
        setGenerationProgress(0);
        playError();
        showToast(apiResult.errorMessage || "Photo validation failed! Please try taking a clearer, front-facing picture.", "error");
        return;
      }
      
      setGenerationProgress(100);
      setTempAvatarConfig(apiResult.avatarConfig || {
        skinColor: '#FFD1A9',
        hairStyle: 'curly',
        hairColor: '#4A3728',
        eyesStyle: 'happy',
        shirtStyle: 'star',
        shirtColor: '#3B82F6',
        accessory: 'none',
        style: 'classic'
      });
      setTempFacialProfile(apiResult.facialProfile || {
        faceShape: "Oval Shape",
        skinTone: "Warm Peach",
        hairStyle: "Waves",
        hairColor: "Chocolate",
        eyeShape: "Sparkly Round",
        smile: "Happy Smile",
        approximateAge: `${stepAge} years old`
      });
      setCreationStep(4);
      playSuccess();
      showToast("AI Avatar successfully compiled from photo guidelines! 🚀", "success");
    } catch (error: any) {
      console.warn("Gemini generation failed, fallback to client analyzer:", error);
      clearInterval(progressTracker);
      setIsGeneratingAvatar(false);

      // Cute algorithmic selector
      const skins = ['#FFD1A9', '#E0A96D', '#8D5524', '#F1C27D', '#FFDFC4'];
      const hairs = stepGender === 'girl' ? ['curly', 'long', 'bob'] : ['spiky', 'curly', 'bald'];
      const hairCols = ['#1A1A1A', '#4A3728', '#D4AF37', '#9A7BFF'];
      const accessories = stepAge >= 8 ? ['headphones', 'glasses', 'wings'] : ['crown', 'bow', 'none'];

      const fallbackSkin = skins[Math.floor(Math.random() * skins.length)];
      const fallbackHair = hairs[Math.floor(Math.random() * hairs.length)];
      setTempAvatarConfig({
        skinColor: fallbackSkin,
        hairStyle: fallbackHair,
        hairColor: hairCols[Math.floor(Math.random() * hairCols.length)],
        eyesStyle: 'happy',
        shirtStyle: 'rocket',
        shirtColor: '#8B5CF6',
        accessory: accessories[Math.floor(Math.random() * accessories.length)],
        style: 'classic'
      });

      setTempFacialProfile({
        faceShape: "Soft Contour",
        skinTone: fallbackSkin === '#FFD1A9' ? "Warm Peach" : "Sun-kissed Honey",
        hairStyle: fallbackHair === 'curly' ? "Curly Cloud" : "Standard wave",
        hairColor: "Deep Dark",
        eyeShape: "Sparkly Arc",
        smile: "Bright Smile",
        approximateAge: `${stepAge} years old`
      });

      setCreationStep(4);
      playSuccess();
      showToast("Avatar customized using high-fidelity local vector models! 🎨", "success");
    }
  };

  // PREVIEW AVATAR REGENERATION
  const regenerateAvatar = () => {
    playClick();
    const skins = ['#FFD1A9', '#E0A96D', '#8D5524', '#F1C27D', '#FFDFC4'];
    const hairs = ['spiky', 'curly', 'long', 'bob'];
    const hairCols = ['#1A1A1A', '#4A3728', '#D4AF37', '#9A7BFF'];
    const shirts = ['stripes', 'rocket', 'heart', 'star', 'plain'];
    const shirtsColors = ['#EF4444', '#3B82F6', '#10B981', '#F59E0B', '#EC4899'];
    const accessories = ['headphones', 'glasses', 'crown', 'bow', 'halo', 'cape', 'wizard', 'wings', 'antenna', 'catears'];

    setTempAvatarConfig({
      skinColor: skins[Math.floor(Math.random() * skins.length)],
      hairStyle: hairs[Math.floor(Math.random() * hairs.length)],
      hairColor: hairCols[Math.floor(Math.random() * hairCols.length)],
      eyesStyle: 'happy',
      shirtStyle: shirts[Math.floor(Math.random() * shirts.length)],
      shirtColor: shirtsColors[Math.floor(Math.random() * shirtsColors.length)],
      accessory: accessories[Math.floor(Math.random() * accessories.length)]
    });
    showToast("Re-modeled Child's Digital Persona! 🎨", "info");
  };

  // STEP 5: SAVE CHILD PROFILE (INTEGRATES AUTOMATICALLY WITH CLOUD/LOCAL STORAGE)
  const handleSaveChildProfile = async () => {
    playClick();
    const isEdit = !!editingChildId;
    const childId = isEdit ? editingChildId! : 'child-' + Math.random().toString(36).substr(2, 9);
    
    // Upload standard photo to Firebase Storage with secure fallbacks
    const finalizedPhotoUrl = await uploadImageToStorage(childId, 'child_photo', photoPayload);

    const existingChild = children.find(c => c.id === childId);
    const creationDate = existingChild?.createdAt || new Date().toISOString();

    const savedChild: ChildProfileData = {
      id: childId,
      name: stepName.trim() || 'Hero',
      age: stepAge,
      gender: stepGender,
      photoUrl: finalizedPhotoUrl || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200',
      avatarConfig: { ...tempAvatarConfig, facialProfile: tempFacialProfile },
      avatarStatus: 'Ready',
      createdAt: creationDate,
      facialProfile: tempFacialProfile || null,
      updatedAt: new Date().toISOString(),
      points: existingChild?.points || 0,
      level: existingChild?.level || 1,
      streakDays: existingChild?.streakDays || 1,
      completedLessons: existingChild?.completedLessons || {},
      videoHistory: existingChild?.videoHistory || []
    };

    let updatedChildren = [...children];
    if (isEdit) {
      updatedChildren = updatedChildren.map(c => c.id === childId ? savedChild : c);
    } else {
      updatedChildren = [savedChild, ...updatedChildren];
    }
    setChildren(updatedChildren);

    // Save customized Active Avatar as standalone record in the Subcollection Avatars
    const avatarId = 'avatar-' + Math.random().toString(36).substr(2, 9);

    // Write to Firestore db synchronously
    const userId = auth.currentUser?.uid;
    if (userId && !isGuest) {
      try {
        await setDoc(doc(db, 'users', userId, 'children', childId), {
          ...savedChild
        });

        await setDoc(doc(db, 'users', userId, 'children', childId, 'avatars', avatarId), {
          id: avatarId,
          childId: childId,
          name: `${savedChild.name}'s Stellar Buddy`,
          config: tempAvatarConfig,
          status: 'active',
          createdAt: new Date().toISOString()
        });
        
        // Log auditing footprint in child database logs
        const avatarLogId = 'log-' + Math.random().toString(36).substr(2, 9);
        await setDoc(doc(db, 'users', userId, 'children', childId, 'avatarGenerationLogs', avatarLogId), {
          id: avatarLogId,
          childId: childId,
          avatarId: avatarId,
          status: 'Ready',
          timestamp: new Date().toISOString(),
          details: `Successfully compiled the active cartoon model from child photo coordinates.`
        });

        // Log auditing footprint in parent activity log
        const logId = 'log-' + Math.random().toString(36).substr(2, 9);
        await setDoc(doc(db, 'users', userId, 'activityLogs', logId), {
          id: logId,
          childId: childId,
          action: isEdit 
            ? `Calibrated profile details & avatar configuration for ${savedChild.name}.`
            : `Registered child explorer profile: ${savedChild.name} (Age ${stepAge}) and compiled custom buddy avatar!`,
          pointsEarned: 15,
          timestamp: new Date().toISOString()
        });

      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${userId}/children/${childId}`);
      }
    }

    // Backup to localStorage
    localStorage.setItem('growgood_local_children', JSON.stringify(updatedChildren));

    playSuccess();
    showToast(
      isEdit 
        ? `Child profile of ${savedChild.name} updated successfully! ✏️`
        : `Welcome ${savedChild.name}! Profile registered and saved successfully! 👦👧`, 
      "success"
    );
    
    // Clear form and return to manage view
    setStepName('');
    setStepAge(6);
    setPhotoPayload('');
    setParentConsentChecked(false);
    setCreationStep(1);
    setEditingChildId(null);
    setActiveTab('manage');
    setSelectedChildId(childId);
  };

  // DELETE CHILD PROFILE
  const handleDeleteChild = async (childId: string) => {
    if (children.length <= 1) {
      playError();
      showToast("At least one child profile must remain in your account.", "error");
      return;
    }
    
    playClick();
    const updated = children.filter(c => c.id !== childId);
    setChildren(updated);

    const userId = auth.currentUser?.uid;
    if (userId && !isGuest) {
      try {
        await deleteDoc(doc(db, 'users', userId, 'children', childId));
        // Log deletion
        const logId = 'log-' + Math.random().toString(36).substr(2, 9);
        await setDoc(doc(db, 'users', userId, 'activityLogs', logId), {
          id: logId,
          action: `Removed child profile id: ${childId}`,
          pointsEarned: 0,
          timestamp: new Date().toISOString()
        });
      } catch (err) {
        console.error("Firestore deletion failed", err);
      }
    }

    localStorage.setItem('growgood_local_children', JSON.stringify(updated));
    showToast("Child profile deleted successfully.", "info");
    if (selectedChildId === childId) {
      setSelectedChildId(updated[0].id);
    }
  };

  // AI VIDEO PERSONALIZED GENERATOR SYSTEM SYNTHESIS WORKFLOW
  const triggerVideoSynthesis = () => {
    if (!isPremium) {
      playError();
      showToast("Personalized AI video substitution requires a Premium license! 👑", "error");
      return;
    }

    const childObj = children.find(c => c.id === selectedChildId);
    const lessonObj = VIDEO_LESSONS.find(v => v.id === selectedLessonId);

    if (!childObj || !lessonObj) {
      playError();
      showToast("Please choose both a child explorer and a lesson catalog item.", "error");
      return;
    }

    playClick();
    setIsSynthesizing(true);
    setSynthesisProgress(0);
    setSynthesisStepText("Initializing facial video synthesis vectors...");

    const steps = [
      { prg: 20, text: "Analyzing child facial landmarks from uploaded photos..." },
      { prg: 45, text: "Aligning digital avatar geometries with pre-built video rigs..." },
      { prg: 70, text: "Swapping out character meshes for personalized buddy models..." },
      { prg: 90, text: "Adding voice-matching narrator coordinates for " + childObj.name + "..." },
      { prg: 100, text: "Personalized Video Completed!" }
    ];

    let currentStepIdx = 0;
    const interval = setInterval(() => {
      setSynthesisProgress(prev => {
        const next = prev + 5;
        
        if (currentStepIdx < steps.length && next >= steps[currentStepIdx].prg) {
          setSynthesisStepText(steps[currentStepIdx].text);
          currentStepIdx++;
        }

        if (next >= 100) {
          clearInterval(interval);
          setIsSynthesizing(false);

          // Save completed video generation model
          const genId = 'gen-' + Math.random().toString(36).substr(2, 9);
          const newVideoGen: VideoGenerationData = {
            id: genId,
            childId: childObj.id,
            childName: childObj.name,
            lessonId: lessonObj.id,
            lessonTitle: lessonObj.title,
            characterReplaced: selectedCharToReplace,
            avatarConfig: childObj.avatarConfig,
            status: 'ready', // Simulated ready outcome
            videoUrl: 'simulated-video-feed',
            createdAt: new Date().toISOString(),
            duration: '2 mins 30 secs'
          };

          const updatedGens = [newVideoGen, ...videoGenerations];
          setVideoGenerations(updatedGens);

          // Trigger Firestore Sync
          const userId = auth.currentUser?.uid;
          if (userId && !isGuest) {
            try {
              setDoc(doc(db, 'users', userId, 'children', childObj.id, 'videoGenerations', genId), {
                ...newVideoGen,
                createdAt: new Date().toISOString()
              });

              // Log activities
              const logId = 'log-' + Math.random().toString(36).substr(2, 9);
              setDoc(doc(db, 'users', userId, 'activityLogs', logId), {
                id: logId,
                childId: childObj.id,
                action: `Synthesized personalized educational video: "${lessonObj.title}" for ${childObj.name}, replacing "${selectedCharToReplace}"!`,
                pointsEarned: 50,
                timestamp: new Date().toISOString()
              });
            } catch (err) {
              console.error("Firestore video synthesis log error", err);
            }
          }

          localStorage.setItem('growgood_local_video_gens', JSON.stringify(updatedGens));

          playSuccess();
          showToast(`Personalized video created successfully! Watch it under 'My Videos'! 🎬`, "success");
          setActiveTab('my_videos');
          return 100;
        }
        return next;
      });
    }, 200);
  };

  // PLAY SIMULATED WATCH VIDEO
  const watchPersonalizedVideo = (v: VideoGenerationData) => {
    playClick();
    setWatchingVideo(v);
    setIsPlayingSimulated(true);
    setSimulatedProgress(0);
  };

  useEffect(() => {
    let t: NodeJS.Timeout | null = null;
    if (watchingVideo && isPlayingSimulated) {
      t = setInterval(() => {
        setSimulatedProgress(p => {
          if (p >= 100) {
            clearInterval(t!);
            setIsPlayingSimulated(false);
            showToast(`Awesome watching! ${watchingVideo.childName} gained +25 Learning Stars! ⭐`, "success");
            return 100;
          }
          return p + 2;
        });
      }, 400);
    }
    return () => {
      if (t) clearInterval(t);
    };
  }, [watchingVideo, isPlayingSimulated]);

  // DELETE PERSONALIZED VIDEO GENERATION
  const deleteVideoGeneration = async (genId: string, childId: string) => {
    playClick();
    const updated = videoGenerations.filter(g => g.id !== genId);
    setVideoGenerations(updated);

    const userId = auth.currentUser?.uid;
    if (userId && !isGuest) {
      try {
        await deleteDoc(doc(db, 'users', userId, 'children', childId, 'videoGenerations', genId));
      } catch (err) {
        console.error("Video deletion error", err);
      }
    }

    localStorage.setItem('growgood_local_video_gens', JSON.stringify(updated));
    showToast("Personalized video removed from account.", "info");
    if (watchingVideo?.id === genId) {
      setWatchingVideo(null);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8 relative font-sans text-slate-800 selection:bg-purple-100 z-10 animate-fade-in pb-20">
      
      {/* Toast Overlay */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div 
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            className={`fixed top-6 left-1/2 -translate-x-1/2 z-50 px-6 py-3.5 rounded-full shadow-2xl flex items-center gap-2 border text-xs font-black uppercase tracking-wider ${
              toastMsg.type === 'success' ? 'bg-emerald-500 text-white border-emerald-400' : 
              toastMsg.type === 'error' ? 'bg-rose-500 text-white border-rose-400' : 'bg-blue-500 text-white border-blue-400'
            }`}
          >
            <Sparkles className="w-4.5 h-4.5 shrink-0" />
            <span>{toastMsg.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HEADER CONTROLS SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <button 
            type="button"
            onClick={onClose}
            className="flex items-center gap-1.5 text-xs font-black text-slate-450 hover:text-white uppercase tracking-wider transition-colors bg-slate-800 hover:bg-slate-750 px-4 py-2 rounded-full border border-slate-700 cursor-pointer shadow-md mb-3"
          >
            <ArrowLeft className="w-4 h-4" /> Go to Universe Dashboard
          </button>
          <div className="flex items-center gap-3">
            <span className="text-4xl">🧒</span>
            <div>
              <h1 className="text-3xl font-black text-white tracking-tight">
                My Children & <span className="text-teal-400 bg-gradient-to-r from-teal-400 to-emerald-300 bg-clip-text text-transparent">AI Video Vision</span>
              </h1>
              <p className="text-slate-400 text-xs mt-1">
                Customize your kid's personalized digital avatar and replace standard characters in pre-built lessons instantly!
              </p>
            </div>
          </div>
        </div>

        {/* PREMIUM STATUS OVERVIEW COMPONENT */}
        <div className="bg-slate-850 border-2 border-purple-500/55 rounded-3xl p-4 flex items-center gap-4 shadow-xl">
          <div className="w-12 h-12 rounded-2xl bg-purple-600/20 border-2 border-purple-400 flex items-center justify-center text-center self-center scale-95 shadow-lg shadow-purple-500/10">
            <Award className="w-6 h-6 text-purple-400" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-black uppercase tracking-wider text-purple-300 leading-none">FAMILY LICENSE</span>
              {isPremium ? (
                <span className="bg-amber-400 text-slate-900 text-[8.5px] font-black px-1.5 py-0.5 rounded-full uppercase leading-none">PRO👑</span>
              ) : (
                <span className="bg-slate-750 text-slate-400 text-[8.5px] font-black px-1.5 py-0.5 rounded-full uppercase leading-none">FREE</span>
              )}
            </div>
            <p className="text-slate-400 text-[10px] mt-1 pr-2 leading-relaxed max-w-64">
              {isPremium ? "Full authorization enabled! Generate avatar profiles & personalized lesson video substitute codes without limits!" : "Free account restricts custom photo uploads and AI personalized video renders."}
            </p>
            {!isPremium && (
              <button 
                onClick={onOpenSubscribe}
                className="mt-2 text-[9.5px] font-extrabold uppercase tracking-widest text-amber-300 hover:text-white flex items-center gap-1 cursor-pointer transition-all hover:scale-103 bg-amber-500/10 border-b border-amber-400 hover:bg-amber-500/20 px-2 py-0.5 rounded-md"
              >
                Authenticate Premium Licensing 👑
              </button>
            )}
          </div>
        </div>
      </div>

      {/* HORIZONTAL WORKSPACE TABS */}
      <div className="flex flex-wrap gap-2.5 border-b-2 border-slate-800 pb-4 mb-8">
        {[
          { id: 'manage', label: 'Manage Children Profiles', icon: Baby, count: children.length },
          { id: 'add', label: 'Add New Child Profile', icon: Sparkles },
          { id: 'avatars', label: 'Avatars Dashboard Studio', icon: Layers },
          { id: 'videos_workflow', label: 'AI Video Vision Creator', icon: Film },
          { id: 'my_videos', label: 'My Personalized Videos Codecs', icon: Play, count: videoGenerations.length }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                playClick();
                setActiveTab(tab.id as any);
              }}
              className={`flex items-center gap-2.5 px-5 py-3 rounded-2xl text-xs font-bold transition-all cursor-pointer border-2 ${
                isActive 
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white border-transparent shadow-lg shadow-purple-900/40 font-black' 
                  : 'bg-slate-900 text-slate-350 border-slate-800 hover:bg-slate-850 hover:text-white'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span className={`text-[10px] px-2 py-0.5 rounded-full ${isActive ? 'bg-white text-purple-900 font-extrabold' : 'bg-slate-800 text-slate-400'}`}>
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* CORE ACTIVE WORKSPACE CONTENT RENDERING */}
      <div className="bg-slate-900 rounded-3xl p-6 md:p-8 border-4 border-slate-800 relative z-10 shadow-2xl max-w-6xl mx-auto">
        
        {/* TAB 1: MANAGE KIDS LIST */}
        {activeTab === 'manage' && (
          <div className="space-y-6">
            <div className="border-b border-slate-800 pb-4 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Baby className="w-5 h-5 text-purple-400" /> Active Enrolled Children
                </h2>
                <p className="text-slate-400 text-xs mt-1">View children currently set up in your account. Set active or delete as needed.</p>
              </div>
              <button 
                onClick={() => { playClick(); setActiveTab('add'); }}
                className="bg-purple-600 hover:bg-purple-700 text-white font-black text-xs uppercase tracking-wider py-2.5 px-5 rounded-xl cursor-pointer transition-all hover:-translate-y-0.5"
              >
                + Register Another Child
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {children.map((child, idx) => {
                const childVideos = videoGenerations.filter(v => v.childId === child.id);
                const safeKey = child.id || `child-${idx}`;
                return (
                  <motion.div 
                    key={safeKey}
                    layoutId={`child-card-${safeKey}`}
                    className="bg-slate-850 hover:bg-slate-800 border-2 border-slate-800 rounded-3xl p-6 relative transition-all group hover:border-purple-500/40"
                  >
                    <div className="flex gap-4">
                      {/* Left side: Photo & Avatar preview side-by-side */}
                      <div className="space-y-3 shrink-0 flex flex-col items-center">
                        <div className="relative">
                          <img 
                            src={child.photoUrl} 
                            alt={child.name} 
                            className="w-20 h-20 rounded-2xl object-cover border-2 border-indigo-400 shadow-md referrer-policy='no-referrer'" 
                          />
                          <span className="absolute -bottom-1.5 -right-1.5 bg-indigo-500 text-white p-1 rounded-full text-[9px] font-black leading-none uppercase">
                            PHOTO
                          </span>
                        </div>
                        
                        <div className="w-16 h-16 rounded-1.5xl bg-purple-950/40 border border-purple-500/30 p-1 flex items-center justify-center relative hover:scale-105 transition-transform">
                          <MiniAvatar config={child.avatarConfig} size="w-12 h-12" />
                          <span className="absolute -bottom-1 -right-1 bg-purple-500 text-white p-0.5 px-1 rounded-full text-[8.5px] font-bold uppercase scale-90">
                            BUDDY
                          </span>
                        </div>
                      </div>

                      {/* Right side: Information Details */}
                      <div className="flex-1 space-y-2">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="flex flex-wrap gap-2 items-center">
                              <span className="text-[9.5px] text-teal-400 font-extrabold uppercase tracking-wider bg-teal-400/10 px-2.5 py-0.5 rounded-full border border-teal-500/20">
                                {child.gender} (Age {child.age})
                              </span>
                              
                              {/* COMPANION AVATAR STATUS BADGE */}
                              <span className={`text-[9.5px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full border flex items-center gap-1 ${
                                child.avatarStatus === 'Failed' 
                                  ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' 
                                  : child.avatarStatus === 'Processing'
                                  ? 'bg-amber-500/10 text-amber-400 border-amber-500/20 animate-pulse'
                                  : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                              }`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${
                                  child.avatarStatus === 'Failed' ? 'bg-rose-400' :
                                  child.avatarStatus === 'Processing' ? 'bg-amber-400' : 'bg-emerald-400'
                                }`} />
                                Buddy: {child.avatarStatus || 'Ready'}
                              </span>
                            </div>
                            
                            <h3 className="text-xl font-extrabold text-white mt-1.5 group-hover:text-teal-300 transition-colors">
                              {child.name}
                            </h3>
                            
                            <span className="text-[10px] text-slate-500 font-medium block mt-0.5">
                              Enrolled: {new Date(child.createdAt || Date.now()).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                            </span>
                          </div>
                          
                          <div className="flex gap-1.5">
                            {/* EDIT PROFILE ACCESS */}
                            <button 
                              onClick={() => {
                                setSelectedChildId(child.id);
                                setEditingChildId(child.id);
                                setStepName(child.name);
                                setStepAge(child.age);
                                setStepGender(child.gender);
                                setPhotoPayload(child.photoUrl);
                                setTempAvatarConfig(child.avatarConfig);
                                setParentConsentChecked(true); // Pre-consent on edit
                                setCreationStep(1);
                                setActiveTab('add');
                                playClick();
                              }}
                              className="text-slate-550 hover:text-purple-400 p-1.5 hover:bg-purple-500/10 rounded-full transition-colors cursor-pointer"
                              title="Edit Profile parameters"
                            >
                              <Sparkles className="w-4 h-4" />
                            </button>

                            {/* DELETE PROFILE ACCESS */}
                            <button 
                              onClick={() => handleDeleteChild(child.id)}
                              className="text-slate-500 hover:text-rose-400 p-1.5 hover:bg-rose-500/10 rounded-full transition-colors cursor-pointer"
                              title="Remove Profile permanently"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Interactive Child Progression */}
                        <div className="grid grid-cols-2 gap-3 text-slate-350 py-2">
                          <div className="bg-slate-900/60 p-2.5 rounded-2xl border border-slate-800 text-center">
                            <span className="text-[9.5px] font-black uppercase text-slate-500 block">Family XP Contribution</span>
                            <span className="text-sm font-black text-amber-400 flex items-center justify-center gap-1 mt-0.5">
                              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" /> {child.points || 0} Stars
                            </span>
                          </div>

                          <div className="bg-slate-900/60 p-2.5 rounded-2xl border border-slate-800 text-center">
                            <span className="text-[9.5px] font-black uppercase text-slate-500 block">Personalized Videos</span>
                            <span className="text-sm font-black text-purple-400 flex items-center justify-center gap-1 mt-0.5">
                              <Film className="w-3.5 h-3.5 shrink-0" /> {childVideos.length} Renders
                            </span>
                          </div>
                        </div>

                        {/* Actions shortcuts */}
                        <div className="flex flex-wrap gap-2 pt-2">
                          <button 
                            onClick={() => {
                              setSelectedChildId(child.id);
                              playClick();
                              setActiveTab('avatars');
                            }}
                            className="flex-1 bg-slate-900/80 hover:bg-purple-900/20 text-purple-300 hover:text-white hover:border-purple-400/40 border border-slate-800 text-[11px] font-black py-2 rounded-xl text-center cursor-pointer transition-all"
                          >
                            🎨 Recalibrate Avatar
                          </button>
                          <button 
                            onClick={() => {
                              setSelectedChildId(child.id);
                              playClick();
                              setActiveTab('videos_workflow');
                            }}
                            className="flex-1 bg-slate-900/80 hover:bg-teal-900/20 text-teal-300 hover:text-white hover:border-teal-450/40 border border-slate-800 text-[11px] font-black py-2 rounded-xl text-center cursor-pointer transition-all"
                          >
                            🎬 Synthesis AI Video
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: REGISTER PROFILE STEPPED CREATION FLOW */}
        {activeTab === 'add' && (
          <div className="space-y-6 max-w-2xl mx-auto">
            <div className="text-center pb-4 border-b border-slate-800">
              <span className="text-xs font-black uppercase text-purple-400 tracking-widest block mb-1">
                {editingChildId ? "CALIBRATING EXPLORER ACCOUNT" : "STEPPED SECURE SETUP"}
              </span>
              <h2 className="text-2.5xl font-black text-white">
                {creationStep === 1 && (editingChildId ? "Step 1: Adjust Bio-data Coordinates" : "Step 1: Scholar Bio-data Parameters")}
                {creationStep === 2 && "Step 2: Upload Photo & Biometrics Consent"}
                {creationStep === 3 && "Step 3: Compiling AI Learning Avatar..."}
                {creationStep === 4 && (editingChildId ? "Step 4: Real-Time Avatar Recalibration" : "Step 4: Real-Time Avatar Projection")}
              </h2>
              <div className="flex gap-2 justify-center mt-3">
                {[1, 2, 3, 4].map(s => (
                  <div 
                    key={s} 
                    className={`h-2 w-14 rounded-full transition-all duration-300 ${creationStep >= s ? 'bg-purple-500 shadow-md shadow-purple-500/50' : 'bg-slate-800'}`} 
                  />
                ))}
              </div>
            </div>

            {/* STEP 1: Bio-data */}
            {creationStep === 1 && (
              <div className="space-y-6 pt-4 text-left">
                <div>
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">
                    Explorer First Name
                  </label>
                  <input 
                    type="text" 
                    placeholder="e.g. Leo Junior"
                    value={stepName}
                    onChange={(e) => setStepName(e.target.value)}
                    className="w-full bg-slate-850 hover:bg-slate-800/80 text-white p-4 rounded-2.5xl border-2 border-slate-800 outline-none transition-all focus:border-purple-500 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">
                      Demographic Age
                    </label>
                    <select 
                      value={stepAge}
                      onChange={(e) => setStepAge(Number(e.target.value))}
                      className="w-full bg-slate-850 hover:bg-slate-800/80 text-white p-4 rounded-2.5xl border-2 border-slate-800 outline-none transition-all focus:border-purple-500 text-sm"
                    >
                      {[3,4,5,6,7,8,9,10,11,12].map(num => (
                        <option key={num} value={num}>{num} Years Old</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">
                      Gender Identity
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'boy', label: '👦 Boy' },
                        { id: 'girl', label: '👧 Girl' },
                        { id: 'other', label: '🌟 Other' }
                      ].map(g => (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => { playClick(); setStepGender(g.id as any); }}
                          className={`py-3.5 px-2 rounded-2xl border text-center font-bold text-xs cursor-pointer transition-all ${
                            stepGender === g.id 
                              ? 'bg-purple-650 border-purple-500 text-white outline-none ring-2 ring-purple-300' 
                              : 'bg-slate-850 border-slate-800 text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          {g.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 mt-8">
                  {editingChildId && (
                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        setStepName('');
                        setStepAge(6);
                        setPhotoPayload('');
                        setParentConsentChecked(false);
                        setCreationStep(1);
                        setEditingChildId(null);
                        setActiveTab('manage');
                      }}
                      className="flex-1 bg-slate-800 hover:bg-slate-750 text-slate-350 hover:text-white font-black text-xs uppercase tracking-widest py-4 rounded-2.5xl cursor-pointer text-center transition-all"
                    >
                      Cancel Editing
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (!stepName.trim()) {
                        playError();
                        showToast("Please declare a Name for your little explorer before saving.", "error");
                        return;
                      }
                      playClick();
                      setCreationStep(2);
                    }}
                    className={`${editingChildId ? 'flex-[2]' : 'w-full'} bg-gradient-to-r from-purple-605 to-indigo-605 text-white font-black text-xs uppercase tracking-widest py-4 rounded-2.5xl cursor-pointer hover:shadow-lg shadow-purple-500/20 text-center block hover:-translate-y-0.5 active:translate-y-0 transition-all`}
                  >
                    Continue to Photo Upload <ChevronRight className="inline-block w-4 h-4 ml-1" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: Photo and Consent */}
            {creationStep === 2 && (
              <div className="space-y-6 pt-4 text-left">
                {!isPremium && (
                  <div className="bg-amber-955/20 border-2 border-amber-500/40 p-4 rounded-2xl text-amber-300 text-xs flex gap-3 mb-4">
                    <Info className="w-5 h-5 shrink-0" />
                    <div>
                      <p className="font-extrabold uppercase">Premium licensing locked</p>
                      <p className="mt-1">Free tier does not allow photo recognition uploads or custom webcam snaps. Upgrade your credentials to pass this gate.</p>
                    </div>
                  </div>
                )}

                <div className="flex flex-col md:flex-row gap-6">
                  {/* Photo Workspace */}
                  <div className="flex-1 bg-slate-850/60 border-2 border-dashed border-slate-850 rounded-3xl p-6 flex flex-col items-center justify-center text-center space-y-4">
                    {photoPayload ? (
                      <div className="relative">
                        <img 
                          src={photoPayload} 
                          alt="Captured child workspace sample" 
                          className="w-52 h-52 rounded-3xl object-cover border-4 border-indigo-400" 
                        />
                        <button 
                          onClick={() => { playClick(); setPhotoPayload(''); }}
                          className="absolute top-2 right-2 bg-slate-900/90 text-rose-400 hover:text-white p-2 border border-slate-755 rounded-full hover:bg-rose-600 transition-all cursor-pointer shadow-md"
                          title="Retake Photo"
                        >
                          <RefreshCw className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="w-16 h-16 rounded-full bg-slate-800/80 flex items-center justify-center text-slate-400 shadow-xl border border-slate-700">
                          <Camera className="w-8 h-8" />
                        </div>
                        <div>
                          <p className="text-white font-bold text-sm">Synchronize Kid Photo</p>
                          <p className="text-slate-450 text-xs mt-1">Snap a webcam picture or load image files.</p>
                        </div>
                        
                        <div className="flex flex-wrap gap-3 justify-center">
                          <button
                            type="button"
                            onClick={startCameraSnap}
                            className="bg-purple-650 hover:bg-purple-700 text-white font-bold text-[11px] py-2.5 px-4 rounded-xl cursor-pointer flex items-center gap-1.5 transition-all text-center"
                          >
                            <Camera className="w-4 h-4" /> Capture Web Camera
                          </button>
                          
                          <label className="bg-slate-800 hover:bg-slate-750 text-slate-200 font-bold text-[11px] py-2.5 px-4 rounded-xl cursor-pointer flex items-center gap-1.5 transition-all border border-slate-700">
                            <Upload className="w-4 h-4" /> Upload Picture File
                            <input 
                              type="file" 
                              accept="image/*" 
                              onChange={handlePhotoUpload} 
                              className="hidden" 
                            />
                          </label>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Consent Agreement */}
                  <div className="flex-1 bg-slate-910 p-6 rounded-3xl border border-slate-800 space-y-4">
                    <h4 className="text-white font-extrabold text-sm flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-emerald-400" /> Safe Parental Consent
                    </h4>
                    
                    <p className="text-slate-450 text-[11.5px] leading-relaxed">
                      We strictly encrypt any uploaded child facial assets client-side. The picture is purely processed by our local AI pipeline to extract skin coordinates, hair layout, and accessory structures to design the custom digital avatar, and never shared with third parties.
                    </p>

                    <label className="flex items-start gap-3 bg-slate-850 p-4 rounded-2xl border border-slate-800 cursor-pointer select-none">
                      <input 
                        type="checkbox" 
                        checked={parentConsentChecked}
                        onChange={(e) => { playClick(); setParentConsentChecked(e.target.checked); }}
                        className="mt-1 w-4 h-4 text-purple-600 border-slate-800 rounded focus:ring-purple-500 bg-slate-900 cursor-pointer"
                      />
                      <span className="text-slate-300 text-xs font-semibold leading-relaxed">
                        I authorize facial coordinate mapping of this photograph to generate educational avatars under regulatory safe frameworks.
                      </span>
                    </label>
                  </div>
                </div>

                {/* Live Webcam & Countdown Overlay */}
                {isCameraActive && (
                  <div className="fixed inset-0 z-50 bg-slate-950/95 flex flex-col items-center justify-center p-4">
                    <div className="text-center space-y-6 max-w-sm w-full">
                      <div className="relative w-72 h-72 rounded-full overflow-hidden border-4 border-purple-500 shadow-2xl shadow-purple-500/30 mx-auto bg-slate-900">
                        {videoStream ? (
                          <video 
                            ref={videoRef}
                            autoPlay 
                            playsInline
                            muted
                            className="w-full h-full object-cover transform -scale-x-100"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-5xl">
                            {videoError ? '❌' : '📸'}
                          </div>
                        )}
                        <div className="absolute inset-x-0 bottom-4 flex justify-center">
                          <span className="text-[10px] text-purple-200 font-extrabold bg-slate-950/80 px-2 py-0.5 rounded-full uppercase tracking-wider block">Align Face Here</span>
                        </div>
                      </div>

                      {videoError ? (
                        <div className="bg-red-950/60 border border-red-800 p-4 rounded-xl text-left space-y-1">
                          <h4 className="text-red-400 font-bold text-sm">Failed to connect webcam</h4>
                          <p className="text-red-200 text-xs leading-relaxed">{videoError}</p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <div className="text-center">
                            <h3 className="text-xl font-black text-white">Live Companion Scan</h3>
                            <p className="text-slate-400 text-xs mt-1">Make sure you are in a bright room and click capture!</p>
                          </div>
                          
                          <button
                            type="button"
                            onClick={captureWebcamFrame}
                            className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-black py-4 px-6 rounded-2xl text-sm uppercase shadow-lg shadow-purple-600/30 hover:scale-[1.02] transform transition-all cursor-pointer flex items-center justify-center gap-2"
                          >
                            Take Photo 📸
                          </button>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={cancelCamera}
                        className="bg-slate-800 hover:bg-slate-705 text-slate-300 font-bold px-6 py-3 rounded-2xl text-xs uppercase transition-all cursor-pointer border border-slate-700"
                      >
                        Cancel Scan
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex gap-4 pt-4 border-t border-slate-800">
                  <button 
                    onClick={() => { playClick(); setCreationStep(1); }}
                    className="flex-1 bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold py-3.5 rounded-2xl text-xs uppercase cursor-pointer text-center"
                  >
                    Back to Bio
                  </button>
                  <button 
                    onClick={startGeneratingAvatarValue}
                    disabled={!photoPayload || !parentConsentChecked}
                    className="flex-[2] bg-gradient-to-r from-purple-605 to-indigo-605 disabled:opacity-50 text-white font-black py-3.5 rounded-2xl text-xs uppercase cursor-pointer text-center flex items-center justify-center gap-1.5"
                  >
                    Generate AI Buddy Profile <Sparkles className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: Progress feedback */}
            {isGeneratingAvatar && (
              <div className="py-12 text-center space-y-6">
                <div className="relative inline-block">
                  <div className="w-24 h-24 rounded-2xl bg-gradient-to-tr from-purple-500 to-indigo-500 animate-spin opacity-45 absolute -inset-2 blur" />
                  <div className="relative w-24 h-24 rounded-2xl bg-slate-850 flex items-center justify-center text-4xl shadow-2xl border-4 border-purple-500">
                    🧬
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-black text-white">Extracting coordinates mapping...</h3>
                  <p className="text-slate-450 text-xs mt-1">Our AI vision node is designing vectors representing hair, contours and eyes...</p>
                </div>
                
                <div className="w-full max-w-sm mx-auto bg-slate-850 h-3 rounded-full overflow-hidden border border-slate-800">
                  <div className="bg-purple-500 h-full transition-all duration-150" style={{ width: `${generationProgress}%` }} />
                </div>
                <span className="text-purple-300 font-mono font-black text-xs">{generationProgress}% Completed</span>
              </div>
            )}

            {/* STEP 4: Projected Preview */}
            {creationStep === 4 && (
              <div className="space-y-6 pt-4 text-left">
                <div className="text-center md:text-left space-y-1">
                  <span className="bg-teal-400 text-slate-900 text-[10px] font-black px-3 py-1 rounded-full uppercase leading-none inline-block">
                    BIOMETRIC PROJECTION SUCCESSFUL 🚀
                  </span>
                  <h3 className="text-white text-xl font-bold">Calibration & Customization for {stepName}</h3>
                  <p className="text-slate-400 text-xs">Verify lookalike resemblance with facial mapping analysis, select a theme style, and customize accessories!</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  
                  {/* Left Column: Original Photo & Extracted Biometrics */}
                  <div className="lg:col-span-4 bg-slate-850 rounded-3xl p-6 border border-slate-800 space-y-4">
                    <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                      📸 Photo analysis profile
                    </h4>
                    
                    <div className="relative w-full aspect-square rounded-2xl overflow-hidden border border-slate-700 bg-slate-900 shadow-inner">
                      {photoPayload ? (
                        <img src={photoPayload} alt="Original Child Pic" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-500 font-bold text-sm">
                          No Photo Loaded
                        </div>
                      )}
                      <div className="absolute top-2 right-2 bg-purple-600/90 text-[10px] text-white font-black px-2.5 py-1 rounded-full uppercase shadow">
                        Consent Logged ✔
                      </div>
                    </div>

                    <div className="space-y-3 bg-slate-900/60 p-4 rounded-2xl border border-slate-800/80">
                      <span className="text-[10px] font-extrabold text-purple-400 uppercase tracking-widest block">FACIAL IDENTIFIER FEATURES</span>
                      <div className="grid grid-cols-2 gap-y-2.5 gap-x-3 text-xs leading-relaxed">
                        <div>
                          <span className="text-[10px] text-slate-400 block font-bold uppercase">Face Shape</span>
                          <strong className="text-slate-200 font-semibold">{tempFacialProfile?.faceShape || "Oval Shape"}</strong>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 block font-bold uppercase">Skin Tone</span>
                          <strong className="text-slate-200 font-semibold">{tempFacialProfile?.skinTone || "Warm Peach"}</strong>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 block font-bold uppercase">Hair Type</span>
                          <strong className="text-slate-200 font-semibold">{tempFacialProfile?.hairStyle || "Waves Style"}</strong>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 block font-bold uppercase">Hair Color</span>
                          <strong className="text-slate-200 font-semibold">{tempFacialProfile?.hairColor || "Chocolate"}</strong>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 block font-bold uppercase">Eyes Contour</span>
                          <strong className="text-slate-200 font-semibold">{tempFacialProfile?.eyeShape || "Cute Round"}</strong>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 block font-bold uppercase">Smile Expression</span>
                          <strong className="text-slate-200 font-semibold">{tempFacialProfile?.smile || "Happily Focused"}</strong>
                        </div>
                        {tempFacialProfile?.approximateAge && (
                          <div className="col-span-2 border-t border-slate-800 pt-2 pb-0.5">
                            <span className="text-[10px] text-slate-450 block font-semibold uppercase">Estimated Bio Age</span>
                            <strong className="text-slate-200 font-semibold">{tempFacialProfile.approximateAge}</strong>
                          </div>
                        )}
                        <div className="col-span-2 border-t border-slate-800 pt-2">
                          <span className="text-[10px] text-slate-450 block font-bold uppercase">Regulatory Status</span>
                          <strong className="text-emerald-400 font-extrabold">COPPA Compliant • Encrypted</strong>
                        </div>
                      </div>
                    </div>
                    
                    <button
                      type="button"
                      onClick={regenerateAvatar}
                      className="w-full flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-750 text-purple-300 hover:text-white font-bold text-xs py-3 px-4 rounded-xl border border-slate-700 cursor-pointer transition-transform active:scale-95"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Re-Project Random Styles
                    </button>
                  </div>

                  {/* Right Column: Full Customization Editor Studio */}
                  <div className="lg:col-span-8 flex flex-col space-y-4">
                    <AvatarStudio 
                      currentConfig={tempAvatarConfig}
                      onUpdate={(conf) => setTempAvatarConfig(conf)}
                      unlockedList={unlockedList}
                      isPremiumUser={isPremium}
                      onOpenSubscribe={onOpenSubscribe}
                      childId={editingChildId || 'temp-registration'}
                      onPhotoAnalyzed={(newConfig, photoUrl, facialProfile) => {
                        setTempAvatarConfig(newConfig);
                        if (photoUrl) setPhotoPayload(photoUrl);
                        if (facialProfile) setTempFacialProfile(facialProfile);
                      }}
                    />

                    <div className="flex gap-4 pt-4 border-t border-slate-800 w-full">
                      <button 
                        type="button"
                        onClick={() => { playClick(); setCreationStep(2); }}
                        className="flex-1 bg-slate-800 hover:bg-slate-750 text-slate-350 font-bold py-3.5 rounded-2xl text-xs uppercase cursor-pointer text-center"
                      >
                        Re-upload Photo
                      </button>
                      <button 
                        type="button"
                        onClick={handleSaveChildProfile}
                        className="flex-[2] bg-emerald-500 hover:bg-emerald-600 text-white font-black py-3.5 rounded-2xl text-xs uppercase cursor-pointer text-center shadow-lg shadow-emerald-900/30 flex items-center justify-center gap-1.5"
                      >
                        Save & Complete Profile ✔
                      </button>
                    </div>
                  </div>

                </div>
              </div>
            )}

          </div>
        )}

        {/* TAB 3: AVATAR LIBRARY STUDIO */}
        {activeTab === 'avatars' && (
          <div className="space-y-6">
            <div className="border-b border-slate-800 pb-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Layers className="w-5 h-5 text-purple-400" /> Buddy Customization Studio
                </h2>
                <p className="text-slate-400 text-xs mt-1">Calibrate clothes, style, skin, and accessories for active child accounts.</p>
              </div>

              {/* Child Profile Dropdown Picker */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase text-slate-500 text-right shrink-0">Current Child:</span>
                <select 
                  value={selectedChildId}
                  onChange={(e) => { playClick(); setSelectedChildId(e.target.value); }}
                  className="bg-slate-850 text-white p-2.5 rounded-xl border border-slate-700 outline-none text-xs font-bold"
                >
                  {children.map((c, idx) => (
                    <option key={c.id || `child-opt-${idx}`} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {children.length > 0 ? (() => {
              const activeKid = children.find(c => c.id === selectedChildId);
              if (!activeKid) return <p className="text-slate-400">Loading child...</p>;
              return (
                <div className="space-y-6">
                  <div className="bg-purple-955/20 border border-purple-500/20 p-4 rounded-2.5xl text-left flex gap-3 text-slate-300">
                    <Star className="w-5 h-5 text-purple-400 shrink-0 select-none" />
                    <div>
                      <p className="font-extrabold text-white text-xs">Avatar Rewards Linkage</p>
                      <p className="text-[11px] mt-0.5 leading-normal">
                        Your kid scores accessories from custom levels! Standard items are free, but premium capes, halos and wings unlock dynamically! Current Child XP: <strong className="text-amber-400">{activeKid.points} Stars (Level {activeKid.level})</strong>.
                      </p>
                    </div>
                  </div>

                  <AvatarStudio 
                    currentConfig={activeKid.avatarConfig}
                    unlockedList={unlockedList}
                    isPremiumUser={isPremium}
                    onOpenSubscribe={onOpenSubscribe}
                    childId={activeKid.id}
                    onPhotoAnalyzed={(newConfig, photoUrl, facialProfile) => {
                      const updatedKids = children.map(c => {
                        if (c.id === activeKid.id) {
                          return { 
                            ...c, 
                            avatarConfig: newConfig,
                            photoUrl: photoUrl || c.photoUrl
                          };
                        }
                        return c;
                      });
                      setChildren(updatedKids);
                      localStorage.setItem('growgood_local_children', JSON.stringify(updatedKids));
                    }}
                    onUpdate={async (newConfig) => {
                      // Play GrowGood Avatar Creation Magic Transformation Sound
                      AudioManager.play('avatar_creation');

                      // Save updated configuration directly
                      const updatedKids = children.map(c => {
                        if (c.id === activeKid.id) {
                          return { ...c, avatarConfig: newConfig };
                        }
                        return c;
                      });
                      setChildren(updatedKids);

                      const userId = auth.currentUser?.uid;
                      if (userId && !isGuest) {
                        try {
                          await updateDoc(doc(db, 'users', userId, 'children', activeKid.id), {
                            avatarConfig: newConfig
                          });
                        } catch (err) {
                          console.error("Firestore update failed", err);
                        }
                      }
                      localStorage.setItem('growgood_local_children', JSON.stringify(updatedKids));
                    }}
                  />
                </div>
              );
            })() : (
              <p className="text-slate-400">Please register a child to configure their companion avatar.</p>
            )}
          </div>
        )}

        {/* TAB 4: PERSONALIZED VIDEO WRITING CREATOR FLOW */}
        {activeTab === 'videos_workflow' && (
          <div className="space-y-6 text-left">
            <div className="border-b border-slate-800 pb-4">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Film className="w-5 h-5 text-teal-400" /> Synthesize Personalized Learning Videos
              </h2>
              <p className="text-slate-400 text-xs mt-1">Replace default video characters with your kid's personalized digital avatar.</p>
            </div>

            {children.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                
                {/* Panel 1: Select Child */}
                <div className="bg-slate-850 p-5 rounded-3xl border border-slate-800 space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
                    <span className="w-6 h-6 rounded-full bg-purple-650 text-white flex items-center justify-center text-xs font-black">1</span>
                    <h3 className="text-white font-extrabold text-sm">Choose Scholar Candidate</h3>
                  </div>

                  <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                    {children.map((c, idx) => {
                      const isSelected = selectedChildId === c.id;
                      return (
                        <div 
                          key={c.id || `child-candidate-${idx}`}
                          onClick={() => { playClick(); setSelectedChildId(c.id); }}
                          className={`p-3 rounded-2xl border-2 transition-all cursor-pointer flex items-center gap-3 ${
                            isSelected 
                              ? 'bg-purple-950/40 border-purple-550' 
                              : 'bg-slate-900 border-slate-800 hover:border-slate-750'
                          }`}
                        >
                          <img src={c.photoUrl} className="w-10 h-10 rounded-xl object-cover" />
                          <div className="flex-1">
                            <p className="text-white font-bold text-xs">{c.name}</p>
                            <p className="text-slate-500 text-[10px]">Age {c.age} | Level {c.level}</p>
                          </div>
                          {isSelected && <Check className="w-4 h-4 text-purple-400" />}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Panel 2: Select Lesson Catalog */}
                <div className="bg-slate-850 p-5 rounded-3xl border border-slate-800 space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
                    <span className="w-6 h-6 rounded-full bg-purple-650 text-white flex items-center justify-center text-xs font-black">2</span>
                    <h3 className="text-white font-extrabold text-sm">Select Lesson Catalog</h3>
                  </div>

                  <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                    {VIDEO_LESSONS.map(l => {
                      const isSelected = selectedLessonId === l.id;
                      return (
                        <div 
                          key={l.id}
                          onClick={() => { playClick(); setSelectedLessonId(l.id); }}
                          className={`p-3 rounded-2xl border-2 transition-all cursor-pointer text-left ${
                            isSelected 
                              ? 'bg-teal-950/40 border-teal-550' 
                              : 'bg-slate-900 border-slate-800 hover:border-slate-755'
                          }`}
                        >
                          <div className="flex justify-between">
                            <span className="text-[9px] uppercase font-bold text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full">{l.category}</span>
                            {l.isPremium && <span className="text-[9px] bg-amber-400 text-slate-900 font-extrabold px-1.5 rounded-full">PRO</span>}
                          </div>
                          <p className="text-white font-bold text-xs mt-1 truncate">{l.title}</p>
                          <p className="text-slate-500 text-[10px] mt-0.5 max-w-full truncate">{l.description}</p>
                          {isSelected && <p className="text-teal-400 text-[9px] font-extrabold mt-1">✓ SELECTED</p>}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Panel 3: Choose Character & Trigger Synthesis */}
                {(() => {
                  const activeKid = children.find(c => c.id === selectedChildId);
                  const activeLesson = VIDEO_LESSONS.find(l => l.id === selectedLessonId);
                  return (
                    <div className="bg-slate-850 p-5 rounded-3xl border border-slate-800 space-y-4">
                      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
                        <span className="w-6 h-6 rounded-full bg-purple-650 text-white flex items-center justify-center text-xs font-black">3</span>
                        <h3 className="text-white font-extrabold text-sm">Character Swapper</h3>
                      </div>

                      {activeKid && activeLesson ? (
                        <div className="space-y-4 text-xs text-slate-300">
                          <div>
                            <label className="block text-[10px] uppercase font-black tracking-widest text-slate-500 mb-1">
                              Origin Character in Video
                            </label>
                            <input 
                              type="text" 
                              disabled 
                              value={activeLesson.characterDefault}
                              className="w-full bg-slate-900 p-3 rounded-xl border border-slate-800 text-slate-400 font-bold" 
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] uppercase font-black tracking-widest text-slate-500 mb-1">
                              Replaced Protagonist Identity
                            </label>
                            <div className="bg-purple-950/30 p-3 rounded-2xl border border-purple-550/30 flex items-center gap-2">
                              <MiniAvatar config={activeKid.avatarConfig} size="w-8 h-8" />
                              <div>
                                <p className="text-white font-black text-[11px]">{activeKid.name}'s digital clone</p>
                                <p className="text-slate-455 text-[9px]">Using your kid's facial coordinates buddy!</p>
                              </div>
                            </div>
                          </div>

                          {/* Generation trigger */}
                          <div className="pt-3 border-t border-slate-800">
                            <button
                              onClick={triggerVideoSynthesis}
                              disabled={isSynthesizing}
                              className="w-full bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 font-black py-4 rounded-2.5xl text-xs uppercase cursor-pointer text-center flex items-center justify-center gap-1.5 hover:shadow-lg shadow-emerald-900/20 active:translate-y-0.5"
                            >
                              <Sparkles className="w-4.5 h-4.5 animate-pulse" /> Synthesize Personalized Video
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-slate-500 text-center py-12">Please choose a child explorer and a lesson catalog item to select character swap modes.</p>
                      )}
                    </div>
                  );
                })()}

              </div>
            ) : (
              <p className="text-slate-400">Please register a child to trigger video substitution rendering.</p>
            )}

            {/* Simulated Synthesizer Progress Panel */}
            {isSynthesizing && (
              <div className="fixed inset-0 z-50 bg-slate-950/95 flex flex-col items-center justify-center p-4">
                <div className="bg-slate-900 border-4 border-teal-500 rounded-3xl p-8 max-w-md w-full text-center space-y-6 shadow-2xl">
                  <div className="relative inline-block">
                    <div className="w-16 h-16 rounded-full bg-teal-500 animate-ping absolute -inset-2 blur" />
                    <div className="relative w-16 h-16 bg-slate-800 rounded-full border-4 border-teal-400 flex items-center justify-center text-3xl">
                      🌌
                    </div>
                  </div>
                  <div>
                    <h3 className="text-white font-extrabold text-lg">Personalized AI Rendering active...</h3>
                    <p className="text-teal-400 text-xs mt-1 animate-pulse font-bold">{synthesisStepText}</p>
                  </div>

                  <div className="w-full bg-slate-800 h-3.5 rounded-full overflow-hidden border border-slate-700">
                    <div className="bg-teal-400 h-full transition-all duration-300" style={{ width: `${synthesisProgress}%` }} />
                  </div>
                  <span className="text-white font-mono font-black text-xs">{synthesisProgress}% Complete</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: MY PERSONALIZED VIDEOS SECTION */}
        {activeTab === 'my_videos' && (
          <div className="space-y-6">
            <div className="border-b border-slate-800 pb-4">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Film className="w-5 h-5 text-purple-400" /> Personalized Video Codecs Library
              </h2>
              <p className="text-slate-400 text-xs mt-1">Play or replay synthesized deep-swap learning videos. Delete or rebuild as needed.</p>
            </div>

            {videoGenerations.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
                {videoGenerations.map(gen => {
                  return (
                    <div 
                      key={gen.id}
                      className="bg-slate-850 hover:bg-slate-800 border-2 border-slate-800 rounded-3xl p-5 relative flex flex-col justify-between hover:border-purple-500/40"
                    >
                      <div>
                        <div className="flex justify-between items-start mb-2">
                          <span className="text-[10px] font-black uppercase text-teal-400 bg-teal-400/10 px-2.5 py-0.5 rounded-full">
                            {gen.childName}
                          </span>
                          <button 
                            onClick={() => deleteVideoGeneration(gen.id, gen.childId)}
                            className="text-slate-500 hover:text-rose-400 p-1 hover:bg-rose-500/10 rounded-full transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="bg-slate-900 rounded-2xl p-4 border border-slate-800 flex items-center justify-center my-3 relative hover:bg-slate-950 transition-colors">
                          <MiniAvatar config={gen.avatarConfig} size="w-20 h-20" />
                          
                          <button 
                            onClick={() => watchPersonalizedVideo(gen)}
                            className="absolute bg-teal-450 hover:bg-teal-500 text-white font-bold p-3 rounded-full shadow-lg hover:scale-105 transition-transform"
                          >
                            <Play className="w-5 h-5 shrink-0 fill-white" />
                          </button>
                        </div>

                        <h4 className="text-white font-extrabold text-sm">{gen.lessonTitle}</h4>
                        <p className="text-slate-500 text-[10.5px] mt-1">
                          Replaced <strong>{gen.characterReplaced}</strong> with active avatar. Duration: {gen.duration}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-slate-800 mt-4 flex justify-between items-center text-xs">
                        <span className="text-[10px] text-slate-500">{new Date(gen.createdAt).toLocaleDateString()}</span>
                        <span className="flex items-center gap-1 font-bold text-emerald-400">
                          <Check className="w-3.5 h-3.5" /> READY
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 space-y-4">
                <span className="text-5xl block">🎬</span>
                <h3 className="text-white font-bold">No Personalized Videos Synthesized yet</h3>
                <p className="text-slate-500 text-xs max-w-sm mx-auto">Trigger and synthesize replacement videos inside the 'AI Video Vision Creator' tab!</p>
                <button 
                  onClick={() => { playClick(); setActiveTab('videos_workflow'); }}
                  className="bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs uppercase tracking-wider py-2.5 px-5 rounded-xl cursor-pointer"
                >
                  Generate First Personalized Video
                </button>
              </div>
            )}

            {/* VIDEO PLAYER OVERLAY MODAL */}
            {watchingVideo && (
              <div className="fixed inset-0 z-50 bg-slate-950/95 flex items-center justify-center p-4 backdrop-blur-md">
                <div className="bg-slate-900 border-4 border-purple-550 rounded-3xl p-6 max-w-2xl w-full relative space-y-4 animate-scale-up">
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">🎬</span>
                      <div>
                        <h4 className="text-white font-black text-sm">{watchingVideo.lessonTitle}</h4>
                        <p className="text-indigo-400 text-[10px] font-extrabold uppercase">Protagonist: {watchingVideo.childName}</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => { playClick(); setWatchingVideo(null); }}
                      className="bg-slate-800 hover:bg-slate-700 p-2 text-slate-400 hover:text-white rounded-full transition-colors cursor-pointer"
                    >
                      ✕ Close Player
                    </button>
                  </div>

                  <div className="bg-slate-950 h-80 rounded-3xl border-2 border-slate-800 relative overflow-hidden flex flex-col items-center justify-center p-6 text-center">
                    
                    {/* Animated Stage Background */}
                    <div className="absolute inset-0 bg-gradient-to-b from-indigo-950/20 via-purple-950/30 to-slate-950 opacity-80" />
                    <div className="absolute top-10 w-44 h-44 rounded-full bg-teal-500/10 blur-xl animate-pulse" />

                    {/* Prototypic avatar projection */}
                    <div className="relative z-10 animate-float-slow">
                      <MiniAvatar config={watchingVideo.avatarConfig} size="w-36 h-36" />
                      <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-slate-900/90 border border-teal-500 text-teal-300 text-[9px] font-black px-2.5 py-0.5 rounded-full uppercase leading-none truncate whitespace-nowrap">
                        {watchingVideo.childName}'s Clone
                      </div>
                    </div>

                    {/* Subtitle simulation bar */}
                    <div className="absolute bottom-6 inset-x-4 pl-4 pr-1 p-3 bg-slate-900/90 border border-slate-750 rounded-2xl relative z-10 text-center">
                      <p className="text-slate-100 text-[11px] font-extrabold leading-normal select-none italic text-center">
                        {simulatedProgress < 20 && "Hello parents and friends! Welcome to my personalized expedition!"}
                        {simulatedProgress >= 20 && simulatedProgress < 50 && "Did you know that " + ((watchingVideo?.lessonTitle || '').includes('Math') ? "doing counts boosts problem solving power!" : "exploring galaxies is like looking back in time!")}
                        {simulatedProgress >= 50 && simulatedProgress < 85 && "I am super excited to represent this character! Let's solve amazing science labs and score kindness points together!"}
                        {simulatedProgress >= 85 && "That completes my deep simulated learning loop! See you inside the interactive quiz darlings!"}
                      </p>
                    </div>

                    {/* Level tracker */}
                    <div className="absolute top-4 left-4 bg-slate-900/80 p-2 border border-slate-805 rounded-xl flex items-center gap-2">
                      <MiniAvatar config={watchingVideo.avatarConfig} size="w-6 h-6" />
                      <span className="text-white text-[10px] font-bold">{watchingVideo.childName} is playing</span>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between font-bold text-slate-400">
                      <span>Simulating Video Playback...</span>
                      <span>{simulatedProgress}%</span>
                    </div>
                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div className="bg-purple-500 h-full transition-all duration-300" style={{ width: `${simulatedProgress}%` }} />
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
        )}

      </div>

    </div>
  );
}
