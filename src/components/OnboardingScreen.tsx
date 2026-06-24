import React, { useState, useRef } from 'react';
import { 
  User, Calendar, Heart, Award, ArrowRight, Upload, Sparkles, 
  AlertCircle, ShieldCheck, Check, Smile, Plus, X, Laptop
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db, auth } from '../lib/firebase';
import { collection, doc, setDoc, updateDoc, getDocs } from 'firebase/firestore';

interface OnboardingScreenProps {
  userId: string;
  parentName: string;
  onOnboardingComplete: () => void;
}

const PRESET_TOPICS = [
  { id: 'math', label: 'Math & Numbers 🦖', color: 'from-amber-400 to-orange-500' },
  { id: 'science', label: 'Science & Nature 🌿', color: 'from-emerald-400 to-chartreuse-600' },
  { id: 'reading', label: 'Reading & Stories 📖', color: 'from-blue-400 to-indigo-500' },
  { id: 'creative', label: 'Creative Arts & Music 🎨', color: 'from-pink-400 to-rose-500' },
  { id: 'coding', label: 'Coding & Logic 💻', color: 'from-cyan-400 to-blue-600' },
  { id: 'space', label: 'Space & Astronomy 🪐', color: 'from-purple-400 to-violet-600' }
];

const PRESET_AVATARS = [
  { emoji: '🐼', label: 'Panda Buddy', url: 'https://images.unsplash.com/photo-1546182990-dffeafbe841d?w=150&auto=format&fit=crop&q=60' },
  { emoji: '🦊', label: 'Kind Fox', url: 'https://images.unsplash.com/photo-1474511320723-9a56873867b5?w=150&auto=format&fit=crop&q=60' },
  { emoji: '🦕', label: 'Sprouty Dino', url: 'https://images.unsplash.com/photo-1569336415962-a4bd9f69cd83?w=150&auto=format&fit=crop&q=60' },
  { emoji: '🦄', label: 'Kind Unicorn', url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=150&auto=format&fit=crop&q=60' },
  { emoji: '🐱', label: 'Curious Kitty', url: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=150&auto=format&fit=crop&q=60' }
];

export default function OnboardingScreen({
  userId,
  parentName,
  onOnboardingComplete
}: OnboardingScreenProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form States
  const [childName, setChildName] = useState('');
  const [childAge, setChildAge] = useState<number>(6);
  const [childGender, setChildGender] = useState<'boy' | 'girl' | 'other' | ''>('');
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [customInterest, setCustomInterest] = useState('');
  const [customInterestsList, setCustomInterestsList] = useState<string[]>([]);

  // Photo / Avatar States
  const [selectedAvatarUrl, setSelectedAvatarUrl] = useState<string>('');
  const [selectedAvatarEmoji, setSelectedAvatarEmoji] = useState<string>('🦕');
  const [photoBase64, setPhotoBase64] = useState<string>('');
  const [dragActive, setDragActive] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // File Upload Handlers (Drag & Drop + Input Click)
  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file.');
      return;
    }
    setError(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setPhotoBase64(e.target.result as string);
        setSelectedAvatarUrl(''); // override preset avatar
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const clearUploadedPhoto = () => {
    setPhotoBase64('');
  };

  // Add Custom tag
  const handleAddInterest = () => {
    if (customInterest.trim() && !customInterestsList.includes(customInterest.trim().toLowerCase())) {
      setCustomInterestsList([...customInterestsList, customInterest.trim().toLowerCase()]);
      setCustomInterest('');
    }
  };

  const handleRemoveInterest = (tag: string) => {
    setCustomInterestsList(customInterestsList.filter(t => t !== tag));
  };

  // Topic Selection Toggle
  const toggleTopic = (topicId: string) => {
    if (selectedTopics.includes(topicId)) {
      setSelectedTopics(selectedTopics.filter(t => t !== topicId));
    } else {
      setSelectedTopics([...selectedTopics, topicId]);
    }
  };

  // Step Navigations
  const handleNextStep1 = () => {
    setError(null);
    if (!childName.trim()) {
      setError('Please share your child\'s name to continue.');
      return;
    }
    if (!childGender) {
      setError('Please select a gender option.');
      return;
    }
    setStep(2);
  };

  const handleNextStep2 = () => {
    setError(null);
    if (selectedTopics.length === 0 && customInterestsList.length === 0) {
      setError('Please select at least one learning topic or add an interest.');
      return;
    }
    setStep(3);
  };

  // Final child profile completion in Firestore
  const handleCompleteOnboarding = async () => {
    setLoading(true);
    setError(null);
    try {
      const childId = 'child_' + Date.now().toString(36);
      const photoUrlToSave = photoBase64 || selectedAvatarUrl || 'https://images.unsplash.com/photo-1569336415962-a4bd9f69cd83?w=150&auto=format&fit=crop&q=60';

      const finalInterests = [
        ...selectedTopics,
        ...customInterestsList
      ];

      // 1. Create subcollection document
      await setDoc(doc(db, 'users', userId, 'children', childId), {
        id: childId,
        name: childName.trim(),
        age: Number(childAge),
        gender: childGender,
        photoUrl: photoUrlToSave,
        interests: finalInterests,
        createdAt: new Date().toISOString(),
        points: 100, // Starter package
        level: 1,
        streakDays: 0,
        completedLessons: {},
        videoHistory: [],
        avatarConfig: {
          skinColor: '#FFD1A9',
          hairStyle: 'curly',
          hairColor: '#4A3728',
          eyesStyle: 'happy',
          shirtStyle: 'star',
          shirtColor: '#10B981',
          accessory: 'crown'
        },
        avatarStatus: 'Ready'
      });

      // 2. Update parent user doc to set activeChildId, childProfileCount, onboardingCompleted
      await setDoc(doc(db, 'users', userId), {
        onboardingCompleted: true,
        activeChildId: childId,
        lastLogin: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }, { merge: true });

      // Trigger Onboarding Complete back to App level
      onOnboardingComplete();
    } catch (err: any) {
      console.error('Onboarding persistence failed:', err);
      setError('Failed to configure child database. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 relative overflow-hidden font-sans select-none">
      
      {/* Immersive background bubbles */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-[-10%] left-[-15%] w-[50%] h-[50%] rounded-full bg-emerald-500/10 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-teal-500/15 blur-[150px] pointer-events-none" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff01_1px,transparent_1px),linear-gradient(to_bottom,#ffffff01_1px,transparent_1px)] bg-[size:32px_32px]" />
      </div>

      <div className="relative z-10 w-full max-w-2xl bg-slate-800/90 backdrop-blur-xl border-4 border-slate-700/60 rounded-3xl p-6 md:p-8 shadow-2xl overflow-hidden">
        
        {/* Colorful top border ribbon */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-emerald-400 via-teal-400 to-indigo-500" />

        {/* Header Progress indicator */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🌱</span>
            <div>
              <h3 className="text-sm font-black text-white leading-none">Onboarding Family</h3>
              <p className="text-[10px] text-emerald-400 font-extrabold uppercase mt-1">First-Time Setup</p>
            </div>
          </div>
          
          <div className="flex items-center gap-1 bg-slate-700/50 p-1 rounded-full px-3 text-xs text-slate-300 font-bold font-mono">
            <span className={step >= 1 ? "text-emerald-400 font-black" : ""}>1</span>
            <span>/</span>
            <span className={step >= 2 ? "text-emerald-400 font-black" : ""}>2</span>
            <span>/</span>
            <span className={step >= 3 ? "text-emerald-400 font-black" : ""}>3</span>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3.5 bg-rose-500/15 border border-rose-500/30 text-rose-300 rounded-xl text-xs font-bold flex items-center gap-2.5">
            <AlertCircle className="w-5 h-5 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {/* STEP 1: GENERAL INFO (Name, Age, Gender) */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="text-center md:text-left space-y-1.5">
              <h2 className="text-2xl font-black text-white tracking-tight">
                Welcome, {parentName}! Let's create a child profile.
              </h2>
              <p className="text-xs text-slate-350 font-medium">
                We customize the daily lessons and friendly characters to grow dynamically with your child.
              </p>
            </div>

            <div className="space-y-5">
              {/* Name */}
              <div>
                <label className="text-xs font-black uppercase text-slate-300 tracking-wider mb-1.5 block">
                  Child's Display Name
                </label>
                <div className="relative rounded-2xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <User className="h-4 w-4 text-emerald-400" />
                  </div>
                  <input
                    type="text"
                    required
                    value={childName}
                    onChange={(e) => setChildName(e.target.value)}
                    className="block w-full pl-10 pr-4 py-3.5 border-2 border-slate-700 bg-slate-900/40 text-white rounded-2xl outline-none text-sm transition-all focus:border-emerald-500 focus:bg-slate-900"
                    placeholder="Enter Explorer Name..."
                  />
                </div>
              </div>

              {/* Age */}
              <div>
                <label className="text-xs font-black uppercase text-slate-300 tracking-wider mb-2 block">
                  Child\'s Age: <span className="text-emerald-400 font-black">{childAge} Years Old</span>
                </label>
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min="3"
                    max="12"
                    step="1"
                    value={childAge}
                    onChange={(e) => setChildAge(Number(e.target.value))}
                    className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />
                  <span className="shrink-0 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-3 py-1.5 rounded-xl font-mono text-sm font-black">
                    Age {childAge}
                  </span>
                </div>
              </div>

              {/* Gender */}
              <div>
                <label className="text-xs font-black uppercase text-slate-300 tracking-wider mb-2.5 block">
                  Gender Identification
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {(['boy', 'girl', 'other'] as const).map((genderVal) => (
                    <button
                      key={genderVal}
                      type="button"
                      onClick={() => setChildGender(genderVal)}
                      className={`py-3 px-4 rounded-2xl border-2 text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                        childGender === genderVal
                          ? 'border-emerald-500 bg-emerald-500/15 text-white shadow-lg'
                          : 'border-slate-700 bg-slate-900/20 text-slate-400 hover:border-slate-600'
                      }`}
                    >
                      {genderVal === 'boy' ? '👦 Boy' : genderVal === 'girl' ? '👧 Girl' : '✨ Other / Custom'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-700/40 flex justify-end">
              <button
                type="button"
                onClick={handleNextStep1}
                className="bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98] transition-all text-slate-950 font-black px-6 py-3.5 rounded-full text-xs uppercase tracking-widest flex items-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/20 border-b-4 border-emerald-700"
              >
                <span>Select Learning Interests</span>
                <ArrowRight className="w-4 h-4 text-slate-950" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: LEARNING TOPICS & INTERESTS */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="text-center md:text-left space-y-1">
              <h2 className="text-2xl font-black text-white tracking-tight">
                Choose {childName}'s Learning Topics & Interests
              </h2>
              <p className="text-xs text-slate-350 font-medium">
                Choose at least one category to curate interactive reading modules or custom quizzes.
              </p>
            </div>

            <div className="space-y-5">
              {/* Preset Multi-select Topics */}
              <div>
                <label className="text-xs font-black uppercase text-slate-300 tracking-wider mb-2 block">
                  Subject Interests & Goals
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
                  {PRESET_TOPICS.map((topic) => {
                    const isSelected = selectedTopics.includes(topic.id);
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => toggleTopic(topic.id)}
                        className={`p-3 rounded-2xl border-2 text-left text-xs font-black transition-all cursor-pointer ${
                          isSelected
                            ? 'border-emerald-400 bg-slate-900/60 text-white shadow'
                            : 'border-slate-700 bg-slate-900/10 text-slate-400 hover:border-slate-600'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span>{topic.label}</span>
                          {isSelected && (
                            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Interest tags (Usability) */}
              <div>
                <label className="text-xs font-black uppercase text-slate-300 tracking-wider mb-2 block">
                  Add Specific Interests (e.g. Minecraft, Dinosaurs, Forests)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customInterest}
                    onChange={(e) => setCustomInterest(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddInterest()}
                    className="block w-full px-4 py-3 border-2 border-slate-700 bg-slate-900/40 text-white rounded-2xl outline-none text-sm focus:border-emerald-500"
                    placeholder="Enter interest, e.g. Dinosaurs..."
                  />
                  <button
                    type="button"
                    onClick={handleAddInterest}
                    className="bg-slate-700 hover:bg-slate-600 p-3 px-4 rounded-2xl text-white font-extrabold flex items-center justify-center gap-1 cursor-pointer transition-colors"
                  >
                    <Plus className="w-4 h-4 text-emerald-400" />
                    <span>Add</span>
                  </button>
                </div>

                {/* Custom list */}
                {customInterestsList.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2.5">
                    {customInterestsList.map((interest) => (
                      <span
                        key={interest}
                        className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-black uppercase pl-3 pr-2.5 py-1 rounded-full flex items-center gap-1"
                      >
                        <span>{interest}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveInterest(interest)}
                          className="hover:text-rose-400 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="pt-6 border-t border-slate-700/40 flex justify-between items-center bg-slate-900/10 p-2 rounded-2xl">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-slate-400 hover:text-white text-xs font-black uppercase tracking-wider cursor-pointer"
              >
                ← Edit Name
              </button>
              
              <button
                type="button"
                onClick={handleNextStep2}
                className="bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98] transition-all text-slate-950 font-black px-6 py-3.5 rounded-full text-xs uppercase tracking-widest flex items-center gap-2 cursor-pointer shadow-lg border-b-4 border-emerald-700 animate-pulse"
              >
                <span>Upload Profile Photo</span>
                <ArrowRight className="w-4 h-4 text-slate-950" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: OPTIONAL PHOTO & COMPLETION */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="text-center md:text-left space-y-1">
              <h2 className="text-2xl font-black text-white tracking-tight">
                Add an Optional Profile Photo! 📸
              </h2>
              <p className="text-xs text-slate-350 font-medium">
                Choose one of our playful character presets or upload your child\'s avatar! (Supports drag and drop).
              </p>
            </div>

            {/* Photo selections & drag drop boundary */}
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Visual presets */}
                <div className="space-y-2.5">
                  <span className="text-xs font-black uppercase text-slate-300 tracking-wider block">Character Preset Avatars</span>
                  <div className="grid grid-cols-5 gap-2">
                    {PRESET_AVATARS.map((pav) => {
                      const isSelected = selectedAvatarUrl === pav.url && !photoBase64;
                      return (
                        <button
                          key={pav.url}
                          type="button"
                          onClick={() => {
                            setSelectedAvatarUrl(pav.url);
                            setSelectedAvatarEmoji(pav.emoji);
                            setPhotoBase64('');
                          }}
                          className={`aspect-square text-3xl flex items-center justify-center rounded-2xl border-2 cursor-pointer transition-all ${
                            isSelected
                              ? 'border-emerald-400 bg-slate-700 scale-105 shadow'
                              : 'border-slate-700 bg-slate-900/30 hover:border-slate-600'
                          }`}
                          title={pav.label}
                        >
                          {pav.emoji}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* File Upload component (Click + Drag/Drop) */}
                <div className="space-y-2.5">
                  <span className="text-xs font-black uppercase text-slate-300 tracking-wider block">Drag & Drop photo</span>
                  
                  <div
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    onClick={triggerFileInput}
                    className={`border-2 border-dashed rounded-2xl p-4 text-center cursor-pointer transition-all ${
                      dragActive 
                        ? 'border-emerald-400 bg-emerald-500/10' 
                        : photoBase64 
                          ? 'border-emerald-500/40 bg-slate-900/20' 
                          : 'border-slate-700 hover:border-slate-600 bg-slate-900/10'
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      id="onboarding-photo-picker"
                      onChange={handleFileChange}
                      className="hidden"
                      accept="image/*"
                    />

                    {photoBase64 ? (
                      <div className="flex flex-col items-center space-y-2">
                        <img 
                          src={photoBase64} 
                          alt="Child avatar preview" 
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 rounded-full border border-emerald-400 object-cover" 
                        />
                        <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-extrabold bg-emerald-500/10 px-2 py-0.5 rounded-full">
                          <Check className="w-3.5 h-3.5" />
                          <span>Photo Uploaded</span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            clearUploadedPhoto();
                          }}
                          className="text-[10px] font-bold text-rose-400 underline hover:text-rose-300"
                        >
                          Clear
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-1 flex flex-col items-center">
                        <Upload className="w-6 h-6 text-slate-500 mb-1" />
                        <span className="text-xs font-black text-slate-300 block">Click or Drag & Drop Photo Here</span>
                        <span className="text-[10px] text-slate-500 block">Supports JPG, PNG (Max 5MB)</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Live Preview section */}
              <div className="bg-slate-900/40 border border-slate-700/50 p-4 rounded-2xl flex items-center gap-4">
                <div className="w-14 h-14 bg-slate-800 border-2 border-emerald-400 rounded-full flex items-center justify-center text-3xl font-bold text-white shadow overflow-hidden relative">
                  {photoBase64 ? (
                    <img 
                      src={photoBase64} 
                      alt="Avatar upload" 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover" 
                    />
                  ) : selectedAvatarUrl ? (
                    <span className="relative z-10">{selectedAvatarEmoji}</span>
                  ) : (
                    <span>👦</span>
                  )}
                </div>
                
                <div>
                  <h5 className="font-extrabold text-white text-sm">{childName || 'Explorer'}</h5>
                  <p className="text-[11px] text-slate-400 mt-1 font-bold">
                    Age {childAge} • {childGender === 'boy' ? '👦 Boy' : childGender === 'girl' ? '👧 Girl' : '✨ Custom/Other'}
                  </p>
                  <p className="text-[10px] text-emerald-400 mt-0.5 font-bold font-mono">
                    Interests: {selectedTopics.join(', ') || 'General Learning'}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-700/40 flex justify-between items-center">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="text-slate-400 hover:text-white text-xs font-black uppercase tracking-wider cursor-pointer"
              >
                ← Back
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={handleCompleteOnboarding}
                className="bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-500 hover:scale-[1.01] active:scale-[0.99] hover:brightness-105 transition-all text-slate-950 font-black px-8 py-4 rounded-full text-xs uppercase tracking-widest flex items-center gap-2 cursor-pointer shadow-xl border-b-4 border-emerald-700 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <span className="animate-spin text-sm">⏳</span>
                    <span>Synchronising Profile...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-950 animate-pulse" />
                    <span>Complete Onboarding & Start Adventure</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
