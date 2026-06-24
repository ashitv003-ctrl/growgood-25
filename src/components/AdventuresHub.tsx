import React, { useState } from "react";
import { Compass, Rocket, Waves, Flame, Award, Shield, ArrowRight, Lock, Sparkles, AlertCircle, BookOpen, Clock, Activity, Undo } from "lucide-react";
import { UserProfile } from "../types";

interface AdventuresHubProps {
  userProfile: UserProfile;
  onOpenSubscribe: () => void;
  onAddXP: (amount: number) => void;
  onEarnBadge: (badgeId: string, badgeName: string) => void;
}

interface AdventureStep {
  story: string;
  question?: string;
  options?: string[];
  answer?: string;
  fact: string;
  graphicSymbol: string; // emoji or design
}

interface Adventure {
  id: string;
  title: string;
  theme: string;
  description: string;
  isPremium: boolean;
  points: number;
  badgeId: string;
  badgeName: string;
  color: string; // gradient classes
  iconName: string;
  steps: AdventureStep[];
}

const ADVENTURE_THEMES: Adventure[] = [
  {
    id: "space-explorer",
    title: "Space Explorer Rocket Blast",
    theme: "Space Explorer",
    description: "Launch into the cold dark space with your companion! Ride past glowing comet tails and solve deep orbit math puzzles.",
    isPremium: false,
    points: 150,
    badgeId: "astro",
    badgeName: "Astro Captain",
    color: "from-indigo-900 via-purple-900 to-indigo-950",
    iconName: "Rocket",
    steps: [
      {
        story: "Ready for launch? Put on your pressure-suit helmet! Our zero-gravity thrusters are buzzing. 3, 2, 1... BLAST OFF! The Earth turns tiny below us.",
        fact: "Sound cannot travel in outer space because there is absolutely no air for sound waves to bounce on! Silence!",
        graphicSymbol: "🚀"
      },
      {
        story: "We are cruising beside the hot glowing Sun! Suddenly, we notice a floating space satellite needing a passcode to transmit telescope photos.",
        question: "Passcode equation: What is 5 times 5 plus 5? (5 x 5 + 5)",
        options: ["20", "25", "30"],
        answer: "30",
        fact: "The Sun is so giant you could squeeze exactly one million planet Earths right inside it!",
        graphicSymbol: "☀️"
      },
      {
        story: "Marvelous! The passport codes are accepted, flashing neon lights! The satellite snaps a stunning picture of Jupiter's swirling red spot.",
        fact: "Jupiter is the biggest planet in our neighborhood, and its Great Red Spot is a powerful mega-hurricane!",
        graphicSymbol: "🪐"
      }
    ]
  },
  {
    id: "dino-world",
    title: "Dinosaur Fossil Dig Safari",
    theme: "Dinosaur World",
    description: "Trek back 66 million years into primeval moss jungles! Spot roaring T-Rex giants and crack herbivore fossil riddles.",
    isPremium: false,
    points: 150,
    badgeId: "fossil",
    badgeName: "Fossil Paleontologist",
    color: "from-emerald-800 to-yellow-700",
    iconName: "Flame",
    steps: [
      {
        story: "Gliding through the time portal, we land with a splash on tall green ferns! A family of gentle, long-necked Brachiosaurus dinosaurs is munching leaves above us.",
        fact: "Brachiosaurus was as tall as a four-story building and ate up to 400 kilograms of green leaves every day!",
        graphicSymbol: "🦕"
      },
      {
        story: "Look! A massive Tyrannosaurus Rex skeleton fossil has been spotted in the sandstone! We need to count the sharp face teeth to verify the fossil index.",
        question: "If a T-Rex has 30 teeth on the top jaw and 30 teeth on the bottom, how many heavy teeth does it have in total?",
        options: ["50 teeth", "60 teeth", "70 teeth"],
        answer: "60 teeth",
        fact: "T-Rex teeth were the size of giant bananas, sharp and solid enough to crack heavy bones!",
        graphicSymbol: "🦖"
      }
    ]
  },
  {
    id: "ocean-explorer",
    title: "Ocean Coral Reef Submarine",
    theme: "Ocean Explorer",
    description: "Dive deep in a shiny golden submarine! Help playful whales whistle and learn how glowing lantern-fish light up.",
    isPremium: false,
    points: 150,
    badgeId: "marine",
    badgeName: "Reef Submariner",
    color: "from-sky-900 to-teal-800",
    iconName: "Waves",
    steps: [
      {
        story: "Glug-glug! Our mini-sub descends into the coral paradise. Starfish are resting on soft pink sponges, and sea turtles wave a flipper hello!",
        fact: "Sea turtles have been swimming in the oceans since dinosaur times, over 110 million years ago!",
        graphicSymbol: "🐢"
      },
      {
        story: "Oh look! A pod of friendly bottlenose dolphins is playing in our sub's bubbles. They whistle sound puzzles to test our navigation sonar.",
        question: "Dolphins call each other using special: ",
        options: ["Letter writeups", "Whistles and clicks", "Gigi smiles"],
        answer: "Whistles and clicks",
        fact: "Each dolphin has its own unique 'signature whistle' name, just like you have your name!",
        graphicSymbol: "🐬"
      }
    ]
  },
  {
    id: "jungle-safari",
    title: "Jungle Canopy Treehouse Club",
    theme: "Jungle Safari",
    description: "Climb ropes into the high emerald trees! Track mischievous lemurs, colorful chameleons, and solve jungle puzzles.",
    isPremium: false,
    points: 155,
    badgeId: "canopy",
    badgeName: "Jungle Ranger",
    color: "from-green-800 to-amber-700",
    iconName: "Compass",
    steps: [
      {
        story: "Hacking through vines, your companion guides you to a rope bridge high in the trees. Multi-colored parrots chirp exciting riddles from the canopy!",
        fact: "Rainforests represent only 6% of the Earth but are home to half of all the plants and animal species on our planet!",
        graphicSymbol: "🦜"
      },
      {
        story: "A cheeky chattering monkey has grabbed our map! He says he will trade it if we can count his yellow banana stash.",
        question: "If the monkey has 8 bananas and shares half of them with his sister, how many bananas does he keep?",
        options: ["2 bananas", "4 bananas", "6 bananas"],
        answer: "4 bananas",
        fact: "Howler monkeys are the loudest land animals, and their roars can be heard 5 kilometers away!",
        graphicSymbol: "🐒"
      }
    ]
  },
  {
    id: "fairy-kingdom",
    title: "Fairy Tale Kingdom Quest",
    theme: "Fairy Tale Kingdom",
    description: "Cross magic drawbridges to solve spelling scrolls with golden unicorns! Help the friendly castle dragon roast marshmallows.",
    isPremium: true,
    points: 200,
    badgeId: "fairyland",
    badgeName: "Royal Sorcerer",
    color: "from-pink-700 via-rose-700 to-indigo-900",
    iconName: "Award",
    steps: [
      {
        story: "Entering the Spellbound Kingdom, floating pixie-lights illuminate the castle bridge! A grand, sparkly unicorn stands guard, needing a spelling password.",
        fact: "Fairy tales have been shared for thousands of years to teach kids bravery, friendship, and patience!",
        graphicSymbol: "🦄"
      }
    ]
  },
  {
    id: "superhero-academy",
    title: "Superhero Academy Sparks",
    theme: "Superhero Academy",
    description: "Design your special power badge! Help train clumsy super-pups to leap tall slides and solve gadget puzzles.",
    isPremium: true,
    points: 200,
    badgeId: "academy",
    badgeName: "Cosmic Defender",
    color: "from-red-800 to-indigo-900",
    iconName: "Shield",
    steps: [
      {
        story: "Welcome to Superhero Academy! Your hero suit lights up with atomic energy. We are in the training arena learning how to activate sonic barriers.",
        fact: "Every day, doing acts of kindness or helping a friend makes you a real superhero in real life!",
        graphicSymbol: "⚡"
      }
    ]
  }
];

