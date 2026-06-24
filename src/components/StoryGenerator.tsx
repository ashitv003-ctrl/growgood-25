import React, { useState } from "react";
import { Sparkles, ArrowRight, Lock, BookOpen, Undo, HelpCircle, Star, Palette, RefreshCw } from "lucide-react";
import { UserProfile, Lesson } from "../types";
import { MiniAvatar } from "./AvatarStudio";

interface StoryGeneratorProps {
  userProfile: UserProfile;
  onOpenSubscribe: () => void;
  onAddXP: (amount: number) => void;
}

interface StoryStep {
  story: string;
  fact: string;
  question?: string;
  options?: string[];
  answer?: string;
}

interface GeneratedStory {
  title: string;
  description: string;
  steps: StoryStep[];
}

export default function StoryGenerator({ userProfile, onOpenSubscribe, onAddXP }: StoryGeneratorProps) {
  // Inputs fields
  const [favoriteAnimal, setFavoriteAnimal] = useState("");
  const [favoriteColor, setFavoriteColor] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedStory, setGeneratedStory] = useState<GeneratedStory | null>(null);

  // Active playing states
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswerCorrect, setIsAnswerCorrect] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [storyCompleted, setStoryCompleted] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!favoriteAnimal.trim() || !favoriteColor.trim()) return;

    setIsGenerating(true);
    setGeneratedStory(null);
    setActiveStepIndex(0);
    setSelectedAnswer(null);
    setIsAnswerCorrect(null);
    setScore(0);
    setStoryCompleted(false);

    try {
      const uName = userProfile?.name || 'Scholar';
      const uAge = userProfile?.age || 6;
      const avatarStyle = userProfile?.avatar?.hairStyle || 'short';
      const avatarColor = userProfile?.avatar?.skinColor || '#FFD1A9';
      const shirtStyleVal = userProfile?.avatar?.shirtStyle || 'solid';
      const shirtColorVal = userProfile?.avatar?.shirtColor || '#3B82F6';
      const accessoryVal = userProfile?.avatar?.accessory || 'none';

      const response = await fetch("/api/generate-story", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: uName,
          age: uAge,
          favoriteAnimal: favoriteAnimal.trim(),
          favoriteColor: favoriteColor.trim(),
          avatarDescription: `Represented by hairStyle ${avatarStyle}, skinColor ${avatarColor}, shirtStyle ${shirtStyleVal}, shirtColor ${shirtColorVal}, accessory ${accessoryVal}.`
        })
      });

      const data = await response.json();
      setGeneratedStory(data);

    } catch (error) {
      console.error("Story Generation Failed:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAnswerClick = (option: string, correct: string) => {
    if (selectedAnswer !== null) return; // Prevent double taps

    setSelectedAnswer(option);
    const isCorr = option.toLowerCase().trim() === correct.toLowerCase().trim();
    setIsAnswerCorrect(isCorr);

    if (isCorr) {
      setScore(prev => prev + 1);
      onAddXP(10); // Reward active learning XP
    }
  };

  const handleNextStep = () => {
    if (!generatedStory) return;

    setSelectedAnswer(null);
    setIsAnswerCorrect(null);

    if (activeStepIndex < generatedStory.steps.length - 1) {
      setActiveStepIndex(prev => prev + 1);
    } else {
      setStoryCompleted(true);
      // Grant final big custom completion bonus points
      const completionBonus = 100 + score * 50;
      onAddXP(completionBonus);
    }
  };

  // PREMIUM GATE INTERCEPT
  if (!userProfile?.isPremium) {
    return (
      <div id="story-generator-gated" className="bg-gradient-to-b from-white to-pink-50/20 rounded-[40px] border-3 border-pink-100 p-8 shadow-2xl max-w-2xl mx-auto text-center space-y-8 relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-40 h-40 bg-pink-150/40 rounded-full opacity-60 blur-2xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-36 h-36 bg-amber-100/40 rounded-full opacity-60 blur-2xl pointer-events-none" />

        <div className="max-w-md mx-auto py-8 space-y-6 relative z-10">
          <div className="inline-flex self-center bg-gradient-to-tr from-rose-100 to-pink-100 p-6 rounded-3xl border-2 border-white relative shadow-md">
            <span className="text-5xl text-rose-500 animate-bounce">📚✨</span>
            <div className="absolute -top-1 -right-1 bg-amber-400 p-1.5 rounded-full text-indigo-950 border-2 border-white shadow">
              <Lock className="w-3.5 h-3.5" />
            </div>
          </div>

          <div className="space-y-3">
            <span className="inline-block bg-rose-100/70 text-rose-700 font-extrabold text-[9.5px] uppercase tracking-widest px-3.5 py-1 rounded-full border border-rose-200">
              👑 PREMIUM ADVENTURE SYSTEM
            </span>
            <h3 className="text-2xl font-black text-slate-800 tracking-tight font-fredoka">Personalized Storybooks</h3>
            <p className="text-slate-600 text-xs leading-relaxed font-semibold">
              Create a **fully customized play-and-learn adventure** starring <span className="text-rose-500">{userProfile.name}</span>! Our smart system creates custom science, reading, & color puzzles dynamically styled around your favorite toys, colors, and companion animals.
            </p>
          </div>

          {/* Sprouty speech bubble for premium buy illustration */}
          <div className="relative bg-white border-2 border-pink-100/80 rounded-3xl p-5 shadow-sm flex items-center justify-start gap-4">
            <span className="text-4xl">🦖🍃</span>
            <div className="text-left">
              <h4 className="text-xs font-black text-slate-800 font-fredoka">"These are my favorite books!"</h4>
              <p className="text-[10px] text-slate-500 font-semibold leading-normal">
                Let's learn new words and explore worlds that you design. Complete quests to gain massive bonus XP rewards!
              </p>
            </div>
          </div>

          <button
            onClick={onOpenSubscribe}
            className="w-full bg-gradient-to-r from-rose-500 via-pink-500 to-pink-400 hover:scale-[1.02] active:scale-[0.98] text-white font-black py-4 px-6 rounded-full shadow-xl shadow-rose-500/20 text-xs md:text-sm uppercase tracking-wider transition-all cursor-pointer border-b-4 border-rose-700 hover:brightness-105 flex items-center justify-center gap-2"
          >
            <span>Upgrade to Premium to Unlock</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div id="story-generator" className="bg-white rounded-3xl border-4 border-purple-100 shadow-xl overflow-hidden max-w-4xl mx-auto flex flex-col min-h-[480px]">
      
      {/* 1. INPUT STEP */}
      {!isGenerating && !generatedStory && (
        <div className="p-6 md:p-8 flex flex-col md:flex-row gap-8 items-center">
          
          {/* Visual card */}
          <div className="flex-1 text-center bg-gradient-to-tr from-purple-100 to-purple-50 rounded-2xl p-6 border border-purple-200/60 w-full relative">
            <span className="absolute top-3 left-3 bg-white text-purple-700 text-[10px] font-black px-2 py-0.5 rounded-full shadow-2xs">AI BOOKMAKER</span>
            <div className="my-8 scale-110">
              <MiniAvatar config={userProfile?.avatar} size="w-24 h-24" />
            </div>
            <div className="space-y-1.5">
              <h4 className="font-extrabold text-slate-800 text-sm">Hi Explorer, {userProfile?.name || "Scholar"}!</h4>
              <p className="text-slate-500 text-[10px] leading-relaxed">Tell GrowBuddy what animals and colors you fancy. We will write an interactive magic book centering your avatar!</p>
            </div>
          </div>

          {/* Form controls */}
          <form onSubmit={handleGenerate} className="flex-[1.5] w-full space-y-5">
            <div>
              <h3 className="text-xl font-black text-slate-800 flex items-center gap-1.5 leading-none">
                🏰 Interactive Storybook Maker
              </h3>
              <p className="text-slate-400 text-xs mt-1">Design a learning quest that belongs entirely to you!</p>
            </div>

            <div className="space-y-4">
              {/* Fav Animal */}
              <div className="space-y-1.5">
                <label className="block text-xs font-black text-slate-500 uppercase tracking-wider">
                  What is your favorite animal?
                </label>
                <input
                  type="text"
                  required
                  value={favoriteAnimal}
                  onChange={(e) => setFavoriteAnimal(e.target.value)}
                  className="bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-2 text-xs focus:bg-white focus:outline-none w-full font-bold focus:border-purple-500 transition-colors"
                  placeholder="e.g. Lion, Panda, Dolphin, Puppy"
                />
              </div>

              {/* Fav Color */}
              <div className="space-y-1.5">
                <label className="block text-xs font-black text-slate-500 uppercase tracking-wider">
                  What is your favorite color?
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-3 flex items-center text-slate-400 pointer-events-none">
                    <Palette className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    required
                    value={favoriteColor}
                    onChange={(e) => setFavoriteColor(e.target.value)}
                    className="bg-slate-50 border-2 border-slate-100 rounded-xl pl-10 pr-4 py-2 text-xs focus:bg-white focus:outline-none w-full font-bold focus:border-purple-500 transition-colors"
                    placeholder="e.g. Turquoise, Pink, Golden Yellow, Purple"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-black py-3 px-6 rounded-2xl shadow-lg border-b-4 border-purple-800 text-xs uppercase tracking-wider transition-all active:translate-y-0.5 active:border-b-0 cursor-pointer flex items-center justify-center gap-2"
            >
              Generate AI Book <Sparkles className="w-4 h-4 text-amber-300" />
            </button>
          </form>
        </div>
      )}

      {/* 2. LOADING STATE */}
      {isGenerating && (
        <div className="p-12 text-center flex flex-col items-center justify-center space-y-6 flex-grow bg-gradient-to-b from-purple-50/10 to-purple-50/50">
          <div className="relative w-28 h-28 flex items-center justify-center">
            <div className="absolute inset-0 border-4 border-dashed border-purple-400 rounded-full animate-spin [animation-duration:12s]" />
            <div className="relative">
              <span className="text-5xl animate-[bounce_1.4s_ease-in-out_infinite] block">🦖✨</span>
            </div>
          </div>
          <div className="max-w-md space-y-2">
            <h3 className="text-xl font-black text-slate-800 font-fredoka">Casting Sprouty's Story Spell... 🦉✨</h3>
            <p className="text-slate-500 text-xs leading-relaxed font-semibold animate-pulse">
              Sprouty is busy illustrating magical pages, coloring cute backgrounds, and putting together interactive math, letters & shape riddles made custom for you!
            </p>
          </div>
          <div className="flex gap-2 justify-center">
            <span className="w-2.5 h-2.5 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full animate-bounce [animation-delay:0s]" />
            <span className="w-2.5 h-2.5 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full animate-bounce [animation-delay:0.15s]" />
            <span className="w-2.5 h-2.5 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full animate-bounce [animation-delay:0.3s]" />
          </div>
        </div>
      )}

      {/* 3. ACTIVE STORY PLAYBACK PANEL */}
      {generatedStory && !storyCompleted && (
        <div className="flex flex-col md:flex-row flex-grow">
          {/* Left panel story text */}
          <div className="flex-1 p-6 md:p-8 bg-purple-50/40 flex flex-col justify-between border-b md:border-b-0 md:border-r border-purple-100">
            <div className="space-y-4">
              <span className="bg-purple-200 text-purple-800 text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider shrink-0 shadow-2xs">
                Page {activeStepIndex + 1} of {generatedStory.steps.length}
              </span>

              <h3 className="text-2xl font-black text-slate-800 tracking-tight leading-snug">
                {generatedStory.title}
              </h3>

              <p className="text-xs text-slate-600 leading-relaxed font-semibold font-sans">
                {generatedStory.steps[activeStepIndex].story}
              </p>
            </div>

            {/* Quick mini avatar view anchor */}
            <div className="flex items-center gap-2 bg-white p-2 border border-purple-100 rounded-xl mt-6">
              <MiniAvatar config={userProfile?.avatar} size="w-10 h-10" />
              <div className="text-left select-none">
                <p className="text-[10px] font-bold text-slate-400">ACTIVE COMPANION</p>
                <p className="text-xs font-black text-slate-700">{(userProfile?.name) || 'Scholar'} the Space Cadet</p>
              </div>
            </div>
          </div>

          {/* Right panel interactiveness / quiz riddles */}
          <div className="flex-1 p-6 md:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              {/* Riddle / Question Block if available */}
              {generatedStory.steps[activeStepIndex].question ? (
                <div className="space-y-3 bg-amber-50/50 border border-amber-100 rounded-2xl p-4 shadow-3xs">
                  <div className="flex items-center gap-1.5 text-xs font-black text-amber-700">
                    <HelpCircle className="w-4 h-4 text-amber-600" /> Interactive Riddle Question:
                  </div>
                  <p className="text-xs text-slate-700 font-extrabold">{generatedStory.steps[activeStepIndex].question}</p>
                  
                  {/* Options */}
                  <div className="space-y-2 mt-3">
                    {generatedStory.steps[activeStepIndex].options?.map((option) => {
                      const isSelected = selectedAnswer === option;
                      const isCorrectAnswer = option.toLowerCase().trim() === generatedStory.steps[activeStepIndex].answer?.toLowerCase().trim();

                      return (
                        <button
                          key={option}
                          disabled={selectedAnswer !== null}
                          onClick={() => handleAnswerClick(option, generatedStory.steps[activeStepIndex].answer || "")}
                          className={`w-full text-left p-3 rounded-xl border-2 text-xs font-bold transition-all shadow-2xs select-none ${
                            isSelected
                              ? isCorrectAnswer
                                ? "bg-emerald-50 border-emerald-400 text-emerald-800"
                                : "bg-rose-50 border-rose-400 text-rose-800"
                              : selectedAnswer !== null && isCorrectAnswer
                              ? "bg-emerald-50 border-emerald-200 text-emerald-800 opacity-60"
                              : "bg-white border-slate-100 text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>

                  {selectedAnswer !== null && (
                    <div className="pt-2 text-[11px] font-black">
                      {isAnswerCorrect ? (
                        <span className="text-emerald-600 flex items-center gap-1">🌟 Correct! +10 XP awarded! Smart Brain!</span>
                      ) : (
                        <span className="text-rose-500">Oops! "<strong>{generatedStory.steps[activeStepIndex].answer}</strong>" is correct. Keep exploring!</span>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                // Safe blank space visual placeholder
                <div className="flex flex-col items-center justify-center p-8 bg-slate-50 border-2 border-dashed border-slate-200/60 rounded-2xl text-center">
                  <span className="text-4xl animate-bounce-subtle">📖</span>
                  <p className="text-[10px] text-slate-400 font-extrabold mt-2 uppercase tracking-widest">Story Mode Active</p>
                  <p className="text-slate-500 text-xs mt-0.5">Read through this story segment together with parents!</p>
                </div>
              )}

              {/* Dynamic Fact box */}
              {generatedStory.steps[activeStepIndex].fact && (
                <div className="bg-sky-50 border border-sky-100 rounded-xl p-3 flex gap-2.5 text-[10px] text-sky-700 leading-relaxed font-semibold">
                  <span className="text-lg">💡</span>
                  <div>
                    <span className="font-extrabold block text-sky-800">Fascinating Fact Checklist:</span>
                    {generatedStory.steps[activeStepIndex].fact}
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={handleNextStep}
              disabled={generatedStory.steps[activeStepIndex].question ? selectedAnswer === null : false}
              className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-slate-100 disabled:text-slate-400 text-white font-black py-3 px-6 rounded-2xl shadow border-b-4 border-purple-800 text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1"
            >
              {activeStepIndex === generatedStory.steps.length - 1 ? (
                <>Finish & Earn Reward <Star className="w-3.5 h-3.5 fill-amber-300 text-amber-400" /></>
              ) : (
                <>Next Page <ArrowRight className="w-3.5 h-3.5" /></>
              )}
            </button>
          </div>
        </div>
      )}

      {/* 4. STORY COMPLETED CONGRATS PANEL */}
      {storyCompleted && generatedStory && (
        <div className="p-8 md:p-12 text-center flex flex-col items-center justify-center space-y-6 flex-grow max-w-lg mx-auto">
          <span className="text-6xl select-none animate-bounce-subtle">🏆</span>
          <div className="space-y-2">
            <h3 className="text-2xl font-black text-slate-800 tracking-tight">Magnificent Story Completed!</h3>
            <p className="text-slate-500 text-xs leading-relaxed">
              Congratulations **{userProfile.name}**! You fully exploration-solved the interactive AI story. Your companion friend loved exploring together!
            </p>
          </div>

          <div className="bg-purple-50/50 border border-purple-100 rounded-2xl px-5 py-3 w-full grid grid-cols-2 gap-4">
            <div>
              <span className="text-[10px] text-slate-400 uppercase tracking-widest font-extrabold block">Riddles solved</span>
              <span className="text-xl font-black text-purple-700">{score} Core</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase tracking-widest font-extrabold block">XP points awarded</span>
              <span className="text-xl font-black text-amber-500">+{100 + score * 50} XP ⭐</span>
            </div>
          </div>

          <div className="flex gap-2 w-full">
            <button
              onClick={() => { setGeneratedStory(null); setStoryCompleted(false); }}
              className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold py-3.5 rounded-xl text-xs transition-colors cursor-pointer border"
            >
              Create New Story
            </button>
            <button
              onClick={() => { setGeneratedStory(null); }}
              className="flex-1 bg-purple-600 hover:bg-purple-500 text-white font-black py-3.5 rounded-xl text-xs shadow border-b-4 border-purple-800 active:translate-y-0.5 active:border-b-0 cursor-pointer flex items-center justify-center gap-1"
            >
              <Undo className="w-4 h-4" /> Library Back
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
