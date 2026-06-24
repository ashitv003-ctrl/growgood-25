import React, { useState, useEffect } from "react";
import { ArrowLeft, Play, Sparkles, BookOpen, Clock, Film, AlertCircle, X, ChevronRight, Video } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { collection, query, getDocs, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "../lib/firebase";
import { MiniAvatar } from "./AvatarStudio";

interface LearnGrowPlaygroundProps {
  onBack: () => void;
  userProfile: any;
  currentUser: any;
  showToast: (msg: string, type: "success" | "info" | "error") => void;
}

export default function LearnGrowPlayground({
  onBack,
  userProfile,
  currentUser,
  showToast
}: LearnGrowPlaygroundProps) {
  // Navigation states: 'age' | 'category' | 'videos'
  const [screen, setScreen] = useState<"age" | "category" | "videos">("age");
  const [selectedAge, setSelectedAge] = useState<"2-3 Yrs" | "3-6 Yrs" | "6-10 Yrs" | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  
  // Real database states
  const [dbVideos, setDbVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Active playing video
  const [playingVideo, setPlayingVideo] = useState<any | null>(null);

  // Interest-driven and age-specific categories mapping as requested (Academic subjects completely removed)
  const ageCategoriesMap = {
    "2-3 Yrs": [
      "Animals & Sounds", 
      "Nursery Rhymes", 
      "Colors & Shapes", 
      "Vehicles", 
      "Fruits & Food", 
      "Family Time", 
      "Emotions & Feelings", 
      "Healthy Habits", 
      "Bedtime Stories", 
      "Play & Learn"
    ],
    "3-6 Yrs": [
      "Dinosaurs", 
      "Space Adventures", 
      "Animal Kingdom", 
      "Superhero Adventures", 
      "Fairytale World", 
      "Cars & Machines", 
      "Creative World", 
      "Music & Dance", 
      "Explore The World", 
      "Friendship Adventures", 
      "Curious Explorers", 
      "Story Adventures"
    ],
    "6-10 Yrs": [
      "Space Explorers", 
      "Dino Detectives", 
      "Robots & Future Tech", 
      "Mystery Missions", 
      "Sports Champions", 
      "World Explorer", 
      "Build & Invent", 
      "Money Smart Kids", 
      "Adventure Stories", 
      "Gaming & Strategy", 
      "Hero Challenges", 
      "Ocean Explorers", 
      "Future Leaders", 
      "Travel Adventures"
    ]
  };

  // Real database fetch on mount
  useEffect(() => {
    setLoading(true);
    const contentRef = collection(db, "learning_content");
    const q = query(contentRef, orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items: any[] = [];
      snapshot.forEach((docSnap) => {
        items.push({ id: docSnap.id, ...docSnap.data() });
      });
      setDbVideos(items);
      setLoading(false);
    }, (error) => {
      console.error("Firestore loading error:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Match Firestore documents by checking age bracket and category
  const isDocMatchingSelection = (item: any) => {
    if (!selectedAge || !selectedCategory) return false;
    
    // 1. Age Match
    const dbAge = (item.ageGroup || "").trim().toLowerCase();
    let ageMatched = false;
    if (selectedAge === "2-3 Yrs") {
      ageMatched = ["2-3", "2-3 years", "2-4", "🧸 2-3 years"].includes(dbAge);
    } else if (selectedAge === "3-6 Yrs") {
      ageMatched = ["3-6", "3-6 years", "5-7", "🎨 3-6 years"].includes(dbAge);
    } else if (selectedAge === "6-10 Yrs") {
      ageMatched = ["6-10", "6-10 years", "8-10", "🚀 6-10 years"].includes(dbAge);
    }

    // 2. Category Match
    const dbCategory = (item.category || "").trim().toLowerCase();
    const selCategory = selectedCategory.trim().toLowerCase();
    return ageMatched && dbCategory === selCategory;
  };

  // Filter video list strictly based on real database contents
  const activeCategoryVideos = dbVideos.filter(isDocMatchingSelection);

  // Utility to map a category text to small clean emoji style icons dynamically
  const getCategoryEmoji = (cat: string) => {
    const emojis: Record<string, string> = {
      // Ages 2-3
      "Animals & Sounds": "🦁",
      "Nursery Rhymes": "🎵",
      "Colors & Shapes": "🌈",
      "Vehicles": "🚗",
      "Fruits & Food": "🍎",
      "Family Time": "👨‍👩‍👧",
      "Emotions & Feelings": "😊",
      "Healthy Habits": "🪥",
      "Bedtime Stories": "🌙",
      "Play & Learn": "🎈",

      // Ages 3-6
      "Dinosaurs": "🦖",
      "Space Adventures": "🚀",
      "Animal Kingdom": "🦁",
      "Superhero Adventures": "🦸",
      "Fairytale World": "🏰",
      "Cars & Machines": "🚗",
      "Creative World": "🎨",
      "Music & Dance": "🎵",
      "Explore The World": "🌍",
      "Friendship Adventures": "❤️",
      "Curious Explorers": "🔍",
      "Story Adventures": "📚",

      // Ages 6-10
      "Space Explorers": "🚀",
      "Dino Detectives": "🦖",
      "Robots & Future Tech": "🤖",
      "Mystery Missions": "🕵️",
      "Sports Champions": "⚽",
      "World Explorer": "🌍",
      "Build & Invent": "🏗️",
      "Money Smart Kids": "💰",
      "Adventure Stories": "🎬",
      "Gaming & Strategy": "🎮",
      "Hero Challenges": "🦸",
      "Ocean Explorers": "🌊",
      "Future Leaders": "🏆",
      "Travel Adventures": "✈️"
    };
    return emojis[cat] || "⭐";
  };

  return (
    <div className="w-full max-w-5xl mx-auto py-4 px-2" id="learn-grow-playground-container">
      
      {/* Header layout */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b-2 border-slate-800/20 pb-4 mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              if (screen === "videos") {
                setScreen("category");
              } else if (screen === "category") {
                setScreen("age");
              } else {
                onBack();
              }
            }}
            id="playground-back-btn"
            className="p-2 bg-slate-900/10 hover:bg-slate-900/20 rounded-xl transition-all cursor-pointer text-slate-700 font-bold"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
              <span>📚 Learn & Grow Portal</span>
              <span className="text-[10px] bg-indigo-150 text-indigo-700 px-2 py-0.5 rounded-full uppercase tracking-widest font-black">
                PARENTS & KIDS FLOW
              </span>
            </h2>
            <p className="text-[11px] text-slate-500 font-bold uppercase tracking-wider mt-0.5">
              {screen === "age" && "Choose child age bracket"}
              {screen === "category" && `Select Interest Path for ${selectedAge}`}
              {screen === "videos" && `${selectedAge} → ${selectedCategory}`}
            </p>
          </div>
        </div>

        {selectedAge && (
          <div className="mt-2 sm:mt-0 flex items-center gap-2 text-xs font-black text-indigo-600 bg-indigo-50 px-3.5 py-1.5 rounded-2xl border border-indigo-150">
            <span>Selected path:</span>
            <span className="bg-white px-2 py-0.5 rounded-lg border border-indigo-200">
              {selectedAge} {selectedCategory && `• ${selectedCategory}`}
            </span>
          </div>
        )}

        {userProfile?.avatar && (
          <div className="mt-2 sm:mt-0 flex items-center gap-2.5 bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-150 px-3.5 py-1.5 rounded-2xl shadow-sm">
            <div className="bg-white rounded-full p-0.5 border border-purple-200 shrink-0">
              <MiniAvatar config={userProfile.avatar} size="w-8 h-8" />
            </div>
            <div>
              <p className="text-[9.5px] text-purple-600 font-extrabold uppercase leading-none tracking-wider">Learning Buddy</p>
              <p className="text-xs font-black text-slate-800 leading-tight mt-0.5">{userProfile.name || "Explorer"}</p>
            </div>
          </div>
        )}
      </div>

      {loading && (
        <div className="py-24 text-center text-slate-400 font-bold flex flex-col items-center justify-center gap-4">
          <div className="relative w-24 h-24 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-4 border-dashed border-emerald-400 animate-[spin_8s_linear_infinite]" />
            <span className="text-5xl animate-bounce">🦖🍃</span>
          </div>
          <div>
            <h4 className="text-md font-black text-slate-800 font-fredoka">Sprouty is preparing the garden...</h4>
            <p className="text-[10px] uppercase tracking-widest text-emerald-600 font-black mt-1">Connecting to live environment</p>
          </div>
        </div>
      )}

      {!loading && (
        <AnimatePresence mode="wait">
          
          {/* SCREEN 1: Choose Child’s Age */}
          {screen === "age" && (
            <motion.div
              key="screen-age"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
              id="playground-screen-1"
            >
              <div className="text-center py-4">
                <h3 className="text-2xl font-black text-slate-800 font-fredoka flex items-center justify-center gap-2">
                  <span>Choose Your Kid's Age</span>
                  <span className="text-xl">✨</span>
                </h3>
                <p className="text-xs text-slate-500 font-semibold max-w-md mx-auto mt-1">
                  We'll tailor a selection of interactive videos, positive daily habits, and moral dilemma chapters designed beautifully for their stage.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4.5xl mx-auto pt-2">
                {/* Age Tab 1: 2-3 Years */}
                <button
                  onClick={() => {
                    setSelectedAge("2-3 Yrs");
                    setScreen("category");
                  }}
                  id="age-btn-2-3"
                  className="bg-gradient-to-b from-sky-50 via-white to-sky-50/20 border-3 border-sky-150 hover:border-sky-400 rounded-[32px] p-8 text-center transition-all cursor-pointer group flex flex-col items-center justify-center space-y-4 shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] relative overflow-hidden"
                >
                  <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-sky-450 to-blue-400" />
                  <span className="text-6xl group-hover:scale-115 transition-transform duration-350 block">🧸</span>
                  <div>
                    <h4 className="text-lg font-black text-slate-850 font-fredoka">Ages 2–3</h4>
                    <span className="inline-block text-[9px] text-sky-600 bg-sky-100 font-black uppercase tracking-widest mt-1 px-3 py-0.5 rounded-full">Toddler Star</span>
                  </div>
                  <p className="text-xs text-slate-500 font-semibold leading-relaxed">Simple shapes, sounds, animal friends, and motor habit checklists.</p>
                </button>

                {/* Age Tab 2: 3-6 Years */}
                <button
                  onClick={() => {
                    setSelectedAge("3-6 Yrs");
                    setScreen("category");
                  }}
                  id="age-btn-3-6"
                  className="bg-gradient-to-b from-emerald-50 via-white to-emerald-50/20 border-3 border-emerald-150 hover:border-emerald-400 rounded-[32px] p-8 text-center transition-all cursor-pointer group flex flex-col items-center justify-center space-y-4 shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] relative overflow-hidden"
                >
                  <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-400 to-teal-400" />
                  <span className="text-6xl group-hover:scale-115 transition-transform duration-350 block">🎨</span>
                  <div>
                    <h4 className="text-lg font-black text-slate-850 font-fredoka">Ages 3–6</h4>
                    <span className="inline-block text-[9px] text-emerald-600 bg-emerald-100 font-black uppercase tracking-widest mt-1 px-3 py-0.5 rounded-full">Preschool Pioneer</span>
                  </div>
                  <p className="text-xs text-slate-500 font-semibold leading-relaxed">Spacetravel, kind sharing habits, words spelling & dino songs.</p>
                </button>

                {/* Age Tab 3: 6-10 Years */}
                <button
                  onClick={() => {
                    setSelectedAge("6-10 Yrs");
                    setScreen("category");
                  }}
                  id="age-btn-6-10"
                  className="bg-gradient-to-b from-purple-50 via-white to-purple-50/20 border-3 border-purple-150 hover:border-purple-400 rounded-[32px] p-8 text-center transition-all cursor-pointer group flex flex-col items-center justify-center space-y-4 shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] relative overflow-hidden"
                >
                  <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-purple-400 to-pink-400" />
                  <span className="text-6xl group-hover:scale-115 transition-transform duration-350 block">🚀</span>
                  <div>
                    <h4 className="text-lg font-black text-slate-850 font-fredoka">Ages 6–10</h4>
                    <span className="inline-block text-[9px] text-purple-600 bg-purple-100 font-black uppercase tracking-widest mt-1 px-3 py-0.5 rounded-full">Junior Captain</span>
                  </div>
                  <p className="text-xs text-slate-500 font-semibold leading-relaxed">Robots, creative building challenges, smart finance & leader quizzes.</p>
                </button>
              </div>
            </motion.div>
          )}

          {/* SCREEN 2: Category Selected */}
          {screen === "category" && selectedAge && (
            <motion.div
              key="screen-category"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
              id="playground-screen-2"
            >
              <div className="text-center py-2 flex flex-col items-center justify-center">
                <span className="text-4xl">
                  {selectedAge === "2-3 Yrs" ? "🧸" : selectedAge === "3-6 Yrs" ? "🎨" : "🚀"}
                </span>
                <h3 className="text-lg font-black text-slate-800 mt-2">Choose Topic Adventure</h3>
                <p className="text-[11px] text-slate-500 font-semibold mt-1">
                  Showing custom worlds designed around kids' natural interests for {selectedAge.replace(" Yrs", "")}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 max-w-4xl mx-auto pt-2">
                {ageCategoriesMap[selectedAge].map((cat) => {
                  const dbCount = dbVideos.filter(item => {
                    const dbAge = (item.ageGroup || "").trim().toLowerCase();
                    const ageMatched = selectedAge === "2-3 Yrs" 
                      ? ["2-3", "2-3 years", "2-4"].includes(dbAge)
                      : selectedAge === "3-6 Yrs"
                        ? ["3-6", "3-6 years", "5-7"].includes(dbAge)
                        : ["6-10", "6-10 years", "8-10"].includes(dbAge);
                    return ageMatched && (item.category || "").trim().toLowerCase() === cat.trim().toLowerCase();
                  }).length;

                  return (
                    <button
                      key={cat}
                      onClick={() => {
                        setSelectedCategory(cat);
                        setScreen("videos");
                      }}
                      id={`category-${cat.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}
                      className="bg-white border-2 border-slate-100 hover:border-indigo-400 hover:shadow-lg rounded-2xl p-4 text-left transition-all cursor-pointer group flex items-start gap-3 relative overflow-hidden"
                    >
                      <div className="text-3xl bg-slate-50 p-2 rounded-xl group-hover:scale-105 transition-transform">
                        {getCategoryEmoji(cat)}
                      </div>
                      <div className="flex flex-col flex-grow text-left justify-between min-h-[50px]">
                        <div>
                          <h4 className="text-xs font-black text-slate-800 group-hover:text-indigo-600 transition-colors leading-snug">
                            {cat}
                          </h4>
                        </div>
                        <span className="text-[8.5px] uppercase font-black text-indigo-400 mt-1">
                          {dbCount} {dbCount === 1 ? "video" : "videos"} available
                        </span>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 self-center" />
                    </button>
                  );
                })}
              </div>

              <div className="text-center pt-4">
                <button
                  onClick={() => setScreen("age")}
                  className="text-xs font-black text-indigo-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to age bracket selector
                </button>
              </div>
            </motion.div>
          )}

          {/* SCREEN 3: Active videos list of category */}
          {screen === "videos" && selectedAge && selectedCategory && (
            <motion.div
              key="screen-videos"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
              id="playground-screen-3"
            >
              <div className="bg-amber-50 rounded-[24px] p-5 text-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-amber-200 shadow-sm animate-fadeIn">
                <div className="flex items-center gap-3.5">
                  <span className="text-4xl bg-amber-100 p-2.5 rounded-2xl">
                    {getCategoryEmoji(selectedCategory)}
                  </span>
                  <div>
                    <h3 className="text-[15px] font-black text-slate-800">{getCategoryEmoji(selectedCategory)} {selectedCategory}</h3>
                    <p className="text-[11px] text-zinc-500 font-bold uppercase tracking-widest mt-0.5">
                      Curated safe clips for Ages {selectedAge.replace(" Yrs", "")}
                    </p>
                  </div>
                </div>
                
                <span className="bg-emerald-500 text-white font-mono text-[10px] font-black uppercase tracking-wider px-3.5 py-1.5 rounded-full shadow-sm">
                  {activeCategoryVideos.length} matching lessons found
                </span>
              </div>

              {/* Strict database rule check: empty db = show 0 videos */}
              {activeCategoryVideos.length === 0 ? (
                <div className="bg-gradient-to-br from-amber-50 to-orange-50/50 border-3 border-amber-200/80 rounded-[36px] p-10 md:p-14 text-center space-y-5 max-w-lg mx-auto shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-16 h-16 bg-amber-200/20 rounded-bl-[40px] pointer-events-none" />
                  <div className="relative inline-block mb-2">
                    <span className="text-7xl block animate-bounce">🦖🍃</span>
                    <span className="absolute -top-1 -right-1 text-2xl animate-pulse">✨</span>
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-xl font-black text-slate-800 font-fredoka">No Lessons Planted Yet!</h4>
                    <p className="text-xs text-slate-600 font-semibold leading-relaxed">
                      "I'm searching my pockets, but I can't find any videos for <strong className="text-emerald-600">{selectedAge}</strong> under <strong className="text-emerald-600">{selectedCategory}</strong>!" says Sprouty.
                    </p>
                  </div>
                  <div className="pt-2 bg-white/60 backdrop-blur-sm rounded-2xl p-4 border border-amber-200/60 max-w-sm mx-auto shadow-sm">
                    <p className="text-[11px] font-black text-slate-700 leading-relaxed">
                      💡 Parents: You can instantly add video clips, Youtube embed links, or custom `.mp4` URLs under the <strong className="text-amber-600">Admin Dojo Portal</strong>!
                    </p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4.5xl mx-auto">
                  {activeCategoryVideos.map((vid) => (
                    <div
                      key={vid.id}
                      className="bg-white rounded-[28px] border-2 border-slate-150 shadow-md p-5 space-y-4 flex flex-col justify-between hover:shadow-xl hover:scale-[1.01] transition-all duration-300"
                    >
                      <div className="relative aspect-video rounded-2xl bg-slate-950 overflow-hidden group shadow-inner">
                        <img 
                          src={vid.thumbnailUrl || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop"} 
                          alt={vid.title} 
                          className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-500"
                          referrerPolicy="referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent flex items-center justify-center">
                          <button
                            onClick={() => setPlayingVideo(vid)}
                            className="bg-gradient-to-tr from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-white p-4 rounded-full shadow-lg shadow-emerald-500/30 hover:scale-110 active:scale-95 transition-all cursor-pointer border-b-2 border-emerald-700 font-bold"
                          >
                            <Play className="w-5 h-5 fill-white text-emerald-100" />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2 flex-grow text-left">
                        <div className="flex items-center gap-1.5">
                          <span className="bg-emerald-50 text-emerald-700 text-[9px] font-black px-2.5 py-0.5 rounded-full uppercase leading-none border border-emerald-150">
                            {vid.category}
                          </span>
                        </div>
                        <h4 className="text-base font-black text-slate-800 leading-snug font-fredoka">{vid.title}</h4>
                        <p className="text-xs text-slate-500 font-semibold leading-relaxed line-clamp-2">{vid.description}</p>
                      </div>

                      <button
                        onClick={() => setPlayingVideo(vid)}
                        className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-105 text-white font-black py-3.5 rounded-full text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer border-b-4 border-emerald-750"
                      >
                        <Play className="w-4 h-4 fill-white text-emerald-100" /> START LESSON PLAYGROUND
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Back links */}
              <div className="text-center pt-4">
                <button
                  onClick={() => setScreen("category")}
                  className="text-xs font-black text-indigo-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to category adventures
                </button>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      )}

      {/* Sleek inline video portal overlay player */}
      <AnimatePresence>
        {playingVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-white border-3 border-amber-300 p-6 rounded-[32px] w-full max-w-3xl space-y-4 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between text-slate-800">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{getCategoryEmoji(playingVideo.category)}</span>
                  <div>
                    <h3 className="text-xs font-extrabold text-slate-500">{playingVideo.category} Adventure</h3>
                    <h4 className="text-sm font-black text-slate-800">{playingVideo.title}</h4>
                  </div>
                </div>
                <button
                  onClick={() => setPlayingVideo(null)}
                  className="p-2 hover:bg-slate-100 rounded-full text-slate-500 hover:text-slate-800 transition-all cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Video frame render container */}
              <div className="aspect-video bg-slate-900 rounded-2xl flex items-center justify-center relative overflow-hidden">
                {playingVideo.videoUrl && playingVideo.videoUrl.trim().startsWith("http") ? (
                  <video 
                    src={playingVideo.videoUrl} 
                    className="w-full h-full" 
                    controls 
                    autoPlay 
                  />
                ) : (
                  <div className="text-center p-8 space-y-2">
                    <span className="text-4xl">🎬</span>
                    <p className="text-white text-xs font-bold font-mono">No video streaming asset configured!</p>
                    <p className="text-slate-400 text-[10px] max-w-sm mx-auto">
                      Please write a real video media stream or direct file link inside the database.
                    </p>
                  </div>
                )}
              </div>

              <div className="text-xs text-slate-650 text-slate-600 bg-amber-50 p-4 rounded-2xl border border-amber-200">
                <span className="text-slate-800 font-extrabold block mb-1">Story Explanation & Concepts:</span>
                {playingVideo.description}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
