import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { 
  Award, 
  Star, 
  Trophy, 
  Sparkles, 
  RefreshCw, 
  CheckCircle2, 
  Gift, 
  X, 
  Volume2, 
  TrendingUp, 
  Calendar, 
  Flame, 
  Heart, 
  Smile, 
  Lock, 
  Compass, 
  HelpCircle 
} from "lucide-react";
import confetti from "canvas-confetti";
import { AudioManager } from "../services/audio/AudioManager";

// Define the 8 Tree growth stages matching specifications
const TREE_STAGES = [
  { name: "Seed", emoji: "🌱", desc: "A little seed filled with hope! Water list tasks to grow." },
  { name: "Sprout", emoji: "🌿", desc: "Bursting into life! Tiny green leaves are showing up." },
  { name: "Small Plant", emoji: "🪴", desc: "Stretching high towards the sun, building strong roots." },
  { name: "Young Tree", emoji: "🌳", desc: "Forming thick bark and small branching arms." },
  { name: "Growing Tree", emoji: "🌲", desc: "Lush evergreen branches spreading sweet mountain air." },
  { name: "Big Tree", emoji: "🌴", desc: "Fully grown shade sheltering helpful forest friends!" },
  { name: "Magic Tree", emoji: "✨🌳✨", desc: "Glows in the dark with magical golden starlight apples!" },
  { name: "Legendary Tree", emoji: "👑🌳👑", desc: "The ultimate tree of ultimate kindness. Ancient and wise!" }
];

interface RewardsWorldProps {
  userProfile: any;
  onUpdateProfile?: (updated: any) => void;
  currentUser: any;
  isGuest: boolean;
  onClose: () => void;
  showToast: (msg: string, type: "success" | "info" | "warning" | "error" | "premium") => void;
}

