import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { doc, getDoc, setDoc, collection, getDocs, getDocFromServer } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './lib/firebase';
import WelcomePopup from './components/WelcomePopup';
import Dashboard from './components/Dashboard';
import PremiumWelcomeScreen from './components/PremiumWelcomeScreen';
import OnboardingScreen from './components/OnboardingScreen';
import { checkUserEntitlements } from './lib/entitlements';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<any>(null);
  const [isGuest, setIsGuest] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [showWelcomePopup, setShowWelcomePopup] = useState<boolean>(true);
  const [showPremiumWelcome, setShowPremiumWelcome] = useState<boolean>(true);
  const [showOnboarding, setShowOnboarding] = useState<boolean>(false);
  const [triggerUpgradePopup, setTriggerUpgradePopup] = useState<boolean>(false);

  // Validate Connection to Firestore on boot
  useEffect(() => {
    async function testConnection() {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration.");
        }
      }
    }
    testConnection();
  }, []);

  // Sync authentication states
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setAuthLoading(true);
      if (firebaseUser) {
        setCurrentUser(firebaseUser);
        setIsGuest(false);
        setShowWelcomePopup(false);
        setShowPremiumWelcome(false);

        // Fetch or bootstrap profile document
        try {
          const docRef = doc(db, 'users', firebaseUser.uid);
          let docSnap;
          try {
            docSnap = await getDoc(docRef);
          } catch (err) {
            handleFirestoreError(err, OperationType.GET, `users/${firebaseUser.uid}`);
          }

          let fetchedProfile = null;
          if (docSnap && docSnap.exists()) {
            fetchedProfile = docSnap.data();
          }

          // Check real children profile count in Firestore
          const childrenCol = collection(db, 'users', firebaseUser.uid, 'children');
          let childrenSnap;
          try {
            childrenSnap = await getDocs(childrenCol);
          } catch (err) {
            handleFirestoreError(err, OperationType.GET, `users/${firebaseUser.uid}/children`);
          }
          const childProfileCount = childrenSnap ? childrenSnap.size : 0;

          const isCurrentlyOnboardingCompleted = fetchedProfile?.onboardingCompleted || (childProfileCount > 0);

          // Bypass full-screen block to utilize flexible, skippable onboarding wizards inside Dashboard.tsx
          setShowOnboarding(false);

          if (docSnap && docSnap.exists() && fetchedProfile) {
            // Auto restore or verify subscription entitlements status across sessions/logins
            const entitlements = await checkUserEntitlements(firebaseUser.uid);
            const isPremiumNow = entitlements.isPremium || fetchedProfile.subscriptionStatus === 'PREMIUM' || fetchedProfile.subscriptionStatus === 'premium';
            const subStatusNow = isPremiumNow ? 'premium' : 'free';
            
            const updatedProfile = {
              ...fetchedProfile,
              isPremium: isPremiumNow,
              subscriptionStatus: subStatusNow,
              onboardingCompleted: isCurrentlyOnboardingCompleted,
              subscription: isPremiumNow ? (fetchedProfile.subscription || { planId: entitlements.planId || 'yearly', status: 'active', startDate: new Date().toISOString() }) : null,
              updatedAt: new Date().toISOString()
            };
            
            if (fetchedProfile.isPremium !== isPremiumNow || fetchedProfile.subscriptionStatus !== subStatusNow || fetchedProfile.onboardingCompleted !== isCurrentlyOnboardingCompleted) {
              try {
                await setDoc(docRef, updatedProfile, { merge: true });
              } catch (err) {
                handleFirestoreError(err, OperationType.UPDATE, `users/${firebaseUser.uid}`);
              }
            }
            
            setProfile(updatedProfile);
          } else {
            // First time provider login bootstrap
            const initialProfile: any = {
              userId: firebaseUser.uid,
              name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Explorer',
              email: firebaseUser.email || '',
              provider: firebaseUser.providerData[0]?.providerId || 'email',
              points: 100,
              level: 1,
              isPremium: false,
              subscriptionStatus: 'free',
              onboardingCompleted: isCurrentlyOnboardingCompleted,
              avatar: {
                skinColor: '#FFD1A9',
                hairStyle: 'short',
                hairColor: '#4A5568',
                eyesStyle: 'happy',
                shirtStyle: 'solid',
                shirtColor: '#3B82F6',
                accessory: 'none'
              },
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              lastLogin: new Date().toISOString()
            };
            try {
              await setDoc(docRef, initialProfile);
            } catch (err) {
              handleFirestoreError(err, OperationType.CREATE, `users/${firebaseUser.uid}`);
            }
            setProfile(initialProfile);
          }
        } catch (err) {
          console.error("Hydration error, fallback to mock state", err);
          setProfile({
            userId: firebaseUser.uid,
            name: firebaseUser.displayName || 'Offline Explorer',
            email: firebaseUser.email || '',
            points: 100,
            level: 1,
            isPremium: false,
            subscriptionStatus: 'free',
            onboardingCompleted: false
          });
        }
      } else {
        setCurrentUser(null);
        setProfile(null);
        setShowOnboarding(false);
        // If not in a guest session, open the WelcomePopup
        if (!isGuest) {
          setShowWelcomePopup(true);
          setShowPremiumWelcome(true);
        }
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, [isGuest]);

  const handleAuthSuccess = (user: User, userProfile: any) => {
    setCurrentUser(user);
    setProfile(userProfile);
    setIsGuest(false);
    setShowWelcomePopup(false);
    setShowPremiumWelcome(false);
    
    // Auto trigger upgrade popup for free users on active logins/registers
    const isPremiumNow = userProfile?.isPremium || 
      userProfile?.subscriptionStatus === 'PREMIUM' || 
      userProfile?.subscriptionStatus === 'premium';
      
    if (!isPremiumNow) {
      setTriggerUpgradePopup(true);
    }
  };

  const handleGuestSession = () => {
    setIsGuest(true);
    setCurrentUser(null);
    setProfile({
      name: 'Guest Explorer',
      email: 'guest@growgood.io',
      points: 50,
      level: 1,
      isPremium: false,
      subscriptionStatus: 'free'
    });
    setShowWelcomePopup(false);
    setShowPremiumWelcome(false);
    setTriggerUpgradePopup(true); // Trigger upgrade popup on guest entries
  };

  const handleLogout = async () => {
    setAuthLoading(true);
    try {
      await signOut(auth);
    } catch (err) {
      console.error("Log out process failed: ", err);
    } finally {
      setIsGuest(false);
      setCurrentUser(null);
      setProfile(null);
      setShowWelcomePopup(true);
      setShowPremiumWelcome(true);
      setAuthLoading(false);
    }
  };

  // 1. Loading screen layout
  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 selection:bg-purple-100 font-sans">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 to-indigo-500" />
        <div className="flex flex-col items-center space-y-4">
          <span className="text-5xl block animate-bounce select-none">🪴</span>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-purple-600 rounded-full animate-ping" />
            <p className="text-xs font-black text-slate-500 uppercase tracking-widest">
              Initializing GrowGood V2 Secure Shield...
            </p>
          </div>
        </div>
      </div>
    );
  }

  // 1.5 Onboarding screen layout for new signups
  if (showOnboarding && currentUser && profile) {
    return (
      <OnboardingScreen
        userId={currentUser.uid}
        parentName={profile?.name || 'Parent'}
        onOnboardingComplete={() => {
          setShowOnboarding(false);
          setProfile((prev: any) => ({ ...prev, onboardingCompleted: true }));
        }}
      />
    );
  }

  // 2. Main router layout
  return (
    <div className="min-h-screen bg-slate-50 relative selection:bg-purple-100">
      
      {/* If unauthenticated and premium welcome is active, show the world-class landing experience */}
      {(!currentUser && !isGuest && showPremiumWelcome) ? (
        <PremiumWelcomeScreen 
          onGetStarted={() => {
            setShowPremiumWelcome(false);
            setShowWelcomePopup(true);
          }}
        />
      ) : (
        <>
          {/* Centered Premium Welcome Popup overlay */}
          <WelcomePopup 
            isOpen={showWelcomePopup}
            onClose={handleGuestSession}
            onAuthSuccess={handleAuthSuccess}
            onGuestSession={handleGuestSession}
          />

          {/* Show Core Dashboard when Guest is Active or User is Authenticated */}
          {(!showWelcomePopup && (currentUser || isGuest)) ? (
            <Dashboard 
              currentUser={currentUser}
              userProfile={profile}
              isGuest={isGuest}
              onLogout={handleLogout}
              triggerUpgradePopup={triggerUpgradePopup}
              onResetUpgradeTrigger={() => setTriggerUpgradePopup(false)}
              onUpdateProfile={async (updatedProfile) => {
                const enrichedProfile = {
                  ...updatedProfile,
                  updatedAt: new Date().toISOString()
                };
                
                // Safely strip any undefined fields to prevent Firestore errors
                const cleanedProfile = { ...enrichedProfile };
                Object.keys(cleanedProfile).forEach((key) => {
                  if ((cleanedProfile as any)[key] === undefined) {
                    delete (cleanedProfile as any)[key];
                  }
                });

                setProfile(cleanedProfile);
                if (currentUser) {
                  try {
                    const docRef = doc(db, 'users', currentUser.uid);
                    await setDoc(docRef, cleanedProfile, { merge: true });
                  } catch (err) {
                    try {
                      handleFirestoreError(err, OperationType.UPDATE, `users/${currentUser.uid}`);
                    } catch (e) {
                      console.error("Firestore persistence failed, fall back to local state: ", e);
                    }
                  }
                }
              }}
            />
          ) : (
            /* Dynamic Safe Lock Screen in case state ever becomes out of sync */
            <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4 relative overflow-hidden">
              <div className="absolute inset-0 z-0">
                <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none" />
                <div className="absolute bottom-[-10%] right-[-15%] w-[70%] h-[70%] rounded-full bg-purple-500/15 blur-[150px] pointer-events-none" />
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff02_1px,transparent_1px),linear-gradient(to_bottom,#ffffff02_1px,transparent_1px)] bg-[size:32px_32px]" />
              </div>
              
              <div className="relative z-10 bg-slate-800/85 backdrop-blur-xl rounded-2xl p-8 border-4 border-dashed border-purple-500/30 text-center max-w-sm space-y-5 shadow-2xl shadow-purple-500/10">
                <span className="text-5xl block animate-bounce">🔐</span>
                <h3 className="text-xl font-black text-white">Join the Adventure</h3>
                <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                  GrowGood early access is locked. Set up your learning profile or sign in to save your rewards.
                </p>
                <button
                  onClick={() => {
                    setShowPremiumWelcome(false);
                    setShowWelcomePopup(true);
                  }}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white font-black py-4 rounded-xl text-xs uppercase cursor-pointer transition-all border-b-4 border-purple-800 active:translate-y-0.5"
                >
                  Open Authentication Portal
                </button>
              </div>
            </div>
          )}
        </>
      )}

    </div>
  );
}
