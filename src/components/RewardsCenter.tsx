import React, { useState } from "react";
import { Award, Flame, Star, Trophy, Sparkles, RefreshCw, CheckCircle2, Gift, Play } from "lucide-react";
import { UserProfile } from "../types";
import { INITIAL_LESSONS } from "../data/lessons";
import confetti from "canvas-confetti";
import { AudioManager } from "../services/audio/AudioManager";

interface RewardsCenterProps {
  userProfile: UserProfile;
  onUnlockAccessory: (accId: string, itemName: string) => void;
  onAddXP: (amount: number) => void;
  onSetStreak: (streak: number) => void;
  onUpdateProfile?: (updated: UserProfile) => void;
}

interface BadgeItem {
  id: string;
  name: string;
  description: string;
  emoji: string;
  category: "math" | "science" | "reading" | "coding" | "creative" | "special";
}

const ALL_POSSIBLE_BADGES: BadgeItem[] = [
  // 4 Core Required Badges
  { id: "reading-star", name: "Reading Star", description: "Earned by completing beautiful Phonics & Lexicon stories", emoji: "⭐", category: "reading" },
  { id: "math-wizard", name: "Math Wizard", description: "Earned by solving logical reasoning or calculations", emoji: "🧙‍♂️", category: "math" },
  { id: "science-explorer", name: "Science Explorer", description: "Earned by unburying biology topics or planet science", emoji: "🧭", category: "science" },
  { id: "creativity-champion", name: "Creativity Champion", description: "Earned by building fun stories, coding, or virtual art", emoji: "🏆", category: "creative" },
  
  // Custom Fun Badges
  { id: "astro", name: "Astro Captain", description: "Blasted into space orbit adventures", emoji: "🚀", category: "science" },
  { id: "fossil", name: "Fossil Paleontologist", description: "Unburied dinosaur bones", emoji: "🦖", category: "science" },
  { id: "word-wizard", name: "Word Spell Sorcerer", description: "Opened educational phonics bridges", emoji: "📖", category: "reading" },
  { id: "loop-captain", name: "Master of Loops", description: "Programmed robotic loops inside Coding Sparks", emoji: "💻", category: "coding" },
  { id: "storymaker", name: "Magic Story Teller", description: "Created an amazing personalized AI Storybook", emoji: "✨", category: "special" }
];

const LOCKABLE_ACCESSORIES = [
  { id: "cape", name: "Superhero Cape Collection", cost: 100, emoji: "🦸‍♂️" },
  { id: "wings", name: "Cosmic Fairy Wings", cost: 100, emoji: "🧚‍♀️" },
  { id: "antenna", name: "Alien Sparkle Antenna", cost: 100, emoji: "👽" },
  { id: "catears", name: "Whispering Cat Ears", cost: 100, emoji: "🐱" },
];

