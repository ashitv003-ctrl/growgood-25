import React, { useState, useEffect } from 'react';
import { 
  Sparkles, ShieldCheck, Heart, Star, Compass, Play, 
  ArrowRight, Search, Trophy, Check, ShoppingBag, 
  Smile, ShieldAlert, Award, HelpingHand, Eye, Lock,
  BookOpen, HeartHandshake, HelpCircle, Gamepad2, ShoppingCart, 
  CheckCircle2, Plus, MessageSquare, Mail, User, BookMarked, Code,
  CreditCard, Globe, Calendar, Flame, Activity, ChevronRight, Coins,
  LogOut, Settings, ClipboardList, RotateCcw, Info, CheckSquare, Sparkle, RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Interfaces
interface ProductItem {
  id: string;
  name: string;
  category: 'Educational Toys' | 'Books' | 'Clothing' | 'School Essentials' | 'Sports Equipment' | 'Arts & Crafts';
  price: number;
  rating: number;
  image: string;
  description: string;
  tag: string;
  minAge: number;
  maxAge: number;
  interests: string[];
}

interface LandingPageProps {
  onStartFree: () => void;
  onExploreAdventures: () => void;
  onNavigateToTab: (tab: 'library' | 'story' | 'adventures' | 'tutor' | 'rewards' | 'avatar' | 'parent' | 'upgrade' | 'videos' | 'help' | 'profile' | 'landing') => void;
  isPremium: boolean;
}

export default function LandingPage({
  onStartFree,
  onExploreAdventures,
  onNavigateToTab,
  isPremium: initialPremium
}: LandingPageProps) {
  // Navigation & View Flow State
  const [activeSubView, setActiveSubView] = useState<'dashboard' | 'learn_details' | 'adventure_details' | 'store_details' | 'rewards_details' | 'subscription' | 'profile_details'>('dashboard');
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [upgradePopupOpen, setUpgradePopupOpen] = useState(false);
  
  // Custom Dynamic Premium Override
  const [isPremiumUser, setIsPremiumUser] = useState(initialPremium);
  useEffect(() => {
    setIsPremiumUser(initialPremium);
  }, [initialPremium]);

  // Selected subcategories
  const [selectedLearnCategory, setSelectedLearnCategory] = useState<string | null>(null);
  const [selectedAdventureItem, setSelectedAdventureItem] = useState<string | null>(null);
  const [activeProfileTab, setActiveProfileTab] = useState<'parent' | 'children' | 'billing' | 'orders' | 'settings' | 'help'>('parent');

  // Kids Profile customization
  const [childName, setChildName] = useState('Aarav');
  const [childAge, setChildAge] = useState(6);
  const [childInterest, setChildInterest] = useState('Science');
  const [learningPreference, setLearningPreference] = useState('Visual');
  const [parentName, setParentName] = useState('Sunita Sharma');
  const [parentPin, setParentPin] = useState('4432');
  const [audioEnabled, setAudioEnabled] = useState(true);

  // Rewards & XP state
  const [stars, setStars] = useState(140);
  const [rewardPoints, setRewardPoints] = useState(2500);
  const [badges, setBadges] = useState<string[]>(['Empathy Lion', 'Daily Washer', 'Science Explorer']);
  const [certificates, setCertificates] = useState<string[]>(['Habit Trail Starter Certificate']);

  // Subscription Checkout state
  const [selectedPlan, setSelectedPlan] = useState<'free' | 'monthly' | 'annual'>('monthly');
  const [paymentRegion, setPaymentRegion] = useState<'India' | 'International'>('India');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('UPI');
  const [isPaying, setIsPaying] = useState(false);
  const [paySuccess, setPaySuccess] = useState(false);

  // Store & Search state
  const [storeSearch, setStoreSearch] = useState('');
  const [selectedStoreCat, setSelectedStoreCat] = useState<string>('All');
  const [cart, setCart] = useState<{ [key: string]: number }>({});
  const [shopSuccessMsg, setShopSuccessMsg] = useState<string | null>(null);
  const [orderHistory, setOrderHistory] = useState<Array<{ id: string; date: string; items: string; total: number; status: string }>>([
    { id: 'GG-9032', date: 'June 10, 2026', items: 'Sensory Logic Blocks x1', total: 24.99, status: 'Shipped' }
  ]);

  // Interactive micro-page game states
  // 1. Math Game
  const [mathAnswer, setMathAnswer] = useState('');
  const [mathFeedback, setMathFeedback] = useState<string | null>(null);
  // 2. Ethics Game
  const [ethicsChoice, setEthicsChoice] = useState<number | null>(null);
  // 3. Daily habits checker
  const [habitsDone, setHabitsDone] = useState<{ [key: string]: boolean }>({
    brush: true,
    bed: false,
    read: false,
    wash: true,
    share: false
  });
  // 4. Word spelling
  const [spellingInput, setSpellingInput] = useState('');
  const [spellingFeedback, setSpellingFeedback] = useState<string | null>(null);

  // Curated items array
  const storeItems: ProductItem[] = [
    {
      id: 'toy-1',
      name: 'Sensory Logic Block Set',
      category: 'Educational Toys',
      price: 24.99,
      rating: 4.9,
      image: '📐🧩🛡️',
      description: 'Handcrafted sustainable wooden shape blocks. Best for logic training and architectural skills.',
      tag: 'Best Seller',
      minAge: 3,
      maxAge: 7,
      interests: ['Science', 'Arts & Crafts']
    },
    {
      id: 'book-1',
      name: 'Leo & Sparky Journey: Adventures in Kind Behavior',
      category: 'Books',
      price: 12.50,
      rating: 5.0,
      image: '📖🧭🦁',
      description: 'An eco-friendly adventure textbook with customizable name slots for moral lesson choices.',
      tag: 'Eco-Minded',
      minAge: 4,
      maxAge: 10,
      interests: ['Storybooks', 'Animals']
    },
    {
      id: 'clothing-1',
      name: 'GrowGood Explorer Comfort Polo',
      category: 'Clothing',
      price: 18.00,
      rating: 4.8,
      image: '👕🐾🌱',
      description: 'Organic combed cotton jersey with hand-embroidered animal avatars. Machine-wash safe.',
      tag: 'New Release',
      minAge: 3,
      maxAge: 12,
      interests: ['Animals', 'Outer Space']
    },
    {
      id: 'ess-1',
      name: 'Solar System Quest Desk Organizer',
      category: 'School Essentials',
      price: 14.99,
      rating: 4.7,
      image: '🚀🪐✂️',
      description: 'Sturdy recycled cardboard organizer featuring dynamic planetary illustrations.',
      tag: 'Desktop Assist',
      minAge: 6,
      maxAge: 12,
      interests: ['Science', 'Outer Space']
    },
    {
      id: 'sport-1',
      name: 'Jungle Bounce Balance Wobble Board',
      category: 'Sports Equipment',
      price: 38.99,
      rating: 4.9,
      image: '🛹🐸🌴',
      description: 'Non-slip multi-ply wooden board designed for daily muscle coordination tests.',
      tag: 'Eco-Play',
      minAge: 5,
      maxAge: 12,
      interests: ['Science', 'Animals']
    },
    {
      id: 'craft-1',
      name: 'Earth-Paint Herbal Dye Coloring Lab',
      category: 'Arts & Crafts',
      price: 16.50,
      rating: 5.0,
      image: '🎨🌿🎨',
      description: 'Non-toxic, safe water-soluble pigment sets derived directly from nature leaf dyes.',
      tag: 'Montessori',
      minAge: 3,
      maxAge: 12,
      interests: ['Arts & Crafts']
    }
  ];

  // Recommendations logic based on State parameters
  const recommendedItems = storeItems.filter(item => {
    const ageMatch = childAge >= item.minAge && childAge <= item.maxAge;
    const interestMatch = item.interests.includes(childInterest);
    return ageMatch || interestMatch;
  });

  const handleAddToCart = (product: ProductItem) => {
    setCart(prev => ({
      ...prev,
      [product.id]: (prev[product.id] || 0) + 1
    }));
    setShopSuccessMsg(`Successfully added "${product.name}" to your Cart!`);
    setTimeout(() => setShopSuccessMsg(null), 3000);
  };

  const handleCheckout = () => {
    const totalCount = (Object.values(cart) as number[]).reduce((a, b) => a + b, 0);
    if (totalCount === 0) return;
    
    const orderSum = (Object.entries(cart) as [string, number][]).map(([id, qty]) => {
      const prod = storeItems.find(p => p.id === id);
      return `${prod?.name || 'Item'} (x${qty})`;
    }).join(', ');

    const totalCost = (Object.entries(cart) as [string, number][]).reduce((acc, [id, qty]) => {
      const prod = storeItems.find(p => p.id === id);
      return acc + (prod?.price || 0) * qty;
    }, 0);

    const newOrder = {
      id: `GG-${Math.floor(1000 + Math.random() * 9000)}`,
      date: 'Today',
      items: orderSum,
      total: Number(totalCost.toFixed(2)),
      status: 'Awaiting Validation'
    };

    setOrderHistory(prev => [newOrder, ...prev]);
    setCart({});
    alert(`🎉 Order Completed! Simulated checkout of $${newOrder.total} processed using default Parent Billing card. View summary in Order History.`);
  };

  // Adventure launch checks
  const handleLaunchAdventure = (adventureName: string) => {
    if (!isPremiumUser) {
      setSelectedAdventureItem(adventureName);
      setUpgradePopupOpen(true);
    } else {
      setSelectedAdventureItem(adventureName);
      setActiveSubView('adventure_details');
    }
  };

  const processPremiumCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    setIsPaying(true);
    setTimeout(() => {
      setIsPaying(false);
      setPaySuccess(true);
      setIsPremiumUser(true);
      setTimeout(() => {
        setPaySuccess(false);
        setActiveSubView('dashboard');
      }, 2000);
    }, 1800);
  };

  return (
    <div className="bg-[#fcfdfd] text-[#1e293b] font-sans min-h-screen selection:bg-purple-100 flex flex-col -mx-4 md:-mx-8 -my-6 transition-all">
      
      {/* HEADER SECTION */}
      <header id="growgood-premium-header" className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b-2 border-purple-100/80 px-4 md:px-8 py-3.5 flex items-center justify-between shadow-xs">
        {/* Left: Logo */}
        <div 
          onClick={() => setActiveSubView('dashboard')}
          className="flex items-center gap-2 cursor-pointer group select-none"
        >
          <span className="text-3xl transition-transform group-hover:scale-110">🪴</span>
          <div>
            <h1 className="text-lg font-black text-slate-800 tracking-tight leading-none">
              Grow<span className="text-purple-650">Good</span>
            </h1>
            <p className="text-[8.5px] text-slate-400 font-extrabold uppercase tracking-widest leading-none mt-1">Life Skill Dojo</p>
          </div>
        </div>

        {/* Center: Rewards & Gifts navigation */}
        <div className="flex items-center gap-1 bg-amber-50 border border-amber-200/60 rounded-full px-3 py-1 animate-pulse">
          <Trophy className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
          <span 
            onClick={() => setActiveSubView('rewards_details')}
            className="text-[10px] md:text-xs font-black text-amber-800 cursor-pointer hover:underline"
          >
            Rewards & Gifts (Claim Stars)
          </span>
        </div>

        {/* Right: Profile & Subscription Status */}
        <div className="flex items-center gap-2 relative">
          <button 
            onClick={() => setActiveSubView('subscription')}
            className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-black tracking-wide uppercase cursor-pointer border transition-all ${
              isPremiumUser 
                ? 'bg-gradient-to-r from-purple-600 to-indigo-650 text-white border-purple-700 shadow-sm' 
                : 'bg-slate-100 text-slate-700 border-slate-205 hover:bg-slate-200'
            }`}
          >
            {isPremiumUser ? (
              <>
                <Sparkles className="w-3 h-3 text-amber-400 fill-amber-400" />
                <span>Premium Active</span>
              </>
            ) : (
              <>
                <Lock className="w-3 h-3 text-slate-500" />
                <span>Free Plan</span>
              </>
            )}
          </button>

          {/* Quick Profile click dropdown controller */}
          <div className="relative">
            <button
              onClick={() => setProfileMenuOpen(!profileMenuOpen)}
              id="growgood-profile-menu-trigger"
              className="flex items-center gap-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 p-1.5 rounded-xl cursor-pointer transition-all pr-2.5"
            >
              <div className="w-7 h-7 rounded-lg bg-purple-600 text-white flex items-center justify-center font-bold text-xs">
                {childName ? childName[0] : 'K'}
              </div>
              <div className="text-left hidden sm:block">
                <span className="text-[10px] block font-black text-slate-800 leading-none">{childName}</span>
                <span className="text-[8px] font-bold text-indigo-500 uppercase leading-none block mt-0.5">Parent Mode</span>
              </div>
              <ChevronRight className="w-3 h-3 text-slate-450 transform rotate-90" />
            </button>

            {/* PROFILE DROPDOWN MENU */}
            <AnimatePresence>
              {profileMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute right-0 mt-2.5 w-56 bg-white border-2 border-purple-100 rounded-2xl shadow-xl p-2.5 z-50 text-left"
                >
                  <p className="text-[8.5px] uppercase font-black text-slate-400 px-2.5 py-1 tracking-wider border-b border-slate-100">
                    GrowGood Navigation Tree
                  </p>
                  
                  <div className="space-y-0.5 mt-2">
                    <button
                      onClick={() => { setActiveProfileTab('parent'); setActiveSubView('profile_details'); setProfileMenuOpen(false); }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 text-xs font-bold text-slate-700 hover:bg-purple-50 rounded-lg transition-colors text-left"
                    >
                      <User className="w-3.5 h-3.5 text-purple-650" />
                      <span>Parent Profile</span>
                    </button>

                    <button
                      onClick={() => { setActiveProfileTab('children'); setActiveSubView('profile_details'); setProfileMenuOpen(false); }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 text-xs font-bold text-slate-700 hover:bg-purple-50 rounded-lg transition-colors text-left"
                    >
                      <Smile className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Child Profiles (Design)</span>
                    </button>

                    <button
                      onClick={() => { setActiveProfileTab('billing'); setActiveSubView('profile_details'); setProfileMenuOpen(false); }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 text-xs font-bold text-slate-700 hover:bg-purple-50 rounded-lg transition-colors text-left"
                    >
                      <CreditCard className="w-3.5 h-3.5 text-blue-500" />
                      <span>Subscription & Billing</span>
                    </button>

                    <button
                      onClick={() => { setActiveProfileTab('orders'); setActiveSubView('profile_details'); setProfileMenuOpen(false); }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 text-xs font-bold text-slate-700 hover:bg-purple-50 rounded-lg transition-colors text-left"
                    >
                      <ShoppingBag className="w-3.5 h-3.5 text-pink-500" />
                      <span>Order History</span>
                    </button>

                    <button
                      onClick={() => { setActiveProfileTab('settings'); setActiveSubView('profile_details'); setProfileMenuOpen(false); }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 text-xs font-bold text-slate-700 hover:bg-purple-50 rounded-lg transition-colors text-left"
                    >
                      <Settings className="w-3.5 h-3.5 text-slate-500" />
                      <span>Settings & PINS</span>
                    </button>

                    <button
                      onClick={() => { setActiveProfileTab('help'); setActiveSubView('profile_details'); setProfileMenuOpen(false); }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 text-xs font-bold text-slate-700 hover:bg-purple-50 rounded-lg transition-colors text-left"
                    >
                      <HelpCircle className="w-3.5 h-3.5 text-teal-650" />
                      <span>Help Center FAQ</span>
                    </button>

                    <div className="border-t border-slate-100 my-1 pt-1" />

                    <button
                      onClick={() => {
                        if (confirm("Are you sure you want to sign out of current parent session?")) {
                          setIsPremiumUser(false);
                          setChildName('Guest');
                          setActiveSubView('dashboard');
                          setProfileMenuOpen(false);
                        }
                      }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 text-xs font-bold text-red-650 hover:bg-red-50 rounded-lg transition-colors text-left"
                    >
                      <LogOut className="w-3.5 h-3.5 text-red-600" />
                      <span>Logout Workspace</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* SUBVIEW CONTAINER */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-8 py-8">
        
        {/* VIEW A: DYNAMIC MAIN HOMEPAGE DASHBOARD */}
        {activeSubView === 'dashboard' && (
          <div className="space-y-12 animate-fade-in text-left">
            
            {/* Header intro segment */}
            <div className="py-2 space-y-1.5 border-l-4 border-purple-600 pl-4">
              <span className="text-[10px] tracking-widest uppercase font-black text-purple-600">Active Classroom Hub</span>
              <h2 className="text-3xl font-black text-[#1e293b]">Raise Confident, Kind & Curious Kids</h2>
              <p className="text-[#64748b] text-sm font-semibold max-w-lg">Transform screen time into meaningful learning. Explore customized adventures, moral values, and healthy daily schedules.</p>
            </div>

            {/* THREE PRIMARY CARDS (DISPLAY ONLY THESE THREE PROMINENTLY) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              
              {/* CARD 1: LEARN & GROW */}
              <motion.div 
                whileHover={{ y: -5 }}
                className="bg-white rounded-[28px] border-4 border-purple-100 shadow-sm overflow-hidden flex flex-col justify-between"
              >
                <div className="p-6 md:p-8 space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold text-2xl">
                    📚
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-[9px] font-black text-purple-600 uppercase tracking-widest">Ages 3-12 Program</span>
                    <h3 className="text-xl font-black text-slate-800 tracking-tight">1. Learn & Grow</h3>
                    <p className="text-slate-450 text-[11px] font-semibold leading-relaxed">
                      Blended system training classic school science paired with personal ethics, moral guidelines, communication, hygiene, and safe child codes.
                    </p>
                  </div>

                  {/* Bullet Listing of categories */}
                  <div className="grid grid-cols-2 gap-2 pt-2 text-[10px] font-extrabold text-slate-600">
                    <div className="flex items-center gap-1.5 bg-slate-50 p-2 rounded-xl border border-slate-200/55">• School Subjects</div>
                    <div className="flex items-center gap-1.5 bg-slate-50 p-2 rounded-xl border border-slate-200/55">• Ethics & Values</div>
                    <div className="flex items-center gap-1.5 bg-slate-50 p-2 rounded-xl border border-slate-200/55">• Daily Habits</div>
                    <div className="flex items-center gap-1.5 bg-slate-50 p-2 rounded-xl border border-slate-200/55">• Spiritual & Culture</div>
                    <div className="flex items-center gap-1.5 bg-slate-50 p-2 rounded-xl border border-slate-200/55">• Communication info</div>
                    <div className="flex items-center gap-1.5 bg-slate-50 p-2 rounded-xl border border-slate-200/55">• Health & Hygiene</div>
                    <div className="flex items-center gap-1.5 bg-slate-50 p-2 rounded-xl border border-slate-200/55">• Safety Awareness</div>
                    <div className="flex items-center gap-1.5 bg-slate-50 p-2 rounded-xl border border-slate-200/55">• General Knowledge</div>
                  </div>
                </div>

                <div className="p-5 bg-purple-50/50 border-t-2 border-purple-100 flex justify-between items-center">
                  <span className="text-[10px] text-purple-800 font-extrabold">8 Active Syllabus Curriculums</span>
                  <button
                    onClick={() => {
                      setSelectedLearnCategory('subjects');
                      setActiveSubView('learn_details');
                    }}
                    id="learn-grow-trigger-btn"
                    className="bg-purple-600 hover:bg-purple-700 text-white font-black text-[11px] px-4 py-2 rounded-xl shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Open Learning</span>
                    <ArrowRight className="w-3.5 h-3.5 text-purple-200" />
                  </button>
                </div>
              </motion.div>

              {/* CARD 2: PERSONALIZED ADVENTURES */}
              <motion.div 
                whileHover={{ y: -5 }}
                className="bg-white rounded-[28px] border-4 border-indigo-100 shadow-sm overflow-hidden flex flex-col justify-between"
              >
                <div className="p-6 md:p-8 space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-2xl">
                    🧙‍♂️
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-black text-indigo-600 uppercase tracking-widest">AI Custom Stories</span>
                      <span className="bg-indigo-100 text-indigo-800 text-[8px] font-mono font-bold px-1.5 rounded uppercase">Premium</span>
                    </div>
                    <h3 className="text-xl font-black text-slate-800 tracking-tight">2. Personalized Adventures</h3>
                    <p className="text-slate-450 text-[11px] font-semibold leading-relaxed">
                      Kids play the hero! Generate storybooks on demand featuring custom interests alongside animal sidekicks. Boosts reading motivation.
                    </p>
                  </div>

                  {/* Bullet Listing */}
                  <div className="grid grid-cols-2 gap-2 pt-2 text-[10px] font-extrabold text-slate-600">
                    <div className="flex items-center gap-1.5 bg-slate-50 p-2 rounded-xl border border-slate-200/55">• Custom Stories</div>
                    <div className="flex items-center gap-1.5 bg-slate-50 p-2 rounded-xl border border-slate-200/55">• Tailored Tasks</div>
                    <div className="flex items-center gap-1.5 bg-slate-50 p-2 rounded-xl border border-slate-200/55">• Multi Challenges</div>
                    <div className="flex items-center gap-1.5 bg-slate-50 p-2 rounded-xl border border-slate-200/55">• Logic Games</div>
                    <div className="flex items-center gap-1.5 bg-slate-50 p-2 rounded-xl border border-slate-200/55">• Home Sports</div>
                    <div className="flex items-center gap-1.5 bg-slate-50 p-2 rounded-xl border border-slate-200/55">• Online Events</div>
                  </div>
                </div>

                <div className="p-5 bg-indigo-50/50 border-t-2 border-indigo-100 flex justify-between items-center">
                  <span className="text-[10px] text-indigo-800 font-extrabold">Requires Premium Access</span>
                  <button
                    onClick={() => handleLaunchAdventure('stories')}
                    id="personalized-adventures-trigger-btn"
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-black text-[11px] px-4 py-2 rounded-xl shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Launch Quest</span>
                    <ArrowRight className="w-3.5 h-3.5 text-indigo-200" />
                  </button>
                </div>
              </motion.div>

              {/* CARD 3: CURATED STORE */}
              <motion.div 
                whileHover={{ y: -5 }}
                className="bg-white rounded-[28px] border-4 border-pink-100 shadow-sm overflow-hidden flex flex-col justify-between"
              >
                <div className="p-6 md:p-8 space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-pink-50 text-pink-650 flex items-center justify-center font-bold text-2xl">
                    🛍️
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-[9px] font-black text-pink-600 uppercase tracking-widest">Parent Handcrafted Shop</span>
                    <h3 className="text-xl font-black text-slate-800 tracking-tight">3. Curated Store</h3>
                    <p className="text-slate-450 text-[11px] font-semibold leading-relaxed">
                      Safe books, organic cotton t-shirts, space stationary accessories, and Montessori balance toys recommended strictly by age.
                    </p>
                  </div>

                  {/* Recommendation preview block */}
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/55 space-y-1">
                    <span className="text-[8px] uppercase tracking-wider font-extrabold text-slate-450 block">Child Fit Preferences:</span>
                    <p className="text-[10px] font-bold text-slate-700">🍿 For {childAge} yr old interested in {childInterest}</p>
                    <p className="text-[9px] leading-tight text-slate-400 mt-1">
                      Showing <strong>{recommendedItems.length}</strong> customized active recommendation suggestions matching preference profile.
                    </p>
                  </div>
                </div>

                <div className="p-5 bg-pink-50/50 border-t-2 border-pink-100 flex justify-between items-center">
                  <span className="text-[10px] text-pink-800 font-extrabold">Secure Direct Ordering</span>
                  <button
                    onClick={() => setActiveSubView('store_details')}
                    id="curated-store-trigger-btn"
                    className="bg-pink-600 hover:bg-pink-700 text-white font-black text-[11px] px-4 py-2 rounded-xl shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Browse Shop</span>
                    <ArrowRight className="w-3.5 h-3.5 text-pink-200" />
                  </button>
                </div>
              </motion.div>

            </div>

            {/* DUAL MOTIVATION REWARDS SECTION */}
            <section className="bg-gradient-to-r from-slate-900 to-slate-950 text-white p-6 md:p-8 rounded-3xl relative overflow-hidden text-left shadow-lg">
              <div className="absolute top-0 right-0 w-36 h-36 bg-purple-500/10 rounded-bl-[120px]" />
              
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
                <div className="space-y-2">
                  <span className="bg-amber-400 text-slate-950 text-[9px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider block w-max">
                    Claim Status Tracker
                  </span>
                  <h3 className="text-xl md:text-2xl font-black text-white tracking-tight">
                    Dual Motivation Reward Milestones
                  </h3>
                  <p className="text-slate-350 text-xs font-semibold max-w-2xl">
                    Children score points as they finish their tasks, while parents score discount keys redeemable at our Curated Store for toys and games. Built to support healthy offline schedules.
                  </p>
                </div>

                <button
                  onClick={() => setActiveSubView('rewards_details')}
                  className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-black px-5 py-3 rounded-xl text-xs flex items-center gap-2 transition-transform hover:-translate-y-0.5 shadow-md cursor-pointer border-b-4 border-amber-600 shrink-0"
                >
                  <Trophy className="w-4 h-4" />
                  <span>Open Rewards Ledger</span>
                </button>
              </div>

              {/* Progress Counters Preview */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 pt-6 border-t border-white/10 text-left">
                
                <div className="bg-white/5 border border-white/10 p-4 rounded-2xl">
                  <span className="text-xs text-indigo-200 block mb-1">⭐ Star Coins</span>
                  <span className="text-xl font-black text-white">{stars} XP</span>
                  <span className="text-[9px] text-slate-400 block mt-1">+15 earned today for honesty</span>
                </div>

                <div className="bg-white/5 border border-white/10 p-4 rounded-2xl">
                  <span className="text-xs text-emerald-200 block mb-1">🏅 Earned Badges</span>
                  <span className="text-xl font-black text-white">{badges.length} Unlocked</span>
                  <p className="text-[9px] text-slate-450 block truncate mt-1">Latest: {badges[badges.length - 1]}</p>
                </div>

                <div className="bg-white/5 border border-white/10 p-4 rounded-2xl">
                  <span className="text-xs text-pink-200 block mb-1">📜 Certificates</span>
                  <span className="text-xl font-black text-white">{certificates.length} Total</span>
                  <span className="text-[9px] text-slate-450 block mt-1">Custom values printable</span>
                </div>

                <div className="bg-white/5 border border-white/10 p-4 rounded-2xl">
                  <span className="text-xs text-amber-200 block mb-1">🎁 Reward Points</span>
                  <span className="text-xl font-black text-white">{rewardPoints} Points</span>
                  <span className="text-[9px] text-slate-450 block mt-1">Equals $25 Store Discount code</span>
                </div>

              </div>
            </section>

          </div>
        )}

        {/* VIEW B: SYLLABUS DIRECTORY / LEARN DETAILS */}
        {activeSubView === 'learn_details' && (
          <div className="space-y-8 animate-fade-in text-left">
            
            {/* Header back navigate */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <button 
                onClick={() => { setSelectedLearnCategory(null); setActiveSubView('dashboard'); }}
                className="flex items-center gap-1.5 text-xs font-black text-purple-700 hover:underline cursor-pointer"
              >
                ← Back to Dashboard Hub
              </button>
              <h2 className="text-md font-extrabold text-slate-700">1. LEARN & GROW SYLLABUS</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              
              {/* Category selector left sidebar */}
              <div className="space-y-1">
                {[
                  { id: 'subjects', name: 'School Subjects', icon: '📝' },
                  { id: 'ethics', name: 'Ethics & Moral Values', icon: '🤝' },
                  { id: 'habits', name: 'Daily Habits', icon: '🧹' },
                  { id: 'spiritual', name: 'Spiritual & Culture', icon: '🪔' },
                  { id: 'communication', name: 'Communication Skills', icon: '💬' },
                  { id: 'hygiene', name: 'Health & Hygiene', icon: '🧼' },
                  { id: 'safety', name: 'Safety Awareness', icon: '🛡️' },
                  { id: 'general', name: 'General Knowledge', icon: '🌍' }
                ].map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedLearnCategory(cat.id)}
                    className={`w-full flex items-center justify-between p-3.5 rounded-xl text-xs font-black text-left cursor-pointer border transition-all ${
                      selectedLearnCategory === cat.id 
                        ? 'bg-purple-600 border-purple-700 text-white shadow-sm' 
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span>{cat.icon}</span>
                      <span>{cat.name}</span>
                    </span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                ))}
              </div>

              {/* Main working content screen on right */}
              <div className="md:col-span-3 bg-white border-2 border-purple-100 rounded-[28px] p-6 shadow-xs min-h-[460px] flex flex-col justify-between">
                
                <div>
                  {selectedLearnCategory === 'subjects' && (
                    <div className="space-y-5">
                      <div className="inline-flex items-center gap-1.5 bg-purple-50 text-purple-700 font-black px-3 py-1 rounded-full text-[10px] uppercase">
                        Math & Synonyms Logic Dojo
                      </div>
                      <h3 className="text-2xl font-black text-slate-800">Dynamic School Practice Challenge</h3>
                      <p className="text-slate-500 text-xs font-semibold leading-relaxed">
                        Solve real spelling or math problems inside our system to win star keys. No stressful grade pressure, just intuitive shape logic!
                      </p>

                      {/* Interactive Arithmetic Box */}
                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-left space-y-3">
                        <span className="text-[10px] font-black text-indigo-600 uppercase block">🚀 LIVE MATH CHALLENGE</span>
                        <p className="text-sm font-black text-slate-800">
                          Aarav is packing 6 sustainable blocks into a sensory crate. He receives 3 more blocks from parents. How many blocks does he have in total?
                        </p>
                        
                        <div className="flex gap-2 items-center">
                          <input 
                            type="number"
                            placeholder="Your answer"
                            value={mathAnswer}
                            onChange={(e) => setMathAnswer(e.target.value)}
                            className="bg-white border-2 border-slate-200 focus:outline-none focus:border-purple-500 rounded-xl px-4.5 py-2 text-xs font-black text-slate-800 w-32"
                          />
                          <button
                            onClick={() => {
                              if (mathAnswer.trim() === '9') {
                                setMathFeedback('🎉 Perfect! Correct answer: 9 blocks! Aarav earns +10 Star coins!');
                                setStars(prev => prev + 10);
                                setMathAnswer('');
                              } else {
                                setMathFeedback('❌ Oops! Try recounting carefully.');
                              }
                            }}
                            className="bg-purple-650 text-white font-extrabold text-xs px-4 py-2 rounded-xl"
                          >
                            Submit Answer
                          </button>
                        </div>
                        {mathFeedback && (
                          <div className={`p-2.5 rounded-xl text-xs font-black ${mathFeedback.includes('Perfect') ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800'}`}>
                            {mathFeedback}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {selectedLearnCategory === 'ethics' && (
                    <div className="space-y-5">
                      <div className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 font-black px-3 py-1 rounded-full text-[10px] uppercase">
                        Compass Choice Tree
                      </div>
                      <h3 className="text-2xl font-black text-slate-800">Ethics & Moral Choices Game</h3>
                      <p className="text-slate-500 text-xs font-semibold leading-relaxed">
                        Children read ethical scenarios and decide what to do. Correct moral choices earn kindness points and unlock beautiful badges.
                      </p>

                      <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 text-left space-y-4">
                        <div className="flex items-start gap-2">
                          <span className="text-2xl">🧸</span>
                          <div>
                            <p className="font-black text-xs text-slate-800">Scenarios: The Forgotten Teddy Bear</p>
                            <p className="text-[11px] text-slate-500 leading-relaxed font-semibold mt-1">
                              While walking down the neighborhood park, you find a beautiful plush teddy bear lying left alone under a swing set. Nobody is currently looking.
                            </p>
                          </div>
                        </div>

                        <div className="space-y-2 pt-2">
                          <button
                            onClick={() => { setEthicsChoice(1); setStars(p => p + 15); }}
                            className={`w-full text-left p-3 rounded-xl border text-[11px] font-bold transition-all ${
                              ethicsChoice === 1 ? 'bg-emerald-50 border-emerald-300 text-emerald-950' : 'bg-white hover:bg-slate-100 border-slate-150'
                            }`}
                          >
                            Option A: Pick it up carefully and hand it over to the park help assistant so they can trace the family owner. (🌟 Kind Choice!)
                          </button>
                          
                          <button
                            onClick={() => { setEthicsChoice(2); }}
                            className={`w-full text-left p-3 rounded-xl border text-[11px] font-bold transition-all ${
                              ethicsChoice === 2 ? 'bg-amber-50 border-amber-300 text-amber-950' : 'bg-white hover:bg-slate-100 border-slate-150'
                            }`}
                          >
                            Option B: Pocket it and carry it home as a free bonus toy without asking around. (No learning points)
                          </button>
                        </div>

                        {ethicsChoice === 1 && (
                          <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-black">
                            🎉 Beautiful decision! Handing it over sets an example of honesty. You earned +15 Stars! Empathy Lion Badge progress activated.
                          </div>
                        )}
                        {ethicsChoice === 2 && (
                          <div className="p-3 bg-amber-50 text-amber-800 border border-amber-200 rounded-xl text-xs font-black">
                            ⚠️ Selfish choices leave other children feeling very sad. Correct decision is returning the bear to foster neighborhood kindness.
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {selectedLearnCategory === 'habits' && (
                    <div className="space-y-5">
                      <div className="inline-flex items-center gap-1.5 bg-yellow-50 text-amber-700 font-black px-3 py-1 rounded-full text-[10px] uppercase">
                        Self-Discipline Engine
                      </div>
                      <h3 className="text-2xl font-black text-slate-800">Daily Routine Routine Logs</h3>
                      <p className="text-slate-500 text-xs font-semibold leading-relaxed">
                        Log daily household tasks to help parents establish standard healthy lifestyles. Complete your entire list to get weekly store discounts.
                      </p>

                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-left space-y-3">
                        <div className="flex items-center justify-between border-b pb-2">
                          <span className="text-[10px] font-black text-slate-400">DAILY CHORE CHECKBOXES</span>
                          <span className="text-[9px] bg-purple-100 text-purple-800 font-black px-2 py-0.5 rounded">AARAVS LOG</span>
                        </div>
                        
                        <div className="space-y-2.5">
                          {[
                            { id: 'brush', label: '🪥 Brushing teeth at least 2 minutes twice a day' },
                            { id: 'bed', label: '🧹 Tidy and fold standard bedroom blankets neatly' },
                            { id: 'read', label: '📖 Read 15 minutes of an adventure storytelling textbook' },
                            { id: 'wash', label: '🧼 Wash hands before lunch using organic natural soaps' },
                            { id: 'share', label: '🍎 Share fresh food fruits or treats with sibling companion' }
                          ].map((item) => (
                            <label 
                              key={item.id} 
                              className="flex items-center gap-3 p-2 bg-white rounded-xl border border-slate-150 cursor-pointer hover:bg-slate-50/50"
                            >
                              <input 
                                type="checkbox"
                                checked={habitsDone[item.id] || false}
                                onChange={() => {
                                  setHabitsDone(prev => ({ ...prev, [item.id]: !prev[item.id] }));
                                  setStars(prev => prev + 5);
                                }}
                                className="w-4.5 h-4.5 accent-purple-650 cursor-pointer"
                              />
                              <span className="text-xs font-extrabold text-slate-700">{item.label}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {selectedLearnCategory === 'spiritual' && (
                    <div className="space-y-5">
                      <div className="inline-flex items-center gap-1.5 bg-indigo-50 text-indigo-700 font-black px-3 py-1 rounded-full text-[10px] uppercase">
                        Peace & Yoga Calm Code
                      </div>
                      <h3 className="text-2xl font-black text-slate-800">Spiritual & Cultural Wisdom</h3>
                      <p className="text-slate-500 text-xs font-semibold leading-relaxed">
                        Deep dive into meditation sound rules, multi-cultural celebration stories, and standard breath harmony.
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-orange-50 border border-orange-200 p-4 rounded-xl text-left">
                          <span className="text-3xl block mb-2">🧘‍♀️ Calm Breath Tracker</span>
                          <h4 className="text-xs font-black text-slate-800">Mindfulness Breath (2 Mins)</h4>
                          <p className="text-[10px] text-slate-500 font-semibold mt-1">Inhale and hold along with expanding circle waves. Enhances classroom posture focus.</p>
                          <button 
                            onClick={() => alert("Breath timer started. Relax and follow the calm loop! +10 Stars claimed.")}
                            className="mt-3 bg-orange-655 text-white text-[10px] font-black px-3 py-1.5 rounded-lg cursor-pointer"
                          >
                            Activate Simulation Loop
                          </button>
                        </div>

                        <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-xl text-left">
                          <span className="text-3xl block mb-2">🪔 Traditional Heritage Legends</span>
                          <h4 className="text-xs font-black text-slate-800">The Power of Politeness</h4>
                          <p className="text-[10px] text-slate-500 font-semibold mt-1">Explore custom historical folklore choices about helping old community people.</p>
                          <button 
                            onClick={() => alert("Wisdom Storytelling panel loaded! Enjoy 'The Kind Merchant' audio story.")}
                            className="mt-3 bg-amber-600 text-white text-[10px] font-black px-3 py-1.5 rounded-lg cursor-pointer"
                          >
                            Listen Audio Tale ✨
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {selectedLearnCategory === 'communication' && (
                    <div className="space-y-5">
                      <div className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-700 font-black px-3 py-1 rounded-full text-[10px] uppercase">
                        Conversation Dojo
                      </div>
                      <h3 className="text-2xl font-black text-slate-800">Active Communication Training</h3>
                      <p className="text-slate-500 text-xs font-semibold leading-relaxed">
                        Empower kids to speak confidently! Review dynamic word lists and simulate healthy polite phone introductions.
                      </p>

                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-left space-y-3">
                        <span className="text-[10px] font-black text-blue-600 uppercase block">💬 POLITE PHRASE DRILLS</span>
                        <p className="text-xs font-bold text-slate-700 leading-relaxed">
                          Say them out loud to earn conversation badge credits!
                        </p>
                        <div className="grid grid-cols-2 gap-2 mt-2">
                          <div className="bg-white p-2.5 rounded-lg border border-slate-150 text-[10px] text-slate-700 font-bold">"Excuse me, could you help me find this item?"</div>
                          <div className="bg-white p-2.5 rounded-lg border border-slate-150 text-[10px] text-slate-700 font-bold">"Thank you so much for putting the toys back!"</div>
                          <div className="bg-white p-2.5 rounded-lg border border-slate-150 text-[10px] text-slate-700 font-bold">"I am sorry I accidentally shared the incorrect answer."</div>
                          <div className="bg-white p-2.5 rounded-lg border border-slate-150 text-[10px] text-slate-700 font-bold">"May I join your sensory block building game?"</div>
                        </div>
                      </div>
                    </div>
                  )}

                  {selectedLearnCategory === 'hygiene' && (
                    <div className="space-y-4">
                      <div className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-800 font-black px-3 py-1 rounded-full text-[10px] uppercase">
                        Clean Body Sandbox
                      </div>
                      <h3 className="text-xl font-black text-slate-850">Health & Hygiene Handwashing Timer</h3>
                      <p className="text-slate-500 text-xs font-semibold leading-relaxed">
                        Interactive countdown logs with custom handwashing songs to make washing toys or hands extremely fun.
                      </p>

                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-center space-y-3">
                        <span className="text-5xl block animate-bounce">🧼🧼</span>
                        <h4 className="text-xs font-black text-slate-800">The 20-Second Wash Trainer</h4>
                        <p className="text-[10px] text-slate-450 font-bold">Scrub with soap, interlace your kid fingers, and rinse!</p>
                        
                        <button
                          onClick={() => {
                            let count = 20;
                            const interval = setInterval(() => {
                              count--;
                              if (count <= 0) {
                                clearInterval(interval);
                                alert("🎉 Clean hands complete! You earned +15 Stars! Cleanliness Champion!");
                                setStars(prev => prev + 15);
                              }
                            }, 100); // Fast simulation for responsive layout
                          }}
                          className="bg-emerald-650 hover:bg-emerald-700 text-white font-black text-xs px-5 py-2 rounded-xl cursor-pointer"
                        >
                          Start Fast 20-Sec Song Wash Workout
                        </button>
                      </div>
                    </div>
                  )}

                  {selectedLearnCategory === 'safety' && (
                    <div className="space-y-4">
                      <div className="inline-flex items-center gap-1.5 bg-red-50 text-red-700 font-black px-3 py-1 rounded-full text-[10px] uppercase">
                        Safe Dojo Rules
                      </div>
                      <h3 className="text-xl font-black text-slate-855">Kids Emergency Code Practice</h3>
                      <p className="text-slate-500 text-xs font-semibold leading-relaxed">
                        Teach safety precautions, like knowing parent phone numbers, identifying healthy nutrition labels, and household danger signs.
                      </p>

                      <div className="p-4 bg-red-50/50 border border-red-200 rounded-2xl text-left space-y-2">
                        <p className="text-xs font-black text-red-950">🚨 Interactive Safety Task</p>
                        <p className="text-[10px] text-red-800 leading-normal font-semibold">
                          What is the ultimate correct step if an unknown person rings the front door bell while parents are in the restroom bathroom?
                        </p>
                        <div className="grid grid-cols-1 gap-2 pt-2 text-[10.5px]">
                          <button 
                            onClick={() => alert("❌ Opening the door to strangers is highly unsafe! Remember to never unlock the primary latch.")}
                            className="bg-white p-2.5 rounded-lg border border-red-100 hover:bg-red-50 text-left font-bold"
                          >
                            A. Open the door and greet them politely.
                          </button>
                          <button 
                            onClick={() => { alert("🎉 Excellent! Safe Kids Code: Never unlock the door for strangers. Call your parents first! +15 Stars."); setStars(p => p + 15); }}
                            className="bg-white p-2.5 rounded-lg border border-red-100 hover:bg-red-50 text-left font-bold"
                          >
                            B. Keep the door locked and immediately call parents to handle the gate.
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {selectedLearnCategory === 'general' && (
                    <div className="space-y-4">
                      <div className="inline-flex items-center gap-1.5 bg-[#eef2ff] text-indigo-750 font-black px-3 py-1 rounded-full text-[10px] uppercase">
                        Explorer Science
                      </div>
                      <h3 className="text-xl font-black text-slate-855">Global General Knowledge Trivia</h3>
                      <p className="text-slate-500 text-xs font-semibold leading-relaxed">
                        Learn planetary facts, environmental classification systems, and wildlife animal families!
                      </p>

                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-left space-y-3">
                        <span className="text-[10px] font-black text-indigo-600 block uppercase">🪐 PLANET FACTS SPELLING</span>
                        <p className="text-[11px] font-bold text-slate-700">Type the missing letters to name the closest star planet of our life: <strong>"M _ r c _ r y"</strong></p>
                        
                        <div className="flex gap-2 items-center">
                          <input 
                            type="text"
                            placeholder="Type planet name"
                            value={spellingInput}
                            onChange={(e) => setSpellingInput(e.target.value)}
                            className="bg-white border text-xs text-slate-800 font-bold px-3 py-1.5 rounded-lg focus:outline-none focus:border-indigo-650"
                          />
                          <button 
                            onClick={() => {
                              if (spellingInput.toLowerCase().trim() === 'mercury') {
                                setSpellingFeedback("🎉 Accurate! Mercury is the nearest planet. Aarav earns +10 Stars!");
                                setStars(p => p + 10);
                                setSpellingInput('');
                              } else {
                                setSpellingFeedback("❌ Almost there! Check letters once more.");
                              }
                            }}
                            className="bg-indigo-650 text-white font-extrabold text-[10px] px-3.5 py-1.5 rounded-lg"
                          >
                            Verify Spelling
                          </button>
                        </div>
                        {spellingFeedback && (
                          <p className="text-[10.5px] font-bold text-slate-700 mt-1">{spellingFeedback}</p>
                        )}
                      </div>
                    </div>
                  )}

                  {!selectedLearnCategory && (
                    <div className="flex flex-col items-center justify-center py-20 text-slate-400 space-y-3">
                      <span className="text-5xl">🪐</span>
                      <p className="text-xs font-black">Please navigate to any of the 8 Syllabus Categories on the left.</p>
                    </div>
                  )}
                </div>

                <div className="pt-6 border-t border-slate-100 flex items-center justify-between mt-8">
                  <span className="text-[10px] text-slate-400">All materials COPPA certified and curated by educational advisors.</span>
                  <button 
                    onClick={() => { setSelectedLearnCategory(null); setActiveSubView('dashboard'); }}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-black px-4 py-2 rounded-xl text-xs cursor-pointer"
                  >
                    Close Syllabus View
                  </button>
                </div>

              </div>

            </div>

          </div>
        )}

        {/* VIEW C: PERSONALIZED ADVENTURES / WORKSHOP LAYOUT */}
        {activeSubView === 'adventure_details' && (
          <div className="space-y-8 animate-fade-in text-left">
            
            <div className="flex items-center justify-between border-b pb-4">
              <button 
                onClick={() => setActiveSubView('dashboard')}
                className="text-xs font-black text-indigo-700 hover:underline cursor-pointer"
              >
                ← Back to Dashboard Hub
              </button>
              <h2 className="text-md font-extrabold text-[#475569]">2. PERSONALIZED ADVENTURES (Premium Active)</h2>
            </div>

            <div className="p-6 md:p-8 bg-slate-900 border border-slate-800 rounded-3xl text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-bl-[120px]" />
              
              <div className="space-y-4 max-w-xl">
                <span className="bg-indigo-600 text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-wider inline-block">
                  Premium Custom Story Sandbox
                </span>
                <h3 className="text-3xl font-black text-white">Let's Customize Your Adventure Book!</h3>
                <p className="text-indigo-200 text-xs leading-relaxed font-semibold">
                  GrowGood generates tailor-made, animated choice-driven sandbox missions based on Aarav's real interest in {childInterest}!
                </p>
              </div>

              {/* Input forms to reflect parent parameters */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8 pt-8 border-t border-white/10">
                
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-black tracking-wider text-indigo-300">Choose Hero Name:</label>
                  <input
                    type="text"
                    value={childName}
                    onChange={(e) => setChildName(e.target.value)}
                    className="bg-white/10 hover:bg-white/15 focus:bg-white focus:text-[#1e293b] text-white border border-white/10 rounded-xl px-4 py-2.5 text-xs font-black transition-colors focus:outline-none w-full"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-black tracking-wider text-indigo-300">Set Core Child Age ({childAge} yrs old):</label>
                  <div className="flex gap-2">
                    {[3, 6, 9].map((lvl) => (
                      <button
                        key={lvl}
                        onClick={() => setChildAge(lvl)}
                        className={`flex-1 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                          childAge === lvl ? 'bg-amber-400 text-slate-950 border border-amber-500 font-black' : 'bg-white/5 border border-white/10 text-white hover:bg-white/10'
                        }`}
                      >
                        {lvl} yrs
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-black tracking-wider text-indigo-300">Core Interaction Interest:</label>
                  <select
                    value={childInterest}
                    onChange={(e) => setChildInterest(e.target.value)}
                    className="bg-white/10 text-white border border-white/10 rounded-xl px-4 py-2.5 text-xs font-black focus:bg-slate-800 transition-colors focus:outline-none w-full"
                  >
                    {['Science', 'Storybooks', 'Outer Space', 'Animals', 'Arts & Crafts'].map((item) => (
                      <option key={item} value={item} className="bg-slate-800 text-white font-bold">{item}</option>
                    ))}
                  </select>
                </div>

              </div>

              {/* Simulated Storyboard Output */}
              <div className="p-5 bg-white/5 border border-white/10 rounded-2xl text-left space-y-4 mt-8">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xl">🧙‍♂️🎒</span>
                    <h4 className="text-xs font-black text-white">Dynamic Sandbox Synopsis Loaded!</h4>
                  </div>
                  <span className="bg-amber-400 text-slate-950 text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-wider font-mono">STABILITY PASS</span>
                </div>

                <p className="text-xs text-indigo-150 leading-relaxed font-semibold">
                  "One sunny afternoon, {childName} (our {childAge} year old champion) packed up their primary {childInterest} tools into an educational backpack. Just before heading down, the Wise Lion companion appeared and asked to help balance household schedules."
                </p>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                  <p className="text-[10px] text-amber-300">💡 <strong>Choice Quest:</strong> Teach Aarav to put books back on shelf to earn +20 Star coins!</p>
                  <button
                    onClick={() => {
                      alert(`🎉 Quest completed! ${childName} learned schedule organization. Stars updated!`);
                      setStars(prev => prev + 25);
                      setRewardPoints(prev => prev + 50);
                    }}
                    className="bg-amber-400 hover:bg-amber-300 text-slate-900 font-black px-4 py-2 rounded-xl text-[10.5px] cursor-pointer"
                  >
                    Simulate Daily Action
                  </button>
                </div>
              </div>

            </div>

            {/* ADVENTURE ITEM SUBSECTION */}
            <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
              {[
                { id: 'stories', name: 'Stories', img: '📚', info: 'Personalized books.' },
                { id: 'tasks', name: 'Tasks', img: '🧹', info: 'Organize chores.' },
                { id: 'challenges', name: 'Challenges', img: '🧩', info: 'School quizzes.' },
                { id: 'games', name: 'Games', img: '🎮', info: 'Phonics balloons.' },
                { id: 'sports', name: 'Sports', img: '🛹', info: 'Balance routines.' },
                { id: 'events', name: 'Events', img: '📅', info: 'Webinar streams.' }
              ].map((item) => (
                <div 
                  key={item.id}
                  className="bg-white border-2 border-slate-100 rounded-2xl p-4 text-center hover:border-indigo-200 transition-all flex flex-col justify-between"
                >
                  <div>
                    <span className="text-3xl block mb-2">{item.img}</span>
                    <h4 className="text-xs font-black text-slate-800">{item.name}</h4>
                    <p className="text-[9px] text-[#8b91a5] font-semibold mt-1 leading-normal">{item.info}</p>
                  </div>
                  <button 
                    onClick={() => handleLaunchAdventure(item.id)}
                    className="mt-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[10px] font-black py-1 px-2.5 rounded-lg w-full transition-colors"
                  >
                    Deploy →
                  </button>
                </div>
              ))}
            </div>

          </div>
        )}

        {/* VIEW D: CURATED EDUCATIONAL STORE / SHOP PREVIEW */}
        {activeSubView === 'store_details' && (
          <div className="space-y-8 animate-fade-in text-left">
            
            <div className="flex items-center justify-between border-b pb-4">
              <button 
                onClick={() => setActiveSubView('dashboard')}
                className="text-xs font-black text-pink-700 hover:underline cursor-pointer"
              >
                ← Back to Dashboard Hub
              </button>
              <h2 className="text-md font-extrabold text-[#475569]">3. DYNAMIC CURATED STORE</h2>
            </div>

            {/* Notification alert */}
            {shopSuccessMsg && (
              <div className="p-3 bg-emerald-50 text-emerald-800 font-black text-xs border border-emerald-250 rounded-xl flex items-center gap-2 animate-bounce">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>{shopSuccessMsg}</span>
              </div>
            )}

            {/* Custom personalized configuration drawer */}
            <div className="bg-pink-50/50 rounded-3xl p-6 border-2 border-pink-100/70 grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
              
              <div className="space-y-1">
                <h4 className="text-xs font-black text-pink-900 uppercase tracking-wider flex items-center gap-1">
                  <span>🍿 Filters Panel</span>
                </h4>
                <p className="text-[10px] text-pink-850 font-semibold leading-normal">
                  Adjust standard parameters below to filter products crafted for Aarav.
                </p>
              </div>

              {/* Age selection */}
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-black text-pink-805 block">Child Age Fits:</span>
                <div className="flex gap-1.5">
                  {[3, 6, 9].map((lvl) => (
                    <button
                      key={lvl}
                      onClick={() => setChildAge(lvl)}
                      className={`flex-1 py-1 px-2.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                        childAge === lvl ? 'bg-pink-600 text-white shadow-sm' : 'bg-white text-slate-700 border border-slate-200'
                      }`}
                    >
                      {lvl} yrs
                    </button>
                  ))}
                </div>
              </div>

              {/* Child interest */}
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-black text-pink-805 block">Main Interest Fits:</span>
                <select
                  value={childInterest}
                  onChange={(e) => setChildInterest(e.target.value)}
                  className="bg-white border text-xs text-slate-800 font-bold p-1.5 rounded-lg w-full focus:outline-none focus:border-pink-500"
                >
                  {['Science', 'Storybooks', 'Outer Space', 'Animals', 'Arts & Crafts'].map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </div>

              {/* child learning preference */}
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-black text-pink-805 block">Learning Preferences:</span>
                <select
                  value={learningPreference}
                  onChange={(e) => setLearningPreference(e.target.value)}
                  className="bg-white border text-xs text-slate-800 font-bold p-1.5 rounded-lg w-full focus:outline-none focus:border-pink-500"
                >
                  {['Visual', 'Hands-on', 'Audio-based', 'Reading-based'].map((item) => (
                    <option key={item} value={item}>{item} Method</option>
                  ))}
                </select>
              </div>

            </div>

            {/* CURATED CATEGORIES SEARCH & BULLETS */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-6">
              
              <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                
                {/* Search */}
                <div className="relative w-full md:w-96">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                    <Search className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    placeholder="Search toys, customizable books, athletic gears..."
                    value={storeSearch}
                    onChange={(e) => setStoreSearch(e.target.value)}
                    className="bg-slate-50 border border-slate-200 text-xs text-slate-800 rounded-xl pl-9 pr-4 py-2.5 w-full focus:outline-none focus:bg-white focus:border-pink-500 font-bold"
                  />
                </div>

                {/* Bullets Categories Selector */}
                <div className="flex gap-1.5 overflow-x-auto w-full md:w-auto scrollbar-hide pb-1 md:pb-0">
                  {['All', 'Educational Toys', 'Books', 'Clothing', 'School Essentials', 'Sports Equipment', 'Arts & Crafts'].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedStoreCat(cat)}
                      className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase whitespace-nowrap border cursor-pointer transition-all ${
                        selectedStoreCat === cat 
                          ? 'bg-pink-600 border-pink-700 text-white' 
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

              </div>

              {/* Active Products List */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {storeItems
                  .filter(item => {
                    const matchesSearch = item.name.toLowerCase().includes(storeSearch.toLowerCase()) || 
                                          item.description.toLowerCase().includes(storeSearch.toLowerCase());
                    const matchesCategory = selectedStoreCat === 'All' || item.category === selectedStoreCat;
                    return matchesSearch && matchesCategory;
                  })
                  .map(product => (
                    <div 
                      key={product.id}
                      className="border border-slate-150 bg-slate-50 rounded-2xl p-4 flex flex-col justify-between hover:shadow-md transition-all text-left"
                    >
                      <div>
                        {/* Image Frame with custom graphic */}
                        <div className="h-32 w-full bg-white rounded-xl flex items-center justify-center text-5xl mb-3 border shadow-xs relative">
                          <span>{product.image}</span>
                          <span className="absolute bottom-2 right-2 bg-pink-100 text-pink-850 font-mono text-[8px] font-black px-2 py-0.5 rounded uppercase">
                            Age {product.minAge}-{product.maxAge}
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[9px] uppercase font-black tracking-widest text-[#8b91a5]">{product.category}</span>
                            <span className="text-amber-500 text-xs font-bold font-mono">★ {product.rating}</span>
                          </div>
                          <h4 className="text-xs font-black text-slate-800 leading-snug">{product.name}</h4>
                          <p className="text-[10px] text-slate-450 leading-relaxed font-semibold">
                            {product.description}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center justify-between">
                        <span className="font-mono text-sm font-black text-slate-800">${product.price.toFixed(2)}</span>
                        <button
                          onClick={() => handleAddToCart(product)}
                          className="bg-pink-600 hover:bg-pink-700 text-white text-[10px] font-black px-3.5 py-1.5 rounded-xl cursor-pointer"
                        >
                          Add to Store Bag
                        </button>
                      </div>
                    </div>
                  ))}
              </div>

              {/* Persistent Cart Bag overview drawer */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-left space-y-1">
                  <span className="text-[9px] uppercase font-black text-purple-650 tracking-wider">Checkout Validation Area</span>
                  <p className="text-xs font-bold text-slate-700 leading-normal">
                    You have selected <strong>{(Object.values(cart) as number[]).reduce((a, b) => a + b, 0)}</strong> materials to support offline character development.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCheckout}
                    className="bg-purple-650 hover:bg-purple-700 text-white font-black px-4.5 py-2 rounded-xl text-xs cursor-pointer transition-all"
                  >
                    Verify Simulated Checkout
                  </button>
                  {(Object.values(cart) as number[]).reduce((a, b) => a + b, 0) > 0 && (
                    <button
                      onClick={() => setCart({})}
                      className="text-slate-400 hover:text-slate-600 text-xs font-bold px-2 py-1"
                    >
                      Reset Bag
                    </button>
                  )}
                </div>
              </div>

            </div>

          </div>
        )}

        {/* VIEW E: REWARDS STATUS CENTER */}
        {activeSubView === 'rewards_details' && (
          <div className="space-y-8 animate-fade-in text-left">
            <div className="flex items-center justify-between border-b pb-4">
              <button 
                onClick={() => setActiveSubView('dashboard')}
                className="text-xs font-black text-amber-600 hover:underline cursor-pointer"
              >
                ← Back to Dashboard Hub
              </button>
              <h2 className="text-md font-extrabold text-[#475569]">REWARDS & GIFTS LEDGER</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Stars status card */}
              <div className="bg-white border-2 border-amber-200/60 p-6 rounded-3xl space-y-4">
                <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center text-xl font-bold">
                  ⭐
                </div>
                <div>
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">Active Star Coins</h4>
                  <p className="text-3xl font-black text-slate-800">{stars} XP Coins</p>
                </div>
                <p className="text-[11px] text-[#8b91a5] font-semibold leading-relaxed">
                  Earned by solving dynamic math, choosing positive honesty behaviors, and logging hand hygiene.
                </p>
                
                <button 
                  onClick={() => {
                    setStars(prev => prev + 50);
                    alert("🎉 Parent validated offline bedroom tidiness! Assigned +50 free Star Coins!");
                  }}
                  className="bg-amber-500 hover:bg-amber-653 text-slate-950 font-black text-xs px-4 py-2 rounded-xl w-full"
                >
                  Parent Signature XP (+50 Stars)
                </button>
              </div>

              {/* Badges card */}
              <div className="bg-white border-2 border-emerald-200/60 p-6 rounded-3xl space-y-4">
                <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-555 flex items-center justify-center text-xl font-bold">
                  🏅
                </div>
                <div>
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">Unlocked Badges</h4>
                  <p className="text-3xl font-black text-slate-800">{badges.length} Medals</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {badges.map((b) => (
                    <span key={b} className="bg-emerald-50 text-emerald-800 text-[10px] font-bold px-2 py-1 rounded-lg border border-emerald-200">
                      🦁 {b}
                    </span>
                  ))}
                </div>
                <button 
                  onClick={() => {
                    const newB = prompt("Enter custom achievement badge name (e.g. Bedmaker Champ):", "Bedmaker Champ");
                    if (newB) {
                      setBadges(prev => [...prev, newB]);
                    }
                  }}
                  className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-black text-xs px-4 py-2 rounded-xl w-full"
                >
                  Issue New Badge Medal
                </button>
              </div>

              {/* Certificates card */}
              <div className="bg-white border-2 border-purple-200/60 p-6 rounded-3xl space-y-4">
                <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-650 flex items-center justify-center text-xl font-bold">
                  📜
                </div>
                <div>
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">Value Certificates</h4>
                  <p className="text-3xl font-black text-slate-800">{certificates.length} Issued</p>
                </div>
                <p className="text-[11px] text-slate-450 leading-relaxed font-semibold">
                  Print custom validation diplomas displaying your child's moral virtue milestones.
                </p>
                <div className="border border-purple-100 p-2.5 rounded-xl bg-purple-50/50 text-[10px] text-purple-900 font-bold block">
                  🛡️ Active: Values Foundation Award
                </div>
                <button
                  onClick={() => {
                    alert(`🖨️ Initializing local print job for: values_starter_certificate.pdf. Ready for Aarav's showcase!`);
                  }}
                  className="bg-purple-650 hover:bg-purple-700 text-white font-black text-xs px-4 py-2 rounded-xl w-full"
                >
                  Print Active Certificate Card
                </button>
              </div>

            </div>

          </div>
        )}

        {/* VIEW F: SUBSCRIPTION PAGE & PLANS */}
        {activeSubView === 'subscription' && (
          <div className="space-y-8 animate-fade-in text-left">
            
            <div className="flex items-center justify-between border-b pb-4">
              <button 
                onClick={() => setActiveSubView('dashboard')}
                className="text-xs font-black text-indigo-700 hover:underline cursor-pointer"
              >
                ← Back to Dashboard Hub
              </button>
              <h2 className="text-md font-extrabold text-[#475569]">UPGRADE PLAN & GATEWAYS</h2>
            </div>

            {/* Simulated payment overlay indicator */}
            {paySuccess && (
              <div className="p-4 bg-emerald-50 text-emerald-805 font-black border border-emerald-300 rounded-3xl text-center space-y-1.5 animate-bounce">
                <span className="text-4xl block">✨💳✨</span>
                <p className="text-sm">Payment Processed Successfully! You are now fully unlocked as a GrowGood Premium Member.</p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
              
              {/* Product Pricing Matrix */}
              <div className="space-y-4">
                <h3 className="text-xl font-black text-slate-850">GrowGood Premium Package Plans</h3>
                <p className="text-xs text-slate-450 leading-relaxed font-bold">
                  Unlock immersive child companion libraries, ethical story generators, infinite custom quests, and direct tracking of kid routines. Cancel anytime.
                </p>

                <div className="space-y-3">
                  
                  {/* Free plan */}
                  <label className="flex items-center justify-between p-4 bg-white border-2 rounded-2xl cursor-pointer hover:border-indigo-150 transition-all border-slate-205">
                    <div className="flex items-start gap-3">
                      <input 
                        type="radio" 
                        name="plan" 
                        checked={selectedPlan === 'free'}
                        onChange={() => setSelectedPlan('free')}
                        className="mt-1 accent-indigo-650"
                      />
                      <div>
                        <h4 className="text-xs font-black text-slate-800">Basic Free Trial Session</h4>
                        <p className="text-[10px] text-slate-400 font-semibold leading-normal">Access to 8 syllabus screens and 3 preview products.</p>
                      </div>
                    </div>
                    <span className="font-mono text-xs font-black text-slate-700">$0.00</span>
                  </label>

                  {/* Premium Monthly */}
                  <label className="flex items-center justify-between p-4 bg-white border-2 rounded-2xl cursor-pointer hover:border-indigo-150 transition-all border-purple-355 shadow-xs">
                    <div className="flex items-start gap-3">
                      <input 
                        type="radio" 
                        name="plan" 
                        checked={selectedPlan === 'monthly'}
                        onChange={() => setSelectedPlan('monthly')}
                        className="mt-1 accent-indigo-655"
                      />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h4 className="text-xs font-black text-slate-800">Premium Monthly Plan</h4>
                          <span className="bg-purple-100 text-purple-800 text-[7px] font-black px-1.5 rounded uppercase font-mono">Popular</span>
                        </div>
                        <p className="text-[10px] text-slate-400 font-semibold leading-normal">Full customizable AI storytelling companion access billed monthly.</p>
                      </div>
                    </div>
                    <span className="font-mono text-xs font-black text-slate-800">$9.99/mo</span>
                  </label>

                  {/* Premium Annual */}
                  <label className="flex items-center justify-between p-4 bg-white border-2 rounded-2xl cursor-pointer hover:border-indigo-150 transition-all border-slate-205">
                    <div className="flex items-start gap-3">
                      <input 
                        type="radio" 
                        name="plan" 
                        checked={selectedPlan === 'annual'}
                        onChange={() => setSelectedPlan('annual')}
                        className="mt-1 accent-indigo-655"
                      />
                      <div>
                        <div className="flex items-center gap-1.5 font-bold">
                          <h4 className="text-xs font-black text-slate-800">Premium Annual Package</h4>
                          <span className="bg-emerald-100 text-emerald-800 text-[7px] font-black px-1.5 rounded uppercase font-mono">Save 35%</span>
                        </div>
                        <p className="text-[10px] text-slate-400 font-semibold leading-normal">12 Full months of premium classroom guides, story builders & store keys.</p>
                      </div>
                    </div>
                    <span className="font-mono text-xs font-black text-slate-700">$59.99/yr</span>
                  </label>

                </div>
              </div>

              {/* PAYMENT REGION GATEWAY AND PORTAL */}
              <div className="bg-white border-2 border-slate-200 p-6 rounded-[28px] shadow-xs space-y-5">
                <div className="flex items-center justify-between border-b pb-3">
                  <span className="text-[10px] uppercase font-black text-slate-400">Secure Billing Terminal</span>
                  <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-155">
                    <button
                      onClick={() => { setPaymentRegion('India'); setSelectedPaymentMethod('UPI'); }}
                      className={`px-2.5 py-1 text-[9px] font-black rounded-lg cursor-pointer transition-all ${
                        paymentRegion === 'India' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      India Gateway
                    </button>
                    <button
                      onClick={() => { setPaymentRegion('International'); setSelectedPaymentMethod('Stripe'); }}
                      className={`px-2.5 py-1 text-[9px] font-black rounded-lg cursor-pointer transition-all ${
                        paymentRegion === 'International' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      International
                    </button>
                  </div>
                </div>

                {/* Gateway Methods List */}
                <div className="space-y-4 select-none">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Select Payment Method:</span>
                  
                  {paymentRegion === 'India' ? (
                    <div className="grid grid-cols-2 gap-2">
                      {['Razorpay', 'UPI', 'Google Pay', 'PhonePe', 'Paytm', 'Credit Card', 'Debit Card', 'Net Banking'].map((g) => (
                        <button
                          key={g}
                          onClick={() => setSelectedPaymentMethod(g)}
                          className={`p-2.5 rounded-xl text-xs font-bold text-center border cursor-pointer transition-all ${
                            selectedPaymentMethod === g ? 'bg-indigo-50 border-indigo-305 text-indigo-900 font-black' : 'bg-white hover:bg-slate-50 border-slate-200'
                          }`}
                        >
                          💸 {g}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      {['Stripe', 'Visa', 'Mastercard', 'American Express', 'Apple Pay'].map((g) => (
                        <button
                          key={g}
                          onClick={() => setSelectedPaymentMethod(g)}
                          className={`p-2.5 rounded-xl text-xs font-bold text-center border cursor-pointer transition-all ${
                            selectedPaymentMethod === g ? 'bg-indigo-50 border-indigo-305 text-indigo-900 font-black' : 'bg-white hover:bg-slate-50 border-slate-200'
                          }`}
                        >
                          🌍 {g}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Real-time details submission */}
                <form onSubmit={processPremiumCheckout} className="space-y-3.5 pt-4 border-t border-slate-100 text-left">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-black text-slate-400">Cardholder/Payer Name:</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. Sunita Sharma"
                      value={parentName}
                      onChange={(e) => setParentName(e.target.value)}
                      className="bg-slate-50 border border-slate-200 focus:bg-white text-xs text-[#1e293b] font-bold rounded-xl px-4 py-2.5 w-full focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-black text-slate-400">Emergency Parent pin protection:</label>
                    <input 
                      type="password" 
                      required
                      maxLength={4}
                      placeholder="4 Digit PIN" 
                      value={parentPin}
                      onChange={(e) => setParentPin(e.target.value)}
                      className="bg-slate-50 border border-slate-200 focus:bg-white text-xs font-mono text-[#1e293b] rounded-xl px-4 py-2.5 w-full focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-150">
                    <p className="text-[9.5px] font-bold text-slate-500 leading-normal">
                      🔒 <strong>SSL Security Pass</strong>: By pressing trigger payout, you authorize simulated secure direct debit transactions. Billed on secure 256-bit encryption.
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={isPaying}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-black py-3 rounded-xl text-xs w-full cursor-pointer transition-all flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    {isPaying ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Verifying {selectedPaymentMethod}...</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4 text-indigo-200" />
                        <span>Activate growgood.premium via {selectedPaymentMethod}</span>
                      </>
                    )}
                  </button>
                </form>

              </div>

            </div>

          </div>
        )}

        {/* VIEW G: THE PROFILE SELECTION PAGE AND PARENT CONSOLE */}
        {activeSubView === 'profile_details' && (
          <div className="space-y-8 animate-fade-in text-left">
            
            <div className="flex items-center justify-between border-b pb-4">
              <button 
                onClick={() => setActiveSubView('dashboard')}
                className="text-xs font-black text-purple-700 hover:underline cursor-pointer"
              >
                ← Back to Dashboard Hub
              </button>
              <h2 className="text-md font-extrabold text-[#475569]">PARENT SECURE CONTROLS MANAGER</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              
              {/* Profile sub-tab buttons */}
              <div className="space-y-1">
                {[
                  { id: 'parent', name: 'Parent Profile config', icon: '👤' },
                  { id: 'children', name: 'Child Profiles Custom', icon: '🧒' },
                  { id: 'billing', name: 'Subscription & Billing', icon: '💳' },
                  { id: 'orders', name: 'Order History Ledger', icon: '🛍️' },
                  { id: 'settings', name: 'Operational Settings', icon: '⚙️' },
                  { id: 'help', name: 'Help Center FAQ', icon: '🤝' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveProfileTab(tab.id as any)}
                    className={`w-full flex items-center justify-between p-3 rounded-xl text-xs font-black text-left cursor-pointer border transition-all ${
                      activeProfileTab === tab.id 
                        ? 'bg-purple-650 text-white border-purple-700' 
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span>{tab.icon}</span>
                      <span>{tab.name}</span>
                    </span>
                  </button>
                ))}
              </div>

              {/* Working active area */}
              <div className="md:col-span-3 bg-white border border-slate-200 rounded-[28px] p-6 shadow-xs min-h-[420px]">
                
                {activeProfileTab === 'parent' && (
                  <div className="space-y-5">
                    <h3 className="text-xl font-black text-slate-800">Parent Profile Configuration</h3>
                    <p className="text-xs text-slate-400 font-bold leading-normal uppercase">Authorized Personnel Card</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-black text-slate-400">Payer Name:</label>
                        <input
                          type="text"
                          value={parentName}
                          onChange={(e) => setParentName(e.target.value)}
                          className="bg-slate-50 border border-slate-200 text-xs text-slate-800 font-black p-2.5 rounded-xl w-full focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-black text-slate-400">Emergency Control Pin Code (4 Digits):</label>
                        <input
                          type="password"
                          value={parentPin}
                          onChange={(e) => setParentPin(e.target.value)}
                          className="bg-slate-50 border border-slate-200 text-xs font-mono text-slate-800 font-bold p-2.5 rounded-xl w-full focus:outline-none"
                        />
                      </div>

                    </div>

                    <div className="bg-purple-50 p-4 rounded-xl border border-purple-100 flex items-start gap-2.5">
                      <ShieldCheck className="w-5 h-5 text-purple-700 mt-0.5" />
                      <div className="text-xs leading-normal font-semibold text-purple-900">
                        <strong>Parent Gatekeeper Standard</strong>: This PIN is required when purchasing premium educational toys or reviewing child routine settings.
                      </div>
                    </div>
                  </div>
                )}

                {activeProfileTab === 'children' && (
                  <div className="space-y-5">
                    <h3 className="text-xl font-black text-slate-800">Child Settings Sandbox</h3>
                    <p className="text-xs text-slate-405 font-bold uppercase">Customize Aarav's dynamic profile</p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-black text-slate-400">Child Display Name:</label>
                        <input 
                          type="text"
                          value={childName}
                          onChange={(e) => setChildName(e.target.value)}
                          className="bg-slate-50 border border-slate-200 text-xs text-slate-800 font-black p-2.5 rounded-xl focus:outline-none w-full"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-black text-slate-400">Estimated Age (yrs):</label>
                        <select
                          value={childAge}
                          onChange={(e) => setChildAge(Number(e.target.value))}
                          className="bg-slate-50 border text-xs text-slate-850 font-bold p-2.5 rounded-xl w-full focus:outline-none"
                        >
                          {[3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => (
                            <option key={n} value={n}>{n} Years Old</option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-black text-slate-400">Primary Core Interest:</label>
                        <select
                          value={childInterest}
                          onChange={(e) => setChildInterest(e.target.value)}
                          className="bg-slate-50 border text-xs text-slate-850 font-bold p-2.5 rounded-xl w-full focus:outline-none"
                        >
                          {['Science', 'Storybooks', 'Outer Space', 'Animals', 'Arts & Crafts'].map(n => (
                            <option key={n} value={n}>{n}</option>
                          ))}
                        </select>
                      </div>

                    </div>
                  </div>
                )}

                {activeProfileTab === 'billing' && (
                  <div className="space-y-5">
                    <h3 className="text-xl font-black text-slate-800">Subscription & Billing Portal</h3>
                    <p className="text-xs text-[#8b91a5] font-bold uppercase">Membership records</p>

                    <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex items-center justify-between">
                      <div>
                        <span className="text-xs text-slate-400 block font-black uppercase">Current Active Level</span>
                        <p className="text-md font-black text-slate-800 mt-1">
                          {isPremiumUser ? 'Premium Companion Yearly Pack' : 'Free Basic Sandbox Session'}
                        </p>
                      </div>

                      <button
                        onClick={() => setActiveSubView('subscription')}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs px-4 py-2 rounded-xl"
                      >
                        Modify Plans
                      </button>
                    </div>
                  </div>
                )}

                {activeProfileTab === 'orders' && (
                  <div className="space-y-5">
                    <h3 className="text-xl font-black text-slate-800">Order History Ledger</h3>
                    <p className="text-xs text-[#8b91a5] font-bold uppercase">Store merchandise purchases</p>

                    <div className="space-y-3">
                      {orderHistory.map((order) => (
                        <div key={order.id} className="border border-slate-200 p-4 rounded-xl bg-slate-50/50 hover:bg-slate-50 flex items-center justify-between text-left">
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-xs font-black text-slate-800">{order.id}</span>
                              <span className="text-[9px] bg-indigo-50 text-indigo-805 font-bold px-1.5 py-0.5 rounded uppercase">{order.status}</span>
                            </div>
                            <span className="text-[10px] text-slate-450 block font-semibold">{order.items}</span>
                          </div>

                          <div className="text-right">
                            <span className="font-mono text-xs font-black text-slate-800">${order.total}</span>
                            <span className="text-[9px] text-[#8b91a5] block mt-1">{order.date}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeProfileTab === 'settings' && (
                  <div className="space-y-5">
                    <h3 className="text-xl font-black text-slate-800">Operational System Parameters</h3>
                    <p className="text-xs text-[#8b91a5] font-bold uppercase">Sandbox safety</p>

                    <div className="space-y-3">
                      
                      <label className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-150 cursor-pointer">
                        <div>
                          <h4 className="text-xs font-black text-slate-805">Background audio & companion guides</h4>
                          <p className="text-[10px] text-slate-450 leading-normal font-semibold">Play soft values songs or guidance loops for kids.</p>
                        </div>
                        <input 
                          type="checkbox"
                          checked={audioEnabled}
                          onChange={() => setAudioEnabled(!audioEnabled)}
                          className="w-5 h-5 accent-purple-650"
                        />
                      </label>

                    </div>
                  </div>
                )}

                {activeProfileTab === 'help' && (
                  <div className="space-y-5 text-left">
                    <h3 className="text-xl font-black text-slate-800">Help Center & FAQ Guides</h3>
                    <p className="text-xs text-[#8b91a5] font-bold uppercase text-left">Customer assist</p>

                    <div className="space-y-3 font-semibold text-xs leading-normal">
                      <div className="bg-slate-50 border p-3 rounded-lg text-left">
                        <p className="font-black text-slate-800">Q: Is GrowGood entirely child-safe and COPPA vended?</p>
                        <p className="text-slate-500 text-[11px] mt-1">A: Absolutely. No third-party analytical cookies or external advertising exist inside this dojo sandbox workspace.</p>
                      </div>

                      <div className="bg-slate-50 border p-3 rounded-lg text-left">
                        <p className="font-black text-slate-800">Q: How do children claim their dynamic certificates?</p>
                        <p className="text-slate-500 text-[11px] mt-1">A: Once they complete primary tasks inside active habit lists, parents signatures generate dynamic values credentials ready for custom local pdf prints.</p>
                      </div>
                    </div>
                  </div>
                )}

              </div>
            </div>

          </div>
        )}

      </main>

      {/* FOOTER SECTION */}
      <footer id="growgood-premium-footer" className="mt-auto border-t border-slate-200/60 bg-slate-50/55 py-12 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 text-left">
          
          <div className="space-y-3">
            <div className="flex items-center gap-2 select-none">
              <span className="text-2xl">🌱</span>
              <span className="font-black text-slate-800 text-md">GrowGood Academy</span>
            </div>
            <p className="text-[#8b91a5] text-xs leading-relaxed font-bold">
              Parent-focused workspace building daily moral behaviors, healthy hygiene records, standard phonics, and general science knowledge through playful companion books.
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="text-[10px] uppercase tracking-widest font-black text-slate-400">Classroom Modules</h4>
            <div className="grid grid-cols-1 gap-2 text-xs font-bold text-[#8b91a5]">
              <span onClick={() => { setSelectedLearnCategory('subjects'); setActiveSubView('learn_details'); }} className="hover:text-purple-650 cursor-pointer text-left">• School Subjects Prep</span>
              <span onClick={() => { setSelectedLearnCategory('ethics'); setActiveSubView('learn_details'); }} className="hover:text-purple-650 cursor-pointer text-left">• Ethics & Character Tree</span>
              <span onClick={() => { setSelectedLearnCategory('habits'); setActiveSubView('learn_details'); }} className="hover:text-purple-650 cursor-pointer text-left">• Household Habits Log</span>
              <span onClick={() => { setSelectedLearnCategory('hygiene'); setActiveSubView('learn_details'); }} className="hover:text-purple-650 cursor-pointer text-left">• Hygiene Countdown</span>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-[10px] uppercase tracking-widest font-black text-slate-400">Store Catalog</h4>
            <div className="grid grid-cols-1 gap-2 text-xs font-bold text-[#8b91a5]">
              <span onClick={() => { setSelectedStoreCat('Educational Toys'); setActiveSubView('store_details'); }} className="hover:text-pink-600 cursor-pointer text-left">• Sensory Logic Blocks</span>
              <span onClick={() => { setSelectedStoreCat('Books'); setActiveSubView('store_details'); }} className="hover:text-pink-600 cursor-pointer text-left">• Customizable Companion Booklets</span>
              <span onClick={() => { setSelectedStoreCat('Clothing'); setActiveSubView('store_details'); }} className="hover:text-pink-600 cursor-pointer text-left">• Combed Comfy Cotton Polo</span>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-[10px] uppercase tracking-widest font-black text-slate-400">Security Guard Rails</h4>
            <p className="text-[10.5px] text-[#8b91a5] font-semibold leading-relaxed">
              Protected by SSL 256-bit parent authorization pin control gates. COPPA certified zero third-party share policy.
            </p>
          </div>

        </div>

        <div className="max-w-6xl mx-auto pt-8 mt-8 border-t border-slate-200/50 flex flex-col sm:flex-row items-center justify-between text-[#8b91a5] text-[10px] font-bold">
          <p>© 2026 GrowGood Parent Educational Systems. All rights reserved globally.</p>
          <p>Created for Ashit and GrowGood Scholars</p>
        </div>
      </footer>

      {/* UPGRADE POPUP MODAL FOR FREE USERS TO UNLOCK ADVENTURES */}
      <AnimatePresence>
        {upgradePopupOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-6 md:p-8 max-w-sm w-full shadow-2xl relative text-center border-4 border-purple-100"
            >
              <button 
                onClick={() => setUpgradePopupOpen(false)}
                className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-slate-100 text-slate-450 hover:text-slate-800 transition-colors"
              >
                ✕ Close
              </button>

              <div className="space-y-4 text-center">
                <span className="text-5xl block animate-bounce">🗝️🛡️✨</span>
                
                <div className="space-y-1.5">
                  <span className="bg-amber-150 text-amber-800 text-[8.5px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-widest inline-block">
                    Locked Quest Feature
                  </span>
                  <h3 className="text-xl font-black text-slate-800 tracking-tight">Personalized Adventures Key</h3>
                  <p className="text-slate-450 text-xs leading-relaxed font-semibold">
                    You have chosen the customized premium {selectedAdventureItem} quest! To run choice-tree story generation directly, please activate companion membership.
                  </p>
                </div>

                {/* Simulated subscription buttons */}
                <div className="space-y-2 pt-2">
                  
                  <button
                    onClick={() => {
                      setUpgradePopupOpen(false);
                      setActiveSubView('subscription');
                    }}
                    className="w-full bg-gradient-to-r from-purple-600 to-indigo-650 hover:opacity-90 text-white font-black py-3 rounded-xl text-xs transition-opacity cursor-pointer shadow-md border-b-4 border-purple-900"
                  >
                    Upgrade Now ($9.99/mo)
                  </button>

                  <button
                    onClick={() => {
                      setUpgradePopupOpen(false);
                      setIsPremiumUser(true);
                      setActiveSubView('adventure_details');
                      alert("🔑 Continue Free: Activating sandbox companion preview layout for Aarav!");
                    }}
                    className="w-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-extrabold py-2.5 rounded-xl text-xs transition-colors cursor-pointer border border-emerald-300"
                  >
                    Continue Free (Simulated Demo Pass)
                  </button>

                  <button
                    onClick={() => setUpgradePopupOpen(false)}
                    className="w-full bg-slate-50 hover:bg-slate-100 text-slate-600 font-extrabold py-2.5 rounded-xl text-xs transition-colors cursor-pointer"
                  >
                    Maybe Later
                  </button>

                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
