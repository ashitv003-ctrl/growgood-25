import React, { useState, useRef } from 'react';
import { 
  User, Globe, Heart, Award, ArrowRight, Upload, Sparkles, 
  Check, Smile, HelpCircle, X, Shield, Crown, Sparkle, Eye
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db, auth } from '../lib/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { AudioManager } from '../services/audio/AudioManager';

interface OnboardingWizardPopupProps {
  userId: string;
  userProfile: any;
  onUpdateProfile: (updated: any) => void;
  onClose: () => void;
}

export default function OnboardingWizardPopup({
  userId,
  userProfile,
  onUpdateProfile,
  onClose
}: OnboardingWizardPopupProps) {
  // Wizard Stages: 'profile_start' -> 'profile_step1' -> 'profile_step2' -> 'subscription'
  const [stage, setStage] = useState<'profile_start' | 'profile_step1' | 'profile_step2' | 'subscription'>('profile_start');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Parent Profile Form Fields
  const [parentName, setParentName] = useState(userProfile?.parentName || userProfile?.name || '');
  const [parentCountry, setParentCountry] = useState(userProfile?.parentCountry || 'India');
  const [parentRelationship, setParentRelationship] = useState(userProfile?.parentRelationship || 'Father');

  // Child Profile Form Fields
  const [childName, setChildName] = useState('');
  const [childAge, setChildAge] = useState(6);
  const [childGender, setChildGender] = useState<'boy' | 'girl' | 'other' | ''>('');
  const [childInterests, setChildInterests] = useState('');
  const [childLearningGoals, setChildLearningGoals] = useState('');
  const [photoBase64, setPhotoBase64] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Subscription Selection Fields
  const [selectedPlan, setSelectedPlan] = useState<'FREE' | 'EXPLORER' | 'PREMIUM' | 'LEGEND'>('PREMIUM');

  // Drag and Drop handlers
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
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (event) => {
          if (event.target?.result) {
            setPhotoBase64(event.target.result as string);
          }
        };
        reader.readAsDataURL(file);
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (event) => {
          if (event.target?.result) {
            setPhotoBase64(event.target.result as string);
          }
        };
        reader.readAsDataURL(file);
      }
    }
  };

  // Submit Step 1: Parent Profile
  const handleSaveParentProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!parentName.trim()) {
      setErrorMsg('Please specify a parent container administrator name.');
      return;
    }
    setLoading(true);
    setErrorMsg('');
    try {
      const updatedProfile = {
        ...userProfile,
        parentName: parentName.trim(),
        parentCountry: parentCountry.trim(),
        country: parentCountry.trim(),
        parentRelationship: parentRelationship.trim(),
        relationship: parentRelationship.trim(),
        updatedAt: new Date().toISOString()
      };

      // Safely strip any undefined fields to prevent Firestore errors
      const cleanedProfile = { ...updatedProfile };
      Object.keys(cleanedProfile).forEach((key) => {
        if ((cleanedProfile as any)[key] === undefined) {
          delete (cleanedProfile as any)[key];
        }
      });

      const userRef = doc(db, 'users', userId);
      await setDoc(userRef, cleanedProfile, { merge: true });
      onUpdateProfile(cleanedProfile);

      // Play GrowGood Success Sparkle Sound
      AudioManager.play('success');

      // Succeeded step 1 -> Go to step 2 child profile
      setStage('profile_step2');
    } catch (err: any) {
      console.error('Failed saving parent details:', err);
      setErrorMsg(err.message || 'Error occurred while saving Parent profile.');
    } finally {
      setLoading(false);
    }
  };

  // Submit Step 2: Child Profile
  const handleSaveChildProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!childName.trim()) {
      setErrorMsg("Please specify child profile's display name.");
      return;
    }
    if (!childGender) {
      setErrorMsg('Please select child gender identity.');
      return;
    }
    setLoading(true);
    setErrorMsg('');
    try {
      const childId = 'child_' + Date.now().toString(36);
      const childData = {
        id: childId,
        name: childName.trim(),
        age: Number(childAge),
        gender: childGender,
        photoUrl: photoBase64 || 'https://images.unsplash.com/photo-1569336415962-a4bd9f69cd83?w=150&auto=format&fit=crop&q=60',
        interests: childInterests.split(',').map(s => s.trim()).filter(Boolean),
        learningGoals: childLearningGoals.trim(),
        points: 100,
        level: 1,
        streakDays: 0,
        completedLessons: {},
        videoHistory: [],
        createdAt: new Date().toISOString(),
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
      };

      // Create children document subcollection
      const childRef = doc(db, 'users', userId, 'children', childId);
      await setDoc(childRef, childData);

      // Link child configuration into root user Profile
      const updatedProfile = {
        ...userProfile,
        activeChildId: childId,
        childName: childName.trim(),
        childProfileCount: 1,
        onboardingCompleted: true,
        updatedAt: new Date().toISOString()
      };

      // Safely strip any undefined fields to prevent Firestore errors
      const cleanedProfile = { ...updatedProfile };
      Object.keys(cleanedProfile).forEach((key) => {
        if ((cleanedProfile as any)[key] === undefined) {
          delete (cleanedProfile as any)[key];
        }
      });

      const userRef = doc(db, 'users', userId);
      await setDoc(userRef, cleanedProfile, { merge: true });
      onUpdateProfile(cleanedProfile);

      // Play GrowGood Success Sparkle Sound
      AudioManager.play('success');

      // Transition to subscription view
      setStage('subscription');
    } catch (err: any) {
      console.error('Failed saving child profile:', err);
      setErrorMsg(err.message || 'Error occurred while saving Child profile.');
    } finally {
      setLoading(false);
    }
  };

  // Submit Subscription Selection
  const handleSaveSubscription = async (plan: 'FREE' | 'EXPLORER' | 'PREMIUM' | 'LEGEND') => {
    setLoading(true);
    setErrorMsg('');
    try {
      const timestamp = new Date().toISOString();
      const isFree = plan === 'FREE';

      const updatedProfile: any = {
        ...userProfile,
        subscriptionStatus: isFree ? 'free' : plan,
        plan: isFree ? 'free' : plan.toLowerCase(),
        isPremium: !isFree,
        premiumActive: !isFree,
        planType: isFree ? 'free' : plan,
        onboardingCompleted: true,
        purchaseDate: timestamp,
        updatedAt: timestamp
      };

      // Ensure any undefined keys are removed to prevent Firestore errors
      Object.keys(updatedProfile).forEach((key) => {
        if (updatedProfile[key] === undefined) {
          delete updatedProfile[key];
        }
      });

      // Assert basic layout requirements to satisfy validation checks in firestore rules
      if (typeof updatedProfile.name !== 'string' || updatedProfile.name.length === 0) {
        updatedProfile.name = userProfile?.parentName || userProfile?.name || 'Scholar';
      }
      if (typeof updatedProfile.email !== 'string' || updatedProfile.email.length === 0) {
        updatedProfile.email = userProfile?.email || auth.currentUser?.email || '';
      }
      if (typeof updatedProfile.createdAt !== 'string' || updatedProfile.createdAt.length === 0) {
        updatedProfile.createdAt = userProfile?.createdAt || timestamp;
      }
      const rawPoints = userProfile?.points ?? 100;
      updatedProfile.points = Math.max(0, Math.floor(rawPoints));
      const rawLevel = userProfile?.level ?? 1;
      updatedProfile.level = Math.max(1, Math.floor(rawLevel));
      if (typeof updatedProfile.isPremium !== 'boolean') {
        updatedProfile.isPremium = !isFree;
      }

      const userRef = doc(db, 'users', userId);
      await setDoc(userRef, updatedProfile, { merge: true });
      onUpdateProfile(updatedProfile);

      // Play GrowGood Epic Premium Success or Standard Success
      if (!isFree) {
        AudioManager.play('premium_success');
      } else {
        AudioManager.play('success');
      }

      // Closes whole onboarding wizard successfully!
      onClose();
    } catch (err: any) {
      console.error('Failed setting user subscription:', err);
      setErrorMsg('Failed completing subscription step.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="onboarding-wizard-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md overflow-y-auto">
      <div 
        id="onboarding-wizard-container" 
        className="w-full max-w-2xl bg-white rounded-3xl overflow-hidden shadow-2xl border-4 border-slate-100 flex flex-col relative animate-scale-up my-8 max-h-[90vh]"
      >
        {/* Progress tracker header */}
        <div className="bg-slate-50 p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">🪴</span>
            <span className="text-xs font-black text-slate-800 uppercase tracking-wider">
              GrowGood Onboarding Companion
            </span>
          </div>

          <div className="flex gap-1.5 items-center">
            <div className={`w-2.5 h-2.5 rounded-full ${stage !== 'subscription' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
            <div className={`w-2.5 h-2.5 rounded-full ${stage === 'subscription' ? 'bg-indigo-500 animate-pulse' : 'bg-slate-300'}`} />
          </div>
        </div>

        {/* INNER DIALOG CONTENT */}
        <div className="p-6 md:p-8 overflow-y-auto flex-grow space-y-6">
          <AnimatePresence mode="wait">
            {errorMsg && (
              <div className="bg-rose-50 border-2 border-rose-200 text-rose-700 p-4 rounded-xl text-xs font-bold leading-relaxed">
                ⚠️ {errorMsg}
              </div>
            )}

            {/* STAGE: WELCOME DIALOG */}
            {stage === 'profile_start' && (
              <motion.div 
                key="welcome"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="text-center space-y-6 py-4"
              >
                <div className="text-6xl animate-bounce-slow">🦖</div>
                <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight font-fredoka">
                  Welcome to GrowGood
                </h2>
                <p className="text-sm text-slate-650 max-w-md mx-auto leading-relaxed font-medium">
                  Create your Parent & Child Profile to unlock personalized learning, AI avatars, progress tracking and customized experiences.
                </p>

                <div className="pt-6 flex flex-col sm:flex-row items-center justify-center gap-4">
                  <button
                    onClick={() => setStage('profile_step1')}
                    className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-black px-8 py-4 rounded-2xl text-xs uppercase tracking-wider cursor-pointer border-none transition-all shadow-md shadow-emerald-500/10 flex items-center justify-center gap-2"
                  >
                    Create Profile <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setStage('subscription')}
                    className="w-full sm:w-auto bg-slate-50 border-2 border-slate-200 text-slate-600 hover:bg-slate-100 font-bold px-8 py-3.5 rounded-2xl text-xs uppercase cursor-pointer transition-all"
                  >
                    Skip For Now
                  </button>
                </div>
              </motion.div>
            )}

            {/* STAGE: STEP 1 - Parent Profile */}
            {stage === 'profile_step1' && (
              <motion.div
                key="parent_profile"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                <div>
                  <h3 className="text-xl font-black text-slate-900 font-fredoka flex items-center gap-2">
                    <span>👑</span> Parent Profile Settings
                  </h3>
                  <p className="text-xs text-slate-500 font-semibold mt-1">
                    Set up family administrative settings for accurate checkups and reporting insights.
                  </p>
                </div>

                <form onSubmit={handleSaveParentProfile} className="space-y-4">
                  <div className="space-y-1.5 text-left">
                    <label className="text-[10px] uppercase font-black tracking-wider text-slate-500">Parent / Guardian Name</label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        value={parentName}
                        onChange={(e) => setParentName(e.target.value)}
                        placeholder="e.g. Rachel Green"
                        className="w-full bg-slate-50 border-2 border-slate-150 rounded-xl py-3 pl-11 pr-4 text-xs font-semibold focus:bg-white focus:border-emerald-500 focus:outline-none transition-colors text-slate-850"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5 text-left">
                      <label className="text-[10px] uppercase font-black tracking-wider text-slate-500">Country / Region</label>
                      <div className="relative">
                        <Globe className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                        <select
                          value={parentCountry}
                          onChange={(e) => setParentCountry(e.target.value)}
                          className="w-full bg-slate-50 border-2 border-slate-150 rounded-xl py-3 pl-11 pr-4 text-xs font-semibold focus:bg-white focus:border-emerald-500 focus:outline-none transition-colors text-slate-800"
                        >
                          <option value="India">India (₹ INR)</option>
                          <option value="United States">United States</option>
                          <option value="United Kingdom">United Kingdom</option>
                          <option value="Canada">Canada</option>
                          <option value="Australia">Australia</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-left">
                      <label className="text-[10px] uppercase font-black tracking-wider text-slate-500">Relationship to Child</label>
                      <select
                        value={parentRelationship}
                        onChange={(e) => setParentRelationship(e.target.value)}
                        className="w-full bg-slate-50 border-2 border-slate-150 rounded-xl py-3 px-4 text-xs font-semibold focus:bg-white focus:border-emerald-500 focus:outline-none transition-colors text-slate-800"
                      >
                        <option value="Father">Father</option>
                        <option value="Mother">Mother</option>
                        <option value="Guardian">Legal Guardian</option>
                        <option value="Grandparent">Grandparent</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setStage('subscription')}
                      className="text-slate-400 hover:text-slate-600 text-xs font-bold font-sans"
                    >
                      Skip Setup
                    </button>

                    <button
                      type="submit"
                      disabled={loading}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-black px-6 py-3.5 rounded-xl text-xs uppercase tracking-wider cursor-pointer border-none transition-all flex items-center gap-1.5 shadow"
                    >
                      {loading ? 'Saving...' : 'Next To Child Profile'} <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {/* STAGE: STEP 2 - Child Profile */}
            {stage === 'profile_step2' && (
              <motion.div
                key="child_profile"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                <div>
                  <h3 className="text-xl font-black text-slate-900 font-fredoka flex items-center gap-2">
                    <span>🎒</span> Child Profile Setup
                  </h3>
                  <p className="text-xs text-slate-500 font-semibold mt-1">
                    Connect an absolute sandbox profile with custom learning interests and age brackets.
                  </p>
                </div>

                <form onSubmit={handleSaveChildProfile} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5 text-left">
                      <label className="text-[10px] uppercase font-black tracking-wider text-slate-500">Child's Name</label>
                      <input
                        type="text"
                        value={childName}
                        onChange={(e) => setChildName(e.target.value)}
                        placeholder="e.g. Leo"
                        className="w-full bg-slate-50 border-2 border-slate-150 rounded-xl py-3 px-4 text-xs font-semibold focus:bg-white focus:border-emerald-500 focus:outline-none transition-colors text-slate-850"
                      />
                    </div>
                    <div className="space-y-1.5 text-left">
                      <label className="text-[10px] uppercase font-black tracking-wider text-slate-500">Child's Age</label>
                      <input
                        type="number"
                        min="2"
                        max="14"
                        value={childAge}
                        onChange={(e) => setChildAge(Number(e.target.value))}
                        className="w-full bg-slate-50 border-2 border-slate-150 rounded-xl py-3 px-4 text-xs font-semibold focus:bg-white focus:border-emerald-500 focus:outline-none transition-colors text-slate-850"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5 text-left">
                    <label className="text-[10px] uppercase font-black tracking-wider text-slate-500">Gender</label>
                    <div className="grid grid-cols-3 gap-3">
                      {['boy', 'girl', 'other'].map((gender) => (
                        <button
                          key={gender}
                          type="button"
                          onClick={() => setChildGender(gender as any)}
                          className={`py-3 px-4 rounded-xl text-xs font-black capitalize border-2 transition-all cursor-pointer ${
                            childGender === gender 
                              ? 'bg-purple-50 border-purple-400 text-purple-700 scale-103' 
                              : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-600'
                          }`}
                        >
                          {gender === 'boy' ? '👦 Boy' : gender === 'girl' ? '👧 Girl' : '⭐ Other'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5 text-left">
                      <label className="text-[10px] uppercase font-black tracking-wider text-slate-500">Topics of Interest (comma-separated)</label>
                      <input
                        type="text"
                        value={childInterests}
                        onChange={(e) => setChildInterests(e.target.value)}
                        placeholder="e.g. Dinosaurs, Outer Space, Drawing"
                        className="w-full bg-slate-50 border-2 border-slate-150 rounded-xl py-3 px-4 text-xs font-semibold focus:bg-white focus:border-emerald-500 focus:outline-none transition-colors text-slate-850"
                      />
                    </div>
                    <div className="space-y-1.5 text-left">
                      <label className="text-[10px] uppercase font-black tracking-wider text-slate-500">Primary Learning Goals</label>
                      <input
                        type="text"
                        value={childLearningGoals}
                        onChange={(e) => setChildLearningGoals(e.target.value)}
                        placeholder="e.g. Build better daily habits and vocabulary"
                        className="w-full bg-slate-50 border-2 border-slate-150 rounded-xl py-3 px-4 text-xs font-semibold focus:bg-white focus:border-emerald-500 focus:outline-none transition-colors text-slate-850"
                      />
                    </div>
                  </div>

                  {/* Drag and Drop Profile Photo Upload */}
                  <div className="space-y-1.5 text-left">
                    <label className="text-[10px] uppercase font-black tracking-wider text-slate-500">Profile Photo (Drag & Drop or Select)</label>
                    <div
                      onDragEnter={handleDrag}
                      onDragOver={handleDrag}
                      onDragLeave={handleDrag}
                      onDrop={handleDrop}
                      className={`border-3 border-dashed rounded-2xl p-5 text-center flex flex-col items-center justify-center transition-all min-h-[110px] ${
                        dragActive ? 'border-emerald-400 bg-emerald-50' : photoBase64 ? 'border-purple-300 bg-purple-50/20' : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                      }`}
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                      {photoBase64 ? (
                        <div className="flex items-center gap-3">
                          <img src={photoBase64} alt="Child preview" className="w-12 h-12 rounded-full object-cover border border-purple-300" referrerPolicy="no-referrer" />
                          <div className="text-left">
                            <p className="text-[11px] font-black text-purple-700">✓ Image Imported!</p>
                            <button
                              type="button"
                              onClick={() => setPhotoBase64('')}
                              className="text-[10px] font-bold text-rose-500 underline cursor-pointer hover:text-rose-750"
                            >
                              Remove image
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div onClick={() => fileInputRef.current?.click()} className="cursor-pointer space-y-1 flex flex-col items-center">
                          <Upload className="w-5 h-5 text-slate-450 animate-bounce-slow" />
                          <p className="text-[10.5px] font-black text-slate-600">Drag child photo here, or click to choose</p>
                          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Supports JPEG, PNG up to 2MB</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setStage('subscription')}
                      className="text-slate-400 hover:text-slate-600 text-xs font-bold font-sans"
                    >
                      Skip Step
                    </button>

                    <button
                      type="submit"
                      disabled={loading}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-black px-6 py-3.5 rounded-xl text-xs uppercase tracking-wider cursor-pointer border-none transition-all flex items-center gap-1.5 shadow"
                    >
                      {loading ? 'Creating...' : 'Save & Continue'} <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {/* STAGE: SUBSCRIPTION POPUP SELECTOR */}
            {stage === 'subscription' && (
              <motion.div
                key="subscription"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="text-center space-y-2">
                  <span className="text-4xl inline-block animate-bounce-slow">👑</span>
                  <h3 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight font-fredoka">
                    Select Your Onboarding Plan
                  </h3>
                  <p className="text-xs text-slate-500 font-semibold max-w-sm mx-auto">
                    Change plans anytime from parent settings dashboard instantly. Skip to start free.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* FREE PLAN */}
                  <div
                    onClick={() => setSelectedPlan('FREE')}
                    className={`bg-white border-2 rounded-2xl p-4 text-left cursor-pointer transition-all flex flex-col justify-between hover:shadow-md ${
                      selectedPlan === 'FREE' ? 'border-slate-500 bg-slate-50/40 ring-2 ring-slate-400/25' : 'border-slate-150 hover:border-slate-300'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <span className="inline-block bg-slate-100 text-slate-700 text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded">BASIC</span>
                      <h4 className="text-sm font-black text-slate-800">FREE SANDBOX</h4>
                      <p className="text-[10px] text-slate-500 font-semibold leading-relaxed">Core storybooks, basic habit checkers and basic companion settings.</p>
                    </div>
                    <div className="pt-3 border-t border-slate-100 flex items-baseline gap-1 mt-3">
                      <span className="text-lg font-black text-slate-800">₹0</span>
                      <span className="text-[10px] text-slate-405 font-bold">/ forever</span>
                    </div>
                  </div>

                  {/* EXPLORER PLAN */}
                  <div
                    onClick={() => setSelectedPlan('EXPLORER')}
                    className={`bg-white border-2 rounded-2xl p-4 text-left cursor-pointer transition-all flex flex-col justify-between hover:shadow-md ${
                      selectedPlan === 'EXPLORER' ? 'border-blue-500 bg-blue-50/10 ring-2 ring-blue-400/25' : 'border-slate-150 hover:border-slate-300'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <span className="inline-block bg-blue-105 text-blue-705 text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded">INTERMEDIATE</span>
                      <h4 className="text-sm font-black text-slate-800">EXPLORER PASS</h4>
                      <p className="text-[10px] text-slate-500 font-semibold leading-relaxed">Advanced academic checkups, comprehensive reports & weekly worksheets.</p>
                    </div>
                    <div className="pt-3 border-t border-slate-150 flex items-baseline gap-1 mt-3">
                      <span className="text-lg font-black text-slate-800">₹299</span>
                      <span className="text-[10px] text-slate-405 font-bold">/ month</span>
                    </div>
                  </div>

                  {/* PREMIUM PLAN */}
                  <div
                    onClick={() => setSelectedPlan('PREMIUM')}
                    className={`bg-white border-2 rounded-2xl p-4 text-left cursor-pointer transition-all flex flex-col justify-between hover:shadow-md ${
                      selectedPlan === 'PREMIUM' ? 'border-purple-500 bg-purple-50/10 ring-2 ring-purple-400/15' : 'border-slate-150 hover:border-slate-300'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <span className="inline-block bg-purple-100 text-purple-700 text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded">RECOMMENDED</span>
                      <h4 className="text-sm font-black text-slate-800">PREMIUM COMPANION</h4>
                      <p className="text-[10px] text-slate-500 font-semibold leading-relaxed">Personalized AI Story worlds, custom speaking Avatars & full-throttle rewards.</p>
                    </div>
                    <div className="pt-3 border-t border-slate-150 flex items-baseline gap-1 mt-3">
                      <span className="text-lg font-black text-slate-800">₹599</span>
                      <span className="text-[10px] text-slate-405 font-bold">/ month</span>
                    </div>
                  </div>

                  {/* LEGEND PLAN */}
                  <div
                    onClick={() => setSelectedPlan('LEGEND')}
                    className={`bg-white border-2 rounded-2xl p-4 text-left cursor-pointer transition-all flex flex-col justify-between hover:shadow-md ${
                      selectedPlan === 'LEGEND' ? 'border-amber-500 bg-amber-50/10 ring-2 ring-amber-400/25' : 'border-slate-150 hover:border-slate-300'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <span className="inline-block bg-amber-100 text-amber-800 text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded">MOST SECURE</span>
                      <h4 className="text-sm font-black text-slate-800">LEGEND LIFETIME</h4>
                      <p className="text-[10px] text-slate-500 font-semibold leading-relaxed">Lifetime playground unlock, ultimate priority support & offline play downloads.</p>
                    </div>
                    <div className="pt-3 border-t border-slate-150 flex items-baseline gap-1 mt-3">
                      <span className="text-lg font-black text-slate-800">₹1,999</span>
                      <span className="text-[10px] text-slate-405 font-bold">/ one-time</span>
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <button
                    onClick={() => handleSaveSubscription('FREE')}
                    className="w-full sm:w-auto text-slate-400 hover:text-slate-600 font-bold text-xs uppercase tracking-wider cursor-pointer"
                  >
                    Continue Free
                  </button>

                  <button
                    onClick={() => handleSaveSubscription(selectedPlan)}
                    disabled={loading}
                    className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-750 text-white font-black px-8 py-3.5 rounded-xl text-xs uppercase tracking-wider cursor-pointer border-none transition-all flex items-center justify-center gap-1.5 shadow"
                  >
                    {loading ? 'Processing...' : `Upgrade to ${selectedPlan} Now`} <Crown className="w-4 h-4 text-white" />
                  </button>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
