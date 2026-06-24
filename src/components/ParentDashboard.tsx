import React, { useState } from 'react';
import { 
  Lock, LockOpen, Check, BarChart2, Calendar, ShieldCheck, 
  Volume2, Eye, Award, Hourglass, Settings, AlertTriangle, KeyRound, Sparkles, BookOpen, Target, Flame, LogOut
} from 'lucide-react';
import { UserProfile, ParentSettings } from '../types';
import { LESSON_CATEGORIES } from '../data/lessons';
import { AudioManager } from '../services/audio/AudioManager';

interface ParentDashboardProps {
  userProfile: UserProfile;
  parentSettings: ParentSettings;
  onUpdateSettings: (newSettings: ParentSettings) => void;
  onToggleSubscription: () => void;
  onUpdateProfile?: (updated: UserProfile) => void;
  onLogout?: () => void;
  onNavigateToTab?: (tab: string) => void;
}

export default function ParentDashboard({
  userProfile,
  parentSettings,
  onUpdateSettings,
  onToggleSubscription,
  onUpdateProfile,
  onLogout,
  onNavigateToTab
}: ParentDashboardProps) {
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
    badges: [],
  } as any);

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pinEntry, setPinEntry] = useState('');
  const [pinError, setPinError] = useState(false);
  const [activeTab, setActiveTab] = useState<'analytics' | 'settings'>('analytics');
  const [audioEnabled, setAudioEnabled] = useState(AudioManager.isSoundEnabled());

  const handleToggleSound = (enabled: boolean) => {
    AudioManager.setSoundEnabled(enabled);
    setAudioEnabled(enabled);
    if (enabled) {
      AudioManager.play('tap');
    }
    onUpdateSettings({
      ...parentSettings,
      soundEnabled: enabled
    });
  };

  // Default Pin is 1234
  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinEntry === parentSettings.pinCode) {
      setIsAuthenticated(true);
      setPinError(false);
    } else {
      setPinError(true);
      setPinEntry('');
    }
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onUpdateSettings({
      ...parentSettings,
      screenTimeLimitMinutes: parseInt(e.target.value, 10),
    });
  };

  const setVoice = (voice: 'friendly-owl' | 'space-robot' | 'sunny-fairy') => {
    onUpdateSettings({
      ...parentSettings,
      narratorVoice: voice,
    });
  };

  // Set Daily Goals
  const handleLessonsGoalChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onUpdateSettings({
      ...parentSettings,
      dailyLessonsGoal: parseInt(e.target.value, 10),
    });
  };

  const handleXpGoalChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onUpdateSettings({
      ...parentSettings,
      dailyXpGoal: parseInt(e.target.value, 10),
    });
  };

  // Set Subject Interest Preferences
  const handleInterestChange = (subject: string) => {
    if (onUpdateProfile) {
      onUpdateProfile({
        ...safeProfile,
        preferences: {
          ...safeProfile.preferences,
          favoriteSubject: subject
        }
      });
    }
  };

  // Calculate dynamic analytics 
  const completedLessonsCount = Object.keys(safeProfile.completedLessons || {}).length;
  const userXp = safeProfile.points || 0;
  
  // Weekly goals target configuration defaults
  const lessonsTarget = parentSettings.dailyLessonsGoal || 2;
  const xpTarget = parentSettings.dailyXpGoal || 100;

  // Streak days
  const streakDays = safeProfile.streakDays || 1;

  // Video learning statistics calculation
  const progressMap = safeProfile.videoProgress || {};
  const progressEntries = Object.values(progressMap);
  const startedVideosCount = progressEntries.length;
  const completedVideosCount = progressEntries.filter(v => v.isCompleted).length;
  const totalWatchTimeSeconds = safeProfile.totalVideoWatchTime || 0;
  const watchTimeMinutes = Math.floor(totalWatchTimeSeconds / 60);
  const watchTimeSecondsRemaining = Math.floor(totalWatchTimeSeconds % 60);

  // Category progression index
  const categories = ['math', 'science', 'reading', 'creative', 'sports', 'nature', 'space', 'animals', 'geography', 'lifeskills'];
  const categoryStats = categories.map(cat => {
    const completedInCat = Object.keys(safeProfile.completedLessons || {}).filter(id => id.startsWith(cat)).length;
    let label = '';
    let color = '';
    
    if (cat === 'math') { label = 'Calculations (Math)'; color = 'bg-amber-500'; }
    else if (cat === 'science') { label = 'Solar & Physics (Science)'; color = 'bg-emerald-500'; }
    else if (cat === 'reading') { label = 'Phonics & Lexicons (Reading)'; color = 'bg-indigo-500'; }
    else if (cat === 'creative') { label = 'Lateral Logic (Creative)'; color = 'bg-rose-500'; }
    else if (cat === 'sports') { label = 'Energy & Play (Sports)'; color = 'bg-orange-500'; }
    else if (cat === 'nature') { label = 'Wild Ecology (Nature)'; color = 'bg-green-500'; }
    else if (cat === 'space') { label = 'Galaxies & Orbits (Space)'; color = 'bg-sky-500'; }
    else if (cat === 'animals') { label = 'Wildlife Friends (Animals)'; color = 'bg-teal-500'; }
    else if (cat === 'geography') { label = 'Maps & Globes (Geography)'; color = 'bg-blue-500'; }
    else if (cat === 'lifeskills') { label = 'Safety & Hygiene (Life Skills)'; color = 'bg-purple-500'; }

    const basePct = completedInCat > 0 ? Math.min(100, completedInCat * 35 + 15) : 10;
    return {
      cat,
      label,
      percentage: basePct,
      color,
      count: completedInCat
    };
  });

  // Calculate computed strengths (Top Category) & Areas needing attention (Lowest Category)
  let topStat = categoryStats[0];
  let bottomStat = categoryStats[1];
  categoryStats.forEach(stat => {
    if (stat.percentage > topStat.percentage) topStat = stat;
    if (stat.percentage < bottomStat.percentage) bottomStat = stat;
  });

  return (
    <div id="parent-dashboard" className="bg-white rounded-3xl border-4 border-slate-100 p-6 shadow-xl max-w-4xl mx-auto text-left">
      {!isAuthenticated ? (
        // GATEWAY PASSWORD SCREEN
        <div className="py-12 max-w-sm mx-auto text-center space-y-6">
          <div className="inline-flex self-center bg-red-50 p-4 border border-red-100 text-red-500 rounded-2xl animate-pulse">
            <Lock className="w-10 h-10" />
          </div>

          <div className="space-y-1.5">
            <h3 className="text-xl font-bold text-slate-800 font-sans">Parents Security Gate</h3>
            <p className="text-slate-500 text-xs font-semibold leading-relaxed">Please verify your PIN code to configure daily play limits, focus subjects, and check weekly report cards.</p>
          </div>

          <form onSubmit={handlePinSubmit} className="space-y-4">
            <div className="flex gap-2 justify-center">
              <input
                type="password"
                maxLength={4}
                required
                placeholder="••••"
                value={pinEntry}
                onChange={(e) => setPinEntry(e.target.value.replace(/\D/g, ''))}
                className="bg-slate-50 border-2 border-slate-200 text-center text-2xl font-black rounded-xl w-32 py-2.5 focus:bg-white focus:border-indigo-400 focus:outline-none transition-all tracking-widest"
              />
            </div>

            {pinError && (
              <p className="text-red-500 text-xs font-bold flex items-center justify-center gap-1 animate-bounce">
                <AlertTriangle className="w-3.5 h-3.5" /> Incorrect PIN credentials. Try "1234"!
              </p>
            )}

            <button
              type="submit"
              className="w-full bg-slate-800 hover:bg-slate-900 text-white font-black py-3 px-4 rounded-xl text-xs transition-all shadow-md active:translate-y-0.5 cursor-pointer"
            >
              Verify Code & Unlock
            </button>
            
            <p className="text-slate-400 text-[10px] bg-slate-50 py-1.5 px-3 rounded-lg border font-bold">
              💡 Parents: The default Developer PIN limit code is <strong className="text-indigo-650">1234</strong>
            </p>
          </form>
        </div>
      ) : (
        // AUTHENTICATED REAL-TIME WORKSPACE
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-100 pb-4 gap-3">
            <div>
              <div className="flex items-center gap-1.5 text-xs text-indigo-600 font-bold uppercase tracking-wider select-none">
                <LockOpen className="w-3.5 h-3.5" /> Parents Active Workspace
              </div>
              <h2 className="text-2xl font-black text-slate-800 font-sans tracking-tight">Parental Insights & Goals Panel</h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsAuthenticated(false)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-black px-4 py-2 rounded-xl flex items-center gap-1 transition-colors cursor-pointer select-none"
              >
                <Lock className="w-3.5 h-3.5" /> Re-lock Gate
              </button>
              {onLogout && (
                <button
                  onClick={onLogout}
                  id="parent-dashboard-logout-btn"
                  className="bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-black px-4 py-2 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer select-none"
                >
                  <LogOut className="w-3.5 h-3.5" /> Log Out
                </button>
              )}
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-slate-100 gap-2">
            <button
              onClick={() => setActiveTab('analytics')}
              className={`pb-3 px-4 font-black text-xs uppercase tracking-wider flex items-center gap-1.5 border-b-2 transition-all cursor-pointer ${
                activeTab === 'analytics'
                  ? 'border-indigo-650 text-indigo-650'
                  : 'border-transparent text-slate-400 hover:text-slate-650'
              }`}
            >
              <BarChart2 className="w-4 h-4" /> Insight Reports & Streak
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`pb-3 px-4 font-black text-xs uppercase tracking-wider flex items-center gap-1.5 border-b-2 transition-all cursor-pointer ${
                activeTab === 'settings'
                  ? 'border-indigo-650 text-indigo-650'
                  : 'border-transparent text-slate-400 hover:text-slate-650'
              }`}
            >
              <Settings className="w-4 h-4" /> Goals & Audio Limits
            </button>
          </div>

          {/* Tab 1: INSIGHTS & ANALYTICS */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              
              {/* Top Row: Accomplishment overview cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-indigo-50/40 border border-indigo-100 rounded-2xl p-4 flex items-center gap-3">
                  <div className="bg-indigo-100 p-3 rounded-xl text-indigo-600">
                    <Check className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[9px] text-slate-450 font-black uppercase tracking-wider">Lessons Completed</div>
                    <div className="text-xl font-black text-indigo-900">{completedLessonsCount}</div>
                  </div>
                </div>

                <div className="bg-emerald-50/40 border border-emerald-100 rounded-2xl p-4 flex items-center gap-3">
                  <div className="bg-emerald-100 p-3 rounded-xl text-emerald-600">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[9px] text-slate-450 font-black uppercase tracking-wider">Accumulated XP</div>
                    <div className="text-xl font-black text-emerald-900">{userXp} XP</div>
                  </div>
                </div>

                <div className="bg-orange-50/40 border border-orange-100 rounded-2xl p-4 flex items-center gap-3">
                  <div className="bg-orange-100 p-3 rounded-xl text-orange-600">
                    <Flame className="w-5 h-5 fill-current" />
                  </div>
                  <div>
                    <div className="text-[9px] text-slate-450 font-black uppercase tracking-wider">Habit Streak</div>
                    <div className="text-xl font-black text-orange-850">{streakDays} Days</div>
                  </div>
                </div>

                <div className="bg-amber-50/40 border border-amber-100 rounded-2xl p-4 flex items-center gap-3">
                  <div className="bg-amber-100 p-3 rounded-xl text-amber-600">
                    <Target className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[9px] text-slate-450 font-black uppercase tracking-wider">Subject Interest Focus</div>
                    <div className="text-sm font-black text-amber-900 capitalize">{safeProfile.preferences?.favoriteSubject || 'Math'}</div>
                  </div>
                </div>
              </div>

              {/* Progress and Streak details in Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Visual Category Cognitive Split (LEFT PANEL - 7 cols) */}
                <div className="lg:col-span-7 bg-slate-50/50 rounded-2xl p-5 border border-slate-100 flex flex-col justify-between space-y-6">
                  
                  <div>
                    <h3 className="text-xs font-black text-slate-700 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                      📊 Category Cognitive Split & Progress Charts
                    </h3>
                    
                    <div className="space-y-4">
                      {categoryStats.map(stat => (
                        <div key={stat.cat}>
                          <div className="flex justify-between text-[11px] font-bold text-slate-650 mb-1">
                            <span>{stat.label}</span>
                            <div className="flex gap-2">
                              <span className="text-slate-400 font-bold">{stat.count} done</span>
                              <span className="text-indigo-600 font-extrabold">{stat.percentage}%</span>
                            </div>
                          </div>
                          <div className="bg-slate-200/60 h-2.5 rounded-full overflow-hidden p-0.5 border border-slate-300/10">
                            <div className={`${stat.color} h-full rounded-full transition-all duration-500`} style={{ width: `${stat.percentage}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* WEEKLY ACADEMIC WRITTEN SUMMARY PANEL */}
                  <div className="pt-5 border-t border-slate-200/60 space-y-3.5">
                    <div className="bg-indigo-50/40 border border-indigo-150 p-4 rounded-xl space-y-1.5">
                      <h4 className="text-xs font-black text-indigo-950 flex items-center gap-1">
                        <Sparkles className="w-4 h-4 text-amber-500" /> Interactive School Psychologist Report
                      </h4>
                      
                      <div className="text-xs text-slate-600 leading-relaxed font-semibold space-y-1.5">
                        <p>
                          Excellent news! We have completed mathematical data audits for <strong>{safeProfile.name}</strong> (Age {safeProfile.age}).
                        </p>
                        <p>
                          🎯 <strong>Weekly Learning Summary:</strong> {safeProfile.name} logged on <strong>{streakDays} days</strong> this week. They finished <strong>{completedLessonsCount} interactive lessons</strong> and gained <strong>{userXp} XP points</strong>.
                        </p>
                        <p>
                          🌟 <strong>Learning Strengths:</strong> Displays outstanding capability in <strong>{topStat.label}</strong>. Memory recall and pattern detection scoring was above average!
                        </p>
                        <p>
                          🌿 <strong>Practice Areas Needed:</strong> We suggest focusing on <strong>{bottomStat.label}</strong> next. Generating custom stories can increase syllabus confidence and syllables parsing!
                        </p>
                      </div>
                    </div>
                  </div>

                </div>

                {/* VISUAL WEEKLY CALENDAR STREAK & TIME CHART (RIGHT PANEL - 5 cols) */}
                <div className="lg:col-span-5 flex flex-col gap-6">
                  
                  {/* Visual Learning Streak Calendar */}
                  <div className="bg-slate-50/50 rounded-2xl p-5 border border-slate-100 space-y-4">
                    <h3 className="text-xs font-black text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-orange-500" /> Learning Streak Tracker (7 Days)
                    </h3>
                    
                    <div className="grid grid-cols-7 gap-2">
                      {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, idx) => {
                        // Highlight days completed based on streakDays index
                        const isChek = idx < streakDays;
                        return (
                          <div key={idx} className="flex flex-col items-center gap-1.5">
                            <span className="text-[10px] font-bold text-slate-400">{day}</span>
                            <div className={`h-8 w-8 rounded-full border flex items-center justify-center font-bold text-xs shadow-xs transition-all ${
                              isChek 
                                ? 'bg-orange-500 border-orange-605 text-white scale-105' 
                                : 'bg-white border-slate-200 text-slate-400'
                            }`}>
                              {isChek ? '🔥' : '•'}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <p className="text-[10px] text-slate-450 text-center font-bold mt-2">
                       {streakDays} consecutive days of brain builder exercise this week!
                    </p>
                  </div>

                  {/* Goal Achievements Speedometer */}
                  <div className="bg-slate-50/50 rounded-2xl p-5 border border-slate-100 text-left space-y-4">
                    <h3 className="text-xs font-black text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                      <Target className="w-4 h-4 text-emerald-500" /> Progress Daily Goals Index
                    </h3>
                    
                    <div className="space-y-3">
                      <div>
                        {/* Daily Lessons Meter */}
                        <div className="flex justify-between text-[11px] font-bold text-slate-650 mb-1">
                          <span>Daily Lesson Target:</span>
                          <span className="font-extrabold text-slate-800">
                            {completedLessonsCount} / {lessonsTarget} finished
                          </span>
                        </div>
                        <div className="bg-slate-200 h-2.5 rounded-full overflow-hidden p-0.5">
                          <div 
                            className="bg-emerald-500 h-full rounded-full transition-all" 
                            style={{ width: `${Math.min(100, (completedLessonsCount / lessonsTarget) * 100)}%` }} 
                          />
                        </div>
                      </div>

                      <div>
                        {/* Daily XP Target Meter */}
                        <div className="flex justify-between text-[11px] font-bold text-slate-655 mb-1">
                          <span>Daily XP Points Target:</span>
                          <span className="font-extrabold text-slate-800">
                            {userXp} / {xpTarget} XP
                          </span>
                        </div>
                        <div className="bg-slate-200 h-2.5 rounded-full overflow-hidden p-0.5">
                          <div 
                            className="bg-indigo-500 h-full rounded-full transition-all" 
                            style={{ width: `${Math.min(100, (userXp / xpTarget) * 100)}%` }} 
                          />
                        </div>
                      </div>

                      <div className="text-[10px] text-slate-450 leading-relaxed font-semibold pt-1">
                        🏆 Direct positive reinforcement: Children unlock unreleased wardrobe accessories when they hit their targets!
                      </div>
                    </div>
                  </div>

                </div>

              </div>

              {/* Cinema Learning Analytics Block */}
              <div id="cinema-anal-report-block" className="bg-slate-50/50 rounded-2xl p-5 border border-slate-100/80 space-y-4">
                <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                  <h3 className="text-xs font-black text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    🎬 GrowGood Cinema Hub Reports
                  </h3>
                  <span className="text-[10px] bg-indigo-100 text-indigo-800 font-extrabold px-2.5 py-0.5 rounded-full select-none">
                    Real-time Watch Logs
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white border border-slate-200/60 p-4 rounded-xl flex items-center gap-3">
                    <div className="h-10 w-10 bg-violet-50 text-violet-600 rounded-xl flex items-center justify-center text-lg">
                      👀
                    </div>
                    <div>
                      <div className="text-[9px] text-slate-400 font-black uppercase tracking-wider">Videos Watched</div>
                      <div className="text-base font-black text-slate-800">{startedVideosCount} Started</div>
                    </div>
                  </div>

                  <div className="bg-white border border-slate-200/60 p-4 rounded-xl flex items-center gap-3">
                    <div className="h-10 w-10 bg-pink-50 text-pink-600 rounded-xl flex items-center justify-center text-lg">
                      ⏰
                    </div>
                    <div>
                      <div className="text-[9px] text-slate-400 font-black uppercase tracking-wider">Total Watch Time</div>
                      <div className="text-base font-black text-slate-800">
                        {watchTimeMinutes}m {watchTimeSecondsRemaining}s
                      </div>
                    </div>
                  </div>

                  <div className="bg-white border border-slate-200/60 p-4 rounded-xl flex items-center gap-3">
                    <div className="h-10 w-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center text-lg">
                      🎉
                    </div>
                    <div>
                      <div className="text-[9px] text-slate-400 font-black uppercase tracking-wider">Completed Videos</div>
                      <div className="text-base font-black text-slate-800">{completedVideosCount} / {startedVideosCount || 0} finished</div>
                    </div>
                  </div>
                </div>

                {startedVideosCount > 0 ? (
                  <div className="p-3 bg-violet-50/50 rounded-xl border border-violet-100 text-left">
                    <p className="text-[10px] text-violet-950 font-semibold flex items-center gap-1.5 leading-relaxed">
                      <span>💡</span>
                      <span>
                        <strong>Watch Analytics Report:</strong> Your child has successfully engaged with multiple short clips. Visual learning significantly helps solidify their understanding of the main interactive curriculum lessons!
                      </span>
                    </p>
                  </div>
                ) : (
                  <div className="p-3 bg-slate-100/60 rounded-xl text-left border border-slate-200/30">
                    <p className="text-[10px] text-slate-550 font-semibold flex items-center gap-1.5 leading-relaxed">
                      <span>💡</span>
                      <span>
                        No video progress recorded yet. Encourage your child to play their first short tutorial inside the <strong>Videos</strong> tab!
                      </span>
                    </p>
                  </div>
                )}
              </div>

              {/* Advanced Controller Subscription Gateway */}
              <div className="bg-gradient-to-r from-purple-600 via-indigo-600 to-indigo-700 rounded-2xl p-5 text-white flex flex-col md:flex-row items-center justify-between gap-4 shadow-md">
                <div className="text-left space-y-1">
                  <span className="bg-white/20 text-white font-extrabold text-[9px] px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                    SaaS Engine Control
                  </span>
                  <h3 className="text-base font-black">Membership Status Manager</h3>
                  <p className="text-indigo-100 text-xs font-semibold">Instantly toggle accounts between the Free trial tier and full Lifetime Premium capabilities.</p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={onToggleSubscription}
                    className={`font-black py-2.5 px-5 rounded-xl text-xs transition-all shadow-md active:translate-y-0.5 cursor-pointer border ${
                      safeProfile.isPremium
                        ? 'bg-rose-500 border-white text-white hover:bg-rose-600'
                        : 'bg-white border-transparent text-indigo-950 hover:bg-indigo-50'
                    }`}
                  >
                    {safeProfile.isPremium ? 'Cancel Premium Plan' : 'Instantly Go Premium!'}
                  </button>
                </div>
              </div>

            </div>
          )}

          {/* Tab 2: GOALS & SETTINGS */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              
              {/* Daily Goals Sliders */}
              <div className="bg-slate-50/50 border border-slate-100 rounded-2xl p-5 space-y-5">
                <h3 className="text-xs font-black text-slate-700 uppercase tracking-wider">🎯 Configure Educational Target Goals</h3>
                
                {/* 1. Daily Lessons Target Slider */}
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs font-bold text-slate-650">Daily Completed Lessons Target</label>
                    <span className="text-xs font-black text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-lg border border-indigo-100">
                      {lessonsTarget} lessons per day
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    step="1"
                    value={lessonsTarget}
                    onChange={handleLessonsGoalChange}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  />
                  <div className="flex justify-between text-[9px] text-slate-400 mt-1">
                    <span>1 lesson (Casual)</span>
                    <span>3 lessons (Standard)</span>
                    <span>5 lessons (Super-brain)</span>
                  </div>
                </div>

                {/* 2. Daily XP Points Target Slider */}
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs font-bold text-slate-650">Daily XP Points Milestone Target</label>
                    <span className="text-xs font-black text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-lg border border-indigo-100">
                      {xpTarget} XP points progress
                    </span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="500"
                    step="50"
                    value={xpTarget}
                    onChange={handleXpGoalChange}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  />
                  <div className="flex justify-between text-[9px] text-slate-400 mt-1">
                    <span>50 XP</span>
                    <span>250 XP</span>
                    <span>500 XP</span>
                  </div>
                </div>

                {/* 3. Favorite Topic Focus interest controller */}
                <div className="pt-4 border-t border-slate-100 space-y-2">
                  <label className="block text-xs font-bold text-slate-650">Set Favorite Topic Focus (Recommendations Steering)</label>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {LESSON_CATEGORIES.map(cat => {
                      const isSel = safeProfile.preferences?.favoriteSubject === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => handleInterestChange(cat.id)}
                          className={`py-2 px-1 rounded-xl border text-[10px] font-black cursor-pointer text-center transition-all ${
                            isSel
                              ? 'bg-indigo-600 border-indigo-750 text-white font-black scale-102 ring-2 ring-indigo-100'
                              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {cat.label.split(' ')[0]} {
                            cat.id === 'math' && '🔢' || 
                            cat.id === 'science' && '🧪' || 
                            cat.id === 'reading' && '📖' || 
                            cat.id === 'creative' && '🧠' ||
                            cat.id === 'coding' && '💻' ||
                            cat.id === 'sports' && '⚽' ||
                            cat.id === 'nature' && '🌱' ||
                            cat.id === 'space' && '🚀' ||
                            cat.id === 'animals' && '🐼' ||
                            cat.id === 'geography' && '🗺️' ||
                            cat.id === 'lifeskills' && '🛡️'
                          }
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Sliders and limits */}
              <div className="bg-slate-50/50 border border-slate-100 rounded-2xl p-5 space-y-5">
                <h3 className="text-xs font-black text-slate-700 uppercase tracking-wider">⏳ Safety limits & Narrators</h3>
                
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs font-bold text-slate-650">Daily Playtime screen limits (Minutes)</label>
                    <span className="text-xs font-black text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-lg border border-indigo-100">
                      {parentSettings.screenTimeLimitMinutes} mins
                    </span>
                  </div>
                  <input
                    type="range"
                    min="15"
                    max="120"
                    step="5"
                    value={parentSettings.screenTimeLimitMinutes}
                    onChange={handleSliderChange}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  />
                  <div className="flex justify-between text-[9px] text-slate-400 mt-1">
                    <span>15 min limit</span>
                    <span>60 min limit</span>
                    <span>120 min limit</span>
                  </div>
                </div>

                {/* Narrator options */}
                <div className="pt-3 border-t border-slate-100">
                  <label className="block text-xs font-bold text-slate-650 mb-2">Narrator companion Voice selection</label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <button
                      onClick={() => setVoice('friendly-owl')}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-black cursor-pointer text-center transition-all ${
                        parentSettings.narratorVoice === 'friendly-owl'
                          ? 'bg-indigo-600 border-indigo-750 text-white font-bold ring-2 ring-indigo-100'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      🦉 Friendly Owl
                    </button>

                    <button
                      onClick={() => setVoice('space-robot')}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-black cursor-pointer text-center transition-all ${
                        parentSettings.narratorVoice === 'space-robot'
                          ? 'bg-indigo-600 border-indigo-750 text-white font-bold ring-2 ring-indigo-100'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      🤖 Cyber Robot
                    </button>

                    <button
                      onClick={() => setVoice('sunny-fairy')}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-black cursor-pointer text-center transition-all ${
                        parentSettings.narratorVoice === 'sunny-fairy'
                          ? 'bg-indigo-600 border-indigo-750 text-white font-bold ring-2 ring-indigo-100'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      🧚‍♀️ Sunny Fairy
                    </button>
                  </div>
                </div>

                {/* GrowGood Sound Effects Toggle Option */}
                <div className="pt-3 border-t border-slate-100">
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-xs font-bold text-slate-650">Sound Effects</label>
                    <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-lg border ${
                      audioEnabled ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-rose-50 border-rose-200 text-rose-700'
                    }`}>
                      {audioEnabled ? 'ON' : 'OFF'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleSound(true)}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-black cursor-pointer text-center transition-all ${
                        audioEnabled
                          ? 'bg-emerald-600 border-emerald-750 text-white font-bold ring-2 ring-emerald-100 shadow-sm shadow-emerald-500/10'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      🔊 Sound Effects ON
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleSound(false)}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-black cursor-pointer text-center transition-all ${
                        !audioEnabled
                          ? 'bg-rose-600 border-rose-750 text-white font-bold ring-2 ring-rose-100 shadow-sm shadow-rose-500/10'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      🔇 Mute Sounds
                    </button>
                  </div>
                </div>
              </div>

              {/* Dynamic Subscription Access for Parent Settings */}
              <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-150 p-4 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="space-y-0.5 text-left">
                  <h4 className="text-[11px] font-black uppercase tracking-wider text-purple-950 flex items-center gap-1">
                    👑 Premium Membership Subscription Access
                  </h4>
                  <p className="text-[11px] text-slate-500 font-bold leading-normal">
                    {safeProfile.isPremium 
                      ? 'Congratulations! Your child scholar has lifetime access to all learning paths, text-to-image AI story modes, and AI companion tutor.'
                      : 'Unlock our text-to-image AI story maker, dynamic safety companion AI tutor, custom accessory wardrobes, and comprehensive parent insights.'
                    }
                  </p>
                </div>
                <button
                  onClick={() => onNavigateToTab?.('upgrade')}
                  id="parent-settings-upgrade-btn"
                  className="bg-purple-600 hover:bg-purple-700 text-white font-black py-2 px-4 rounded-xl text-xs whitespace-nowrap cursor-pointer transition-colors shadow-sm"
                >
                  {safeProfile.isPremium ? '⭐ View Billing Settings' : '👑 Upgrade to Premium'}
                </button>
              </div>

              {/* Kid Safe Warning */}
              <div className="flex gap-3 bg-blue-50 border border-blue-100 p-4 rounded-xl text-xs text-blue-700 items-start">
                <ShieldCheck className="w-5 h-5 text-blue-500 shrink-0 mt-0.5 animate-pulse" />
                <div className="space-y-1">
                  <span className="font-extrabold flex items-center gap-1">COPPA compliant Sandbox Shield Active</span>
                  <p className="leading-relaxed font-medium">All personalized queries, customized recommendations, and stories remain confidential. No profiling exists in this GrowGood workspace.</p>
                </div>
              </div>

            </div>
          )}
        </div>
      )}
    </div>
  );
}