export default function AdventuresHub({ userProfile, onOpenSubscribe, onAddXP, onEarnBadge }: AdventuresHubProps) {
  // Navigation
  const [activeAdventure, setActiveAdventure] = useState<Adventure | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<string | null>(null);
  const [isCorr, setIsCorr] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  const startAdventure = (adv: Adventure) => {
    if (adv.isPremium && !userProfile?.isPremium) {
      onOpenSubscribe();
      return;
    }
    setActiveAdventure(adv);
    setCurrentStepIndex(0);
    setSelectedOpt(null);
    setIsCorr(null);
    setScore(0);
    setIsCompleted(false);
  };

  const handleOptionSelect = (option: string, answer: string) => {
    if (selectedOpt !== null) return;
    setSelectedOpt(option);
    const corr = option.trim() === answer.trim();
    setIsCorr(corr);
    if (corr) {
      setScore(prev => prev + 1);
      onAddXP(10);
    }
  };

  const handleNextPage = () => {
    if (!activeAdventure) return;

    setSelectedOpt(null);
    setIsCorr(null);

    if (currentStepIndex < activeAdventure.steps.length - 1) {
      setCurrentStepIndex(prev => prev + 1);
    } else {
      setIsCompleted(true);
      // Earn Badge and grant points
      onAddXP(activeAdventure.points);
      onEarnBadge(activeAdventure.badgeId, activeAdventure.badgeName);
    }
  };

  return (
    <div id="adventures-hub" className="space-y-6">
      
      {/* HEADER SECTION */}
      {!activeAdventure && (
        <div className="text-center space-y-2 max-w-lg mx-auto">
          <span className="bg-purple-100 text-purple-700 font-extrabold text-[10px] tracking-widest uppercase py-1 px-3 rounded-full">
            🗺️ Immersive Theme Worlds
          </span>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight leading-none">The Great Adventures Hub</h2>
          <p className="text-slate-500 text-xs leading-relaxed">
            Choose an immersive learning bio-world and solve themed riddles to earn rare, collectable badges and extra XP awards!
          </p>
        </div>
      )}

      {/* Grid view of all adventures */}
      {!activeAdventure && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {ADVENTURE_THEMES.map((adv) => {
            const hasStarted = false; // logic
            const isGated = adv.isPremium && !userProfile?.isPremium;

            return (
              <div
                key={adv.id}
                className={`group relative rounded-3xl border-4 overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between ${
                  isGated
                    ? "border-slate-200 bg-slate-50 opacity-95"
                    : "border-purple-100 bg-white hover:-translate-y-1"
                }`}
              >
                {/* Immersive Gradient header decoration */}
                <div className={`h-24 bg-gradient-to-r ${adv.color} p-4 flex justify-between items-start text-white`}>
                  <span className="text-3xl select-none filter drop-shadow-sm">
                    {adv.id === "space-explorer" && "🪐"}
                    {adv.id === "dino-world" && "🦖"}
                    {adv.id === "ocean-explorer" && "🐙"}
                    {adv.id === "jungle-safari" && "🐯"}
                    {adv.id === "fairy-kingdom" && "🏰"}
                    {adv.id === "superhero-academy" && "⚡"}
                  </span>
                  {isGated ? (
                    <span className="bg-amber-400 text-indigo-950 font-black text-[9px] uppercase px-2 py-0.5 rounded-md flex items-center gap-1">
                      <Lock className="w-3 h-3" /> Premium
                    </span>
                  ) : (
                    <span className="bg-emerald-500/30 text-white font-extrabold text-[9px] uppercase px-2 py-0.5 rounded-md">
                      Free Play
                    </span>
                  )}
                </div>

                {/* Content body */}
                <div className="p-5 flex-grow space-y-3.5 flex flex-col justify-between text-left">
                  <div className="space-y-1.5">
                    <h3 className="font-extrabold text-slate-800 text-sm md:text-base leading-tight group-hover:text-purple-600 transition-colors">
                      {adv.title}
                    </h3>
                    <p className="text-slate-500 text-xs leading-normal">
                      {adv.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] font-extrabold text-slate-400">
                    <span className="flex items-center gap-1 text-slate-500">
                      🏅 Badge: <span className="text-purple-600">{adv.badgeName}</span>
                    </span>
                    <span className="text-amber-500">+{adv.points} XP</span>
                  </div>
                </div>

                {/* Foot button */}
                <button
                  onClick={() => startAdventure(adv)}
                  className={`w-full py-3.5 text-xs font-black text-center transition-all flex items-center justify-center gap-1.5 cursor-pointer border-t select-none ${
                    isGated
                      ? "bg-amber-400 hover:bg-amber-300 text-indigo-950 border-amber-300"
                      : "bg-purple-50 hover:bg-purple-100 text-purple-700 border-purple-100"
                  }`}
                >
                  {isGated ? (
                    <>Unlock Premium to Play <Lock className="w-3.5 h-3.5" /></>
                  ) : (
                    <>Launch Exploration Quest <ArrowRight className="w-3.5 h-3.5" /></>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* ACTIVE QUEST SYSTEM INLINE PLAYER */}
      {activeAdventure && !isCompleted && (
        <div className={`rounded-3xl border-4 overflow-hidden shadow-xl max-w-4xl mx-auto flex flex-col md:flex-row h-[480px] ${
          activeAdventure.isPremium ? "border-amber-300" : "border-purple-100"
        }`}>
          {/* Left Hero Theme banner */}
          <div className={`flex-1 bg-gradient-to-br ${activeAdventure.color} p-6 md:p-8 flex flex-col justify-between text-white relative`}>
            {/* Ambient bubble circle */}
            <div className="absolute top-4 right-4 text-6xl select-none opacity-20 filter blur-xs">
              {activeAdventure.steps[currentStepIndex].graphicSymbol}
            </div>

            <div className="space-y-4 relative z-10">
              <span className="bg-white/10 text-white font-extrabold text-[10px] tracking-wider uppercase py-1 px-3 rounded-full border border-white/20">
                {activeAdventure.theme} Section
              </span>
              <h2 className="text-2xl md:text-3xl font-black font-sans leading-none">
                {activeAdventure.title}
              </h2>
              <p className="text-indigo-100 text-xs leading-relaxed font-semibold">
                {activeAdventure.description}
              </p>
            </div>

            {/* Step Counter */}
            <div className="bg-white/10 rounded-2xl p-3 border border-white/15 flex items-center justify-between text-[10px] font-black tracking-widest relative z-10">
              <span>EXPLORATION PAGE</span>
              <span>{currentStepIndex + 1} OF {activeAdventure.steps.length}</span>
            </div>
          </div>

          {/* Right Playback slides */}
          <div className="flex-1 bg-white p-6 md:p-8 flex flex-col justify-between space-y-5 text-left">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="text-4xl filter drop-shadow animate-pulse select-none">
                  {activeAdventure.steps[currentStepIndex].graphicSymbol}
                </span>
                <span className="text-[10px] font-black text-purple-600 uppercase tracking-widest bg-purple-50 px-2 py-0.5 rounded">
                  Story Scene Active
                </span>
              </div>

              <p className="text-slate-600 text-xs leading-relaxed font-bold font-sans">
                {activeAdventure.steps[currentStepIndex].story}
              </p>

              {/* Riddle module if exists */}
              {activeAdventure.steps[currentStepIndex].question && (
                <div className="bg-amber-50/60 border border-amber-100 rounded-2xl p-4 space-y-3 shadow-3xs">
                  <p className="text-[10px] font-black text-amber-800 uppercase tracking-widest flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" /> Interactive Adventure Riddle:
                  </p>
                  <p className="text-xs text-slate-700 font-extrabold">{activeAdventure.steps[currentStepIndex].question}</p>

                  <div className="space-y-1.5">
                    {activeAdventure.steps[currentStepIndex].options?.map((option) => {
                      const isSelected = selectedOpt === option;
                      const isCorrectVal = option.trim() === activeAdventure.steps[currentStepIndex].answer?.trim();

                      return (
                        <button
                          key={option}
                          disabled={selectedOpt !== null}
                          onClick={() => handleOptionSelect(option, activeAdventure.steps[currentStepIndex].answer || "")}
                          className={`w-full text-left p-2.5 rounded-xl border text-xs font-bold transition-all ${
                            isSelected
                              ? isCorrectVal
                                ? "bg-emerald-50 border-emerald-400 text-emerald-800 font-extrabold"
                                : "bg-rose-50 border-rose-400 text-rose-800"
                              : selectedOpt !== null && isCorrectVal
                              ? "bg-emerald-50 border-emerald-200 text-emerald-800 opacity-60"
                              : "bg-white border-slate-100 text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>

                  {selectedOpt !== null && (
                    <div className="text-[10px] font-black">
                      {isCorr ? (
                        <span className="text-emerald-600">✨ Absolutely brilliant! You earned +10 XP!</span>
                      ) : (
                        <span className="text-rose-500">Ah! The correct passcode is: <strong>{activeAdventure.steps[currentStepIndex].answer}</strong></span>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Educational Fact Block */}
              {activeAdventure.steps[currentStepIndex].fact && (
                <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-3 text-[10px] text-indigo-700 font-semibold leading-relaxed">
                  💡 <strong>GrowGood Fact Check:</strong> {activeAdventure.steps[currentStepIndex].fact}
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => { setActiveAdventure(null); }}
                className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-extrabold text-xs px-4 py-3 rounded-2xl cursor-pointer"
              >
                Quit Quest
              </button>
              <button
                onClick={handleNextPage}
                disabled={activeAdventure.steps[currentStepIndex].question ? selectedOpt === null : false}
                className="flex-grow bg-purple-600 hover:bg-purple-700 disabled:bg-slate-100 disabled:text-slate-400 text-white font-black py-3 rounded-2xl shadow border-b-4 border-purple-800 text-xs uppercase tracking-widest active:translate-y-0.5 active:border-b-0 cursor-pointer text-center"
              >
                {currentStepIndex === activeAdventure.steps.length - 1 ? "Complete Wilderness Quest!" : "Advance Story"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QUEST COMPLETED STAGE */}
      {isCompleted && activeAdventure && (
        <div className="bg-white rounded-3xl border-4 border-purple-100 p-8 max-w-xl mx-auto text-center space-y-6 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500" />
          
          <span className="text-6xl animate-bounce-subtle select-none block">🎖️</span>
          
          <div className="space-y-1.5">
            <h3 className="text-2xl font-black text-slate-800">You Conquered {activeAdventure.theme}!</h3>
            <p className="text-slate-500 text-xs">A spectacular performance by Explorer **{userProfile.name}**.</p>
          </div>

          <div className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-2xl p-5 border border-purple-150 flex flex-col items-center space-y-3">
            <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Permanent collectable earned</span>
            
            <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl shadow-xs border border-purple-100 animate-pulse">
              <Compass className="w-5 h-5 text-purple-600" />
              <div className="text-left font-bold select-none">
                <span className="text-[9px] text-slate-400 block tracking-widest uppercase">RARE EXPEDITION BADGE</span>
                <span className="text-xs font-black text-purple-700">{activeAdventure.badgeName} Badge</span>
              </div>
            </div>

            <div className="text-amber-500 font-black text-sm pt-2">
              ⭐ +{activeAdventure.points} Quest Completion XP Points Granted!
            </div>
          </div>

          <button
            onClick={() => { setActiveAdventure(null); }}
            className="w-full bg-purple-600 hover:bg-purple-500 text-white font-black py-3 rounded-xl text-xs uppercase tracking-widest border-b-4 border-purple-800 cursor-pointer shadow-md"
          >
            Launch Another Adventure World
          </button>
        </div>
      )}

    </div>
  );
}