export default function RewardsCenter({ 
  userProfile, 
  onUnlockAccessory, 
  onAddXP, 
  onSetStreak,
  onUpdateProfile
}: RewardsCenterProps) {
  const [chestOpening, setChestOpening] = useState(false);
  const [openedItem, setOpenedItem] = useState<{ name: string; emoji: string } | null>(null);

  const safeProfile: UserProfile = userProfile || ({
    name: "Guest Explorer",
    email: "",
    age: 6,
    avatar: {
      skinColor: 'peach',
      hairStyle: 'short',
      hairColor: 'brown',
      eyesStyle: 'happy',
      shirtStyle: 'tshirt',
      shirtColor: 'indigo',
      accessory: 'none'
    },
    points: 100,
    level: 1,
    isPremium: false,
    subscriptionStatus: "free",
    favorites: [],
    completedLessons: {},
    continueWatching: [],
    streakDays: 1,
    unlockedAccessories: ["none", "glasses", "crown", "headphones", "bow"],
    claimedMissions: [],
    badges: [],
  } as any);

  const streakValue = safeProfile.streakDays || 1;
  const unlockedList = safeProfile.unlockedAccessories || ["none", "glasses", "crown", "headphones", "bow"];
  const claimedMissions = safeProfile.claimedMissions || [];

  const todayStr = new Date().toDateString();

  // Dynamic Completed Lessons Calculations Today
  const completedLessonsToday = Object.entries(safeProfile.completedLessons || {}).filter(([_, record]) => {
    const rec = record as any;
    return rec?.completedAt ? new Date(rec.completedAt).toDateString() === todayStr : false;
  });
  const completedTodayCount = completedLessonsToday.length;

  // Streak status calculation
  const didCheckInToday = claimedMissions.includes(`${todayStr}:checkin`);

  // Spend 100 XP to open a Treasure Chest
  const buyTreasureChest = () => {
    if (safeProfile.points < 100) return;

    setChestOpening(true);
    setOpenedItem(null);

    // Filter items not unlocked yet
    const lockedPool = LOCKABLE_ACCESSORIES.filter(item => !unlockedList.includes(item.id));
    
    setTimeout(() => {
      let prizeId = "crown";
      let prizeName = "Gold Little Crown";
      let prizeEmoji = "👑";

      if (lockedPool.length > 0) {
        const randPrize = lockedPool[Math.floor(Math.random() * lockedPool.length)];
        prizeId = randPrize.id;
        prizeName = randPrize.name;
        prizeEmoji = randPrize.emoji;
      } else {
        prizeId = "crown";
        prizeName = "Mystery Starburst Badge";
        prizeEmoji = "🌟";
      }

      onUnlockAccessory(prizeId, prizeName);
      setOpenedItem({ name: prizeName, emoji: prizeEmoji });
      setChestOpening(false);
      
      // Play GrowGood Treasure Reward Sound
      AudioManager.play('reward');

      // Fun unboxing confetti
      confetti({
        particleCount: 80,
        spread: 40,
        origin: { y: 0.75 }
      });
    }, 1500);
  };

  // Claim Mission Reward Handler
  const claimMissionReward = (missionId: string, xpReward: number) => {
    const claimKey = `${todayStr}:${missionId}`;
    if (claimedMissions.includes(claimKey)) return;

    // Play GrowGood Treasure Reward Sound
    AudioManager.play('reward');

    // 1. Play visual confetti effect
    confetti({
      particleCount: 150,
      spread: 80,
      origin: { y: 0.6 }
    });

    // 2. Add XP using parent callback
    onAddXP(xpReward);

    // 3. Save key persistently in claimedMissions
    if (onUpdateProfile) {
       onUpdateProfile({
        ...safeProfile,
        points: safeProfile.points + xpReward,
        claimedMissions: [...claimedMissions, claimKey]
      });
    }
  };

  // Dynamic daily streak claiming wrapper
  const triggerStreakCheckIn = () => {
    if (didCheckInToday) return;

    // Play GrowGood Treasure Reward Sound
    AudioManager.play('reward');

    // 1. Particle splash
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.7 }
    });

    // 2. Add points & update streak
    onSetStreak(streakValue + 1);
    onAddXP(50);

    // 3. Track checkin in claimedMissions
    const claimKey = `${todayStr}:checkin`;
    if (onUpdateProfile) {
      onUpdateProfile({
        ...safeProfile,
        points: safeProfile.points + 50,
        streakDays: streakValue + 1,
        claimedMissions: [...claimedMissions, claimKey]
      });
    }
  };

  // Earned badges based on actual completedLessons categories
  const earnedBadgeIds = safeProfile.badges || [];
  const finalBadgesList = [...earnedBadgeIds];

  // Auto-grant the 4 core requested MVP badges if categories are practiced
  const completedKeys = Object.keys(safeProfile.completedLessons || {});
  const completedLessonDetails = completedKeys.map(id => INITIAL_LESSONS.find(les => les.id === id)).filter(Boolean);
  const completedCategories = new Set(completedLessonDetails.map(les => les?.category));

  if (completedCategories.has("reading") && !finalBadgesList.includes("reading-star")) {
    finalBadgesList.push("reading-star");
  }
  if (completedCategories.has("math") && !finalBadgesList.includes("math-wizard")) {
    finalBadgesList.push("math-wizard");
  }
  if (completedCategories.has("science") && !finalBadgesList.includes("science-explorer")) {
    finalBadgesList.push("science-explorer");
  }
  if (((completedCategories as Set<string>).has("creative") || (completedCategories as Set<string>).has("lifeskills")) && !finalBadgesList.includes("creativity-champion")) {
    finalBadgesList.push("creativity-champion");
  }

  // Define the dynamic state of the 3 Daily Missions
  const dailyMissionsDetails = [
    {
      id: "lessons-1",
      name: "🚀 Daily Explorer Quest",
      description: "Complete 1 premium or free lesson in the library list",
      target: 1,
      current: completedTodayCount,
      isCompleted: completedTodayCount >= 1,
      xpReward: 50,
      isClaimed: claimedMissions.includes(`${todayStr}:lessons-1`)
    },
    {
      id: "lessons-3",
      name: "👑 Triple Crown Brainiac",
      description: "Exercise your mind! Complete 3 learning lessons today",
      target: 3,
      current: completedTodayCount,
      isCompleted: completedTodayCount >= 3,
      xpReward: 150,
      isClaimed: claimedMissions.includes(`${todayStr}:lessons-3`)
    },
    {
      id: "streak-checkin",
      name: "🔥 Habit Master Spark",
      description: "Tap Check-In today to confirm your daily training habit",
      target: 1,
      current: didCheckInToday ? 1 : 0,
      isCompleted: didCheckInToday,
      xpReward: 50,
      isClaimed: claimedMissions.includes(`${todayStr}:streak-checkin`) || didCheckInToday
    }
  ];

  return (
    <div id="rewards-center" className="max-w-5xl mx-auto space-y-8 animate-fade-in">
      
      {/* HEADER CARDS BLOCK */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Streak Panel */}
        <div className="bg-gradient-to-br from-orange-400 via-orange-500 to-red-500 rounded-3xl p-6 text-white flex flex-col justify-between shadow-xl relative overflow-hidden border-4 border-orange-300">
          <div className="absolute top-4 right-4 animate-pulse">
            <Flame className="w-16 h-16 text-orange-200/20 fill-orange-200/10" />
          </div>

          <div className="space-y-1 relative z-10 text-left">
            <span className="bg-white/20 text-white font-extrabold text-[9px] tracking-widest uppercase py-1 px-2.5 rounded-full inline-block">
              Daily Streak
            </span>
            <div className="flex items-center gap-2 pt-2">
              <span className="text-4xl font-black">{streakValue}</span>
              <Flame className="w-8 h-8 text-amber-300 fill-amber-300 animate-bounce" />
            </div>
            <p className="text-[11px] text-orange-100 font-semibold leading-relaxed">
              Keep your learning streak burning! Log in daily to grow flowers and build custom accessories.
            </p>
          </div>

          <button
            disabled={didCheckInToday}
            onClick={triggerStreakCheckIn}
            className={`mt-6 font-extrabold py-3 px-5 rounded-2xl text-xs shadow-md transition-all text-center select-none cursor-pointer border-b-4 ${
              didCheckInToday 
                ? 'bg-orange-850/30 text-orange-200/60 border-transparent cursor-default'
                : 'bg-white hover:bg-orange-50 text-red-650 border-orange-200 hover:border-b-2 active:translate-y-0.5'
            }`}
          >
            {didCheckInToday ? "✓ Checked In Today! (+50 XP)" : "🔥 Do Daily Habit Check-In (+50 XP)"}
          </button>
        </div>

        {/* XP Progress Card */}
        <div className="bg-gradient-to-br from-purple-600 via-indigo-600 to-indigo-700 rounded-3xl p-6 text-white flex flex-col justify-between shadow-xl relative overflow-hidden border-4 border-purple-300">
          <div className="absolute top-4 right-4">
            <Star className="w-16 h-16 text-indigo-300/20 fill-indigo-300/10" />
          </div>

          <div className="space-y-1 relative z-10 text-left">
            <span className="bg-white/20 text-white font-extrabold text-[9px] tracking-widest uppercase py-1 px-2.5 rounded-full inline-block">
              Cognitive Level
            </span>
            <div className="flex items-center gap-2 pt-2">
              <span className="text-3xl font-black">Level {safeProfile.level}</span>
              <span className="bg-emerald-400 text-slate-900 font-black text-[9px] py-1 px-2.5 rounded-full uppercase tracking-wider">
                Rank PRO
              </span>
            </div>
            <p className="text-[11px] text-indigo-100 font-semibold leading-relaxed">
              Cumulative: <strong>{safeProfile.points} XP</strong> experience points earned. Explore lessons to level up!
            </p>
          </div>

          <div className="pt-4 mt-2 text-left">
            <div className="flex justify-between text-[11px] font-bold text-indigo-200 mb-1">
              <span>Next Milestone Peak:</span>
              <span className="font-extrabold">{safeProfile.points < 200 ? '200 XP' : safeProfile.points < 500 ? '500 XP' : '1000 XP'}</span>
            </div>
            <div className="bg-black/25 h-3.5 rounded-full overflow-hidden p-0.5 border border-white/10">
              <div 
                className="bg-gradient-to-r from-amber-400 to-yellow-300 h-full rounded-full transition-all duration-500" 
                style={{ 
                  width: `${
                    safeProfile.points < 200 
                      ? Math.min(100, (safeProfile.points / 200) * 100)
                      : safeProfile.points < 500
                        ? Math.min(100, (safeProfile.points / 500) * 100)
                        : Math.min(100, (safeProfile.points / 1000) * 100)
                  }%` 
                }} 
              />
            </div>
          </div>
        </div>

        {/* Treasure Chest spending panel */}
        <div className="bg-gradient-to-br from-amber-400 to-yellow-600 rounded-3xl p-6 text-white flex flex-col justify-between shadow-xl relative overflow-hidden border-4 border-amber-300">
          <div className="space-y-1 text-left">
            <span className="bg-amber-950/20 text-amber-950 font-extrabold text-[9px] tracking-widest uppercase py-1 px-2.5 rounded-full inline-block">
              Treasure Chests
            </span>
            <h3 className="text-lg font-black text-amber-950 leading-tight pt-2">Unlock Luxury Toy Box</h3>
            <p className="text-[11px] text-amber-900 font-semibold leading-relaxed">
              Have extra points? Spend <strong>100 XP</strong> to unbox cosmic wings, cat ears, as badges for your matching character!
            </p>
          </div>

          <div className="pt-4 flex gap-2">
            <button
              disabled={safeProfile.points < 100 || chestOpening}
              onClick={buyTreasureChest}
              className="flex-grow bg-slate-900 hover:bg-slate-800 disabled:bg-white/20 disabled:text-white/40 text-white font-black py-3 px-5 rounded-2xl text-xs shadow-md transition-all active:translate-y-0.5 cursor-pointer select-none border-b-4 border-black/30 hover:border-b-2"
            >
              {chestOpening ? (
                <span className="flex items-center justify-center gap-1.5">
                  <RefreshCw className="w-4 h-4 animate-spin" /> Unboxing Treasures...
                </span>
              ) : (
                "🎁 Spend 100 XP & Open!"
              )}
            </button>
          </div>
        </div>

      </div>

      {/* CHEST EXPOSITION REVEALED PANEL */}
      {openedItem && (
        <div className="bg-amber-50 border-4 border-amber-300 rounded-3xl p-6 text-center max-w-xl mx-auto space-y-4 animate-bounce relative overflow-hidden">
          <div className="absolute inset-0 bg-radial-gradient from-white/20 to-transparent pointer-events-none" />
          <span className="text-6xl filter drop-shadow inline-block animate-bounce">{openedItem.emoji}</span>
          <div className="space-y-1 max-w-sm mx-auto">
            <span className="text-xs text-amber-700 font-extrabold uppercase tracking-widest bg-amber-100 py-0.5 px-2.5 rounded-full">
              TOY BOX UNLOCKED!
            </span>
            <h4 className="text-xl font-black text-amber-950">{openedItem.name}</h4>
            <p className="text-slate-500 text-xs leading-relaxed font-semibold">
              This awesome accessory can be dressed instantly in your **Avatar Creator Studio** tab! Change styles to enjoy it.
            </p>
          </div>
          <button
            onClick={() => setOpenedItem(null)}
            className="bg-amber-500 hover:bg-amber-400 text-white font-black text-xs py-2.5 px-6 rounded-xl border-b-4 border-amber-700 hover:border-b-2 active:translate-y-0.5"
          >
            Cool! Store in Wardrobe
          </button>
        </div>
      )}

      {/* DAILY MISSIONS MVP COMPONENT */}
      <div className="bg-white rounded-3xl border-4 border-emerald-150 p-6 shadow-md text-left space-y-6">
        <div className="border-b border-slate-100 pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <div className="flex items-center gap-1 text-[10px] text-emerald-600 font-black uppercase tracking-wider">
              <Gift className="w-3.5 h-3.5" /> Your Daily Quests Challenge
            </div>
            <h3 className="text-xl font-black text-slate-800">
              🎯 Active Daily Missions
            </h3>
            <p className="text-slate-400 text-xs mt-0.5 font-semibold">
              Complete these three daily brain builders to rack up XP and secure extra rewards. Reset daily!
            </p>
          </div>
          <div className="bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs font-black px-4 py-1.5 rounded-full">
            Completed Today: <strong>{completedTodayCount}</strong> {completedTodayCount === 1 ? 'lesson' : 'lessons'}
          </div>
        </div>

        {/* Missions Grid */}
        <div className="space-y-4">
          {dailyMissionsDetails.map((mission) => {
            const progressPercentage = Math.min(100, (mission.current / mission.target) * 100);
            
            return (
              <div 
                key={mission.id}
                className={`p-5 rounded-2xl border-2 transition-all flex flex-col md:flex-row items-center justify-between gap-4 ${
                  mission.isClaimed
                    ? 'bg-slate-50 border-slate-200 opacity-70'
                    : mission.isCompleted
                      ? 'bg-emerald-50/50 border-emerald-300 ring-2 ring-emerald-100'
                      : 'bg-white border-slate-100 hover:border-slate-200'
                }`}
              >
                <div className="flex items-center gap-4 w-full md:w-auto">
                  <div className={`p-3.5 rounded-xl shrink-0 ${
                    mission.isClaimed 
                      ? 'bg-slate-200 text-slate-500'
                      : mission.isCompleted 
                        ? 'bg-emerald-100 text-emerald-600 animate-bounce'
                        : 'bg-indigo-50 text-indigo-505'
                  }`}>
                    {mission.isClaimed ? (
                      <CheckCircle2 className="w-6 h-6" />
                    ) : (
                      <div className="text-2xl select-none">
                        {mission.id === 'lessons-1' && '🎯'}
                        {mission.id === 'lessons-3' && '🏆'}
                        {mission.id === 'streak-checkin' && '🔥'}
                      </div>
                    )}
                  </div>

                  <div className="space-y-1 flex-grow text-left">
                    <h4 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
                      {mission.name}
                      {mission.isClaimed && (
                        <span className="text-[9px] bg-slate-200 text-slate-500 py-0.5 px-2 rounded-full uppercase font-black">Claimed</span>
                      )}
                    </h4>
                    <p className="text-xs text-slate-400 font-semibold leading-normal">{mission.description}</p>
                    
                    {/* Progress tracking display mini bar */}
                    <div className="flex items-center gap-3 pt-1.5 max-w-md">
                      <div className="flex-1 bg-slate-200/80 rounded-full h-2 overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-300 ${
                            mission.isClaimed || mission.isCompleted ? 'bg-emerald-500' : 'bg-indigo-500'
                          }`} 
                          style={{ width: `${progressPercentage}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-bold text-slate-500 shrink-0 font-mono">
                        {mission.current} / {mission.target}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Reward Action Block */}
                <div className="flex items-center gap-3 shrink-0 w-full md:w-auto justify-end pt-2 md:pt-0">
                  <div className="flex items-center gap-1 text-xs font-black text-amber-600 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" /> +{mission.xpReward} XP
                  </div>

                  {mission.isClaimed ? (
                    <button
                      disabled
                      className="bg-slate-200 text-slate-400 font-black px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 select-none"
                    >
                      Completed ✓
                    </button>
                  ) : mission.isCompleted ? (
                    <button
                      onClick={() => claimMissionReward(mission.id, mission.xpReward)}
                      className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-black px-5 py-2.5 rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-emerald-500/15 active:translate-y-0.5 transition-all select-none border-b-4 border-emerald-700 hover:border-b-2 cursor-pointer animate-pulse-slow"
                    >
                      🏆 Claim Reward!
                    </button>
                  ) : (
                    <button
                      disabled
                      className="bg-slate-100 text-slate-400 font-bold px-4 py-2.5 rounded-xl text-xs select-none"
                    >
                      In Progress
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* BADGES COLLECTION */}
      <div className="bg-white rounded-3xl border-4 border-purple-100 p-6 shadow-sm">
        <div className="border-b border-slate-100 pb-4 mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-left">
          <div>
            <h3 className="text-xl font-black text-slate-800 flex items-center gap-2">
              🏅 MVP Achievement Badges Wall
            </h3>
            <p className="text-slate-400 text-xs mt-0.5 font-semibold">
              Complete any Math, Science, Reading, and Creative lesson in the library list to unlock these custom shiny MVP badges!
            </p>
          </div>
          <div className="bg-purple-100 text-purple-700 text-xs font-black px-4 py-1.5 rounded-full select-none">
            {finalBadgesList.length} / {ALL_POSSIBLE_BADGES.length} Badges
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {ALL_POSSIBLE_BADGES.map((badge) => {
            const isEarned = finalBadgesList.includes(badge.id);

            return (
              <div
                key={badge.id}
                className={`flex flex-col items-center justify-between p-4 rounded-2xl border-2 text-center transition-all ${
                  isEarned
                    ? "bg-purple-50/40 border-purple-200/80 shadow-md transform hover:-translate-y-0.5"
                    : "bg-slate-50/50 border-slate-100 opacity-40 select-none grayscale"
                }`}
              >
                <div className="relative">
                  <span className="text-5xl filter drop-shadow select-none block animate-bounce-subtle">
                    {badge.emoji}
                  </span>
                  {isEarned && (
                    <span className="absolute -top-1 -right-1 bg-amber-400 text-amber-950 font-black text-[8px] h-4 w-4 rounded-full flex items-center justify-center shadow">
                      ★
                    </span>
                  )}
                </div>

                <div className="space-y-1 pt-3 text-center">
                  <span className={`block text-xs font-black leading-tight ${
                    isEarned ? "text-purple-800" : "text-slate-500"
                  }`}>
                    {badge.name}
                  </span>
                  <span className="text-[10px] text-slate-400 leading-normal block font-semibold line-clamp-2">
                    {badge.description}
                  </span>
                </div>

                <div className="mt-3 w-full">
                  {isEarned ? (
                    <span className="bg-emerald-100 text-emerald-800 font-extrabold text-[8px] py-0.5 px-2.5 rounded-full uppercase tracking-widest block">
                      ✓ Earned
                    </span>
                  ) : (
                    <span className="bg-slate-200 text-slate-500 font-extrabold text-[8px] py-0.5 px-2.5 rounded-full uppercase tracking-widest block">
                      Locked
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
