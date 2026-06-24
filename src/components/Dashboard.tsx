import React, { useState, useEffect, useRef } from 'react';
import { 
  Award, ChevronDown, User, Baby, CreditCard, History, Settings, HelpCircle, LogOut, Shield,
  ArrowRight, Star, Play, Search, ShoppingBag, Check, Moon, Heart, Sparkles, Trophy, Info, 
  Map, Activity, Gamepad2, Calendar, Smile, BookOpen, X, Send, Brush, HelpCircle as HelpIcon, Sparkle, RotateCcw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import LearnGrowPlayground from './LearnGrowPlayground';
import SportsGamesPlayground from './SportsGamesPlayground';
import AdminDashboard from './AdminDashboard';
import ShopMarketplace from './ShopMarketplace';
import ParentDashboard from './ParentDashboard';
import SubscriptionMgmt from './SubscriptionMgmt';
import HelpCenter from './HelpCenter';
import StudentProfile from './StudentProfile';
import ChildManagementSystem from './ChildManagementSystem';
import OnboardingWizardPopup from './OnboardingWizardPopup';
import RewardsWorldV2 from './RewardsWorldV2';
import { db } from '../lib/firebase';
import { collection, getDocs } from 'firebase/firestore';
import { AudioManager } from '../services/audio/AudioManager';

const liveAnimationsCss = `
  @keyframes floatSlow {
    0% { transform: translateY(0px) rotate(0deg); }
    50% { transform: translateY(-12px) rotate(1deg); }
    100% { transform: translateY(0px) rotate(0deg); }
  }
  @keyframes cloudDriftRight {
    0% { transform: translateX(-110%); }
    100% { transform: translateX(110vw); }
  }
  @keyframes cloudDriftLeft {
    0% { transform: translateX(110vw); }
    100% { transform: translateX(-110%); }
  }
  @keyframes sway {
    0% { transform: rotate(-1.5deg); }
    50% { transform: rotate(1.5deg); }
    100% { transform: rotate(-1.5deg); }
  }
  @keyframes butterflyFly {
    0% { transform: translate(0, 0) scaleX(1); }
    25% { transform: translate(40px, -20px) scaleX(1); }
    49% { transform: translate(80px, -40px) scaleX(1); }
    50% { transform: translate(80px, -40px) scaleX(-1); }
    75% { transform: translate(30px, -10px) scaleX(-1); }
    99% { transform: translate(0, 0) scaleX(-1); }
    100% { transform: translate(0, 0) scaleX(1); }
  }
  @keyframes twinkle {
    0%, 100% { opacity: 0.3; transform: scale(0.9); }
    50% { opacity: 1; transform: scale(1.1); }
  }
  @keyframes spinSlow {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
  @keyframes rocketOrbit {
    0% { transform: translate(0, 0) rotate(45deg); }
    50% { transform: translate(200px, -150px) rotate(45deg); }
    50.1% { transform: translate(-200px, 150px) rotate(45deg); }
    100% { transform: translate(0, 0) rotate(45deg); }
  }
  @keyframes balloonFloat {
    0% { transform: translateY(8vh) rotate(0deg); }
    50% { transform: translateY(-8px) rotate(4deg); }
    100% { transform: translateY(8vh) rotate(0deg); }
  }
  .animate-float-slow { animation: floatSlow 6s ease-in-out infinite; }
  .animate-float-slower { animation: floatSlow 10s ease-in-out infinite; }
  .animate-drift-right-slow { animation: cloudDriftRight 40s linear infinite; }
  .animate-drift-right-fast { animation: cloudDriftRight 22s linear infinite; }
  .animate-drift-left-slow { animation: cloudDriftLeft 50s linear infinite; }
  .animate-sway { transform-origin: bottom center; animation: sway 3s ease-in-out infinite; }
  .animate-butterfly { animation: butterflyFly 12s linear infinite; }
  .animate-twinkle { animation: twinkle 2.5s ease-in-out infinite; }
  .animate-spin-slow { animation: spinSlow 30s linear infinite; }
  .animate-rocket { animation: rocketOrbit 20s ease-in-out infinite; }
  .animate-balloon { animation: balloonFloat 7s ease-in-out infinite; }
`;

interface DashboardProps {
  currentUser: any;
  userProfile: any;
  isGuest: boolean;
  onLogout: () => void;
  onUpdateProfile?: (updated: any) => void;
  triggerUpgradePopup?: boolean;
  onResetUpgradeTrigger?: () => void;
}

export default function Dashboard({
  currentUser,
  userProfile,
  isGuest: initialIsGuest,
  onLogout,
  onUpdateProfile,
  triggerUpgradePopup,
  onResetUpgradeTrigger
}: DashboardProps) {
  // Sync states
  const [isGuest, setIsGuest] = useState(initialIsGuest);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [activeModal, setActiveModal] = useState<string | null>(null);
  
  // Dynamic time-of-day sky atmosphere state with local time initializer
  const [timeOfDay, setTimeOfDay] = useState<'morning' | 'afternoon' | 'evening' | 'night'>(() => {
    const hr = new Date().getHours();
    if (hr >= 5 && hr < 12) return 'morning';
    if (hr >= 12 && hr < 17) return 'afternoon';
    if (hr >= 17 && hr < 21) return 'evening';
    return 'night';
  });
  
  // Custom notifications toaster to replace standard alert boxes in iframe
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);
  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // Active Interactive Card modal states
  const [activePlayground, setActivePlayground] = useState<'learn' | 'adventure' | 'store' | null>(null);
  const [selectedLearnSubItem, setSelectedLearnSubItem] = useState<string | null>(null);
  const [selectedAdventureSubItem, setSelectedAdventureSubItem] = useState<'stories' | 'tasks' | 'games' | 'sports' | 'events' | 'stories'>('stories');
  
  // Premium lockups modal
  const [upgradePopupOpen, setUpgradePopupOpen] = useState(false);

  // Onboarding Wizard popup states
  const [showOnboardingWizard, setShowOnboardingWizard] = useState(false);
  const [profileReminderDismissed, setProfileReminderDismissed] = useState(false);
  const [premiumReminderDismissed, setPremiumReminderDismissed] = useState(false);
  const [childCount, setChildCount] = useState(0);

  // Dynamic check on startup / login for Parent Profile, Child Profile and Subscription
  useEffect(() => {
    if (isGuest || !currentUser) return;

    const runOnboardingChecks = async () => {
      try {
        // Compute dynamically if parent profile is incomplete
        const parentExists = !!(userProfile?.parentName && userProfile?.parentCountry && userProfile?.parentRelationship);

        // Retrieve real children count from Firestore subcollection
        const childrenCol = collection(db, 'users', currentUser?.uid || '', 'children');
        const childrenSnap = await getDocs(childrenCol);
        const count = childrenSnap.size;
        setChildCount(count);

        const childExists = count > 0;

        // Trigger onboarding wizard ONLY if parent info is missing, child info is missing, or onboardingCompleted is false/unpopulated.
        // Once completed, free users can access the app too!
        if (!parentExists || !childExists || !userProfile?.onboardingCompleted) {
          setShowOnboardingWizard(true);
        } else {
          setShowOnboardingWizard(false);
        }
      } catch (err) {
        console.warn("Failed executing background onboarding checks:", err);
      }
    };

    runOnboardingChecks();
  }, [currentUser, isGuest, userProfile?.subscriptionStatus, userProfile?.parentName, userProfile?.parentCountry, userProfile?.parentRelationship, userProfile?.onboardingCompleted]);

  // Watch for active popup trigger on Login/Signup/Guest Entries from App.tsx
  useEffect(() => {
    if (triggerUpgradePopup) {
      const isPremium = userProfile?.isPremium || 
        userProfile?.subscriptionStatus === 'PREMIUM' || 
        userProfile?.subscriptionStatus === 'premium';
        
      if (!isPremium) {
        setUpgradePopupOpen(true);
      }
      if (onResetUpgradeTrigger) {
        onResetUpgradeTrigger();
      }
    }
  }, [triggerUpgradePopup, onResetUpgradeTrigger, userProfile]);

  // In-app Simulated Video Player states
  const [activeVideoLessonName, setActiveVideoLessonName] = useState<string | null>(null);
  const [activeVideoLessonIcon, setActiveVideoLessonIcon] = useState<string>('🤖');
  const [videoPlaying, setVideoPlaying] = useState<boolean>(false);
  const [videoProgress, setVideoProgress] = useState<number>(0);
  const [videoStep, setVideoStep] = useState<number>(0);

  // simulated video playback progress tick
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (activeVideoLessonName && videoPlaying && videoProgress < 100) {
      interval = setInterval(() => {
        setVideoProgress(prev => {
          const next = prev + 5;
          if (next >= 100) {
            setVideoPlaying(false);
            playQuestSound();
            showToast(`🎉 Bravo! You finished the video: ${activeVideoLessonName}! Gained +25 Stars! 🎁`, "success");
            return 100;
          }
          setVideoStep(Math.floor(next / 25));
          return next;
        });
      }, 500);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [activeVideoLessonName, videoPlaying, videoProgress]);

  const handlePlayVideoLesson = (name: string, icon: string, category: string) => {
    setActiveVideoLessonName(name);
    setActiveVideoLessonIcon(icon);
    setVideoPlaying(true);
    setVideoProgress(0);
    setVideoStep(0);
    playQuestSound();
  };

  // Daily Quiz state for Learn & Grow Playground
  const [quizScore, setQuizScore] = useState(0);
  const [selectedQuizCategory, setSelectedQuizCategory] = useState<string | null>(null);
  const [quizQuestionIndex, setQuizQuestionIndex] = useState(0);
  const [quizAnswered, setQuizAnswered] = useState<number | null>(null);

  // Adventure story builder
  const [childHeroName, setChildHeroName] = useState('');
  const [childHeroAge, setChildHeroAge] = useState('6');
  const [adventureTheme, setAdventureTheme] = useState('Space Expedition');
  const [adventureCompleted, setAdventureCompleted] = useState<string | null>(null);
  const [isCreatingStory, setIsCreatingStory] = useState(false);

  // Child Profile States
  const [editingChildId, setEditingChildId] = useState<string | null>(null);
  const [isAddingChild, setIsAddingChild] = useState(false);
  const [childFormName, setChildFormName] = useState('');
  const [childFormAge, setChildFormAge] = useState(6);

  // Home Store search string integrated directly inside Card 3 on home view
  const [storeSearch, setStoreSearch] = useState('');
  const [storeCategoryFilter, setStoreCategoryFilter] = useState('all');

  // Interactive local states for Tasks, Games, and Sports inside Personalized Adventures
  // Tasks Tab Checks
  const [deedChecks, setDeedChecks] = useState<Record<string, boolean>>({
    desk: false,
    water: false,
    teeth: false,
    polite: false
  });
  // Spelling Game
  const [spellingWordIndex, setSpellingWordIndex] = useState(0);
  const [selectedSpellChar, setSelectedSpellChar] = useState<string | null>(null);
  const [spellChecked, setSpellChecked] = useState<boolean | null>(null);
  // Sports timer
  const [sportsActive, setSportsActive] = useState<string | null>(null);
  const [sportsCountdown, setSportsCountdown] = useState(10);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Escape Key Event handler for desktop and overlay closes
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (upgradePopupOpen) {
          setUpgradePopupOpen(false);
        } else if (activeModal) {
          setActiveModal(null);
        } else if (activeVideoLessonName) {
          setActiveVideoLessonName(null);
        } else if (selectedQuizCategory) {
          setSelectedQuizCategory(null);
        } else if (activePlayground) {
          setActivePlayground(null);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [upgradePopupOpen, activeModal, activeVideoLessonName, selectedQuizCategory, activePlayground]);

  // Redirect legacy plan_pricing selection modal to central verified subscription billing modal
  useEffect(() => {
    if (activeModal === 'plan_pricing') {
      setActiveModal('subscription_billing');
    }
  }, [activeModal]);

  // GrowGood Sound System V1: Play Adventure whoosh sound on entering sections
  useEffect(() => {
    if (activePlayground) {
      AudioManager.play('adventure');
    }
  }, [activePlayground]);

  useEffect(() => {
    if (activeModal && activeModal !== 'plan_pricing') {
      AudioManager.play('adventure');
    }
  }, [activeModal]);

  // Profile details fallback
  const userName = userProfile?.name || currentUser?.displayName || 'Adventurous Parent';
  const userEmail = userProfile?.email || currentUser?.email || 'guest@growgood.io';
  const userInitials = userName.slice(0, 2).toUpperCase();

  // Sound playfulness
  const playClickFeedback = () => {
    AudioManager.play('tap');
  };

  const handleActionClick = (cb: () => void) => {
    playClickFeedback();
    cb();
  };

  const handleMenuClick = (item: string) => {
    setShowProfileMenu(false);
    setActiveModal(item);
  };

  // Sound trigger on correct task deed check
  const playQuestSound = () => {
    AudioManager.play('reward');
  };

  // Card 1 Quiz categories
  const learnCategories = [
    { id: 'math', name: 'School Subjects', icon: '🎒', desc: 'Interactive math puzzles, quick numbers and phonics builder.' },
    { id: 'ethics', name: 'Ethics & Moral Values', icon: '🕊️', desc: 'Compassion scenarios teaching integrity and helpfulness.' },
    { id: 'habits', name: 'Daily Habits', icon: '⏰', desc: 'Dental wash guidelines, tidy tasks, and posture check routines.' },
    { id: 'spiritual', name: 'Spiritual & Cultural Learning', icon: '🕉️', desc: 'Polite ancient tales, mindfulness breathing, and multicultural ethics.' }
  ];

  // Specific trivia quizzes per category to make learn screen 100% fully interactive
  const triviaQuestions: Record<string, Array<{ q: string, options: string[], correct: number, feedback: string }>> = {
    'math': [
      { q: "If Space Explorer Leo has 5 orange fuel cells and finds 4 blue fuel cells, how many cells does he have in total?", options: ["7 fuel cells", "9 fuel cells", "10 fuel cells", "8 fuel cells"], correct: 1, feedback: "Amazing! 5 + 4 is 9 fuel cells!" },
      { q: "Which shape has exactly 3 corners?", options: ["Square", "Circle", "Triangle", "Hexagon"], correct: 2, feedback: "Terrific! Triangles have 3 corners!" }
    ],
    'ethics': [
      { q: "Your classmate drops their color boxes. What is the kindest action to take?", options: ["Help them pick them up with a smile 😊", "Ignore and keep painting", "Point and laugh loud", "Hide one color box as a prank"], correct: 0, feedback: "Perfect! Helping others spreads big warm smiles!" }
    ],
    'habits': [
      { q: "How many times should we brush our teeth every single day?", options: ["Once a week", "Only on birthdays", "Twice a day (Morning & Night) 🪥", "Never!"], correct: 2, feedback: "Spectacular! Brushing twice a day keeps cavities far away!" }
    ],
    'spiritual': [
      { q: "Mindfulness lesson: Take a deep breath in like a flower blooming... hold it... now blow like wind! How do you feel?", options: ["Super anxious", "Calm and focused 🧘", "Really tired", "Angry"], correct: 1, feedback: "Yes! Deep breathing brings peace to your heart!" }
    ]
  };

  // Products Inventory Curated list
  const storeProducts = [
    { id: 1, name: 'Magical Solar System Origami Kit', category: 'Toys', age: '6-8', price: 999, img: '🪐', desc: 'Fold, design, and assemble a 3D glowing solar system inside your bedroom!' },
    { id: 2, name: 'T-Rex Cretaceous Excavation Tool', category: 'Toys', age: '4-5', price: 1290, img: '🦖', desc: 'Excavate realistic dinosaur bones with soft kid-safe dental pins!' },
    { id: 3, name: 'The Kind Elephant & Wise Owl Tale Book', category: 'Books', age: '2-3', price: 349, img: '📖', desc: 'Charming colorful pages focused on sharing sweet values with toddlers.' },
    { id: 4, name: 'Adventures of Cosmic Leo: Space Comic', category: 'Books', age: '9-10', price: 420, img: '🚀', desc: 'Comic story teaching astrophysics fundamentals through amazing illustrations.' },
    { id: 5, name: 'GrowGood Eco-friendly Play Hoodie', category: 'Clothing', age: '6-8', price: 1499, img: '👕', desc: 'Hypoallergenic soft organic cotton to keep children happy on garden crawls.' },
    { id: 6, name: 'Magical Castle Wooden Blocks Set', category: 'Toys', age: '4-5', price: 1890, img: '🏰', desc: '120 pieces of sustainably harvested beechwood to erect royal child castles.' },
    { id: 7, name: 'Swaying Tree Botanical Plant Grow Kit', category: 'School Essentials', age: '9-10', price: 890, img: '🌱', desc: 'Plant real premium coriander & marigolds in a bio-degradable wooden pot.' }
  ];

  const filteredProducts = storeProducts.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(storeSearch.toLowerCase()) || p.desc.toLowerCase().includes(storeSearch.toLowerCase());
    const matchesCategory = storeCategoryFilter === 'all' || p.category === storeCategoryFilter;
    return matchesSearch && matchesCategory;
  });

  const [cartCount, setCartCount] = useState(0);
  const [checkoutStep, setCheckoutStep] = useState<'idle' | 'billing' | 'success'>('idle');

  // Spelling game data
  const spellingData = [
    { partial: "S _ A R", missingChar: "T", options: ["P", "T", "F", "Y"], full: "STAR", hint: "Floating twinkly cosmic lights!" },
    { partial: "H _ B I T", missingChar: "A", options: ["E", "U", "A", "O"], full: "HABIT", hint: "Good things you do daily!" },
    { partial: "K _ N D", missingChar: "I", options: ["O", "I", "U", "E"], full: "KIND", hint: "Helping friends with a big gentle smile." }
  ];

  // Story generator handler
  const handleGenStoryInteractive = (e: React.FormEvent) => {
    e.preventDefault();
    if (!childHeroName.trim()) {
      showToast("Please write down your child hero name first!", "error");
      return;
    }
    setIsCreatingStory(true);
    setAdventureCompleted(null);
    playClickFeedback();

    setTimeout(() => {
      setIsCreatingStory(false);
      setAdventureCompleted(`
📜 THE ADVENTURE OF HERO ${childHeroName.toUpperCase()} 🌟 

Once upon a time in the beautiful ${adventureTheme === 'Space Expedition' ? 'Galaxy of Star-Bloom 🪐' : adventureTheme === 'Dinosaur Explorer' ? 'Prehistoric Dinosaur Cretaceous Valley 🦕' : 'Enchanted Kingdom Learning Castle 🏰'}, there was a curious child named ${childHeroName} who was exactly ${childHeroAge} years old.

Today was a special day! ${childHeroName} discovered a glowing key that allowed them to fly alongside majestic ${adventureTheme === 'Space Expedition' ? 'Space Rockets 🚀' : adventureTheme === 'Dinosaur Explorer' ? 'friendly triceratops!' : 'magical pegasus helpers!'}.

Using helpful kind dialogue, ${childHeroName} saved a lost baby animal, sharing some fresh organic apples and saying, "Let me help you back home."

For this acts of absolute kindness, the magical universe painted a spectacular giant Rainbow 🌈 across the forest sky and awarded Hero ${childHeroName} the Golden Crown of Good Deeds!

And they slept peacefully, excited for future daily habits. 🏆
      `);
      playQuestSound();
      showToast("Personalized adventure story authored beautifully!", "success");
    }, 1800);
  };

  // Launch a localized quiz
  const handleSelectQuizCategoryInteractive = (catId: string) => {
    setSelectedQuizCategory(catId);
    setQuizQuestionIndex(0);
    setQuizAnswered(null);
    setQuizScore(0);
  };

  const handleAnswerQuiz = (optionIndex: number) => {
    setQuizAnswered(optionIndex);
    const questions = triviaQuestions[selectedQuizCategory || 'gk'] || triviaQuestions['math'];
    const currentQuestion = questions[quizQuestionIndex] || questions[0];
    if (optionIndex === currentQuestion.correct) {
      setQuizScore(prev => prev + 10);
      playQuestSound();
    } else {
      playClickFeedback();
    }
  };

  const handleNextQuestion = () => {
    setQuizAnswered(null);
    const questions = triviaQuestions[selectedQuizCategory || 'gk'] || triviaQuestions['math'];
    if (quizQuestionIndex + 1 < questions.length) {
      setQuizQuestionIndex(idx => idx + 1);
    } else {
      showToast(`🏆 Section cleared! Gained +${quizScore} GrowGood stars!`, "success");
      setSelectedQuizCategory(null);
    }
    playClickFeedback();
  };

  // Check off a deed
  const toggleDeed = (key: string) => {
    setDeedChecks(prev => {
      const next = { ...prev, [key]: !prev[key] };
      if (next[key]) {
        playQuestSound();
        showToast("Wonderful deed checked! Gained +10 stars! 🌟", "success");
      } else {
        playClickFeedback();
      }
      return next;
    });
  };

  // Sports loop countdown
  const startSportsCountdown = (exerciseName: string) => {
    if (timerRef.current) clearInterval(timerRef.current);
    playClickFeedback();
    setSportsActive(exerciseName);
    setSportsCountdown(10);
    
    timerRef.current = setInterval(() => {
      setSportsCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          timerRef.current = null;
          setSportsActive(null);
          playQuestSound();
          showToast(`🤸 Sweet job! Clear-out ${exerciseName} successfully! Gained +15 points!`, "success");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const selectSpellingChar = (char: string) => {
    if (spellChecked !== null) return;
    playClickFeedback();
    setSelectedSpellChar(char);
    const item = spellingData[spellingWordIndex];
    if (char === item.missingChar) {
      setSpellChecked(true);
      playQuestSound();
      showToast("Spectacular spelling choice! Correct! ✨", "success");
    } else {
      setSpellChecked(false);
      showToast("Let's try again! You can do it!", "error");
    }
  };

  const handleNextSpellingWord = () => {
    setSelectedSpellChar(null);
    setSpellChecked(null);
    setSpellingWordIndex(idx => (idx + 1) % spellingData.length);
    playClickFeedback();
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  return (
    <div id="growgood-v2-main-container" className="min-h-screen bg-slate-50 flex flex-col font-sans select-none overflow-x-hidden relative text-slate-800">
      
      {/* Injecting Parallax & Drifting Animations */}
      <style dangerouslySetInnerHTML={{ __html: liveAnimationsCss }} />

      {/* FIXED FLOATING LIVING BACKGROUND SKY LAYERS */}
      <div id="living-background" className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        
        {/* Layer 1: Sky Gradients dynamically styled as Morning, Afternoon, Evening, Night */}
        <div className={`absolute inset-0 transition-all duration-1000 ${
          timeOfDay === 'morning' ? 'sky-morning opacity-80' :
          timeOfDay === 'afternoon' ? 'sky-afternoon opacity-85' :
          timeOfDay === 'evening' ? 'sky-evening opacity-85' :
          'sky-night opacity-95'
        }`} />

        {/* Dynamic environmental sky features (visual only, light-weight, performance-optimized, floating elements) */}
        {timeOfDay === 'morning' && (
          <div className="absolute top-[8%] left-[12%] text-5xl opacity-80 animate-float-slow select-none">
            ☀️
          </div>
        )}
        {timeOfDay === 'afternoon' && (
          <div className="absolute top-[8%] right-[20%] text-5xl opacity-55 animate-sway select-none">
            🌈
          </div>
        )}
        {timeOfDay === 'evening' && (
          <div className="absolute top-[12%] left-[10%] text-5xl opacity-75 animate-float-slow select-none">
            🌅
          </div>
        )}
        {timeOfDay === 'night' && (
          <div className="absolute top-[8%] left-[12%] text-5xl opacity-85 animate-float-slow select-none">
            🌙
          </div>
        )}

        {/* Layer 2: Twinkling Space Stars */}
        <div className="absolute top-0 inset-x-0 h-[30vh]">
          <div className="absolute top-[8%] left-[10%] w-2 h-2 bg-yellow-100 rounded-full animate-twinkle" style={{ animationDelay: '0.2s' }} />
          <div className="absolute top-[20%] left-[45%] w-3 h-3 bg-teal-200 rounded-full animate-twinkle" style={{ animationDelay: '1.2s' }} />
          <div className="absolute top-[15%] right-[20%] w-1.5 h-1.5 bg-sky-200 rounded-full animate-twinkle" style={{ animationDelay: '2.5s' }} />
          <div className="absolute top-[28%] right-[8%] w-2.5 h-2.5 bg-yellow-250 rounded-full animate-twinkle" style={{ animationDelay: '0.5s' }} />
          
          {/* Fireflies under night / evening sky */}
          {(timeOfDay === 'night' || timeOfDay === 'evening') && (
            <>
              <div className="absolute top-[50vh] left-[25%] w-1.5 h-1.5 bg-lime-350 rounded-full animate-twinkle" style={{ animationDelay: '0.1s' }} />
              <div className="absolute top-[65vh] left-[65%] w-2 h-2 bg-lime-300 rounded-full animate-twinkle" style={{ animationDelay: '1.5s' }} />
              <div className="absolute top-[75vh] right-[15%] w-1.5 h-1.5 bg-yellow-200 rounded-full animate-twinkle" style={{ animationDelay: '0.7s' }} />
            </>
          )}
        </div>

        {/* Floating Rockets */}
        <div className="absolute top-[12%] left-[20%] text-4xl animate-rocket select-none opacity-50">
          🚀
        </div>

        {/* Floating elements inside sky */}
        <div className="absolute top-[25vh] left-[8%] text-3xl animate-float-slow opacity-25">🎈</div>
        <div className="absolute top-[40vh] right-[12%] text-2.5xl animate-balloon opacity-20">🎈</div>
        <div className="absolute top-[48vh] left-[40%] text-3xl animate-float-slower opacity-30">📖</div>

        {/* Slow Moving Clouds */}
        <div className="absolute inset-x-0 top-[20vh] h-[40vh] opacity-15 overflow-hidden">
          <div className="absolute top-2 text-6xl animate-drift-right-slow">☁️</div>
          <div className="absolute top-16 text-7xl animate-drift-left-slow">☁️</div>
          <div className="absolute top-32 text-5xl animate-drift-right-fast">☁️</div>
        </div>

        {/* Swaying Forest Zone at screen bottom */}
        <div className="absolute bottom-0 inset-x-0 h-[220px] bg-gradient-to-t from-white via-white/50 to-transparent">
          <div className="absolute bottom-2 left-[4%] text-[80px] opacity-25 animate-sway">🌳</div>
          <div className="absolute bottom-[2px] right-[4%] text-[95px] opacity-20 animate-sway" style={{ animationDelay: '1s' }}>🌳</div>
          
          {/* Butterflies flitting */}
          <div className="absolute bottom-16 left-[15%] text-2xl animate-butterfly opacity-40">🦋</div>
          <div className="absolute bottom-[110px] right-[25%] text-xl animate-butterfly opacity-30" style={{ animationDelay: '2.5s' }}>🦋</div>

          {/* Friendly animals ground sightings */}
          <div className="absolute bottom-2 left-[28%] text-3xl opacity-35">🐿️</div>
          <div className="absolute bottom-4 right-[42%] text-4.5xl opacity-30 animate-bounce" style={{ animationDuration: '4s' }}>🦁</div>
          <div className="absolute bottom-3 right-[15%] text-[40px] opacity-25 animate-bounce" style={{ animationDuration: '4.8s' }}>🦕</div>
        </div>

        {/* Floating islands & Castle */}
        <div className="absolute top-[65vh] left-[3%] text-4xl opacity-20 animate-float-slow">🏝️</div>
        <div className="absolute top-[72vh] right-[5%] text-5.5xl opacity-15 animate-float-slower">🏰</div>

      </div>

      {/* HEADER SECTION (EXACTLY AS DEFINED) */}
      <header id="growgood-v2-header" className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b-2 border-slate-100 px-4 md:px-8 py-3 flex items-center justify-between text-slate-800 shadow-sm">
        {/* Left: GrowGood Logo */}
        <div 
          onClick={() => handleActionClick(() => setActivePlayground(null))}
          id="header-logo-btn"
          className="flex items-center gap-2 cursor-pointer hover:opacity-90 transition-opacity"
        >
          <span className="text-3xl select-none">🪴</span>
          <div className="flex flex-col">
            <span className="text-lg font-black tracking-tight leading-none text-slate-800">
              Grow<span className="text-emerald-500">Good</span>
            </span>
            <span className="text-[9px] text-orange-500 font-black tracking-widest uppercase">
              V2 UNIVERSE
            </span>
          </div>
        </div>

        {/* Center: Rewards & Gifts Button */}
        <div 
          onClick={() => handleActionClick(() => setActiveModal('rewards_gifts'))}
          id="header-rewards-btn"
          className="flex items-center gap-2 bg-amber-50 hover:bg-amber-100 border-2 border-amber-200 rounded-full py-1.5 px-4 text-[11.5px] font-black text-amber-800 transition-all cursor-pointer shadow-sm hover:scale-103"
        >
          <Award className="w-4 h-4 text-amber-500" />
          <span className="hidden sm:inline">REWARDS & KINDNESS</span> GIFTS
        </div>

        {/* Right: Profile & Subscription Plan */}
        <div className="flex items-center gap-3 relative" id="header-right-zone">
          {/* Subscription plan badge */}
          <span 
            onClick={() => handleActionClick(() => {
              if (isGuest) {
                setUpgradePopupOpen(true);
              } else {
                setActiveModal('subscription_billing');
              }
            })}
            id="plan-status-badge"
            className={`text-[10px] uppercase font-black tracking-wider px-3 py-1 rounded-full border-2 cursor-pointer hover:scale-105 transition-all text-center ${
              isGuest 
                ? 'bg-slate-100 border-slate-300 text-slate-700' 
                : (userProfile?.subscriptionStatus === 'LEGEND' || userProfile?.subscriptionStatus === 'LEGEND LIFETIME' || userProfile?.subscriptionStatus === 'lifetime')
                  ? 'bg-amber-100 border-amber-400 text-amber-800'
                  : (userProfile?.subscriptionStatus === 'PREMIUM' || userProfile?.subscriptionStatus === 'premium')
                    ? 'bg-purple-100 border-purple-400 text-purple-800'
                    : (userProfile?.subscriptionStatus === 'EXPLORER' || userProfile?.subscriptionStatus === 'explorer')
                      ? 'bg-blue-100 border-blue-400 text-blue-800'
                      : 'bg-slate-100 border-slate-400 text-slate-700'
            }`}
          >
            {isGuest ? 'Guest Pass' : (
              (userProfile?.subscriptionStatus === 'LEGEND' || userProfile?.subscriptionStatus === 'LEGEND LIFETIME' || userProfile?.subscriptionStatus === 'lifetime') ? 'LEGEND' :
              (userProfile?.subscriptionStatus === 'PREMIUM' || userProfile?.subscriptionStatus === 'premium') ? 'PREMIUM' :
              (userProfile?.subscriptionStatus === 'EXPLORER' || userProfile?.subscriptionStatus === 'explorer') ? 'EXPLORER' : 'FREE'
            )}
          </span>

          {/* Profile Dropdown Toggle */}
          <button
            onClick={() => handleActionClick(() => setShowProfileMenu(!showProfileMenu))}
            id="profile-menu-toggle"
            className="flex items-center gap-1.5 bg-slate-50 hover:bg-slate-100 rounded-full p-1.5 pr-2.5 transition-all border border-slate-200 cursor-pointer"
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-emerald-400 to-indigo-500 border border-teal-250 flex items-center justify-center text-white text-[11px] font-black shadow-inner">
              {userInitials}
            </div>
            <ChevronDown className={`w-3.5 h-3.5 text-slate-600 transition-transform ${showProfileMenu ? 'rotate-180' : ''}`} />
          </button>

          {/* Profile Dropdown Menu */}
          <AnimatePresence>
            {showProfileMenu && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute right-0 top-12 w-62 bg-white border-2 border-slate-100 rounded-3xl shadow-xl py-3 z-50 text-left font-sans text-slate-700"
              >
                <div className="px-4 py-2 border-b border-slate-100 mb-1.5">
                  <p className="text-xs font-black text-slate-900 truncate">{userName}</p>
                  <p className="text-[10px] text-emerald-600 font-bold truncate mt-0.5">{userEmail}</p>
                </div>

                {(userProfile?.isAdmin || currentUser?.email === 'ashitv003@gmail.com') && (
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      setActivePlayground('admin_dashboard');
                    }}
                    id="menu-admin-portal-dropdown"
                    className="w-full px-4 py-2 text-xs text-amber-700 hover:bg-amber-50 font-black flex items-center gap-2.5 transition-colors border-b border-slate-105 pb-2 mb-1 cursor-pointer"
                  >
                    <Shield className="w-4 h-4 text-amber-500" />
                    <span>🛡️ Dojo Admin Portal</span>
                  </button>
                )}

                <button
                  onClick={() => handleMenuClick('parent_profile')}
                  className="w-full px-4 py-2 text-xs text-slate-700 hover:text-slate-900 hover:bg-slate-50 font-bold flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <User className="w-4 h-4 text-emerald-500" />
                  <span>My Profile</span>
                </button>

                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    setActivePlayground('children_system');
                    showToast("Loading Scholar Profiles Dashboard... 🎒", "info");
                  }}
                  className="w-full px-4 py-2 text-xs text-slate-700 hover:text-slate-900 hover:bg-slate-50 font-bold flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <Baby className="w-4 h-4 text-purple-500" />
                  <span>My Children</span>
                </button>

                <button
                  onClick={() => handleMenuClick('subscription_billing')}
                  className="w-full px-4 py-2 text-xs text-slate-700 hover:text-slate-900 hover:bg-slate-50 font-bold flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 text-indigo-500" />
                  <span>Subscription</span>
                </button>

                <button
                  onClick={() => handleMenuClick('subscription_billing')}
                  className="w-full px-4 py-2 text-xs text-slate-700 hover:text-slate-900 hover:bg-slate-50 font-bold flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <CreditCard className="w-4 h-4 text-blue-500" />
                  <span>Billing</span>
                </button>

                <button
                  onClick={() => handleMenuClick('parent_profile')}
                  className="w-full px-4 py-2 text-xs text-slate-700 hover:text-slate-900 hover:bg-slate-50 font-bold flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <Settings className="w-4 h-4 text-slate-550" />
                  <span>Settings</span>
                </button>

                <button
                  onClick={() => handleMenuClick('help_center')}
                  className="w-full px-4 py-2 text-xs text-slate-700 hover:text-slate-900 hover:bg-slate-50 font-bold flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <HelpCircle className="w-4 h-4 text-teal-550" />
                  <span>Help</span>
                </button>

                <div className="h-px bg-slate-100 my-1.5" />

                <button
                  onClick={() => { setShowProfileMenu(false); onLogout(); }}
                  className="w-full px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 font-bold flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4 text-rose-500" />
                  <span>Logout</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* CUSTOM STATUS TOAST NOTIFICATIONS */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className={`fixed bottom-6 right-6 z-50 px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 border text-xs font-black tracking-wide ${
              notification.type === 'success' 
                ? 'bg-emerald-950/90 border-emerald-500 text-emerald-350' 
                : notification.type === 'error'
                  ? 'bg-rose-950/90 border-rose-500 text-rose-350'
                  : 'bg-indigo-950/90 border-indigo-500 text-indigo-350'
            }`}
          >
            <span>{notification.type === 'success' ? '✨' : 'ℹ️'}</span>
            <span>{notification.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CORE EXPERIENCE AREA */}
      <main className="flex-grow relative z-10 w-full flex flex-col items-center justify-center p-4">
        
        {/* HOMEPAGE VIEW (activePlayground === null) */}
        {activePlayground === null && (
          <div className="w-full max-w-6xl mx-auto space-y-8 py-8 md:py-14 text-center">
            
            {/* Minimal Descriptive Subtitle and Sky Changer */}
            <div className="space-y-4 select-none">
              <div className="space-y-3 animate-float-slow">
                <span className="inline-block bg-emerald-50 text-emerald-700 font-extrabold uppercase text-[10px] tracking-widest px-4 py-1.5 rounded-full border-2 border-emerald-250 shadow-sm animate-bounce-slow">
                  ⭐ GrowGood Preschool Ecosystem 2.0
                </span>
                <p className="text-slate-700 text-sm font-black max-w-md mx-auto leading-relaxed">
                  Discover friendly school subjects, daily habits, and ethical dilemmas instantly.
                </p>
              </div>

              {/* ATMOSPHERE DIAL (Time-Based Atmosphere Swapper) */}
              <div className="flex items-center justify-center gap-2 max-w-xs sm:max-w-md mx-auto bg-white/95 backdrop-blur-md rounded-full p-1 border-2 border-slate-100 shadow-md">
                <button
                  onClick={() => { setTimeOfDay('morning'); showToast("🌅 Good Morning, Explorer! Warm sun beams are floating in the garden!", "info"); }}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-[10.5px] font-black tracking-wide transition-all cursor-pointer ${timeOfDay === 'morning' ? 'bg-amber-100 text-amber-800 border border-amber-350 shadow-sm scale-103' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'}`}
                >
                  ☀️ Morning
                </button>
                <button
                  onClick={() => { setTimeOfDay('afternoon'); showToast("🌈 Radiant Afternoon! Look! A dynamic rainbow appeared!", "info"); }}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-[10.5px] font-black tracking-wide transition-all cursor-pointer ${timeOfDay === 'afternoon' ? 'bg-sky-100 text-sky-850 border border-sky-300 shadow-sm scale-103' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'}`}
                >
                  🌈 Noon
                </button>
                <button
                  onClick={() => { setTimeOfDay('evening'); showToast("🌅 Beautiful Cozy Sunset! Fireflies are starting to dance around!", "info"); }}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-[10.5px] font-black tracking-wide transition-all cursor-pointer ${timeOfDay === 'evening' ? 'bg-rose-100 text-rose-800 border border-rose-300 shadow-sm scale-103' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'}`}
                >
                  🌅 Sunset
                </button>
                <button
                  onClick={() => { setTimeOfDay('night'); showToast("🌙 Magical Night! Countless constellations and stars are glowing!", "info"); }}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-[10.5px] font-black tracking-wide transition-all cursor-pointer ${timeOfDay === 'night' ? 'bg-indigo-100 text-indigo-800 border border-indigo-300 shadow-sm scale-103' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'}`}
                >
                  🌙 Night
                </button>
              </div>
            </div>

            {/* ONBOARDING & PREMIUM COMPANION REMINDER CARDS */}
            <div className="w-full max-w-4xl mx-auto space-y-4 px-1">
              {/* Complete Your Profile Card */}
              {(!isGuest && (!userProfile?.parentName || !userProfile?.parentCountry || !userProfile?.parentRelationship || childCount === 0) && !profileReminderDismissed) && (
                <div id="profile-reminder-card" className="rounded-3xl p-6 bg-gradient-to-r from-teal-50/75 to-emerald-50/75 border-2 border-emerald-250 text-left relative overflow-hidden shadow-sm animate-fade-in flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="space-y-3 flex-1">
                    <div className="flex items-center gap-2.5">
                      <span className="text-3xl">🎒</span>
                      <h4 className="text-base font-black text-slate-800">Complete Your Profile</h4>
                    </div>
                    <p className="text-[11.5px] text-slate-600 font-bold max-w-2xl leading-relaxed">
                      Create your Parent & Child Profile to unlock personalized learning, AI avatars, progress tracking and customized experiences.
                    </p>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 pt-1 max-w-lg">
                      <div className="flex items-center gap-1.5 text-[10px] font-black text-emerald-800 uppercase tracking-wide">
                        <span className="text-emerald-500 text-sm">✓</span> Personalized Avatar
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] font-black text-emerald-800 uppercase tracking-wide">
                        <span className="text-emerald-500 text-sm">✓</span> AI Story Videos
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] font-black text-emerald-800 uppercase tracking-wide">
                        <span className="text-emerald-500 text-sm">✓</span> Learning Progress
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] font-black text-emerald-800 uppercase tracking-wide">
                        <span className="text-emerald-500 text-sm">✓</span> Child Recommendations
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 self-end md:self-center">
                    <button
                      onClick={() => {
                        setShowOnboardingWizard(true);
                      }}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-black px-6 py-3 rounded-2xl text-[10px] uppercase tracking-wider cursor-pointer border-none transition-all shadow"
                    >
                      Create Profile
                    </button>
                    <button
                      onClick={() => setProfileReminderDismissed(true)}
                      className="bg-white border-2 border-slate-200 text-slate-600 hover:bg-slate-50 font-black px-5 py-2.5 rounded-2xl text-[10px] uppercase cursor-pointer transition-all"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              )}

              {/* Unlock Premium Adventure Card */}
              {(!isGuest && (!userProfile?.subscriptionStatus || userProfile.subscriptionStatus === 'FREE' || userProfile.subscriptionStatus === 'free') && !premiumReminderDismissed) && (
                <div id="premium-reminder-card" className="rounded-3xl p-6 bg-gradient-to-r from-purple-50/75 to-indigo-50/75 border-2 border-purple-200 text-left relative overflow-hidden shadow-sm animate-fade-in flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="space-y-3 flex-1">
                    <div className="flex items-center gap-2.5">
                      <span className="text-3xl">👑</span>
                      <h4 className="text-base font-black text-slate-800">Unlock Premium Adventure</h4>
                    </div>
                    <p className="text-[11.5px] text-slate-600 font-bold max-w-2xl leading-relaxed">
                      Upgrade to Premium to get access to advanced schools subject exercises, memory challenger plays and personalized video avatars!
                    </p>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 pt-1 max-w-lg">
                      <div className="flex items-center gap-1.5 text-[10px] font-black text-purple-800 uppercase tracking-wide">
                        <span className="text-purple-500 text-sm">✓</span> Personalized AI Avatar
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] font-black text-purple-800 uppercase tracking-wide">
                        <span className="text-purple-500 text-sm">✓</span> Premium Story Worlds
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] font-black text-purple-800 uppercase tracking-wide">
                        <span className="text-purple-500 text-sm">✓</span> Advanced Learning Experiences
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] font-black text-purple-800 uppercase tracking-wide">
                        <span className="text-purple-500 text-sm">✓</span> Exclusive Content
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 self-end md:self-center">
                    <button
                      onClick={() => {
                        setActiveModal('subscription_billing');
                      }}
                      className="bg-purple-600 hover:bg-purple-700 text-white font-black px-6 py-3 rounded-2xl text-[10px] uppercase tracking-wider cursor-pointer border-none transition-all shadow"
                    >
                      Upgrade Now
                    </button>
                    <button
                      onClick={() => handleActionClick(() => setUpgradePopupOpen(true))}
                      className="bg-white border-2 border-purple-200 text-purple-600 hover:bg-purple-50 font-black px-5 py-2.5 rounded-2xl text-[10px] uppercase cursor-pointer transition-all"
                    >
                      Learn More
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* THREE PRIMARY CARDS LAYOUT ONLY */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch w-full px-1 mt-8">
              
              {/* CARD 1: 📚 LEARN & GROW */}
              <div 
                onClick={() => handleActionClick(() => setActivePlayground('learn'))}
                id="homepage-card-learn"
                className="bg-white border-3 border-amber-300 hover:border-amber-400 rounded-[32px] p-6 shadow-md hover-card-premium cursor-pointer flex flex-col justify-between relative overflow-hidden group min-h-[220px]"
              >
                <div className="absolute -bottom-6 -right-6 text-8xl opacity-10 select-none pointer-events-none transition-transform group-hover:scale-110 duration-500">📚</div>
                
                <div className="space-y-4 text-left">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-400 to-emerald-400 flex items-center justify-center text-3xl animate-float-slow shadow-sm">
                    📚
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl font-black text-slate-800 group-hover:text-emerald-600 transition-colors font-fredoka">
                      Learn & Grow
                    </h3>
                    <p className="text-xs text-slate-600 font-semibold leading-relaxed">
                      Discover school subjects, habits checklists, and ethical dilemmas quiz adventures.
                    </p>
                  </div>
                </div>

                <div className="pt-6 text-left text-xs font-black text-emerald-600 flex items-center justify-between">
                  <span>START PLAYGROUND</span>
                  <div className="w-6 h-6 rounded-full bg-emerald-500/10 flex items-center justify-center group-hover:translate-x-1.5 transition-transform font-sans">
                    <ArrowRight className="w-4 h-4 text-emerald-600" />
                  </div>
                </div>
              </div>

              {/* CARD 2: 🏆 SPORTS & GAMES */}
              <div 
                onClick={() => handleActionClick(() => {
                  if (isGuest) {
                    setUpgradePopupOpen(true);
                  } else {
                    setActivePlayground('adventure');
                  }
                })}
                id="homepage-card-adventure"
                className="bg-white border-3 border-orange-300 hover:border-orange-400 rounded-[32px] p-6 shadow-md hover-card-premium cursor-pointer flex flex-col justify-between relative overflow-hidden group min-h-[220px]"
              >
                {/* Visual Premium Crowns Badge */}
                <div className="absolute top-4 right-4 bg-gradient-to-r from-orange-400 to-amber-400 text-white font-black text-[8px] tracking-wider px-3 py-1 rounded-full shadow-sm animate-pulse border border-orange-200">
                  👑 PREMIUM
                </div>

                <div className="space-y-4 text-left">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-orange-400 to-amber-300 flex items-center justify-center text-3xl animate-float-slow shadow-sm" style={{ animationDelay: '0.3s' }}>
                    🏆
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="text-xl font-black text-slate-800 group-hover:text-orange-600 transition-colors font-fredoka">
                      Sports & Games
                    </h3>
                    <p className="text-xs text-slate-600 font-semibold leading-relaxed">
                      Challenge kind minds with playable Chess, Memory Cards, Coloring Sheets, and Explorer Search expeditions!
                    </p>
                  </div>
                </div>

                <div className="pt-6 text-left text-xs font-black text-orange-600 flex items-center justify-between">
                  <span>ENTER ARENA</span>
                  <div className="w-6 h-6 rounded-full bg-orange-500/10 flex items-center justify-center group-hover:translate-x-1.5 transition-transform font-sans">
                    <ArrowRight className="w-4 h-4 text-orange-600" />
                  </div>
                </div>
              </div>

              {/* CARD 3: 🛍 CURATED STORE */}
              <div 
                onClick={() => handleActionClick(() => setActivePlayground('store'))}
                id="homepage-card-store"
                className="bg-white border-3 border-purple-300 hover:border-purple-400 rounded-[32px] p-6 shadow-md hover-card-premium cursor-pointer flex flex-col justify-between relative overflow-hidden group min-h-[220px]"
              >
                <div className="absolute -bottom-6 -right-6 text-8xl opacity-10 select-none pointer-events-none transition-transform group-hover:scale-110 duration-500">🛍️</div>

                <div className="space-y-4 text-left">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-400 to-pink-350 flex items-center justify-center text-3xl animate-float-slow shadow-sm" style={{ animationDelay: '0.6s' }}>
                    🛍️
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl font-black text-slate-800 group-hover:text-purple-600 transition-colors font-fredoka">
                      Curated Store
                    </h3>
                    <p className="text-xs text-slate-600 font-semibold leading-relaxed">
                      Shop compliant storybooks, organic kids garments, botanical sets, and toys instantly.
                    </p>
                  </div>
                </div>

                <div className="pt-6 text-left text-xs font-black text-purple-600 flex items-center justify-between">
                  <span>BROWSE SHOP</span>
                  <div className="w-6 h-6 rounded-full bg-purple-500/10 flex items-center justify-center group-hover:translate-x-1.5 transition-transform font-sans">
                    <ArrowRight className="w-4 h-4 text-purple-600" />
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* 🧒 MY CHILDREN & AI AVATAR VIDEOS ARCHITECTURE */}
        {activePlayground === 'children_system' && (
          <div className="w-full py-2 animate-fadeIn" id="children-system-wrapper">
            <ChildManagementSystem
              userProfile={userProfile}
              onUpdateProfile={onUpdateProfile}
              isPremium={userProfile?.isPremium || false}
              onOpenSubscribe={() => setActiveModal('subscription_billing')}
              onClose={() => setActivePlayground(null)}
              isGuest={isGuest}
            />
          </div>
        )}

        {/* 📚 INTERACTIVE PLAYGROUND: CARD 1 (LEARN & GROW PRESCHOOL PLAYGROUND) */}
        {activePlayground === 'learn' && (
          <div className="w-full py-2 animate-fadeIn" id="learn-grow-playground-wrapper">
            <LearnGrowPlayground 
              currentUser={currentUser} 
              userProfile={userProfile} 
              onBack={() => setActivePlayground(null)} 
              showToast={showToast} 
            />
          </div>
        )}

        {/* ⭐ ADMIN CENTRAL CONTROL PORTAL */}
        {activePlayground === 'admin_dashboard' && (
          <div className="w-full py-2 animate-fadeIn" id="admin-dashboard-wrapper">
            <AdminDashboard 
              onBack={() => setActivePlayground(null)}
              userProfile={userProfile}
              showToast={showToast}
            />
          </div>
        )}

        {/* 📚 OLD MOCK PLAYGROUND DE-ACTIVATED TO CLEAR SPACE */}
        {activePlayground === 'disabled_learn' && (
          <div 
            onClick={() => handleActionClick(() => {
              setSelectedQuizCategory(null);
              setActiveVideoLessonName(null);
              setActivePlayground(null);
            })}
            className="fixed inset-0 z-45 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-slate-900 border-3 border-indigo-500 rounded-3.5xl p-5 md:p-7 relative shadow-[0_0_50px_rgba(99,102,241,0.25)] text-slate-200 space-y-6 max-w-4xl w-full max-h-[85vh] overflow-y-auto scrollbar-thin text-center"
            >
              {/* Back to Home Button */}
              <button 
                onClick={() => handleActionClick(() => {
                  setSelectedQuizCategory(null);
                  setActiveVideoLessonName(null);
                  setActivePlayground(null);
                })} 
                className="absolute top-4 right-4 bg-slate-800 hover:bg-slate-700 p-2 rounded-full text-slate-300 hover:text-white transition-colors cursor-pointer border border-slate-700"
              >
                <X className="w-4 h-4" />
              </button>

              <div id="playground-learn-header" className="text-center space-y-2">
                <span className="text-5xl block animate-bounce">📚</span>
                <h3 className="text-2xl font-black text-white">Learn & Grow Preschool Playground</h3>
                <p className="text-xs text-slate-400 font-semibold max-w-lg mx-auto">
                  Watch beautiful voice-over video lessons and try interactive quiz trivia challenges to score stars!
                </p>
              </div>

              {/* Navigation Hierarchy Selector */}
              {activeVideoLessonName ? (
                /* MOCK INTEGRATED EDUCATION VIDEO PLAYER */
                <div className="bg-slate-950/80 rounded-3xl p-5 border-2 border-indigo-500/40 space-y-4 max-w-2xl mx-auto text-left relative">
                  
                  {/* Close button for video */}
                  <button 
                    onClick={() => handleActionClick(() => setActiveVideoLessonName(null))}
                    className="absolute top-4 right-4 bg-slate-800 hover:bg-slate-700 p-2 rounded-full text-slate-300 hover:text-white transition-colors cursor-pointer border border-slate-750"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  <div className="flex items-center gap-3 border-b border-indigo-500/20 pb-3">
                    <span className="text-3xl">{activeVideoLessonIcon}</span>
                    <div>
                      <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest font-mono">WATCHING VIDEO LESSON</h4>
                      <h3 className="text-sm font-black text-white leading-tight">{activeVideoLessonName}</h3>
                    </div>
                  </div>

                  {/* Visual screen viewport */}
                  <div className="aspect-video w-full rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950 flex flex-col justify-between p-4 border border-indigo-500/20 relative overflow-hidden">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.12)_0%,transparent_100%)] select-none pointer-events-none animate-pulse" />
                    
                    {/* Top status bar */}
                    <div className="flex items-center justify-between z-10 font-sans">
                      <span className="bg-red-500 text-white text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full select-none flex items-center gap-1">
                        <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
                        <span>PRESCHOOL PLAY ALIVE</span>
                      </span>
                      <span className="text-[10px] text-slate-400 font-bold font-mono">HD 1080p</span>
                    </div>

                    {/* Centered screen vector characters */}
                    <div className="text-center space-y-3 z-10 py-5 select-none">
                      <div className="text-6.5xl animate-bounce inline-block">
                        {activeVideoLessonIcon}
                      </div>
                      <p className="text-slate-400 text-[10.5px] font-black font-sans">
                        {videoPlaying ? '🌸 LESSON STREAMING LIVE... 🌸' : videoProgress >= 100 ? '✅ LESSON COMPLETE!' : '⏸ PLAYBACK PAUSED'}
                      </p>
                    </div>

                    {/* Bottom Subtitles segment */}
                    <div className="bg-slate-950/85 backdrop-blur border border-slate-800 rounded-xl p-3 z-10 transition-all font-sans text-center">
                      <p className="text-xs font-semibold text-slate-200">
                        {(() => {
                          const scripts = [
                            "📚 'Welcome, little explorer! Today we are learning how to assist colleagues and make everybody smile!'",
                            "🎒 'Let's keep our focus high! Every color pallet on the floor has a designated folder on the bookshelf!'",
                            "🌟 'Look! The magical butterfly is guiding Aarav to arrange elements neatly...'",
                            "🌈 'Splendid! Sharing and organizing items brings beautiful warm smiles to everyone!'"
                          ];
                          return scripts[videoStep] || scripts[0];
                        })()}
                      </p>
                    </div>
                  </div>

                  {/* Player Controls */}
                  <div className="flex flex-col gap-2 pt-1.5">
                    {/* Custom slider track */}
                    <div className="flex items-center gap-3">
                      <span className="text-[9.5px] text-slate-400 font-bold font-mono">{Math.floor(videoProgress * 0.1)}s</span>
                      <div className="w-full bg-slate-800 h-2 rounded-full cursor-pointer relative overflow-hidden group border border-slate-700">
                        <div 
                          className="bg-indigo-505 bg-indigo-500 h-full transition-all duration-300" 
                          style={{ width: `${videoProgress}%` }}
                        />
                      </div>
                      <span className="text-[9.5px] text-slate-400 font-bold font-mono">10s</span>
                    </div>

                    {/* Controls Row */}
                    <div className="flex items-center justify-between font-sans">
                      <div className="flex items-center gap-2">
                        {videoPlaying ? (
                          <button 
                            onClick={() => setVideoPlaying(false)}
                            className="bg-slate-800 hover:bg-slate-750 text-slate-200 font-extrabold text-[10.5px] py-1.5 px-3.5 rounded-xl border border-slate-700 cursor-pointer"
                          >
                            Pause ⏸
                          </button>
                        ) : (
                          <button 
                            disabled={videoProgress >= 100}
                            onClick={() => setVideoPlaying(true)}
                            className="bg-indigo-650 hover:bg-indigo-550 text-white font-black text-[10.5px] py-1.5 px-3.5 rounded-xl cursor-pointer disabled:opacity-50"
                          >
                            Play ▶
                          </button>
                        )}

                        <button 
                          onClick={() => {
                            setVideoProgress(0);
                            setVideoStep(0);
                            setVideoPlaying(true);
                          }}
                          className="bg-slate-800 hover:bg-slate-750 text-slate-400 hover:text-slate-200 p-2 rounded-xl transition-colors cursor-pointer border border-slate-750"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => {
                            setVideoProgress(100);
                            setVideoPlaying(false);
                            playQuestSound();
                            showToast(`🎉 Bravo! Video completed! Added +25 Stars to profile balance!`, "success");
                          }}
                          className="bg-slate-800 hover:bg-slate-755 text-slate-300 font-black text-[10px] py-1.5 px-3 rounded-xl border border-slate-750 cursor-pointer"
                        >
                          Skip to End
                        </button>
                        
                        <button
                          onClick={() => {
                            setActiveVideoLessonName(null);
                          }}
                          className="bg-indigo-950/50 border border-indigo-500/30 hover:bg-indigo-950 hover:border-indigo-400 text-indigo-300 font-black text-[10px] py-1.5 px-3 rounded-xl cursor-pointer"
                        >
                          Exit Player
                        </button>
                      </div>
                    </div>
                  </div>

                </div>
              ) : selectedQuizCategory ? (
                /* INTERACTIVE IN-APP TRIVIA SCENARIO */
                <div className="bg-slate-950/70 rounded-3xl p-6 border-2 border-indigo-500/30 space-y-5 max-w-2xl mx-auto">
                  
                  {/* Category back header */}
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-left">
                    <div className="flex items-center gap-2">
                      <span className="text-2.5xl">
                        {learnCategories.find(c => c.id === selectedQuizCategory)?.icon}
                      </span>
                      <h4 className="text-xs font-black text-white uppercase tracking-wider">
                        {learnCategories.find(c => c.id === selectedQuizCategory)?.name}
                      </h4>
                    </div>

                    <button 
                      onClick={() => handleActionClick(() => setSelectedQuizCategory(null))}
                      className="text-xs font-black text-indigo-400 hover:underline cursor-pointer bg-transparent border-none"
                    >
                      ← Back to menu
                    </button>
                  </div>

                  {/* Questions setup */}
                  {(() => {
                    const questions = triviaQuestions[selectedQuizCategory] || triviaQuestions['math'];
                    const currentQ = questions[quizQuestionIndex] || questions[0];
                    return (
                      <div className="space-y-5 text-left font-sans">
                        <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest font-mono">
                          QUESTION {quizQuestionIndex + 1} OF {questions.length}
                        </p>
                        <h4 className="text-sm md:text-md font-extrabold text-white leading-relaxed">
                          {currentQ.q}
                        </h4>

                        {/* Options */}
                        <div className="grid grid-cols-1 gap-2.5 font-sans">
                          {currentQ.options.map((option, oIdx) => {
                            const isSelected = quizAnswered === oIdx;
                            const isCorrect = oIdx === currentQ.correct;
                            return (
                              <button
                                key={oIdx}
                                disabled={quizAnswered !== null}
                                onClick={() => handleAnswerQuiz(oIdx)}
                                className={`w-full text-left p-3.5 rounded-xl text-xs font-bold transition-all border flex items-center justify-between cursor-pointer ${
                                  quizAnswered === null 
                                    ? 'bg-slate-850 hover:bg-slate-800 border-slate-750 text-white' 
                                    : isSelected 
                                      ? isCorrect 
                                        ? 'bg-emerald-950/50 border-emerald-500 text-emerald-300' 
                                        : 'bg-rose-950/50 border-rose-500 text-rose-300'
                                      : isCorrect 
                                        ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-300'
                                        : 'bg-slate-900 border-slate-800 text-slate-500 opacity-50'
                                }`}
                              >
                                <span>{option}</span>
                                {quizAnswered !== null && isCorrect && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
                              </button>
                            );
                          })}
                        </div>

                        {/* feedback validation */}
                        {quizAnswered !== null && (
                          <div className={`p-4 rounded-2xl relative border ${quizAnswered === currentQ.correct ? 'bg-emerald-950/50 border-emerald-500/50 text-emerald-300' : 'bg-rose-950/50 border-rose-500/50 text-rose-300'}`}>
                            <p className="text-xs font-semibold leading-relaxed">
                              {currentQ.feedback}
                            </p>
                            <button
                              onClick={handleNextQuestion}
                              className="mt-3.5 bg-indigo-500 hover:bg-indigo-650 text-white text-[10px] font-black py-2 px-5 rounded-lg uppercase tracking-wide cursor-pointer border-none"
                            >
                              {quizQuestionIndex + 1 < questions.length ? 'Next Question' : 'Complete Segment 🎓'}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              ) : (
                /* DIRECT COMPACT LESSONS LIST */
                <div className="space-y-5">
                  <div className="flex items-center justify-between pb-2.5 border-b border-slate-800">
                    <p className="text-xs font-black uppercase text-indigo-400 tracking-wider font-sans">
                      🎓 Available Interactive Lessons:
                    </p>
                    <span className="text-[10px] text-slate-400 font-bold bg-slate-800 py-1 px-2.5 border border-slate-700 rounded-full font-mono">
                      5 Lessons Active
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                    {[
                      { id: 'math', name: 'Leo\'s Space Fuel Arithmetic', icon: '🎒', category: 'math', desc: 'Help Space Explorer Leo count solar fuel cells to launch his rocket.', duration: '2 mins' },
                      { id: 'math-geometry', name: 'Explorer Shapes & Corners', icon: '📐', category: 'math', desc: 'Identify polygons and triangle corners with baby dinosaurs.', duration: '3 mins' },
                      { id: 'ethics', name: 'Compassion & Kindness Classmate', icon: '🕊️', category: 'ethics', desc: 'Help a friend pick up their dropped color palettes and make them smile.', duration: '4 mins' },
                      { id: 'habits', name: 'Twice-Daily Teeth Brushing Chores', icon: '⏰', category: 'habits', desc: 'Learn proper timing and cavity safety check rules with the friendly Lion.', duration: '2 mins' },
                      { id: 'spiritual', name: 'Blooming Lotus Flower Breathing', icon: '🧘', category: 'spiritual', desc: 'Take a sweet deep calming guided breath with the floating clouds.', duration: '3 mins' }
                    ].map((item, idx) => (
                      <div 
                        key={item.id}
                        className="bg-slate-850 hover:bg-slate-800 border-2 border-slate-755 hover:border-indigo-500 rounded-2.5xl p-4 flex flex-col justify-between gap-3 text-left transition-all hover:-translate-y-0.5 font-sans"
                      >
                        <div className="flex gap-3">
                          <span className="text-3xl p-2 bg-slate-900 border border-slate-800 rounded-xl h-fit shrink-0 select-none">{item.icon}</span>
                          <div className="space-y-1">
                            <h4 className="text-xs font-black text-white leading-snug">{item.name}</h4>
                            <p className="text-[10.5px] text-slate-405 text-slate-400 leading-normal">{item.desc}</p>
                            <div className="text-[9.5px] text-slate-500 font-extrabold flex items-center gap-1.5 pt-1 select-none">
                              <span>⏱ {item.duration}</span>
                              <span>•</span>
                              <span className="uppercase text-indigo-400 text-[8.5px] font-black">{item.category}</span>
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-1 font-sans">
                          <button
                            onClick={() => handleActionClick(() => handleSelectQuizCategoryInteractive(item.category))}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-black text-[10.5px] py-1.5 px-3 rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer shadow border-none"
                          >
                            <span>Play Quiz 🎓</span>
                          </button>
                          
                          <button
                            onClick={() => handleActionClick(() => {
                              handlePlayVideoLesson(item.name, item.icon, item.category);
                            })}
                            className="bg-slate-705 bg-slate-700 hover:bg-slate-650 text-slate-205 text-slate-200 font-extrabold text-[10.5px] py-1.5 px-3 rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer border-none"
                          >
                            <span>Watch video 🎬</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}

        {/* 🏆 INTERACTIVE PLAYGROUND: CARD 2 (SPORTS & GAMES PLAYGROUND) */}
        {activePlayground === 'adventure' && (
          <div className="w-full py-2 animate-fadeIn" id="sports-games-arena-playground-wrapper">
            <SportsGamesPlayground
              userProfile={userProfile}
              onBack={() => setActivePlayground(null)}
              showToast={showToast}
            />
          </div>
        )}

        {/* 🛍 INTERACTIVE PLAYGROUND: CARD 3 (CURATED STORE PLAYGROUND) */}
        {activePlayground === 'store' && (
          <div className="w-full py-2 animate-fadeIn" id="shop-marketplace-playground-wrapper">
            <ShopMarketplace 
              currentUser={currentUser} 
              userProfile={userProfile} 
              onBack={() => setActivePlayground(null)} 
              showToast={showToast} 
            />
          </div>
        )}

        {/* 🛍 OLD MOCK STORE DE-ACTIVATED TO CLEAR SPACE */}
        {activePlayground === 'disabled_store' && (
          <div className="w-full max-w-5xl mx-auto py-4 select-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="bg-slate-900/95 border-3 border-teal-500 rounded-3.5xl p-6.5 relative shadow-2xl text-slate-200 space-y-6"
            >
              {/* Back to Home Button */}
              <button 
                onClick={() => handleActionClick(() => {
                  setCheckoutStep('idle');
                  setActivePlayground(null);
                })} 
                className="absolute top-4 right-4 bg-slate-800 hover:bg-slate-700 p-2 rounded-full text-slate-300 hover:text-white transition-colors cursor-pointer border border-slate-700"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div className="flex items-center gap-3 text-left">
                  <span className="text-4xl">🛍️</span>
                  <div>
                    <h3 className="text-xl font-black text-white">GrowGood Curated Store</h3>
                    <p className="text-xs text-slate-400 font-bold">Kid clothing, sustainable origami kits, and custom development books.</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-start md:self-auto">
                  <button
                    onClick={() => handleActionClick(() => {
                      if (cartCount === 0) {
                        showToast("Shopping cart is empty right now, add store items first!", "error");
                      } else {
                        setCheckoutStep('billing');
                      }
                    })}
                    className="bg-teal-500/20 hover:bg-teal-500/30 border border-teal-500/50 text-teal-300 font-black px-4 py-2 rounded-full text-xs flex items-center gap-2 cursor-pointer transition-all"
                  >
                    <ShoppingBag className="w-4 h-4 text-teal-400" />
                    <span>View Cart Items ({cartCount})</span>
                  </button>
                </div>
              </div>

              {checkoutStep === 'idle' && (
                <>
                  {/* Search filter panels */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-950/60 p-4 rounded-2.5xl border border-slate-800">
                    {/* Search Field */}
                    <div className="relative rounded-xl border border-slate-750 bg-slate-900 px-3 py-1.5 flex items-center">
                      <Search className="h-4 w-4 text-slate-400 mr-2" />
                      <input
                        type="text"
                        value={storeSearch}
                        onChange={(e) => setStoreSearch(e.target.value)}
                        className="block w-full bg-transparent text-xs text-white outline-none"
                        placeholder="Search kits, toys..."
                      />
                    </div>

                    {/* Filter Category */}
                    <select
                      value={storeCategoryFilter}
                      onChange={(e) => setStoreCategoryFilter(e.target.value)}
                      className="block w-full px-3 py-2 text-xs border border-slate-750 rounded-xl bg-slate-900 outline-none text-slate-350 font-bold"
                    >
                      <option value="all">Any Category</option>
                      <option value="Toys">Educational Toys</option>
                      <option value="Books">Premium Books</option>
                      <option value="Clothing">Kid Clothing</option>
                      <option value="School Essentials">School Essentials</option>
                    </select>
                  </div>

                  {/* Inventory Products Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pb-2">
                    {filteredProducts.map((p, idx) => (
                      <div key={idx} className="bg-slate-850 border border-slate-800 rounded-2.5xl p-4 flex flex-col justify-between space-y-3 text-left hover:border-slate-700 transition-colors">
                        <div className="space-y-3">
                          <div className="h-28 bg-slate-900 border border-slate-750 rounded-xl flex items-center justify-center text-4xl shadow-inner relative">
                            <span>{p.img}</span>
                            <span className="absolute bottom-2 right-2 text-[8.5px] font-mono uppercase bg-slate-950 font-black tracking-widest px-1.5 rounded-full text-amber-400">
                              Age {p.age}
                            </span>
                          </div>

                          <div className="space-y-1">
                            <span className="text-[9px] font-black uppercase text-teal-450 bg-teal-500/10 px-1.5 rounded border border-teal-500/20">
                              {p.category}
                            </span>
                            <h4 className="text-xs font-black text-white tracking-tight leading-tight">{p.name}</h4>
                            <p className="text-[10px] text-slate-400 leading-normal font-semibold font-sans">{p.desc}</p>
                          </div>
                        </div>

                        <div className="pt-2 flex items-center justify-between border-t border-slate-800 gap-2">
                          <div className="flex flex-col">
                            <span className="text-[8px] text-slate-450 font-bold uppercase tracking-wider">Price</span>
                            <span className="text-xs font-black text-white">INR {p.price}</span>
                          </div>
                          
                          <button
                            onClick={() => handleActionClick(() => {
                              setCartCount(prev => prev + 1);
                              showToast(`🛒 Added ${p.name} safely to checkout basket!`, "success");
                            })}
                            className="bg-teal-500 hover:bg-teal-600 text-slate-950 font-black text-[10px] py-1.5 px-3.5 rounded-lg uppercase shadow pointer-events-auto cursor-pointer"
                          >
                            Add To Basket
                          </button>
                        </div>
                      </div>
                    ))}

                    {filteredProducts.length === 0 && (
                      <div className="col-span-full py-12 text-center text-slate-500 space-y-2">
                        <span className="text-4xl block">🔍</span>
                        <p className="text-xs font-bold font-sans">No items found matching your filter selection. Type another query!</p>
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* TRANSACTIONS BILLING GATE */}
              {checkoutStep === 'billing' && (
                <div className="max-w-xl mx-auto space-y-6 pt-3 text-left">
                  <div className="text-center space-y-1">
                    <span className="text-4xl inline-block">💳</span>
                    <h4 className="text-lg font-black text-white font-sans">Family Security Checkouts Gate</h4>
                    <p className="text-xs text-slate-400 font-semibold">SSL transaction validations. Supports both UPI domestic pathways and global Stripe APIs.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* India domestic UPI */}
                    <div className="bg-slate-950/70 p-4 rounded-2.5xl border border-slate-800 space-y-3">
                      <h4 className="text-[10.5px] font-black text-white uppercase tracking-wider pb-1 border-b border-slate-800">
                        🇮🇳 INDIA SYSTEM CHANNELS (UPI)
                      </h4>
                      <ul className="grid grid-cols-2 gap-2 text-[10px] font-black text-slate-350 text-center">
                        <li className="bg-slate-900 border border-slate-850 p-2 rounded-xl">Razorpay API</li>
                        <li className="bg-slate-900 border border-slate-850 p-2 rounded-xl">Google Pay</li>
                        <li className="bg-slate-900 border border-slate-850 p-2 rounded-xl">PhonePe Checkout</li>
                        <li className="bg-slate-900 border border-slate-850 p-2 rounded-xl">Paytm Wallet</li>
                      </ul>
                    </div>

                    {/* Global Stripe */}
                    <div className="bg-slate-950/70 p-4 rounded-2.5xl border border-slate-800 space-y-3">
                      <h4 className="text-[10.5px] font-black text-white uppercase tracking-wider pb-1 border-b border-slate-800">
                        🌐 GLOBAL STRIPE GATEWAY
                      </h4>
                      <ul className="grid grid-cols-2 gap-2 text-[10px] font-black text-slate-350 text-center">
                        <li className="bg-slate-900 border border-slate-850 p-2 rounded-xl">Credit Card</li>
                        <li className="bg-slate-900 border border-slate-850 p-2 rounded-xl">Mastercard / Visa</li>
                        <li className="bg-slate-900 border border-slate-850 p-2 rounded-xl">American Express</li>
                        <li className="bg-slate-900 border border-slate-850 p-2 rounded-xl">Apple Pay</li>
                      </ul>
                    </div>
                  </div>

                  <div className="p-4 bg-teal-500/10 rounded-2.5xl border border-teal-500/20 text-center text-teal-300">
                    <p className="text-xs font-bold leading-normal">
                      Your checkout cart has <strong>{cartCount} items</strong>. Security validations prepared securely!
                    </p>
                  </div>

                  {/* Submit / back */}
                  <div className="flex gap-3 justify-center">
                    <button
                      onClick={() => handleActionClick(() => setCheckoutStep('idle'))}
                      className="bg-slate-800 hover:bg-slate-750 text-slate-300 text-xs font-extrabold px-5 py-3 rounded-xl cursor-pointer"
                    >
                      ← Back to store
                    </button>

                    <button
                      onClick={() => handleActionClick(() => {
                        setCartCount(0);
                        setCheckoutStep('success');
                        playQuestSound();
                      })}
                      className="bg-teal-500 hover:bg-teal-600 text-slate-950 text-xs font-black px-8 py-3 rounded-xl uppercase tracking-wider shadow cursor-pointer"
                    >
                      Instant Pay Verify 🚀
                    </button>
                  </div>
                </div>
              )}

              {checkoutStep === 'success' && (
                <div className="max-w-md mx-auto py-8 text-center space-y-4">
                  <div className="w-16 h-16 bg-emerald-550/20 text-emerald-400 border border-emerald-500/35 rounded-full flex items-center justify-center text-4xl mx-auto shadow-inner select-none">
                    ✓
                  </div>
                  <h4 className="text-xl font-black text-white">Purchase Correctly Simulated!</h4>
                  <p className="text-xs text-slate-400 font-semibold leading-relaxed font-sans">
                    Razorpay domestic order APIs and Stripe security verified successfully! Your children play kits has been dispatched to your profile inventories.
                  </p>
                  <button
                    onClick={() => handleActionClick(() => setCheckoutStep('idle'))}
                    className="bg-teal-500 hover:bg-teal-600 text-slate-950 font-black py-2.5 px-6 rounded-xl text-xs uppercase cursor-pointer"
                  >
                    Finish Shopping
                  </button>
                </div>
              )}

            </motion.div>
          </div>
        )}

      </main>

      {/* REWARDS & GIFTS VAULT SUB-ZONE MODAL */}
      <AnimatePresence>
        {activeModal === 'rewards_gifts' && (
          <RewardsWorldV2 
            userProfile={userProfile}
            onUpdateProfile={onUpdateProfile}
            currentUser={currentUser}
            isGuest={isGuest}
            onClose={() => handleActionClick(() => setActiveModal(null))}
            showToast={showToast}
          />
        )}
      </AnimatePresence>

      {/* PLAN PRICING SELECTION MODAL */}
      <AnimatePresence>
        {activeModal === 'plan_pricing' && (
          <div 
            onClick={() => handleActionClick(() => setActiveModal(null))}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-slate-900 border-4 border-teal-500 rounded-3.5xl p-6.5 max-w-2xl w-full relative shadow-3xl text-center space-y-5 text-white"
            >
              {/* Close Button */}
              <button 
                onClick={() => handleActionClick(() => setActiveModal(null))} 
                className="absolute top-4 right-4 bg-slate-800 hover:bg-slate-700 p-2 rounded-full text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="text-center space-y-1">
                <span className="text-4xl block">👑</span>
                <h3 className="text-xl font-black text-white">Choose Family Adventure Plans</h3>
                <p className="text-xs text-slate-400 font-semibold">Cancel or upgrade anytime with fully encrypted checkout gates.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                {/* Free Plan */}
                <div className="bg-slate-950/75 border border-slate-800 p-4 rounded-2.5xl flex flex-col justify-between text-left space-y-3">
                  <div className="space-y-1">
                    <h4 className="font-black text-white text-xs uppercase tracking-wide">Free Basic</h4>
                    <p className="text-[10px] text-slate-400 font-semibold leading-normal">Interactive quizzes and fundamental preschool lessons access.</p>
                  </div>
                  <div>
                    <span className="block text-md font-sans font-black text-slate-300">INR 0</span>
                    <span className="block text-[8px] uppercase tracking-wider font-black text-slate-500 mt-1">Current License</span>
                  </div>
                </div>

                {/* Premium Package */}
                <div className="bg-purple-950/25 border-2 border-purple-500 p-4 rounded-2.5xl flex flex-col justify-between text-left space-y-3 relative">
                  <p className="absolute -top-2.5 right-3 bg-purple-500 text-white text-[7px] font-black uppercase px-2 py-0.5 rounded-full">POPULAR</p>
                  <div className="space-y-1">
                    <h4 className="font-black text-white text-xs uppercase tracking-wide">Premium Family Accel</h4>
                    <p className="text-[10px] text-slate-400 font-semibold leading-normal">Unlimited AI storybooks, custom deed tasks checklists, spelling games and coordination workouts.</p>
                  </div>
                  <div>
                    <span className="block text-md font-sans font-black text-white">INR 299 / Month</span>
                    <button
                      onClick={() => handleActionClick(() => {
                        setIsGuest(false);
                        setActiveModal(null);
                        playQuestSound();
                        showToast("Premium family access simulated successfully! You are now a Premium Member! 👑", "success");
                      })}
                      className="w-full mt-2 bg-purple-500 hover:bg-purple-600 text-white font-black text-[9.5px] py-1.5 rounded-xl uppercase tracking-wider cursor-pointer border-none"
                    >
                      Authenticate Upgrade 🚀
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* PARENTAL PROFILE MODAL */}
      <AnimatePresence>
        {activeModal === 'parent_profile' && (
          <div 
            onClick={() => handleActionClick(() => setActiveModal(null))}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white border-4 border-slate-100 p-6 rounded-3xl max-w-4xl w-full relative shadow-3xl text-left max-h-[90vh] overflow-y-auto"
            >
              <button 
                onClick={() => handleActionClick(() => setActiveModal(null))} 
                className="absolute top-4 right-4 bg-slate-100 hover:bg-slate-200 p-2 rounded-full text-slate-500 hover:text-slate-850 transition-colors cursor-pointer z-50"
              >
                <X className="w-4 h-4" />
              </button>

              <ParentDashboard 
                userProfile={userProfile}
                parentSettings={userProfile?.parentSettings || {
                  screenTimeLimitMinutes: 60,
                  soundEnabled: true,
                  narratorVoice: 'friendly-owl',
                  pinCode: '1234',
                  dailyLessonsGoal: 2,
                  dailyXpGoal: 100
                }}
                onUpdateSettings={(newSettings) => {
                  if (onUpdateProfile) {
                    onUpdateProfile({
                      ...userProfile,
                      parentSettings: newSettings
                    });
                    showToast("Parent settings updated successfully! ⏳", "success");
                  }
                }}
                onToggleSubscription={() => {
                  if (onUpdateProfile) {
                    const nextPremium = !userProfile?.isPremium;
                    onUpdateProfile({
                      ...userProfile,
                      isPremium: nextPremium
                    });
                    showToast(nextPremium ? "Premium status activated! 👑" : "Premium billing status trial reset.", "success");
                  }
                }}
                onUpdateProfile={(updated) => {
                  if (onUpdateProfile) {
                    onUpdateProfile(updated);
                  }
                }}
                onLogout={() => {
                  setActiveModal(null);
                  if (onLogout) {
                    onLogout();
                  }
                }}
                onNavigateToTab={(tab) => {
                  setActiveModal(null);
                  if (tab === 'upgrade') {
                    setActiveModal('plan_pricing');
                  }
                }}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CHILD PROFILE MODAL BYPASSED AND FULL SCREEN ENABLED */}
      <AnimatePresence>
        {activeModal === 'child_profiles_retired_disabled' && (() => {
          const childrenList = userProfile?.children || [
            {
              id: 'default-explorer',
              name: userProfile?.name || 'Little Explorer',
              age: userProfile?.age || 6,
              avatar: userProfile?.avatar || {
                skinColor: '#FFD1A9',
                hairStyle: 'cute-curls',
                hairColor: '#4A3728',
                eyesStyle: 'sparkle-stars',
                shirtStyle: 'dino-green',
                shirtColor: '#4ECDC4',
                accessory: 'crown'
              },
              points: userProfile?.points || 100,
              level: userProfile?.level || 1,
              completedLessons: userProfile?.completedLessons || {}
            }
          ];
          const activeChildId = userProfile?.activeChildId || 'default-explorer';

          const handleSwitchChild = (childId: string) => {
            const syncedKids = childrenList.map((c: any) => {
              if (c.id === activeChildId) {
                return {
                  ...c,
                  name: userProfile.name,
                  age: userProfile.age,
                  avatar: userProfile.avatar,
                  points: userProfile.points || 0,
                  level: userProfile.level || 1,
                  completedLessons: userProfile.completedLessons || {}
                };
              }
              return c;
            });

            const targetChild = syncedKids.find((c: any) => c.id === childId);
            if (targetChild) {
              if (onUpdateProfile) {
                onUpdateProfile({
                  ...userProfile,
                  name: targetChild.name,
                  age: targetChild.age,
                  avatar: targetChild.avatar,
                  points: targetChild.points || 0,
                  level: targetChild.level || 1,
                  completedLessons: targetChild.completedLessons || {},
                  activeChildId: childId,
                  children: syncedKids
                });
                showToast(`Switched active profile to ${targetChild.name}! 👦`, "success");
                setActiveModal(null);
              }
            }
          };

          const handleSaveChild = (e: React.FormEvent) => {
            e.preventDefault();
            if (!childFormName.trim()) {
              showToast("Please enter a valid child name.", "error");
              return;
            }

            let updatedKids = [...childrenList];
            if (editingChildId) {
              updatedKids = updatedKids.map((c: any) => {
                if (c.id === editingChildId) {
                  return {
                    ...c,
                    name: childFormName,
                    age: childFormAge
                  };
                }
                return c;
              });

              const isEditingActive = (editingChildId === activeChildId);
              if (onUpdateProfile) {
                onUpdateProfile({
                  ...userProfile,
                  name: isEditingActive ? childFormName : userProfile.name,
                  age: isEditingActive ? childFormAge : userProfile.age,
                  children: updatedKids
                });
                showToast("Child profile updated successfully! ✏️", "success");
              }
            } else {
              const newId = 'child-' + Math.random().toString(36).substr(2, 9);
              const newChild = {
                id: newId,
                name: childFormName,
                age: childFormAge,
                avatar: {
                  skinColor: '#FFD1A9',
                  hairStyle: 'cute-curls',
                  hairColor: '#4A3728',
                  eyesStyle: 'sparkle-stars',
                  shirtStyle: 'dino-green',
                  shirtColor: '#4ECDC4',
                  accessory: 'none'
                },
                points: 0,
                level: 1,
                completedLessons: {}
              };
              updatedKids.push(newChild);

              if (onUpdateProfile) {
                onUpdateProfile({
                  ...userProfile,
                  children: updatedKids
                });
                showToast(`Added new child profile: ${childFormName}! 🎒`, "success");
              }
            }

            setIsAddingChild(false);
            setEditingChildId(null);
            setChildFormName('');
            setChildFormAge(6);
          };

          const handleDeleteChild = (childId: string) => {
            if (childrenList.length <= 1) {
              showToast("You must maintain at least one child profile.", "error");
              return;
            }
            if (childId === activeChildId) {
              showToast("Cannot delete the active child profile.", "error");
              return;
            }
            const updatedKids = childrenList.filter((c: any) => c.id !== childId);
            if (onUpdateProfile) {
              onUpdateProfile({
                ...userProfile,
                children: updatedKids
              });
              showToast("Child profile deleted successfully.", "info");
            }
          };

          return (
            <div 
              onClick={() => handleActionClick(() => setActiveModal(null))}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md overflow-y-auto"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white border-4 border-slate-100 p-6 rounded-3xl max-w-lg w-full relative text-left space-y-4 text-slate-800"
              >
                <button 
                  onClick={() => handleActionClick(() => setActiveModal(null))} 
                  className="absolute top-4 right-4 bg-slate-100 hover:bg-slate-200 p-2 rounded-full text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-3 border-b pb-3 border-slate-100">
                  <span className="text-3xl">👦</span>
                  <div>
                    <h4 className="text-sm font-black text-slate-850 uppercase tracking-wider">Family Child Profiles</h4>
                    <p className="text-[10px] text-slate-450 font-semibold mt-0.5">Manage separate learning progression states.</p>
                  </div>
                </div>

                {!isAddingChild && !editingChildId ? (
                  <div className="space-y-4">
                    <div className="space-y-3.5">
                      {childrenList.map((child: any) => {
                        const isActive = child.id === activeChildId;
                        return (
                          <div 
                            key={child.id}
                            className={`p-4 rounded-2xl border-2 flex items-center justify-between gap-3 transition-all ${
                              isActive ? 'bg-indigo-50/40 border-indigo-250 ring-2 ring-indigo-50' : 'bg-white border-slate-100 hover:border-slate-200'
                            }`}
                          >
                            <div>
                              <div className="flex items-center gap-1.5">
                                <h5 className="text-xs font-black text-slate-800">{child.name}</h5>
                                <span className="bg-slate-100 text-slate-500 text-[8px] font-black uppercase px-2 py-0.5 rounded-md">Age {child.age}</span>
                                {isActive && <span className="bg-teal-500 text-white text-[8px] font-black uppercase px-1.5 py-0.5 rounded">Active</span>}
                              </div>
                              <p className="text-[10px] font-bold text-slate-450 mt-1">Level {child.level || 1} • {child.points || 0} XP Points</p>
                            </div>

                            <div className="flex items-center gap-2">
                              {!isActive && (
                                <button
                                  type="button"
                                  onClick={() => handleSwitchChild(child.id)}
                                  className="py-1 px-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[9px] font-black uppercase cursor-pointer"
                                >
                                  Switch
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingChildId(child.id);
                                  setChildFormName(child.name);
                                  setChildFormAge(child.age);
                                }}
                                className="p-1.5 text-slate-400 hover:text-slate-600 rounded cursor-pointer animate-none bg-transparent hover:bg-slate-100 h-8 w-8 flex items-center justify-center border-none"
                                title="Edit child information"
                              >
                                ✏️
                              </button>
                              {childrenList.length > 1 && !isActive && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteChild(child.id)}
                                  className="p-1.5 text-rose-400 hover:text-rose-600 rounded cursor-pointer animate-none bg-transparent hover:bg-rose-100 h-8 w-8 flex items-center justify-center border-none"
                                  title="Delete profile"
                                >
                                  🗑️
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setIsAddingChild(true);
                        setChildFormName('');
                        setChildFormAge(6);
                      }}
                      className="w-full py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-black uppercase cursor-pointer"
                    >
                      + Add New Child Profile
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSaveChild} className="space-y-4">
                    <h5 className="text-xs font-black text-slate-800">
                      {editingChildId ? '✏️ Edit Child Profile Details' : '🎒 Register New Child Scholar'}
                    </h5>

                    <div className="space-y-3.5">
                      <div className="space-y-1">
                        <label className="text-[10px] font-black uppercase tracking-wider text-slate-450 block">Child's Name</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Liam, Sophia"
                          value={childFormName}
                          onChange={(e) => setChildFormName(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 py-2 px-3 rounded-xl text-xs font-bold text-slate-850 focus:bg-white focus:border-indigo-455 focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1 block">
                        <label className="text-[10px] font-black uppercase tracking-wider text-slate-450 block">Child's Age: {childFormAge} Years Old</label>
                        <input
                          type="range"
                          min={2}
                          max={10}
                          step={1}
                          value={childFormAge}
                          onChange={(e) => setChildFormAge(parseInt(e.target.value, 10))}
                          className="w-full bg-slate-200 h-2 rounded-lg appearance-none cursor-pointer accent-indigo-650 mt-1"
                        />
                        <div className="flex justify-between text-[8px] text-slate-400">
                          <span>🧸 Toddler (Age 2-3)</span>
                          <span>🎨 Preschool (Age 3-6)</span>
                          <span>🚀 Junior School (Age 6-10)</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2.5 pt-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setIsAddingChild(false);
                          setEditingChildId(null);
                        }}
                        className="flex-1 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-black uppercase cursor-pointer border-none"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="flex-1 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase cursor-pointer border-none"
                      >
                        Save Kid
                      </button>
                    </div>
                  </form>
                )}

                <p className="text-[9.5px] text-slate-400 text-center font-semibold pt-1">
                  💡 GrowGood safely synchronises children accounts under parental gates.
                </p>
              </motion.div>
            </div>
          );
        })()}
      </AnimatePresence>

      {/* HELP CENTER MODAL */}
      <AnimatePresence>
        {activeModal === 'help_center' && (
          <div 
            onClick={() => handleActionClick(() => setActiveModal(null))}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white border-4 border-slate-100 p-6 rounded-3xl max-w-4xl w-full relative shadow-3xl text-left max-h-[90vh] overflow-y-auto text-slate-800"
            >
              <button 
                onClick={() => handleActionClick(() => setActiveModal(null))} 
                className="absolute top-4 right-4 bg-slate-100 hover:bg-slate-200 p-2 rounded-full text-slate-500 hover:text-slate-800 transition-colors cursor-pointer z-50"
              >
                <X className="w-4 h-4" />
              </button>

              <HelpCenter />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* SUBSCRIPTION & BILLING MODAL */}
      <AnimatePresence>
        {activeModal === 'subscription_billing' && (
          <div 
            onClick={() => handleActionClick(() => setActiveModal(null))}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white border-4 border-slate-100 p-6 rounded-3xl max-w-4xl w-full relative shadow-3xl text-left max-h-[90vh] overflow-y-auto text-slate-800"
            >
              <button 
                onClick={() => handleActionClick(() => setActiveModal(null))} 
                className="absolute top-4 right-4 bg-slate-100 hover:bg-slate-200 p-2 rounded-full text-slate-500 hover:text-slate-800 transition-colors cursor-pointer z-50"
              >
                <X className="w-4 h-4" />
              </button>

              <SubscriptionMgmt 
                userProfile={userProfile}
                onUpdateProfile={async (updated) => {
                  if (onUpdateProfile) {
                    await onUpdateProfile(updated);
                  }
                }}
                onNavigateToTab={(tab) => {
                  setActiveModal(null);
                  if (tab === 'parent') {
                    setActiveModal('parent_profile');
                  }
                }}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* FREE USER UPGRADE POPUP */}
      <AnimatePresence>
        {upgradePopupOpen && !(userProfile?.isPremium || userProfile?.subscriptionStatus === 'PREMIUM' || userProfile?.subscriptionStatus === 'premium') && (
          <div 
            onClick={() => handleActionClick(() => setUpgradePopupOpen(false))}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-slate-900 border-4 border-purple-500 rounded-3.5xl p-6.5 max-w-sm w-full relative shadow-3xl text-center space-y-5 text-white animate-fade-in"
            >
              <button 
                onClick={() => handleActionClick(() => setUpgradePopupOpen(false))} 
                className="absolute top-4 right-4 bg-slate-800 hover:bg-slate-700 p-2 rounded-full text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <span className="text-5xl block animate-bounce">👑</span>
              <h3 className="text-xl md:text-2xl font-black text-white">Unlock Full GrowGood Experience</h3>
              <p className="text-xs text-slate-400 leading-relaxed font-semibold">
                Gain instant access to all advanced child tools, custom interactive playgrounds, and exclusive features by upgrading.
              </p>

              <div id="subscription-features-list" className="space-y-2 pt-2 text-xs font-semibold text-purple-200 text-left bg-purple-500/10 p-4 border border-purple-500/25 rounded-2xl">
                <p>✓ Personalized Avatar Videos</p>
                <p>✓ Premium Adventures</p>
                <p>✓ Advanced Parent Insights</p>
                <p>✓ Exclusive Rewards</p>
              </div>

              <div className="space-y-2.5 pt-2">
                <button
                  id="upgrade-now-popup"
                  onClick={() => handleActionClick(() => {
                    setUpgradePopupOpen(false);
                    setActiveModal('subscription_billing');
                  })}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white font-black py-3.5 rounded-xl text-xs uppercase tracking-wider shadow cursor-pointer border-none"
                >
                  Upgrade Now
                </button>

                <button
                  id="continue-free-popup"
                  onClick={() => handleActionClick(() => {
                    setUpgradePopupOpen(false);
                  })}
                  className="w-full bg-slate-800 hover:bg-slate-750 text-slate-300 font-extrabold py-3 rounded-xl text-xs uppercase cursor-pointer border-none"
                >
                  Continue Free
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {showOnboardingWizard && currentUser && (
        <OnboardingWizardPopup
          userId={currentUser?.uid || ''}
          userProfile={userProfile}
          onUpdateProfile={async (updated) => {
            if (onUpdateProfile) {
              await onUpdateProfile(updated);
            }
          }}
          onClose={() => setShowOnboardingWizard(false)}
        />
      )}

    </div>
  );
}