export default function RewardsWorldV2({
  userProfile,
  onUpdateProfile,
  currentUser,
  isGuest,
  onClose,
  showToast
}: RewardsWorldProps) {
  // Local active child tracking
  const activeChildId = userProfile?.activeChildId || "default-explorer";
  const childName = userProfile?.name || "Little Explorer";

  // State Management
  const [loading, setLoading] = useState<boolean>(true);
  const [stars, setStars] = useState<number>(120);
  const [xp, setXp] = useState<number>(100);
  const [level, setLevel] = useState<number>(1);
  const [tickets, setTickets] = useState<number>(1);
  const [lifetimeRewards, setLifetimeRewards] = useState<number>(2);

  // Tree parameters
  const [treeStageIndex, setTreeStageIndex] = useState<number>(0);
  const [treeXp, setTreeXp] = useState<number>(20); // 0 to 100 for next growth stage

  // Daily trackers (stored as calendar date strings e.g., "2026-06-21")
  const [lastSpinDate, setLastSpinDate] = useState<string>("");
  const [lastChestDate, setLastChestDate] = useState<string>("");
  const [lastCardDate, setLastCardDate] = useState<string>("");

  // UI Interactive States
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [wheelRotation, setWheelRotation] = useState<number>(0);
  const [selectedMysteryCard, setSelectedMysteryCard] = useState<number | null>(null);
  const [flippedCards, setFlippedCards] = useState<boolean>(false);
  const [mysteryRewards, setMysteryRewards] = useState<any[]>([]);
  const [chestState, setChestState] = useState<"closed" | "shaking" | "open">("closed");

  // Celebration Overlay State
  const [celebrationDetails, setCelebrationDetails] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    starsWon: number;
    xpWon: number;
    ticketsWon: number;
  }>({
    isOpen: false,
    title: "Amazing!",
    description: "You've earned a magical reward!",
    starsWon: 0,
    xpWon: 0,
    ticketsWon: 0
  });

  const todayStr = new Date().toLocaleDateString("en-US");

  // Load Reward State on mount / childId changes
  useEffect(() => {
    loadRewardData();
  }, [activeChildId]);

  // Load from Firebase or LocalStorage
  const loadRewardData = async () => {
    setLoading(true);
    try {
      if (isGuest || !currentUser) {
        // Guest mode - fetch from localStorage
        const stored = localStorage.getItem(`gg_rewards_v2_${activeChildId}`);
        if (stored) {
          const parsed = JSON.parse(stored);
          setStars(parsed.stars ?? 120);
          setXp(parsed.xp ?? 100);
          setLevel(parsed.level ?? 1);
          setTickets(parsed.tickets ?? 1);
          setLifetimeRewards(parsed.lifetimeRewards ?? 2);
          setTreeStageIndex(parsed.treeStageIndex ?? 0);
          setTreeXp(parsed.treeXp ?? 10);
          setLastSpinDate(parsed.lastSpinDate ?? "");
          setLastChestDate(parsed.lastChestDate ?? "");
          setLastCardDate(parsed.lastCardDate ?? "");
        } else {
          // Starter bootstrap for Guest
          setStars(120);
          setXp(100);
          setLevel(1);
          setTickets(1);
          setLifetimeRewards(2);
          setTreeStageIndex(0);
          setTreeXp(10);
          setLastSpinDate("");
          setLastChestDate("");
          setLastCardDate("");
        }
      } else {
        // Authenticated mode - fetch from child document in Firestore
        const docRef = doc(db, "users", currentUser?.uid || '', "children", activeChildId);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists() && docSnap.data().rewardsWorldV2) {
          const rData = docSnap.data().rewardsWorldV2;
          setStars(rData.stars ?? 120);
          setXp(rData.xp ?? 100);
          setLevel(rData.level ?? 1);
          setTickets(rData.tickets ?? 1);
          setLifetimeRewards(rData.lifetimeRewards ?? 2);
          setTreeStageIndex(rData.treeStageIndex ?? 0);
          setTreeXp(rData.treeXp ?? 10);
          setLastSpinDate(rData.lastSpinDate ?? "");
          setLastChestDate(rData.lastChestDate ?? "");
          setLastCardDate(rData.lastCardDate ?? "");
        } else {
          // No rewardsWorldV2 state yet, bootstrap based on child points/level or standard defaults
          const existingPoints = docSnap.exists() ? (docSnap.data().points || 100) : 100;
          const existingLevel = docSnap.exists() ? (docSnap.data().level || 1) : 1;
          
          const initialData = {
            stars: existingPoints,
            xp: existingPoints,
            level: existingLevel,
            tickets: 1,
            lifetimeRewards: 0,
            treeStageIndex: 0,
            treeXp: 15,
            lastSpinDate: "",
            lastChestDate: "",
            lastCardDate: ""
          };
          
          setStars(initialData.stars);
          setXp(initialData.xp);
          setLevel(initialData.level);
          setTickets(initialData.tickets);
          setLifetimeRewards(initialData.lifetimeRewards);
          setTreeStageIndex(initialData.treeStageIndex);
          setTreeXp(initialData.treeXp);
          setLastSpinDate(initialData.lastSpinDate);
          setLastChestDate(initialData.lastChestDate);
          setLastCardDate(initialData.lastCardDate);

          // Write initial state to child
          await setDoc(docRef, { rewardsWorldV2: initialData }, { merge: true });
        }
      }
    } catch (err) {
      console.error("Failed to load rewards state to rewards world v2: ", err);
    } finally {
      setLoading(false);
    }
  };

  // Persist State to Firestore / LocalStorage
  const saveRewardData = async (updates: {
    stars: number;
    xp: number;
    level: number;
    tickets: number;
    lifetimeRewards: number;
    treeStageIndex: number;
    treeXp: number;
    lastSpinDate: string;
    lastChestDate: string;
    lastCardDate: string;
  }) => {
    try {
      if (isGuest || !currentUser) {
        // Save to LocalStorage
        localStorage.setItem(`gg_rewards_v2_${activeChildId}`, JSON.stringify(updates));
      } else {
        // Save to Firestore under child profile document inside `rewardsWorldV2`
        const docRef = doc(db, "users", currentUser?.uid || '', "children", activeChildId);
        await setDoc(docRef, { 
          rewardsWorldV2: updates,
          points: updates.xp, // sync standard points field
          level: updates.level // sync standard level field
        }, { merge: true });

        // Maintain global synced profile state if currently selected profile matches
        if (onUpdateProfile && userProfile) {
          onUpdateProfile({
            ...userProfile,
            points: updates.stars, // Stars currency
            level: updates.level
          });
        }
      }
    } catch (err) {
      console.error("Firestore serialization failed for rewardsWorldState: ", err);
    }
  };

  // Standard calculation for XP needed for next level-up
  const getXpThreshold = (lvl: number) => {
    return lvl * 150 + 100;
  };

  // Unified rewards and tree growth trigger engine
  const earnReward = (
    title: string,
    desc: string,
    starsWon: number,
    xpWon: number,
    ticketsWon: number = 0
  ) => {
    AudioManager.play('reward');

    // Trigger local particle spray
    confetti({
      particleCount: 140,
      spread: 90,
      origin: { y: 0.6 }
    });

    // 1. Calculate new metrics
    const newStars = stars + starsWon;
    let newXp = xp + xpWon;
    let newLevel = level;
    let newTickets = tickets + ticketsWon;
    const newLifetime = lifetimeRewards + 1;

    // Monitor account Level Up
    let nextThreshold = getXpThreshold(newLevel);
    while (newXp >= nextThreshold) {
      newXp -= nextThreshold;
      newLevel += 1;
      nextThreshold = getXpThreshold(newLevel);
      showToast(`🌟 LEVEL UP! ${childName} rose to Level ${newLevel}! 🚀`, "success");
    }

    // 2. Grow the Kindness Tree
    // Every reward or lesson completed grants Tree XP. Tree Stage grows automatically
    let newTreeStage = treeStageIndex;
    let newTreeXp = treeXp + Math.max(10, xpWon); // Tree grows proportional to XP

    if (newTreeXp >= 100) {
      newTreeXp -= 100;
      if (newTreeStage < TREE_STAGES.length - 1) {
        newTreeStage += 1;
        // Trigger Magnificent Tree Growth Celebration!
        setTimeout(() => {
          triggerGrowthConfetti();
          showToast(`✨ HORRAY! Your Kindness Tree grew into a ${TREE_STAGES[newTreeStage].name}! 🌱➡️🌳`, "success");
        }, 800);
      } else {
        newTreeXp = 100; // Cap at Legendary status
      }
    }

    // Update state variables
    setStars(newStars);
    setXp(newXp);
    setLevel(newLevel);
    setTickets(newTickets);
    setLifetimeRewards(newLifetime);
    setTreeStageIndex(newTreeStage);
    setTreeXp(newTreeXp);

    // Save immediately to DB
    const payload = {
      stars: newStars,
      xp: newXp,
      level: newLevel,
      tickets: newTickets,
      lifetimeRewards: newLifetime,
      treeStageIndex: newTreeStage,
      treeXp: newTreeXp,
      lastSpinDate,
      lastChestDate,
      lastCardDate
    };
    saveRewardData(payload);

    // Display Celebration popup overlay
    setCelebrationDetails({
      isOpen: true,
      title,
      description: desc,
      starsWon,
      xpWon,
      ticketsWon
    });
  };

  const triggerGrowthConfetti = () => {
    AudioManager.play('success');
    // Multi-color beautiful fan
    const end = Date.now() + (2 * 1000);
    const colors = ["#fbbf24", "#34d399", "#60a5fa", "#f43f5e"];

    (function frame() {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: colors
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: colors
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    }());
  };

  // Section 2: Spin the Wheel logic
  const handleSpinWheel = () => {
    if (isSpinning) return;
    if (lastSpinDate === todayStr) {
      showToast("❌ Already spun today! Come back tomorrow for another spin! 🎡", "warning");
      return;
    }

    AudioManager.play('tap');
    setIsSpinning(true);

    // Define slices
    const segments = [
      { name: "10 Stars", value: 10, type: "stars", t: 0 },
      { name: "XP Boost (+20 XP)", value: 20, type: "xp", t: 0 },
      { name: "50 Stars", value: 50, type: "stars", t: 0 },
      { name: "Treasure Ticket", value: 0, type: "ticket", t: 1 },
      { name: "20 Stars", value: 20, type: "stars", t: 0 },
      { name: "100 Stars Jackpot!", value: 100, type: "stars", t: 0 },
    ];

    const randomSegmentIndex = Math.floor(Math.random() * segments.length);
    const degPerSegment = 360 / segments.length;
    // Calculate final rotation to align segment center with the top pointer (index * degPerSegment + extra spins)
    const extraSpins = 5 * 360; // 5 full loops
    const finalRotation = extraSpins + (360 - (randomSegmentIndex * degPerSegment)) + (degPerSegment / 2);

    setWheelRotation(finalRotation);

    setTimeout(() => {
      setIsSpinning(false);
      const won = segments[randomSegmentIndex];
      const winStars = won.type === "stars" ? won.value : 0;
      const winXp = won.type === "xp" ? won.value : won.type === "stars" ? Math.floor(won.value / 2) : 25;
      const winTickets = won.type === "ticket" ? won.t : 0;

      // Persist daily spun timestamp
      setLastSpinDate(todayStr);
      saveRewardData({
        stars: stars + winStars,
        xp: xp + winXp,
        level,
        tickets: tickets + winTickets,
        lifetimeRewards: lifetimeRewards + 1,
        treeStageIndex,
        treeXp,
        lastSpinDate: todayStr,
        lastChestDate,
        lastCardDate
      });

      earnReward(
        "Fabulous Spin! 🎡",
        `You won ${won.name} from the magical Kindness Wheel!`,
        winStars,
        winXp,
        winTickets
      );
    }, 4000);
  };

  // Section 3: Daily Treasure Chest
  const handleOpenChest = () => {
    if (chestState !== "closed") return;
    if (lastChestDate === todayStr) {
      showToast("❌ Treasure Chest already unlocked today! Come back tomorrow! 💎", "warning");
      return;
    }

    AudioManager.play('tap');
    setChestState("shaking");

    setTimeout(() => {
      setChestState("open");
      
      const starPrizes = [35, 50, 75, 100];
      const xpPrizes = [40, 60, 80];
      
      const winStars = starPrizes[Math.floor(Math.random() * starPrizes.length)];
      const winXp = xpPrizes[Math.floor(Math.random() * xpPrizes.length)];
      const winTickets = Math.random() > 0.6 ? 1 : 0;

      // Save Chest claimed state
      setLastChestDate(todayStr);
      saveRewardData({
        stars: stars + winStars,
        xp: xp + winXp,
        level,
        tickets: tickets + winTickets,
        lifetimeRewards: lifetimeRewards + 1,
        treeStageIndex,
        treeXp,
        lastSpinDate,
        lastChestDate: todayStr,
        lastCardDate
      });

      setTimeout(() => {
        earnReward(
          "Chest Unlocked! 📦✨",
          "Your golden daily chest burst open with brilliant stargems and scrolls!",
          winStars,
          winXp,
          winTickets
        );
        setChestState("closed"); // Reset
      }, 1200);

    }, 1800);
  };

  // Section 4: Mystery Card game
  const handleFlipCard = (cardIdx: number) => {
    if (flippedCards) return;
    if (lastCardDate === todayStr) {
      showToast("❌ Daily Mystery Cards played today! Come back tomorrow!", "warning");
      return;
    }

    AudioManager.play('tap');
    setSelectedMysteryCard(cardIdx);
    
    // Generate 3 randomized prizes
    const prizesPool = [
      { name: "Gold Sparkle Shield", stars: 100, xp: 40, ticket: 0, emoji: "🛡️" },
      { name: "Bronze Pixie Ticket", stars: 40, xp: 80, ticket: 1, emoji: "🎟️" },
      { name: "Super Cosmic Wand", stars: 70, xp: 50, ticket: 0, emoji: "🪄" },
      { name: "Sweet Kindness Blossom", stars: 50, xp: 100, ticket: 0, emoji: "🌸" }
    ];

    // Shuffle pool
    const shuffled = [...prizesPool].sort(() => 0.5 - Math.random());
    setMysteryRewards(shuffled);
    setFlippedCards(true);

    const chosen = shuffled[cardIdx];

    // Safe Update
    setLastCardDate(todayStr);
    saveRewardData({
      stars: stars + chosen.stars,
      xp: xp + chosen.xp,
      level,
      tickets: tickets + chosen.ticket,
      lifetimeRewards: lifetimeRewards + 1,
      treeStageIndex,
      treeXp,
      lastSpinDate,
      lastChestDate,
      lastCardDate: todayStr
    });

    setTimeout(() => {
      earnReward(
        "Mystery Revealed! 🃏✨",
        `You flipped the face-down card and discovered the legendary: ${chosen.name}!`,
        chosen.stars,
        chosen.xp,
        chosen.ticket
      );
    }, 1500);
  };

  const resetCardsState = () => {
    setFlippedCards(false);
    setSelectedMysteryCard(null);
    setMysteryRewards([]);
  };

  // Pre-seed mock actions to grow tree or level up for instant validation
  const performInteractiveDeed = (xpGained: number, name: string) => {
    earnReward(
      "Good Deed Logged! 💖",
      `Outstanding! Logged custom task: "${name}". You earned points & tree nutrition!`,
      15, // 15 Stars
      xpGained, // Custom XP
      0
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto" id="rewards-world-overlay">
      <div className="max-w-6xl w-full bg-indigo-950/95 border-4 border-amber-400 rounded-[35px] text-white p-5 md:p-8 relative max-h-[92vh] overflow-y-auto shadow-2xl flex flex-col gap-6 font-sans">
        
        {/* Header Ribbon bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b-2 border-indigo-900 pb-5">
          <div className="flex items-center gap-3">
            <div className="bg-amber-400 text-indigo-950 p-2.5 rounded-2xl shadow-md">
              <Trophy className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-black uppercase tracking-wider text-amber-300">
                Kidness & Rewards World V2
              </h2>
              <p className="text-xs text-indigo-200 mt-0.5">
                Nurture your magical tree of deeds, spin daily wheels, and unlock secrets!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="bg-amber-400/10 border border-amber-400/40 text-amber-300 text-xs font-black uppercase px-4 py-2 rounded-full flex items-center gap-1.5 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 animate-spin" /> Active Child: {childName}
            </span>
            <button
              onClick={onClose}
              className="bg-slate-900 hover:bg-slate-800 p-2 rounded-full border border-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
              id="rewards-world-close-btn"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="py-20 text-center flex flex-col items-center justify-center gap-4">
            <RefreshCw className="w-10 h-10 text-amber-400 animate-spin" />
            <p className="text-sm font-bold text-indigo-200">Reassembling cosmic rewards wallet modules...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* LEFT / CENTER COLUMN: KINDNESS TREE VIEW & WALLET STATS (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* SECTION: REWARDS WALLET */}
              <div className="bg-gradient-to-r from-indigo-900 to-indigo-850 border border-indigo-800/80 rounded-3xl p-5 shadow-inner">
                <h4 className="text-[11px] font-black text-indigo-300 uppercase tracking-widest flex items-center gap-1">
                  <Smile className="w-3 h-3 text-emerald-400" /> Live Rewards Wallet Balance
                </h4>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
                  
                  {/* Star Tokens */}
                  <div className="bg-indigo-950/60 border border-indigo-900 rounded-2xl p-3 flex items-center gap-3">
                    <div className="bg-amber-400 text-indigo-950 p-2 rounded-xl">
                      <Star className="w-5 h-5 fill-indigo-950" />
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-indigo-300 block">Stars Bal</span>
                      <span className="text-base font-black text-amber-300 font-sans">{stars} ⭐</span>
                    </div>
                  </div>

                  {/* Cumulative XP */}
                  <div className="bg-indigo-950/60 border border-indigo-900 rounded-2xl p-3 flex items-center gap-3">
                    <div className="bg-indigo-500/30 text-indigo-200 p-2 rounded-xl">
                      <TrendingUp className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-indigo-300 block">Level XP</span>
                      <span className="text-base font-black text-teal-300 font-sans">{xp} XP</span>
                    </div>
                  </div>

                  {/* Explorer Tickets */}
                  <div className="bg-indigo-950/60 border border-indigo-900 rounded-2xl p-3 flex items-center gap-3">
                    <div className="bg-pink-500/30 text-pink-300 p-2 rounded-xl">
                      <Gift className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-indigo-300 block">Tickets</span>
                      <span className="text-base font-black text-pink-300 font-sans">{tickets} 🎟️</span>
                    </div>
                  </div>

                  {/* Level Status */}
                  <div className="bg-indigo-950/60 border border-indigo-900 rounded-2xl p-3 flex items-center gap-3">
                    <div className="bg-emerald-505 bg-emerald-500/20 text-emerald-300 p-2 rounded-xl">
                      <Award className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-indigo-300 block">Club Rank</span>
                      <span className="text-sm font-black text-emerald-300 font-sans">Lvl {level}</span>
                    </div>
                  </div>

                </div>

                {/* Section 2: XP PROGRESS SYSTEM BAR */}
                <div className="mt-5 space-y-2 bg-indigo-950/40 p-3.5 rounded-2xl border border-indigo-900">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black uppercase text-indigo-200 tracking-wider">
                      💎 Level {level} Explorer Progress
                    </span>
                    <span className="text-xs font-bold text-teal-300">
                      {xp} / {getXpThreshold(level)} XP
                    </span>
                  </div>

                  {/* Block / track-based styled custom progress bar */}
                  <div className="w-full h-4 bg-indigo-950 border border-indigo-900 rounded-full overflow-hidden flex p-0.5 relative">
                    <div 
                      className="h-full bg-gradient-to-r from-teal-400 to-indigo-400 rounded-full transition-all duration-700"
                      style={{ width: `${Math.min(100, (xp / getXpThreshold(level)) * 100)}%` }}
                    />
                    <span className="absolute inset-0 flex items-center justify-center text-[9px] font-black text-indigo-100 uppercase tracking-widest drop-shadow">
                      {Math.floor((xp / getXpThreshold(level)) * 100)}% to LEVEL {level + 1}
                    </span>
                  </div>
                </div>
              </div>

              {/* SECTION: KINDNESS TREE CENTERPIECE */}
              <div className="bg-gradient-to-b from-indigo-900 to-indigo-950 border border-indigo-850 rounded-[35px] p-6 relative overflow-hidden flex flex-col md:flex-row items-center gap-6 shadow-xl">
                
                {/* Visual Vector SVG Tree drawing */}
                <div className="w-full md:w-1/2 flex justify-center py-4 relative bg-indigo-950/40 p-4 rounded-3xl border border-indigo-900">
                  
                  {/* Absolute positioning sparkles */}
                  <Sparkles className="absolute top-4 left-6 w-5 h-5 text-amber-300 animate-bounce" />
                  <Sparkles className="absolute bottom-8 right-6 w-4 h-4 text-pink-300 animate-pulse" />
                  
                  {/* Dynamic Custom SVG Trunk and Tree components */}
                  <svg viewBox="0 0 200 200" className="w-[180px] h-[180px] filter drop-shadow-[0_8px_16px_rgba(31,41,55,0.4)]">
                    
                    {/* Ground heap */}
                    <path d="M40,170 Q100,165 160,170 T180,180 T20,180 Z" fill="#4B382A" />
                    <path d="M50,172 Q100,168 150,172" fill="none" stroke="#2D1E16" strokeWidth="2" />
                    
                    {/* Level 0: Seed */}
                    {treeStageIndex === 0 && (
                      <g className="animate-bounce">
                        <circle cx="100" cy="165" r="5" fill="#FBBF24" />
                        <path d="M100,165 Q110,155 105,148" fill="none" stroke="#34D399" strokeWidth="2.5" strokeLinecap="round" />
                        <path d="M105,148 Q100,146 101,152" fill="#34D399" />
                      </g>
                    )}

                    {/* Level 1: Sprout */}
                    {treeStageIndex === 1 && (
                      <g>
                        {/* Little stem */}
                        <path d="M100,170 Q100,152 98,135" fill="none" stroke="#8B5CF6" strokeWidth="4" strokeLinecap="round" />
                        <path d="M100,168 Q100,152 98,135" fill="none" stroke="#10B981" strokeWidth="3.5" strokeLinecap="round" />
                        {/* Leaf left */}
                        <path d="M98,145 C85,145 78,135 90,135 Z" fill="#34D399" />
                        {/* Leaf right */}
                        <path d="M98,138 C112,138 120,128 106,128 Z" fill="#059669" />
                      </g>
                    )}

                    {/* Level 2: Small Plant */}
                    {treeStageIndex === 2 && (
                      <g>
                        {/* Main Stem */}
                        <path d="M100,170 Q98,140 102,110" fill="none" stroke="#B45309" strokeWidth="5.5" strokeLinecap="round" />
                        {/* Branches */}
                        <path d="M99,145 Q80,135 75,128" fill="none" stroke="#B45309" strokeWidth="4" strokeLinecap="round" />
                        <path d="M101,130 Q120,120 128,115" fill="none" stroke="#B45309" strokeWidth="4" strokeLinecap="round" />
                        {/* Leaves */}
                        <circle cx="102" cy="105" r="14" fill="#34D399" opacity="0.95" />
                        <circle cx="75" cy="125" r="9" fill="#059669" />
                        <circle cx="128" cy="112" r="10" fill="#10B981" />
                      </g>
                    )}

                    {/* Level 3: Young Tree */}
                    {treeStageIndex === 3 && (
                      <g>
                        {/* Wood trunk */}
                        <path d="M94,170 L98,100 L106,100 L110,170 Z" fill="#78350F" />
                        <path d="M98,115 Q75,100 70,85" fill="none" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
                        <path d="M104,110 Q125,95 130,85" fill="none" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
                        {/* Foliage */}
                        <circle cx="102" cy="85" r="22" fill="#059669" />
                        <circle cx="71" cy="80" r="15" fill="#10B981" />
                        <circle cx="130" cy="80" r="16" fill="#34D399" />
                      </g>
                    )}

                    {/* Level 4: Growing Tree */}
                    {treeStageIndex === 4 && (
                      <g>
                        {/* Bark Tree Trunk */}
                        <path d="M92,170 Q98,120 96,80 T104,80 T108,170" fill="none" stroke="#78350F" strokeWidth="12" strokeLinecap="round" />
                        <path d="M92,110 Q65,90 60,75" fill="none" stroke="#78350F" strokeWidth="6" strokeLinecap="round" />
                        <path d="M108,110 Q135,90 140,75" fill="none" stroke="#78350F" strokeWidth="6" strokeLinecap="round" />
                        {/* Fluffy forest green leaves */}
                        <circle cx="100" cy="65" r="28" fill="#065F46" />
                        <circle cx="60" cy="72" r="20" fill="#047857" />
                        <circle cx="140" cy="72" r="22" fill="#10B981" />
                        <circle cx="100" cy="50" r="18" fill="#34D399" />
                      </g>
                    )}

                    {/* Level 5: Big Tree */}
                    {treeStageIndex === 5 && (
                      <g>
                        {/* Thick trunk */}
                        <path d="M90,170 Q98,110 94,65 T106,65 T110,170" fill="none" stroke="#78350F" strokeWidth="18" strokeLinecap="round" />
                        {/* Arms structure */}
                        <path d="M90,105 Q55,85 50,65" fill="none" stroke="#78350F" strokeWidth="8" strokeLinecap="round" />
                        <path d="M110,105 Q145,85 150,65" fill="none" stroke="#78350F" strokeWidth="8" strokeLinecap="round" />
                        {/* Leaves crown */}
                        <circle cx="100" cy="50" r="32" fill="#065F46" />
                        <circle cx="50" cy="60" r="24" fill="#047857" />
                        <circle cx="150" cy="60" r="24" fill="#059669" />
                        <circle cx="100" cy="30" r="20" fill="#10B981" />
                        {/* Red flowers blossoms */}
                        <circle cx="45" cy="55" r="4" fill="#EF4444" />
                        <circle cx="105" cy="40" r="4" fill="#EF4444" />
                        <circle cx="145" cy="50" r="4" fill="#EF4444" />
                        <circle cx="115" cy="65" r="4" fill="#EF4444" />
                      </g>
                    )}

                    {/* Level 6: Magic Tree */}
                    {treeStageIndex === 6 && (
                      <g>
                        {/* Glowing thick trunk */}
                        <path d="M88,170 Q98,110 94,65 T106,65 T112,170" fill="none" stroke="#78350F" strokeWidth="22" strokeLinecap="round" />
                        <path d="M90,105 Q50,80 40,55" fill="none" stroke="#78350F" strokeWidth="10" strokeLinecap="round" />
                        <path d="M110,105 Q150,80 160,55" fill="none" stroke="#78350F" strokeWidth="10" strokeLinecap="round" />
                        {/* Glowing Leaf crowns */}
                        <circle cx="100" cy="45" r="36" fill="#047857" filter="url(#glow)" />
                        <circle cx="40" cy="55" r="26" fill="#059669" />
                        <circle cx="160" cy="55" r="26" fill="#10B981" />
                        <circle cx="100" cy="24" r="22" fill="#34D399" />
                        <circle cx="75" cy="40" r="16" fill="#6EE7B7 animate-pulse" />
                        {/* Golden starlight apples */}
                        <g fill="#F59E0B">
                          {/* Star 1 */}
                          <polygon points="100,32 102,36 107,36 103,39 105,43 100,41 95,43 97,39 93,36 98,36" />
                          {/* Star 2 */}
                          <polygon points="42,48 44,52 49,52 45,55 47,59 42,57 37,59 39,55 35,52 40,52" />
                          {/* Star 3 */}
                          <polygon points="158,48 160,52 165,52 161,55 163,59 158,57 153,59 155,55 151,52 156,52" />
                          {/* Round Gold fruits */}
                          <circle cx="105" cy="58" r="5" fill="#fbbf24" stroke="#d97706" strokeWidth="1" />
                          <circle cx="70" cy="65" r="5" fill="#fbbf24" stroke="#d97706" strokeWidth="1" />
                          <circle cx="130" cy="62" r="5" fill="#fbbf24" stroke="#d97706" strokeWidth="1" />
                        </g>
                      </g>
                    )}

                    {/* Level 7: Legendary Tree */}
                    {treeStageIndex === 7 && (
                      <g>
                        {/* Gold-lined royal trunk */}
                        <path d="M86,170 Q98,110 94,65 T106,65 T114,170" fill="none" stroke="#D97706" strokeWidth="25" strokeLinecap="round" />
                        <path d="M88,170 Q98,110 94,65 T106,65 T112,170" fill="none" stroke="#78350F" strokeWidth="22" strokeLinecap="round" />
                        <path d="M90,105 Q45,75 35,50" fill="none" stroke="#78350F" strokeWidth="12" strokeLinecap="round" />
                        <path d="M110,105 Q155,75 165,50" fill="none" stroke="#78350F" strokeWidth="12" strokeLinecap="round" />
                        
                        {/* Multi-layered Rainbow style fantasy crown */}
                        <circle cx="100" cy="45" r="38" fill="#5B21B6" />
                        <circle cx="35" cy="50" r="28" fill="#4338CA" />
                        <circle cx="165" cy="50" r="28" fill="#1D4ED8" />
                        <circle cx="100" cy="20" r="24" fill="#047857" />
                        <circle cx="125" cy="35" r="20" fill="#B45309" />
                        <circle cx="75" cy="35" r="20" fill="#BE185D" />

                        {/* Gems, diamonds and stars */}
                        <g fill="#FBBF24">
                          <polygon points="100,5 104,12 112,13 106,18 108,25 100,21 92,25 94,18 88,13 96,12" />
                          <circle cx="100" cy="42" r="6" fill="#F43F5E" />
                          <circle cx="40" cy="48" r="6" fill="#3B82F6" />
                          <circle cx="160" cy="48" r="6" fill="#10B981" />
                          
                          {/* Twinkly diamonds */}
                          <polygon points="75,55 78,60 75,65 72,60" fill="#FFF" />
                          <polygon points="125,55 128,60 125,65 122,60" fill="#FFF" />
                        </g>
                      </g>
                    )}
                  </svg>
                </div>

                {/* Tree description and Growth actions */}
                <div className="w-full md:w-1/2 space-y-4">
                  <div className="space-y-1">
                    <span className="text-[10px] bg-amber-400 text-indigo-950 font-black px-2.5 py-0.5 rounded-md uppercase tracking-wider">
                      GROWTH STAGE {treeStageIndex + 1}
                    </span>
                    <h3 className="text-xl font-bold font-sans text-amber-300 flex items-center gap-2">
                      {TREE_STAGES[treeStageIndex].emoji} {TREE_STAGES[treeStageIndex].name}
                    </h3>
                    <p className="text-xs text-indigo-150 leading-relaxed font-semibold">
                      {TREE_STAGES[treeStageIndex].desc}
                    </p>
                  </div>

                  {/* Seed nutrition state */}
                  <div className="bg-indigo-950/50 p-4 rounded-2.5xl border border-indigo-900 space-y-2">
                    <div className="flex items-center justify-between text-xs font-black">
                      <span className="text-indigo-200">🥗 TREE NUTRITION VALUE</span>
                      <span className="text-emerald-400">{treeXp}% / 100%</span>
                    </div>
                    <div className="w-full h-3.5 bg-indigo-950 rounded-full overflow-hidden p-0.5 border border-indigo-900">
                      <motion.div 
                        className="h-full bg-gradient-to-r from-emerald-400 to-teal-400 rounded-full"
                        animate={{ width: `${treeXp}%` }}
                        transition={{ duration: 0.5 }}
                      />
                    </div>
                    <p className="text-[10px] text-indigo-300 leading-normal">
                      Completed daily deeds, stories, and quizzes trigger magical growth water and sparkle starlight!
                    </p>
                  </div>

                  {/* Log a fast deed button panel to let kids test growth water */}
                  <div className="mt-2 space-y-2">
                    <p className="text-[10px] font-bold text-indigo-300 uppercase tracking-widest flex items-center gap-1.5 justify-start">
                      <Flame className="w-3.5 h-3.5 text-amber-500 animate-pulse" /> Try Log A Quick Kindness Deed:
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => performInteractiveDeed(15, "Watered Real Garden 🩺")}
                        className="py-2.5 px-3 bg-indigo-900/60 hover:bg-emerald-600 border border-indigo-800 text-left rounded-xl text-[10px] flex items-center gap-1.5 font-bold transition-all hover:scale-103 cursor-pointer"
                      >
                        🚰 Shared Toy
                      </button>
                      <button
                        onClick={() => performInteractiveDeed(20, "Finished Daily Spelling Quiz 🧠")}
                        className="py-2.5 px-3 bg-indigo-900/60 hover:bg-teal-600 border border-indigo-800 text-left rounded-xl text-[10px] flex items-center gap-1.5 font-bold transition-all hover:scale-103 cursor-pointer"
                      >
                        ✍️ Finished Lesson
                      </button>
                    </div>
                  </div>

                </div>

              </div>

            </div>

            {/* RIGHT COLUMN: REWARD GAMES (5 cols) */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* SECTION: DAILY SPIN WHEEL */}
              <div className="bg-indigo-900/40 border border-indigo-900 rounded-[30px] p-5.5 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-black text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                    🎡 Daily Spin Wheel
                  </h4>
                  {lastSpinDate === todayStr ? (
                    <span className="bg-emerald-500/20 text-emerald-400 text-[9px] font-black uppercase px-2 py-0.5 rounded-md border border-emerald-500/30">
                      Spun Today
                    </span>
                  ) : (
                    <span className="bg-rose-500/20 text-rose-400 text-[9px] font-black uppercase px-2 py-0.5 rounded-md border border-rose-500/30 animate-pulse">
                      Ready!
                    </span>
                  )}
                </div>

                <div className="flex flex-col items-center justify-center py-2 relative">
                  
                  {/* Wheel container and center pointer */}
                  <div className="w-[170px] h-[170px] rounded-full border-4 border-amber-300 relative shadow-lg flex items-center justify-center select-none overflow-hidden" style={{ perspective: "1000px" }}>
                    
                    {/* SVG Circular segments representation */}
                    <div 
                      className="w-full h-full rounded-full transition-transform duration-1000 ease-out"
                      style={{ 
                        transform: `rotate(${wheelRotation}deg)`,
                        transitionDuration: isSpinning ? "4000ms" : "0ms"
                      }}
                    >
                      <svg viewBox="0 0 100 100" className="w-full h-full">
                        {/* Slice 1: 10 Stars */}
                        <path d="M50,50 L50,0 A50,50 0 0,1 93.3,25 Z" fill="#4F46E5" />
                        {/* Slice 2: XP Boost */}
                        <path d="M50,50 L93.3,25 A50,50 0 0,1 93.3,75 Z" fill="#10B981" />
                        {/* Slice 3: 50 Stars */}
                        <path d="M50,50 L93.3,75 A50,50 0 0,1 50,100 Z" fill="#F59E0B" />
                        {/* Slice 4: Ticket */}
                        <path d="M50,50 L50,100 A50,50 0 0,1 6.7,75 Z" fill="#EC4899" />
                        {/* Slice 5: 20 Stars */}
                        <path d="M50,50 L6.7,75 A50,50 0 0,1 6.7,25 Z" fill="#8B5CF6" />
                        {/* Slice 6: 100 Stars */}
                        <path d="M50,50 L6.7,25 A50,50 0 0,1 50,0 Z" fill="#EF4444" />

                        {/* Segment Labels directly baked inside SVG */}
                        <text x="65" y="20" fill="#FFF" fontSize="6" fontWeight="bold" transform="rotate(30, 65, 20)">10⭐</text>
                        <text x="75" y="55" fill="#FFF" fontSize="6" fontWeight="bold" transform="rotate(90, 75, 55)">⚡XP</text>
                        <text x="60" y="80" fill="#FFF" fontSize="6" fontWeight="bold" transform="rotate(150, 60, 80)">50⭐</text>
                        <text x="25" y="80" fill="#FFF" fontSize="6" fontWeight="bold" transform="rotate(210, 25, 80)">🎟️</text>
                        <text x="18" y="50" fill="#FFF" fontSize="6" fontWeight="bold" transform="rotate(270, 18, 50)">20⭐</text>
                        <text x="35" y="24" fill="#FFF" fontSize="6" fontWeight="bold" transform="rotate(330, 35, 24)">100⭐</text>
                      </svg>
                    </div>

                    {/* Royal center hub pin */}
                    <div className="absolute w-8 h-8 rounded-full bg-slate-900 border-2 border-amber-300 flex items-center justify-center shadow">
                      <div className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
                    </div>

                  </div>

                  {/* Pointer arrow */}
                  <div className="absolute top-0 w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[18px] border-t-amber-300 filter drop-shadow z-10" />

                  {/* Spin button action */}
                  <div className="w-full mt-4">
                    <button
                      onClick={handleSpinWheel}
                      disabled={isSpinning || lastSpinDate === todayStr}
                      className="w-full bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-indigo-950 font-black py-3 rounded-2xl text-xs uppercase tracking-wider transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:scale-102 flex items-center justify-center gap-2"
                    >
                      {isSpinning ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" /> SPINNING CRADLE...
                        </>
                      ) : lastSpinDate === todayStr ? (
                        "Already Spun Today!"
                      ) : (
                        "Spin Magical Wheel!"
                      )}
                    </button>
                  </div>

                </div>
              </div>

              {/* SECTION: DAILY TREASURE CHEST */}
              <div className="bg-indigo-900/40 border border-indigo-900 rounded-[30px] p-5 px-6 space-y-4 text-center">
                <div className="flex items-center justify-between text-left">
                  <h4 className="text-sm font-black text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                    📦 Daily Treasure Chest
                  </h4>
                  {lastChestDate === todayStr ? (
                    <span className="bg-emerald-500/20 text-emerald-400 text-[9px] font-black uppercase px-2 py-0.5 rounded-md border border-emerald-500/30">
                      Opened Today
                    </span>
                  ) : (
                    <span className="bg-rose-500/20 text-rose-400 text-[9px] font-black uppercase px-2 py-0.5 rounded-md border border-rose-500/30 animate-pulse">
                      Ready!
                    </span>
                  )}
                </div>

                <div className="flex flex-col items-center justify-center py-2 space-y-4">
                  {/* Chest visual animation representation */}
                  <div 
                    onClick={handleOpenChest}
                    className={`w-28 h-28 cursor-pointer flex items-center justify-center relative select-none transform transition-transform ${
                      chestState === "shaking" ? "animate-bounce" : "hover:scale-110 active:scale-95"
                    }`}
                  >
                    {chestState === "closed" && (
                      <span className="text-7xl filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.5)]">🧳</span>
                    )}
                    {chestState === "shaking" && (
                      <span className="text-7xl rotate-y-12 block animate-pulse">📦</span>
                    )}
                    {chestState === "open" && (
                      <span className="text-7xl filter drop-shadow-[0_10px_15px_rgba(251,191,36,0.6)]">🔓🎁</span>
                    )}
                  </div>

                  <p className="text-xs text-indigo-200 uppercase tracking-wide font-black">
                    {chestState === "shaking" 
                      ? "UNLOCKING ANCIENT CODES..." 
                      : lastChestDate === todayStr 
                        ? "Chest Empty! Reseeding tomorrow!" 
                        : "Tap gold chest to unlock daily coins!"}
                  </p>

                  <button
                    onClick={handleOpenChest}
                    disabled={chestState !== "closed" || lastChestDate === todayStr}
                    className="w-full py-2.5 text-[10.5px] uppercase font-black tracking-widest text-indigo-950 bg-emerald-400 hover:bg-emerald-300 rounded-xl transition-all disabled:opacity-40"
                  >
                    {lastChestDate === todayStr ? "Chest Locked! Come back tomorrow" : "Open Daily Treasure Chest"}
                  </button>
                </div>
              </div>

              {/* SECTION: MYSTERY CARD GAME */}
              <div className="bg-indigo-900/40 border border-indigo-900 rounded-[30px] p-5.5 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-black text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                    🃏 Mystery Cards
                  </h4>
                  {lastCardDate === todayStr ? (
                    <button 
                      onClick={resetCardsState}
                      className="text-[9px] bg-slate-800 text-slate-300 font-extrabold uppercase px-2 py-0.5 rounded-md hover:bg-slate-700 cursor-pointer"
                    >
                      Reset Play
                    </button>
                  ) : (
                    <span className="bg-pink-500/20 text-pink-400 text-[9px] font-black uppercase px-2 py-0.5 rounded-md border border-pink-500/20 animate-pulse">
                      Ready!
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-3.5 py-2">
                  {[0, 1, 2].map((idx) => {
                    const isChosen = selectedMysteryCard === idx;
                    const result = mysteryRewards[idx];

                    return (
                      <div 
                        key={idx}
                        onClick={() => handleFlipCard(idx)}
                        className="relative h-28 cursor-pointer group select-none"
                        style={{ perspective: "800px" }}
                      >
                        <div 
                          className={`w-full h-full rounded-2xl border-4 transition-transform duration-700 relative`}
                          style={{
                            transformStyle: "preserve-3d",
                            transform: (flippedCards || (lastCardDate === todayStr && isChosen)) ? "rotateY(180deg)" : "rotateY(0deg)",
                            borderColor: isChosen ? "#FBBF24" : "#4F46E5"
                          }}
                        >
                          
                          {/* Face Down side */}
                          <div 
                            className="absolute inset-0 bg-indigo-950 rounded-xl flex flex-col items-center justify-center p-2 text-center"
                            style={{ backfaceVisibility: "hidden" }}
                          >
                            <span className="text-2xl animate-pulse block">🌟</span>
                            <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest mt-1.5">? ? ?</span>
                          </div>

                          {/* Face Up side */}
                          <div 
                            className="absolute inset-0 bg-gradient-to-br from-indigo-805 to-indigo-900 bg-indigo-900 rounded-xl flex flex-col items-center justify-center p-2 text-center text-white"
                            style={{ 
                              backfaceVisibility: "hidden",
                              transform: "rotateY(180deg)"
                            }}
                          >
                            <span className="text-2xl">{result?.emoji || "🎁"}</span>
                            <span className="text-[9px] font-black text-amber-300 block leading-tight mt-1 truncate w-full">
                              +{result?.stars || 30} ⭐
                            </span>
                            <span className="text-[8px] font-bold text-teal-300 block">
                              +{result?.xp || 20} XP
                            </span>
                          </div>

                        </div>
                      </div>
                    );
                  })}
                </div>

                <p className="text-[10px] text-center text-indigo-300">
                  {lastCardDate === todayStr 
                    ? "Cards flipped! Returns daily!" 
                    : "Tap anyone of the cards above to reveal random bonus gifts!"}
                </p>
              </div>

              {/* SECTION: REWARD USE CASES STRUCTURE (Future Redemption placeholders) */}
              <div className="bg-indigo-900/20 border border-indigo-900/60 rounded-3xl p-5 space-y-3">
                <h4 className="text-xs font-black text-indigo-300 uppercase tracking-widest flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-amber-400" /> Star Exchange Rewards (V3 Coming Soon)
                </h4>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-3 bg-indigo-950/40 border border-indigo-900 rounded-xl flex items-center justify-between">
                    <div>
                      <span className="font-bold text-white block">Curated Store Discount</span>
                      <span className="text-[9px] text-indigo-400">Save 20% off physical toys</span>
                    </div>
                    <span className="text-[10px] bg-amber-400/15 border border-amber-400/40 text-amber-300 px-2 py-0.5 rounded-full font-black">200 ⭐</span>
                  </div>

                  <div className="p-3 bg-indigo-950/40 border border-indigo-900 rounded-xl flex items-center justify-between">
                    <div>
                      <span className="font-bold text-white block">Legendary Accessory Lock</span>
                      <span className="text-[9px] text-indigo-400">Royal gold crown & halos</span>
                    </div>
                    <span className="text-[10px] bg-amber-400/15 border border-amber-400/40 text-amber-300 px-2 py-0.5 rounded-full font-black">500 ⭐</span>
                  </div>
                </div>
              </div>

            </div>

          </div>
        )}

      </div>

      {/* SECTION 7: CELEBRATION ENGINE OVERLAY */}
      <AnimatePresence>
        {celebrationDetails.isOpen && (
          <div className="fixed inset-0 z-55 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-indigo-900 border-4 border-amber-400 text-center max-w-sm w-full p-6.5 rounded-[30px] space-y-5 text-white shadow-2xl relative"
            >
              {/* Close button */}
              <button
                onClick={() => setCelebrationDetails(prev => ({ ...prev, isOpen: false }))}
                className="absolute top-4 right-4 bg-indigo-950 hover:bg-slate-800 p-1.5 rounded-full text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>

              <span className="text-5xl block animate-bounce">✨💖✨</span>
              
              <div className="space-y-1.5">
                <h3 className="text-xl font-extrabold text-amber-300 uppercase tracking-widest">
                  {celebrationDetails.title}
                </h3>
                <p className="text-xs text-indigo-200 font-semibold leading-relaxed px-2">
                  {celebrationDetails.description}
                </p>
              </div>

              {/* Gained stats card */}
              <div className="bg-indigo-950 p-4 rounded-2.5xl border border-indigo-900 grid grid-cols-2 gap-3.5">
                {celebrationDetails.starsWon > 0 && (
                  <div className="text-center bg-amber-400/10 border border-amber-400/30 p-2.5 rounded-2xl">
                    <span className="text-2xl block">⭐</span>
                    <span className="text-sm font-black text-amber-300 font-sans block mt-1">
                      +{celebrationDetails.starsWon} Stars
                    </span>
                  </div>
                )}
                {celebrationDetails.xpWon > 0 && (
                  <div className="text-center bg-teal-400/10 border border-teal-400/30 p-2.5 rounded-2xl">
                    <span className="text-2xl block">⚡</span>
                    <span className="text-sm font-black text-teal-300 font-sans block mt-1">
                      +{celebrationDetails.xpWon} XP
                    </span>
                  </div>
                )}
                {celebrationDetails.ticketsWon > 0 && (
                  <div className="text-center bg-pink-400/10 border border-pink-400/30 p-2.5 rounded-2xl col-span-2">
                    <span className="text-2xl block">🎟️</span>
                    <span className="text-sm font-black text-pink-300 font-sans block mt-1">
                      +{celebrationDetails.ticketsWon} Explorer Ticket!
                    </span>
                  </div>
                )}
              </div>

              <button
                onClick={() => setCelebrationDetails(prev => ({ ...prev, isOpen: false }))}
                className="w-full bg-emerald-400 hover:bg-emerald-350 text-indigo-950 font-black py-2.5 rounded-xl text-xs uppercase tracking-wider"
              >
                Fantastic! Let's Keep Growing!
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
