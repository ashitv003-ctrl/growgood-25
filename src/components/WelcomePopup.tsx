import React, { useState } from 'react';
import { 
  X, Mail, Lock, User, Sparkles, Globe, Apple, ArrowRight, Loader2, CheckCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { auth, googleProvider, db, getFriendlyAuthErrorMessage, handleFirestoreError, OperationType } from '../lib/firebase';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signInWithPopup, 
  OAuthProvider, 
  updateProfile,
  sendPasswordResetEmail
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

interface WelcomePopupProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: any, profile: any) => void;
  onGuestSession: () => void;
}

export default function WelcomePopup({
  isOpen,
  onClose,
  onAuthSuccess,
  onGuestSession
}: WelcomePopupProps) {
  const [mode, setMode] = useState<'welcome' | 'register' | 'login' | 'forgot'>('welcome');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Registration Fields
  const [fullName, setFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Sign In Fields
  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');

  // Password Reset Fields
  const [resetEmail, setResetEmail] = useState('');

  if (!isOpen) return null;

  const resetFields = () => {
    setFullName('');
    setRegEmail('');
    setRegPassword('');
    setConfirmPassword('');
    setSignInEmail('');
    setSignInPassword('');
    setResetEmail('');
    setError(null);
    setSuccess(null);
  };

  const handleBackToWelcome = () => {
    resetFields();
    setMode('welcome');
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      // Check if user already has a database entry, otherwise register default one
      const userDocRef = doc(db, 'users', user.uid);
      const docSnap = await getDoc(userDocRef);
      let pData;

      if (docSnap.exists()) {
        const existingData = docSnap.data();
        pData = {
          ...existingData,
          lastLogin: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        await setDoc(userDocRef, pData, { merge: true });
      } else {
        pData = {
          userId: user.uid,
          name: user.displayName || 'OAuth Explorer',
          email: user.email || '',
          provider: 'google.com',
          points: 100, // Starter package
          level: 1,
          isPremium: false,
          subscriptionStatus: 'free',
          onboardingCompleted: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          lastLogin: new Date().toISOString()
        };
        await setDoc(userDocRef, pData);
      }

      onAuthSuccess(user, pData);
    } catch (err: any) {
      console.error('Google Auth Failed', err);
      const friendlyMsg = getFriendlyAuthErrorMessage(err?.code || err?.message || 'google-auth-error');
      setError(friendlyMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleAppleSignIn = async () => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const provider = new OAuthProvider('apple.com');
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const userDocRef = doc(db, 'users', user.uid);
      const docSnap = await getDoc(userDocRef);
      let pData;

      if (docSnap.exists()) {
        const existingData = docSnap.data();
        pData = {
          ...existingData,
          lastLogin: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        await setDoc(userDocRef, pData, { merge: true });
      } else {
        pData = {
          userId: user.uid,
          name: user.displayName || 'Apple Explorer',
          email: user.email || '',
          provider: 'apple.com',
          points: 100,
          level: 1,
          isPremium: false,
          subscriptionStatus: 'free',
          onboardingCompleted: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          lastLogin: new Date().toISOString()
        };
        await setDoc(userDocRef, pData);
      }

      onAuthSuccess(user, pData);
    } catch (err: any) {
      console.warn('Apple Authorization failed, mock simulation or friendly catch executed', err);
      setError('Apple Sign-In is configured, but requires custom developer console setup. Please use Google or Email options!');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    // Human Friendly Validations
    if (!fullName.trim()) {
      setError('Parent Name is required to initialize your secure home dashboard.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!regEmail.trim() || !emailRegex.test(regEmail.trim())) {
      setError('Please provide a valid email address (e.g., parent@example.com).');
      return;
    }

    if (!regPassword || regPassword.length < 6) {
      setError('Password must be at least 6 characters long for parental gate safety.');
      return;
    }

    if (regPassword !== confirmPassword) {
      setError('Passwords do not match. Please re-type and verify your password.');
      return;
    }

    setLoading(true);
    try {
      const credentials = await createUserWithEmailAndPassword(auth, regEmail.trim(), regPassword);
      const user = credentials.user;

      // Update native firebase user display name
      await updateProfile(user, { displayName: fullName.trim() });

      // Create new Firestore document for user data with required fields
      const profileData = {
        userId: user.uid,
        name: fullName.trim(),
        email: regEmail.trim(),
        provider: 'email',
        points: 100,
        level: 1,
        isPremium: false,
        subscriptionStatus: 'free',
        onboardingCompleted: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        lastLogin: new Date().toISOString()
      };

      await setDoc(doc(db, 'users', user.uid), profileData);
      onAuthSuccess(user, profileData);
    } catch (err: any) {
      console.error('Registration failed: ', err);
      const friendlyMsg = getFriendlyAuthErrorMessage(err?.code || err?.message || 'registration-error');
      setError(friendlyMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!signInEmail.trim() || !emailRegex.test(signInEmail.trim())) {
      setError('Please specify a valid email address (e.g., parent@example.com).');
      return;
    }

    if (!signInPassword) {
      setError('Please enter your password to authenticate.');
      return;
    }

    setLoading(true);
    try {
      const credentials = await signInWithEmailAndPassword(auth, signInEmail.trim(), signInPassword);
      const user = credentials.user;

      // Retrieve firestore user document
      const docRef = doc(db, 'users', user.uid);
      const docSnap = await getDoc(docRef);
      let pData;
      if (docSnap.exists()) {
        const existingData = docSnap.data();
        pData = {
          ...existingData,
          lastLogin: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        await setDoc(docRef, pData, { merge: true });
      } else {
        // Fallback user record bootstrap with standard fields
        pData = {
          userId: user.uid,
          name: user.displayName || user.email?.split('@')[0] || 'User',
          email: user.email || '',
          provider: 'email',
          points: 100,
          level: 1,
          isPremium: false,
          subscriptionStatus: 'free',
          onboardingCompleted: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          lastLogin: new Date().toISOString()
        };
        await setDoc(docRef, pData);
      }

      onAuthSuccess(user, pData);
    } catch (err: any) {
      console.error('Sign-in failed: ', err);
      const friendlyMsg = getFriendlyAuthErrorMessage(err?.code || err?.message || 'signin-error');
      setError(friendlyMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!resetEmail.trim() || !emailRegex.test(resetEmail.trim())) {
      setError('Please specify a valid email address to receive the password reset link.');
      return;
    }

    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, resetEmail.trim());
      setSuccess('We have sent a secure password reset link to your email. Please check your inbox and spam folder!');
      setResetEmail('');
    } catch (err: any) {
      console.error('Password reset failed:', err);
      const friendlyMsg = getFriendlyAuthErrorMessage(err?.code || err?.message || 'reset-password-error');
      setError(friendlyMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md transition-opacity duration-300">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border-4 border-purple-200 overflow-hidden p-6 md:p-8 animate-fade-in">
        
        {/* Dynamic Colorful Ribbon */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-purple-500 via-indigo-500 to-teal-400" />

        {/* X Close Button */}
        <button 
          onClick={onGuestSession}
          id="welcome-close-btn"
          className="absolute top-4 right-4 bg-slate-100 hover:bg-slate-200 p-2 rounded-full text-slate-400 hover:text-slate-600 transition-colors cursor-pointer z-10"
          title="Continue as Guest"
        >
          <X className="w-5 h-5" />
        </button>

        <AnimatePresence mode="wait">
          
          {/* WELCOME SCREEN */}
          {mode === 'welcome' && (
            <motion.div
              key="welcome"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-center space-y-6"
            >
              {/* Logo / Icon Area presenting Sprouty the Mascot */}
              <div className="flex flex-col items-center">
                {/* Sprouty Mascot presentation */}
                <div className="relative mb-3 flex flex-col items-center">
                  <span className="text-7xl block select-none drop-shadow-lg animate-bounce duration-1000">🦖🍃</span>
                  
                  {/* Speech bubble */}
                  <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-amber-50 border-2 border-amber-200 text-amber-900 text-[10px] font-bold px-3 py-1.5 rounded-2xl whitespace-nowrap shadow-md flex items-center gap-1">
                    <span className="animate-pulse">✨</span>
                    <span>Hi! I'm Sprouty, let's learn!</span>
                    <div className="absolute bottom-[-6px] left-1/2 -translate-x-1/2 w-2.5 h-2.5 bg-amber-50 border-r-2 border-b-2 border-amber-200 rotate-45" />
                  </div>
                </div>

                <h1 className="text-3xl font-black text-slate-850 tracking-tight leading-none font-fredoka">
                  Grow<span className="text-emerald-500">Good</span>
                </h1>
                <p className="text-[9px] uppercase font-black text-emerald-600 tracking-widest mt-1.5 bg-emerald-100/60 px-2.5 py-0.5 rounded-full">
                  Ecosystem of Kindness
                </p>
              </div>

              {/* Headlines */}
              <div className="space-y-2.5 max-w-sm mx-auto">
                <h2 className="text-xl font-black text-slate-800 font-fredoka">
                  Hi, Curious Explorer!
                </h2>
                <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                  GrowGood helps children build awesome daily habits, practice kindness, and play interactive lessons with friendly characters.
                </p>
              </div>

              {/* Error Alert Display */}
              {error && (
                <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs font-bold text-left leading-normal">
                  ⚠️ {error}
                </div>
              )}

              {/* Action Buttons Stack */}
              <div className="space-y-4 pt-2 max-w-md mx-auto">
                {/* Email Registration */}
                <button
                  onClick={() => { setMode('register'); setError(null); }}
                  id="welcome-create-account-btn"
                  className="w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-teal-400 hover:scale-[1.02] active:scale-[0.98] text-white font-black py-4 px-6 rounded-full text-xs md:text-sm shadow-xl shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer border-b-4 border-emerald-700 hover:brightness-105"
                >
                  <Sparkles className="w-4 h-4 text-yellow-350 animate-pulse" />
                  <span>Start New Adventure (Sign Up)</span>
                </button>

                {/* Email Login */}
                <button
                  onClick={() => { setMode('login'); setError(null); }}
                  id="welcome-signin-btn"
                  className="w-full bg-slate-50 hover:bg-slate-100 hover:scale-[1.01] active:scale-[0.99] text-teal-700 font-extrabold py-3.5 px-6 rounded-full text-xs md:text-sm border-2 border-slate-200 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  <span>Already Have An Account? Sign In</span>
                </button>

                <div className="relative flex py-2 items-center">
                  <div className="flex-grow border-t border-slate-150"></div>
                  <span className="flex-shrink mx-3 text-slate-400 text-[9px] font-black uppercase tracking-widest font-mono">Secure Access Options</span>
                  <div className="flex-grow border-t border-slate-150"></div>
                </div>

                {/* Social Connect Grid */}
                <div className="grid grid-cols-2 gap-3.5">
                  {/* Google */}
                  <button
                    disabled={loading}
                    onClick={handleGoogleSignIn}
                    id="welcome-google-btn"
                    className="flex items-center justify-center gap-2.5 py-3.5 px-4 border-2 border-slate-100 hover:border-slate-200 bg-slate-50 hover:bg-white text-slate-700 text-xs font-black rounded-2xl transition-all cursor-pointer disabled:opacity-50"
                  >
                    <svg className="w-4.5 h-4.5 shrink-0" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="#FBBC05" d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.08H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.92l2.85-2.22-.03-.6z" />
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.08l3.66 2.84c.87-2.6 3.3-4.54 6.16-4.54z" />
                    </svg>
                    <span>Google</span>
                  </button>

                  {/* Apple */}
                  {(() => {
                    const isAppleEnabled = (import.meta as any).env.VITE_APPLE_SIGN_IN_ENABLED === 'true';
                    return (
                      <button
                        disabled={!isAppleEnabled || loading}
                        onClick={isAppleEnabled ? handleAppleSignIn : undefined}
                        id="welcome-apple-btn"
                        className={`flex items-center justify-center gap-2.5 py-3.5 px-4 border-2 border-slate-100 bg-slate-50 text-xs font-black rounded-2xl transition-all ${
                          isAppleEnabled 
                            ? 'hover:border-slate-200 hover:bg-white text-slate-700 cursor-pointer' 
                            : 'opacity-65 text-slate-400 cursor-not-allowed'
                        }`}
                        title={!isAppleEnabled ? "Apple Sign-In Coming Soon" : undefined}
                      >
                        <Apple className={`w-4.5 h-4.5 shrink-0 fill-current ${isAppleEnabled ? 'text-slate-800' : 'text-slate-400'}`} />
                        <span>{isAppleEnabled ? "Apple" : "Apple Sign-In Coming Soon"}</span>
                      </button>
                    );
                  })()}
                </div>

                <div className="relative flex py-1 items-center">
                  <div className="flex-grow border-t border-slate-100"></div>
                </div>

                {/* Guest Account Button */}
                <button
                  onClick={onGuestSession}
                  id="welcome-guest-btn"
                  className="w-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-400 hover:scale-[1.02] active:scale-[0.98] text-slate-950 font-black py-4 px-6 rounded-full text-xs md:text-sm shadow-lg shadow-amber-400/20 transition-all flex items-center justify-center gap-2 cursor-pointer border-b-4 border-amber-600 hover:brightness-105"
                >
                  <Globe className="w-4 h-4 text-slate-950 animate-spin-slow" />
                  <span>Free Guest Entrance</span>
                </button>
              </div>

              <div className="text-[10px] text-slate-400 font-bold leading-normal pt-2">
                🛡️ Family Compliant • Secure SSL Encryption
              </div>
            </motion.div>
          )}

          {/* REGISTER SCREEN */}
          {mode === 'register' && (
            <motion.div
              key="register"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-5"
            >
              <div className="text-center">
                <span className="text-4xl block mb-1">📝</span>
                <h2 className="text-2xl font-black text-slate-800">Parent Registration</h2>
                <p className="text-xs text-slate-400 font-semibold mt-1">
                  Create a master profile to coordinate your family's learning
                </p>
              </div>

              {error && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs font-bold leading-normal">
                  ⚠️ {error}
                </div>
              )}

              <form onSubmit={handleEmailRegistration} className="space-y-4">
                {/* Full Name */}
                <div>
                  <label className="block text-xs font-black uppercase text-slate-500 tracking-wider mb-1">
                    Full Name
                  </label>
                  <div className="relative rounded-2xl shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <User className="h-4 w-4 text-slate-400" />
                    </div>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="block w-full pl-10 pr-4 py-3 border-2 border-slate-100 rounded-2xl outline-none text-sm transition-all focus:border-purple-400 focus:bg-slate-50/20"
                      placeholder="Your First & Last Name"
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="block text-xs font-black uppercase text-slate-500 tracking-wider mb-1">
                    Email Address
                  </label>
                  <div className="relative rounded-2xl shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <Mail className="h-4 w-4 text-slate-400" />
                    </div>
                    <input
                      type="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      className="block w-full pl-10 pr-4 py-3 border-2 border-slate-100 rounded-2xl outline-none text-sm transition-all focus:border-purple-400 focus:bg-slate-50/20"
                      placeholder="parent@example.com"
                    />
                  </div>
                </div>

                {/* Password Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-black uppercase text-slate-500 tracking-wider mb-1">
                      Password (min 6 char)
                    </label>
                    <div className="relative rounded-2xl shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Lock className="h-4 w-4 text-slate-400" />
                      </div>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        className="block w-full pl-10 pr-4 py-3 border-2 border-slate-100 rounded-2xl outline-none text-sm transition-all focus:border-purple-400 focus:bg-slate-50/20"
                        placeholder="••••••••"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-black uppercase text-slate-500 tracking-wider mb-1">
                      Confirm Password
                    </label>
                    <div className="relative rounded-2xl shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Lock className="h-4 w-4 text-slate-400" />
                      </div>
                      <input
                        type="password"
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="block w-full pl-10 pr-4 py-3 border-2 border-slate-100 rounded-2xl outline-none text-sm transition-all focus:border-purple-400 focus:bg-slate-50/20"
                        placeholder="••••••••"
                      />
                    </div>
                  </div>
                </div>

                {/* Submission Stack */}
                <div className="pt-2 space-y-3">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex justify-center items-center gap-2 py-3.5 px-4 border border-transparent rounded-2xl shadow-md bg-purple-600 hover:bg-purple-700 text-white text-xs font-black uppercase tracking-widest cursor-pointer disabled:opacity-50 transition-all border-b-4 border-purple-800"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Creating Family Account...</span>
                      </>
                    ) : (
                      <>
                        <span>Create Account</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleBackToWelcome}
                    className="w-full text-center py-2 text-xs font-extrabold text-slate-500 hover:text-slate-800 hover:underline cursor-pointer"
                  >
                    ← Go Back Options
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          {/* SIGN IN SCREEN */}
          {mode === 'login' && (
            <motion.div
              key="login"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-5"
            >
              <div className="text-center">
                <span className="text-4xl block mb-1">🔑</span>
                <h2 className="text-2xl font-black text-slate-800">Sign In</h2>
                <p className="text-xs text-slate-400 font-semibold mt-1">
                  Access your family's customized learning path
                </p>
              </div>

              {error && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs font-bold leading-normal">
                  ⚠️ {error}
                </div>
              )}

              <form onSubmit={handleEmailSignIn} className="space-y-4">
                {/* Email */}
                <div>
                  <label className="block text-xs font-black uppercase text-slate-500 tracking-wider mb-1">
                    Email Address
                  </label>
                  <div className="relative rounded-2xl shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <Mail className="h-4 w-4 text-slate-400" />
                    </div>
                    <input
                      type="email"
                      required
                      value={signInEmail}
                      onChange={(e) => setSignInEmail(e.target.value)}
                      className="block w-full pl-10 pr-4 py-3 border-2 border-slate-100 rounded-2xl outline-none text-sm transition-all focus:border-purple-400 focus:bg-slate-50/20"
                      placeholder="parent@example.com"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label className="block text-xs font-black uppercase text-slate-500 tracking-wider mb-1">
                    Password
                  </label>
                  <div className="relative rounded-2xl shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <Lock className="h-4 w-4 text-slate-400" />
                    </div>
                    <input
                      type="password"
                      required
                      value={signInPassword}
                      onChange={(e) => setSignInPassword(e.target.value)}
                      className="block w-full pl-10 pr-4 py-3 border-2 border-slate-100 rounded-2xl outline-none text-sm transition-all focus:border-purple-400 focus:bg-slate-50/20"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                {/* Forgot Password link */}
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      resetFields();
                      setMode('forgot');
                    }}
                    className="text-xs font-bold text-purple-600 hover:text-purple-800 hover:underline cursor-pointer"
                  >
                    Forgot your password?
                  </button>
                </div>

                {/* Submission Stack */}
                <div className="pt-2 space-y-3">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex justify-center items-center gap-2 py-3.5 px-4 border border-transparent rounded-2xl shadow-md bg-purple-600 hover:bg-purple-700 text-white text-xs font-black uppercase tracking-widest cursor-pointer disabled:opacity-50 transition-all border-b-4 border-purple-800"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Signing In Securely...</span>
                      </>
                    ) : (
                      <>
                        <span>Sign In</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleBackToWelcome}
                    className="w-full text-center py-2 text-xs font-extrabold text-slate-500 hover:text-slate-800 hover:underline cursor-pointer"
                  >
                    ← Go Back Options
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          {/* FORGOT PASSWORD SCREEN */}
          {mode === 'forgot' && (
            <motion.div
              key="forgot"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-5"
            >
              <div className="text-center">
                <span className="text-4xl block mb-1">🔑🔄</span>
                <h2 className="text-2xl font-black text-slate-800">Reset Password</h2>
                <p className="text-xs text-slate-400 font-semibold mt-1">
                  We'll email you a secure link to reset your parent password
                </p>
              </div>

              {error && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs font-bold leading-normal">
                  ⚠️ {error}
                </div>
              )}

              {success && (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs font-bold leading-normal flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 shrink-0 text-emerald-600" />
                  <span>{success}</span>
                </div>
              )}

              <form onSubmit={handleResetPassword} className="space-y-4">
                {/* Email */}
                <div>
                  <label className="block text-xs font-black uppercase text-slate-500 tracking-wider mb-1">
                    Email Address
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
                      className="block w-full pl-10 pr-4 py-3 border-2 border-slate-100 rounded-2xl outline-none text-sm transition-all focus:border-purple-400 focus:bg-slate-50/20"
                      placeholder="parent@example.com"
                    />
                  </div>
                </div>

                {/* Submission Stack */}
                <div className="pt-2 space-y-3">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex justify-center items-center gap-2 py-3.5 px-4 border border-transparent rounded-2xl shadow-md bg-purple-600 hover:bg-purple-700 text-white text-xs font-black uppercase tracking-widest cursor-pointer disabled:opacity-50 transition-all border-b-4 border-purple-800"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Sending secure link...</span>
                      </>
                    ) : (
                      <>
                        <span>Send Password Reset Email</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      resetFields();
                      setMode('login');
                    }}
                    className="w-full text-center py-2 text-xs font-extrabold text-slate-500 hover:text-slate-800 hover:underline cursor-pointer"
                  >
                    ← Back to Sign In
                  </button>
                </div>
              </form>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}
