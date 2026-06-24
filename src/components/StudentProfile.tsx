import React, { useState } from 'react';
import { Award, Flame, Star, Trophy, Sparkles, Compass, ShieldCheck, Heart, Trash2, Calendar } from 'lucide-react';
import { UserProfile } from '../types';
import { MiniAvatar } from './AvatarStudio';

interface StudentProfileProps {
  userProfile: UserProfile;
  onAddXP: (amount: number) => void;
  onUpdateProfile?: (updated: UserProfile) => void;
}

export default function StudentProfile({
  userProfile,
  onAddXP,
  onUpdateProfile
}: StudentProfileProps) {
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
    unlockedAccessories: ["none"],
    claimedMissions: [],
    badges: [],
  } as any);

  // Local states for missions
  const [claimedMissions, setClaimedMissions] = useState<string[]>(safeProfile.claimedMissions || []);

  const totalCompletedLessons = Object.keys(safeProfile.completedLessons || {}).length;
  const currentPoints = safeProfile.points || 0;
  const currentLevel = safeProfile.level || 1;
  const streak = safeProfile.streakDays || 1;

  // Let's configure dynamic level info
  // Level thresholds: 200XP, 500XP, 1000XP, 1500XP
  const getLevelThresholds = (level: number) => {
    if (level === 1) return { lower: 0, upper: 200 };
    if (level === 2) return { lower: 200, upper: 500 };
    if (level === 3) return { lower: 500, upper: 1000 };
    return { lower: 1000, upper: 2500 };
  };

  const { lower, upper } = getLevelThresholds(currentLevel);
  const xpNeededForNextLevel = upper - currentPoints;
  const progressPercent = Math.min(100, Math.max(0, ((currentPoints - lower) / (upper - lower)) * 100));

  // Daily missions configured on-the-fly
  const DAILY_MISSIONS = [
    {
      id: 'mission-explore',
      title: '🧭 Explore the Learning Dojo',
      description: 'Interact with any category card or launch standard play',
      xpReward: 30,
      isCompleted: true // always auto-completed helper for kids
    },
    {
      id: 'mission-double-trouble',
      title: '🔢 Complete 2 Math or Science puzzles',
      description: 'Spend time exercising calculations or solar space facts',
      xpReward: 50,
      isCompleted: totalCompletedLessons >= 2
    },
    {
      id: 'mission-wardrobe',
      title: '👑 Style a Companion Outfit',
      description: 'Change hair, skin color or wear an unlocked accessory',
      xpReward: 40,
      isCompleted: (safeProfile.unlockedAccessories && safeProfile.unlockedAccessories.length > 0) || false
    }
  ];

  const handleClaimReward = (missionId: string, rewardXp: number) => {
    if (claimedMissions.includes(missionId)) return;
    const newClaimed = [...claimedMissions, missionId];
    setClaimedMissions(newClaimed);

    // Call onAddXP to update core application state
    onAddXP(rewardXp);

    if (onUpdateProfile) {
      onUpdateProfile({
        ...safeProfile,
        points: safeProfile.points + rewardXp,
        claimedMissions: newClaimed
      });
    }
  };

  // Badges inventory config list
  const BADGES_INVENTORY = [
    { id: 'astro', name: 'Astro Captain', desc: 'Completed the Space Explorer Flight', icon: '🚀', color: 'from-indigo-600 to-purple-600' },
    { id: 'fossil', name: 'Fossil Hunter', desc: 'Found the T-Rex skeleton teeth bones', icon: '🦖', color: 'from-emerald-600 to-yellow-600' },
    { id: 'marine', name: 'Reef Submariner', desc: 'Explored deep reefs with friendly dolphins', icon: '🐬', color: 'from-sky-600 to-teal-600' },
    { id: 'canopy', name: 'Jungle Ranger', desc: 'Helped the smart monkey count bananas', icon: '🐒', color: 'from-green-600 to-amber-600' },
    { id: 'fairyland', name: 'Royal Sorcerer', desc: 'Cracked the password puzzle with unicorns', icon: '🦄', color: 'from-pink-600 to-rose-600' },
    { id: 'academy', name: 'Cosmic Defender', desc: 'Completed basic super-suit shield training', icon: '⚡', color: 'from-red-600 to-blue-600' }
  ];

  return (
    <div id="student-profile" className="space-y-8 animate-fade-in text-left">
      
      {/* 1. Header Profile Identity card */}
      <div className="bg-white rounded-3xl border-4 border-purple-100 p-6 shadow-xl relative overflow-hidden">
        {/* Abstract design graphics */}
        <div className="absolute top-0 right-0 w-44 h-44 bg-purple-50 rounded-full blur-3xl opacity-60 -z-10" />
        <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-amber-50 rounded-full blur-2xl opacity-65 -z-10" />

        <div className="flex flex-col md:flex-row items-center gap-6 relative z-10">
          
          {/* Bigger companion Avatar Preview */}
          <div className="relative group shrink-0">
            <div className="absolute -inset-1.5 bg-gradient-to-r from-purple-500 via-pink-500 to-amber-400 rounded-full blur-md opacity-75 group-hover:opacity-100 transition duration-1000 animate-pulse" />
            <div className="relative bg-white rounded-full p-1.5">
              <MiniAvatar config={safeProfile.avatar} size="w-28 h-28" />
            </div>
          </div>

          {/* Child Profile Meta stats */}
          <div className="flex-1 text-center md:text-left space-y-3.5">
            <div className="space-y-1">
              <div className="flex flex-col md:flex-row items-center gap-2">
                <h2 className="text-3xl font-black text-slate-800 tracking-tight">{safeProfile.name}</h2>
                <span className="bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full shrink-0">
                  🧙‍♂️ Kids Level {currentLevel}
                </span>
                {safeProfile.isPremium && (
                  <span className="bg-gradient-to-r from-amber-400 to-orange-500 text-indigo-950 text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider shadow">
                     👑 PREMIUM MEMBER
                  </span>
                )}
              </div>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Happy Explorer • Age {safeProfile.age} Grade Group</p>
            </div>

            {/* Micro details panel counters */}
            <div className="flex flex-wrap gap-4 justify-center md:justify-start">
              <div className="bg-amber-50 border border-amber-200 rounded-2xl px-3.5 py-1.5 flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-500 fill-amber-300" />
                <span className="text-xs font-semibold text-amber-900">
                  <strong>{currentPoints}</strong> Lifetime XP
                </span>
              </div>
              
              <div className="bg-orange-50 border border-orange-200 rounded-2xl px-3.5 py-1.5 flex items-center gap-2">
                <Flame className="w-4 h-4 text-orange-500 fill-orange-300" />
                <span className="text-xs font-semibold text-orange-950">
                  <strong>{streak}</strong> Days Active Streak
                </span>
              </div>

              <div className="bg-purple-50 border border-purple-200 rounded-2xl px-3.5 py-1.5 flex items-center gap-2">
                <Trophy className="w-4 h-4 text-purple-500" />
                <span className="text-xs font-semibold text-purple-900">
                  <strong>{totalCompletedLessons}</strong> Quests Finished
                </span>
              </div>
            </div>

            {/* Level XP Progress Slider meter */}
            <div className="space-y-1.5 max-w-md pt-1.5">
              <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-wider text-slate-500">
                <span>Current Level Progress</span>
                <span className="text-indigo-600">{xpNeededForNextLevel > 0 ? `${xpNeededForNextLevel} XP to Level ${currentLevel + 1}` : 'Reached Limit Level!'}</span>
              </div>
              <div className="bg-purple-50 border border-purple-100 h-4 rounded-full overflow-hidden p-0.5 relative flex items-center">
                <div 
                  className="bg-gradient-to-r from-purple-500 to-indigo-600 h-full rounded-full transition-all duration-500" 
                  style={{ width: `${progressPercent}%` }} 
                />
                <span className="absolute inset-0 flex justify-center text-[9px] font-extrabold text-slate-800 pointer-events-none drop-shadow-sm select-none">
                  {Math.round(progressPercent)}% completed
                </span>
              </div>
            </div>

          </div>

        </div>
      </div>

      {/* Grid Layout: Left Daily Missions, Right Badges Inventory */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Daily Missions of the Day (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-3xl border-4 border-slate-100 p-6 shadow-md space-y-5">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Calendar className="w-5 h-5 text-indigo-500" />
            <div>
              <h3 className="text-base font-black text-slate-800 leading-none">Missions of the Day</h3>
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mt-0.5">Complete activities to unlock XP</p>
            </div>
          </div>

          <div className="space-y-4">
            {DAILY_MISSIONS.map(mis => {
              const claimed = claimedMissions.includes(mis.id);
              return (
                <div 
                  key={mis.id}
                  className={`border-2 rounded-2xl p-4 flex items-center justify-between gap-4 transition-all ${
                    claimed 
                      ? 'border-slate-100 bg-slate-50/55 grayscale opacity-55' 
                      : mis.isCompleted 
                      ? 'border-emerald-200 bg-emerald-50/10' 
                      : 'border-slate-105 bg-white'
                  }`}
                >
                  <div className="space-y-1">
                    <h4 className="font-extrabold text-xs md:text-sm text-slate-800 flex items-center gap-1.5">
                      {mis.title}
                      {mis.isCompleted && !claimed && <span className="bg-emerald-500 text-white text-[8px] font-bold px-1.5 py-0.5 rounded-full select-none uppercase">Done</span>}
                    </h4>
                    <p className="text-slate-400 text-[10px] md:text-xs leading-normal font-semibold">{mis.description}</p>
                    <div className="text-[10px] text-amber-600 font-bold flex items-center gap-0.5 select-none">
                      <Star className="w-3.5 h-3.5 fill-amber-405" /> +{mis.xpReward} XP Points Reward
                    </div>
                  </div>

                  <button
                    disabled={!mis.isCompleted || claimed}
                    onClick={() => handleClaimReward(mis.id, mis.xpReward)}
                    className={`py-2 px-3.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all shadow-2xs cursor-pointer active:translate-y-0.5 border-b-2 select-none shrink-0 ${
                      claimed
                        ? 'bg-slate-100 text-slate-400 border-transparent cursor-not-allowed shadow-none'
                        : mis.isCompleted
                        ? 'bg-emerald-500 hover:bg-emerald-600 text-white border-emerald-700'
                        : 'bg-slate-100 text-slate-400 border-slate-300 hover:bg-slate-200/80 hover:text-slate-600'
                    }`}
                  >
                    {claimed ? 'Claimed' : mis.isCompleted ? 'Claim Reward' : 'Active'}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="bg-slate-50 rounded-2xl p-4 border flex gap-3 text-slate-400 text-[10px] font-semibold items-start leading-relaxed">
            <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0" />
            <p>Missions reset every morning at UTC midnight. These gamified activities are child safe and built on custom visual memory tests.</p>
          </div>
        </div>

        {/* Right Side: Badges & Achievements (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-3xl border-4 border-slate-100 p-6 shadow-md space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Award className="w-5 h-5 text-amber-500" />
            <div>
              <h3 className="text-base font-black text-slate-800 leading-none">Your Badge collection</h3>
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mt-0.5">Badges unlocked by completing adventures</p>
            </div>
          </div>

          {/* Badges list GRID */}
          <div className="grid grid-cols-2 gap-3.5">
            {BADGES_INVENTORY.map(b => {
              const isUnlocked = safeProfile.badges?.includes(b.id) || false;
              return (
                <div 
                  key={b.id}
                  className={`rounded-2xl p-3 border-2 text-center flex flex-col items-center justify-between gap-2.5 transition-all relative ${
                    isUnlocked 
                      ? 'bg-amber-50/20 border-amber-250 scale-102 shadow-xs' 
                      : 'border-slate-105 bg-slate-50/40 grayscale opacity-45'
                  }`}
                >
                  <div className={`p-3 rounded-full text-3xl shrink-0 bg-gradient-to-tr ${isUnlocked ? b.color + ' text-white scale-105 shadow' : 'bg-slate-200'}`}>
                    {b.icon}
                  </div>

                  <div className="space-y-0.5">
                    <h4 className="font-extrabold text-slate-800 text-[11px] leading-tight line-clamp-1">{b.name}</h4>
                    <p className="text-slate-400 text-[9px] leading-tight font-medium line-clamp-2">{b.desc}</p>
                  </div>

                  <span className={`text-[8px] font-extrabold uppercase py-0.5 px-2 rounded-full ${
                    isUnlocked ? 'bg-amber-400 text-indigo-950 font-black' : 'bg-slate-100 text-slate-400'
                  }`}>
                    {isUnlocked ? '🎒 Unlocked' : '🔒 Locked'}
                  </span>
                </div>
              );
            })}
          </div>

          {!safeProfile.badges || safeProfile.badges.length === 0 ? (
            <p className="text-[10px] text-slate-400 text-center font-bold">
               No badges earned yet. Go to the **Adventures Hub** and finish a quest to earn your first special badge!
            </p>
          ) : null}
        </div>

      </div>

    </div>
  );
}
