import React, { useState } from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signInWithPopup, 
  sendPasswordResetEmail 
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { motion } from 'motion/react';
import { 
  Sparkles, Mail, Lock, User, Calendar, GraduationCap, 
  Heart, Star, AlertCircle, CheckCircle, ArrowRight, Bot 
} from 'lucide-react';
import { auth, googleProvider, db, getFriendlyAuthErrorMessage, handleFirestoreError, OperationType } from '../lib/firebase';
import { UserProfile, AvatarConfig, ParentSettings } from '../types';

interface AuthScreenProps {
  onAuthSuccess: (profile: UserProfile, userId: string, isNewSignup?: boolean) => void;
  initialMode?: 'login' | 'signup';
}

const DEFAULT_AVATAR: AvatarConfig = {
  skinColor: '#FFD1A9',
  hairStyle: 'spiky',
  hairColor: '#D4AF37',
  eyesStyle: 'happy',
  shirtStyle: 'stripes',
  shirtColor: '#3B82F6',
  accessory: 'headphones'
};

const DEFAULT_SETTINGS: ParentSettings = {
  screenTimeLimitMinutes: 45,
  soundEnabled: true,
  narratorVoice: 'friendly-owl',
  pinCode: '1234'
};

export default function AuthScreen({ onAuthSuccess, initialMode }: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>(initialMode || 'login');

  React.useEffect(() => {
    if (initialMode) {
      setMode(initialMode);
    }
  }, [initialMode]);
  const [step, setStep] = useState(1); // Onboarding steps for signup
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Sign up state variables
  const [parentEmail, setParentEmail] = useState('');
  const [parentPassword, setParentPassword] = useState('');
  const [childName, setChildName] = useState('');
  const [childAge, setChildAge] = useState<number>(6);
  const [learningSpeed, setLearningSpeed] = useState<'standard' | 'focused' | 'speedy'>('standard');
  const [selectedTopics, setSelectedTopics] = useState<string[]>(['math', 'creative']);
  const [interestsInput, setInterestsInput] = useState('');

  // Login state variables
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Forgot password email
  const [resetEmail, setResetEmail] = useState('');

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      
      // Check if user already has a database entry, otherwise create simple default onboarding
      const userEmail = user.email || '';
      const profileData: Partial<UserProfile> = {
        name: user.displayName?.split(' ')[0] || 'Scholar',
        email: userEmail,
        age: 6,
        points: 0,
        level: 1,
        isPremium: false,
        favorites: [],
        completedLessons: {},
        continueWatching: [],
        avatar: DEFAULT_AVATAR,
        learningSpeed: 'standard',
        favoriteTopics: ['math', 'reading'],
        interests: ['animals', 'space', 'numbers'],
        streakDays: 0,
        unlockedAccessories: [],
        badges: [],
        claimedMissions: [],
        parentSettings: DEFAULT_SETTINGS,
        lastActiveDate: new Date().toISOString().split('T')[0],
        isAdmin: userEmail === 'ashitv003@gmail.com'
      };

      const finalProfile = profileData as UserProfile;
      const dbPath = `users/${user.uid}`;
      try {
        await setDoc(doc(db, 'users', user.uid), {
          ...finalProfile,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }, { merge: true });
      } catch (dbErr) {
        handleFirestoreError(dbErr, OperationType.CREATE, dbPath);
      }

      setSuccess('Signed in with Google!');
      onAuthSuccess(finalProfile, user.uid);
    } catch (err: any) {
      setError(getFriendlyAuthErrorMessage(err?.code || err?.message || 'google-auth-error'));
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail) {
      setError('Please provide your email address.');
      return;
    }
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      await sendPasswordResetEmail(auth, resetEmail);
      setSuccess('Password reset link sent to your email address!');
    } catch (err: any) {
      setError(getFriendlyAuthErrorMessage(err?.code || err?.message || 'reset-password-error'));
    } finally {
      setLoading(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) {
      setError('Please fill in both email and password fields.');
      return;
    }
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      await signInWithEmailAndPassword(auth, loginEmail, loginPassword);
      setSuccess('Signed in successfully!');
    } catch (err: any) {
      setError(getFriendlyAuthErrorMessage(err?.code || err?.message || 'signin-error'));
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (step < 3) {
      if (step === 1) {
        if (!parentEmail || !parentPassword || parentPassword.length < 6) {
          setError('Please provide a valid email and a password of at least 6 characters.');
          return;
        }
      }
      if (step === 2) {
        if (!childName.trim()) {
          setError("Please enter your kid's name so we can welcome them.");
          return;
        }
      }
      setStep(step + 1);
      return;
    }

    setLoading(true);
    try {
      const credential = await createUserWithEmailAndPassword(auth, parentEmail, parentPassword);
      const user = credential.user;

      // Extract interests as list
      const parsedInterests = interestsInput
        .split(',')
        .map(i => i.trim().toLowerCase())
        .filter(i => i.length > 0);

      const newProfile: UserProfile = {
        name: childName.trim(),
        email: parentEmail,
        age: Number(childAge),
        points: 0,
        level: 1,
        isPremium: false,
        favorites: [],
        completedLessons: {},
        continueWatching: [],
        avatar: DEFAULT_AVATAR,
        learningSpeed,
        favoriteTopics: selectedTopics,
        interests: parsedInterests.length > 0 ? parsedInterests : ['animals', 'space'],
        streakDays: 0,
        lastActiveDate: new Date().toISOString().split('T')[0],
        isAdmin: parentEmail === 'ashitv003@gmail.com'
      };

      const dbPath = `users/${user.uid}`;
      try {
        await setDoc(doc(db, 'users', user.uid), {
          ...newProfile,
          userId: user.uid,
          provider: 'email',
          subscriptionStatus: 'free',
          onboardingCompleted: true,
          parentSettings: DEFAULT_SETTINGS,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
      } catch (dbErr) {
        handleFirestoreError(dbErr, OperationType.CREATE, dbPath);
      }

      setSuccess('Created parent account and child profile successfully!');
      onAuthSuccess(newProfile, user.uid, true);
    } catch (err: any) {
      setError(getFriendlyAuthErrorMessage(err?.code || err?.message || 'registration-error'));
    } finally {
      setLoading(false);
    }
  };

  const toggleTopic = (topic: string) => {
    if (selectedTopics.includes(topic)) {
      setSelectedTopics(selectedTopics.filter(t => t !== topic));
    } else {
      setSelectedTopics([...selectedTopics, topic]);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans selection:bg-purple-100 items-center">
      
      {/* BRANDING HEADER */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center mb-6">
        <span className="text-5xl block select-none animate-bounce mb-3">🪴</span>
        <h2 className="text-3xl font-black text-slate-800 tracking-tight leading-none mb-1.5">
          Grow<span className="text-purple-600">Good</span>
        </h2>
        <p className="text-xs text-slate-400 font-extrabold uppercase tracking-widest leading-relaxed">
          The Safe Gamified Kids Learning Dojo
        </p>
      </div>

      {/* ERROR / SUCCESS CONTAINER */}
      <div className="w-full max-w-md px-4 sm:px-0">
        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }} 
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-start gap-2.5 shadow-sm"
          >
            <AlertCircle className="w-4.5 h-4.5 text-rose-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </motion.div>
        )}

        {success && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }} 
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-start gap-2.5 shadow-sm"
          >
            <CheckCircle className="w-4.5 h-4.5 text-emerald-600 shrink-0 mt-0.5" />
            <span>{success}</span>
          </motion.div>
        )}
      </div>

      {/* GLASS PANEL FORM */}
      <div className="w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-white py-8 px-6 sm:px-10 rounded-3xl shadow-xl border-4 border-purple-100">
          
          {/* VIEW: LOGIN FORM */}
          {mode === 'login' && (
            <form onSubmit={handleEmailLogin} className="space-y-5">
              <div className="text-center pb-2">
                <span className="text-[10px] uppercase font-bold text-purple-600 tracking-widest">Welcome Back!</span>
                <h3 className="text-xl font-black text-slate-800">Child & Parent Login</h3>
              </div>

              <div>
                <label className="block text-xs font-black uppercase text-slate-500 tracking-wider mb-1">
                  Parent Email Address
                </label>
                <div className="relative rounded-2xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Mail className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="block w-full pl-10 pr-4 py-3 border border-slate-200 rounded-2xl outline-none text-sm transition-all focus:border-purple-400 focus:ring-4 focus:ring-purple-100"
                    placeholder="parent@example.com"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs font-black uppercase text-slate-500 tracking-wider">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => { setMode('forgot'); setError(null); }}
                    className="text-[11px] font-bold text-purple-600 hover:underline"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative rounded-2xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="block w-full pl-10 pr-4 py-3 border border-slate-200 rounded-2xl outline-none text-sm transition-all focus:border-purple-400 focus:ring-4 focus:ring-purple-100"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-2xl shadow bg-purple-600 hover:bg-purple-700 text-white text-xs font-black uppercase tracking-widest cursor-pointer disabled:opacity-50 transition-all hover:-translate-y-0.5 active:translate-y-0"
              >
                {loading ? 'Authenticating...' : 'Sign In Now'}
              </button>

              {/* GOOGLE SIGN IN BUTTON */}
              <div className="relative flex items-center justify-center my-4">
                <span className="absolute bg-white px-3 text-[10px] uppercase font-bold text-slate-400 font-mono">Or connect with</span>
                <div className="w-full border-t border-slate-100"></div>
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={handleGoogleSignIn}
                className="w-full flex items-center justify-center gap-2.5 py-3 px-4 border-2 border-slate-100 rounded-2xl hover:border-slate-200 bg-slate-50 hover:bg-white text-slate-600 text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
              >
                <svg className="w-4.5 h-4.5 shrink-0" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.08H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.92l2.85-2.22-.03-.6z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.08l3.66 2.84c.87-2.6 3.3-4.54 6.16-4.54z" />
                </svg>
                Continue with Google
              </button>

              <div className="text-center pt-3 border-t border-slate-50 text-xs text-slate-400">
                Don't have a family setup?{' '}
                <button
                  type="button"
                  onClick={() => { setMode('signup'); setStep(1); setError(null); }}
                  className="font-extrabold text-purple-600 hover:underline"
                >
                  Create Profile
                </button>
              </div>
            </form>
          )}

          {/* VIEW: FORGOT PASSWORD */}
          {mode === 'forgot' && (
            <form onSubmit={handleForgotPassword} className="space-y-5">
              <div className="text-center pb-2">
                <span className="text-[10px] uppercase font-bold text-orange-500 tracking-widest">Lost Password?</span>
                <h3 className="text-xl font-black text-slate-800">Parent Password Retrieval</h3>
              </div>

              <div>
                <label className="block text-xs font-black uppercase text-slate-500 tracking-wider mb-1">
                  Registered Parent Email
                </label>
                <div className="relative rounded-2xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Mail className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    type="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    className="block w-full pl-10 pr-4 py-3 border border-slate-200 rounded-2xl outline-none text-sm transition-all focus:border-purple-400"
                    placeholder="parent@example.com"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-2xl shadow bg-orange-500 hover:bg-orange-600 text-white text-xs font-black uppercase tracking-widest cursor-pointer disabled:opacity-50 transition-all"
              >
                {loading ? 'Sending instruction...' : 'Send Reset Link'}
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => { setMode('login'); setError(null); }}
                  className="text-xs font-extrabold text-slate-500 hover:text-slate-800"
                >
                  ← Go back to Login
                </button>
              </div>
            </form>
          )}

          {/* VIEW: SIGN UP & STEPPED ONBOARDING FLOW */}
          {mode === 'signup' && (
            <form onSubmit={handleEmailSignup} className="space-y-5 animate-fade-in">
              <div className="text-center">
                <span className="text-[10px] uppercase font-black text-purple-600 tracking-widest">
                  Step {step} of 3
                </span>
                <h3 className="text-xl font-black text-slate-800">
                  {step === 1 && 'Create Parent Coordinates'}
                  {step === 2 && "Welcome Your Kid Scholar"}
                  {step === 3 && 'Personalize Learning Plan'}
                </h3>
                <div className="flex gap-1.5 justify-center mt-2">
                  <div className={`h-1.5 w-6 rounded-full transition-all ${step >= 1 ? 'bg-purple-500' : 'bg-slate-100'}`} />
                  <div className={`h-1.5 w-6 rounded-full transition-all ${step >= 2 ? 'bg-purple-500' : 'bg-slate-100'}`} />
                  <div className={`h-1.5 w-6 rounded-full transition-all ${step >= 3 ? 'bg-purple-500' : 'bg-slate-100'}`} />
                </div>
              </div>

              {/* STEP 1: Parent Coordinates */}
              {step === 1 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-black uppercase text-slate-500 tracking-wider mb-1">
                      Parent Email Address
                    </label>
                    <div className="relative rounded-2xl shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Mail className="h-4 w-4 text-slate-400" />
                      </div>
                      <input
                        type="email"
                        required
                        value={parentEmail}
                        onChange={(e) => setParentEmail(e.target.value)}
                        className="block w-full pl-10 pr-4 py-3 border border-slate-200 rounded-2xl outline-none text-sm transition-all focus:border-purple-400 focus:ring-4 focus:ring-purple-100"
                        placeholder="parent@example.com"
                      />
                    </div>
                    <span className="text-[10px] text-slate-400 font-semibold mt-0.5 block leading-tight">Used for Parent Pin & insights reports</span>
                  </div>

                  <div>
                    <label className="block text-xs font-black uppercase text-slate-500 tracking-wider mb-1">
                      Parent Master Password
                    </label>
                    <div className="relative rounded-2xl shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Lock className="h-4 w-4 text-slate-400" />
                      </div>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={parentPassword}
                        onChange={(e) => setParentPassword(e.target.value)}
                        className="block w-full pl-10 pr-4 py-3 border border-slate-200 rounded-2xl outline-none text-sm transition-all focus:border-purple-400 focus:ring-4 focus:ring-purple-100"
                        placeholder="••••••••"
                      />
                    </div>
                    <span className="text-[10px] text-slate-400 font-semibold mt-0.5 block">Minimum 6 strong characters</span>
                  </div>
                </div>
              )}

              {/* STEP 2: Kid Identity details */}
              {step === 2 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-black uppercase text-slate-500 tracking-wider mb-1">
                      Learner's First Name
                    </label>
                    <div className="relative rounded-2xl shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <User className="h-4 w-4 text-slate-400" />
                      </div>
                      <input
                        type="text"
                        required
                        value={childName}
                        onChange={(e) => setChildName(e.target.value)}
                        className="block w-full pl-10 pr-4 py-3 border border-slate-200 rounded-2xl outline-none text-sm transition-all focus:border-purple-400 focus:ring-4 focus:ring-purple-100"
                        placeholder="e.g. Leo"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-black uppercase text-slate-500 tracking-wider mb-1">
                      Explorer's Age
                    </label>
                    <div className="relative rounded-2xl shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Calendar className="h-4 w-4 text-slate-400" />
                      </div>
                      <select
                        value={childAge}
                        onChange={(e) => setChildAge(Number(e.target.value))}
                        className="block w-full pl-10 pr-4 py-3 border border-slate-200 rounded-2xl bg-white outline-none text-sm transition-all focus:border-purple-400 focus:ring-4 focus:ring-purple-100"
                      >
                        {[3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                          <option key={num} value={num}>
                            {num} years old
                          </option>
                        ))}
                      </select>
                    </div>
                    <span className="text-[10px] text-slate-400 font-semibold mt-0.5 block">We pair games with the age demographic!</span>
                  </div>
                </div>
              )}

              {/* STEP 3: Complete Personalization profiles */}
              {step === 3 && (
                <div className="space-y-4 font-sans text-left">
                  {/* Learning Speed */}
                  <div>
                    <label className="block text-xs font-black uppercase text-slate-500 tracking-wider mb-1.5">
                      Learning Pace / Speed
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { val: 'standard', label: '🪴 Standard' },
                        { val: 'focused', label: '🎯 Steady' },
                        { val: 'speedy', label: '⚡ Fast Explorer' }
                      ].map((item) => (
                        <button
                          key={item.val}
                          type="button"
                          onClick={() => setLearningSpeed(item.val as any)}
                          className={`py-2 px-1 rounded-xl text-[11px] font-black border text-center transition-all cursor-pointer ${
                            learningSpeed === item.val
                              ? 'bg-purple-600 text-white border-transparent shadow-sm'
                              : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Favorite Topics */}
                  <div>
                    <label className="block text-xs font-black uppercase text-slate-500 tracking-wider mb-1.5">
                      Favorite Topics (Choose 1 or more)
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { id: 'math', label: '🔢 Math' },
                        { id: 'science', label: '🧪 Science' },
                        { id: 'reading', label: '📖 Reading' },
                        { id: 'creative', label: '🧠 Creative Thinking' },
                        { id: 'coding', label: '💻 Coding Sparks' },
                        { id: 'sports', label: '⚽ Sports & Energy' },
                        { id: 'nature', label: '🌱 Nature Seekers' },
                        { id: 'space', label: '🚀 Space Galaxies' },
                        { id: 'animals', label: '🐼 Animal Friends' },
                        { id: 'geography', label: '🗺️ Map & Geography' },
                        { id: 'lifeskills', label: '🛡️ Life Skills' }
                      ].map((topic) => (
                        <button
                          key={topic.id}
                          type="button"
                          onClick={() => toggleTopic(topic.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                            selectedTopics.includes(topic.id)
                              ? 'bg-indigo-100 border-indigo-400 text-indigo-800'
                              : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                          }`}
                        >
                          {topic.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Interets details */}
                  <div>
                    <label className="block text-xs font-black uppercase text-slate-500 tracking-wider mb-1">
                      Learner Interests / Favorite things
                    </label>
                    <div className="relative rounded-2xl shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Heart className="h-4 w-4 text-slate-400" />
                      </div>
                      <input
                        type="text"
                        value={interestsInput}
                        onChange={(e) => setInterestsInput(e.target.value)}
                        className="block w-full pl-10 pr-4 py-3 border border-slate-200 rounded-2xl outline-none text-sm transition-all focus:border-purple-400"
                        placeholder="space, dinosaurs, animals, music..."
                      />
                    </div>
                    <span className="text-[10px] text-slate-400 font-semibold mt-0.5 block text-center">Separate by comma</span>
                  </div>
                </div>
              )}

              {/* ACTION BUTTON COMPONENT */}
              <div className="flex justify-between gap-3 pt-2">
                {step > 1 && (
                  <button
                    type="button"
                    onClick={() => { setStep(step - 1); setError(null); }}
                    className="px-4 py-3 border-2 border-slate-100 hover:border-slate-200 rounded-2xl text-slate-500 font-black text-xs uppercase tracking-widest cursor-pointer transition-all"
                  >
                    Back
                  </button>
                )}
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 flex justify-center items-center gap-1 py-3.5 px-4 border border-transparent rounded-2xl shadow bg-purple-600 hover:bg-purple-700 text-white text-xs font-black uppercase tracking-widest cursor-pointer disabled:opacity-50 transition-all"
                >
                  {loading ? (
                    'Saving profile...'
                  ) : step < 3 ? (
                    <>Next <ArrowRight className="w-3.5 h-3.5" /></>
                  ) : (
                    'Register Explorer!'
                  )}
                </button>
              </div>

              {/* LOG IN / ALTERNATIVE PORTAL */}
              <div className="text-center pt-3 border-t border-slate-50 text-xs text-slate-400">
                Already registered a profile?{' '}
                <button
                  type="button"
                  onClick={() => { setMode('login'); setError(null); }}
                  className="font-extrabold text-purple-600 hover:underline"
                >
                  Family Login
                </button>
              </div>
            </form>
          )}

        </div>
      </div>

    </div>
  );
}
