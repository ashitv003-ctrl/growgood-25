import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, ArrowRight, ShieldCheck, Heart, Compass, Star } from 'lucide-react';

interface PremiumWelcomeScreenProps {
  onGetStarted: () => void;
}

export default function PremiumWelcomeScreen({ onGetStarted }: PremiumWelcomeScreenProps) {
  const [isHovered, setIsHovered] = useState(false);

  const handleStartClick = () => {
    try {
      // Play a delightful, premium click sound
      const audio = new Audio("https://assets.mixkit.co/active_storage/sfx/2019/2019-84.wav");
      audio.volume = 0.25;
      audio.play().catch(() => {});
    } catch (_) {}
    onGetStarted();
  };

  return (
    <div className="min-h-screen w-full bg-slate-900 overflow-x-hidden relative flex flex-col justify-between selection:bg-purple-500/30 select-none">
      
      {/* Absolute Ambient Background Vectors */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full bg-indigo-600/10 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-15%] w-[70%] h-[70%] rounded-full bg-purple-600/15 blur-[150px] pointer-events-none" />
        <div className="absolute top-[30%] right-[10%] w-[40%] h-[40%] rounded-full bg-teal-500/5 blur-[100px] pointer-events-none" />
        
        {/* Animated grid lines pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:32px_32px]" />
      </div>

      {/* HEADER SECTION */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-6 py-6 flex justify-between items-center">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="flex items-center gap-3"
        >
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-400 via-teal-500 to-purple-600 p-[2.5px] shadow-lg shadow-emerald-500/10 flex items-center justify-center">
            <div className="w-full h-full bg-slate-900 rounded-[13px] flex items-center justify-center">
              <span className="text-2xl">🪴</span>
            </div>
          </div>
          <div>
            <h1 className="text-xl font-black text-white tracking-tight leading-none">
              Grow<span className="text-purple-400 bg-gradient-to-r from-purple-400 to-indigo-400 bg-clip-text text-transparent">Good</span>
            </h1>
            <span className="text-[9px] font-bold text-teal-400 tracking-wider uppercase">Dojo Universe</span>
          </div>
        </motion.div>

        {/* Top badges indicating safety compliance */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: "easeOut", delay: 0.15 }}
          className="hidden sm:flex items-center gap-2 bg-slate-800/40 border border-slate-700/50 backdrop-blur-md px-3.5 py-1.5 rounded-full"
        >
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span className="text-[10px] font-black tracking-wider uppercase text-slate-300">COPPA Safe • Kid Approved</span>
        </motion.div>
      </header>

      {/* HERO SECTION */}
      <main className="relative z-10 w-full max-w-7xl mx-auto px-6 py-4 md:py-8 flex-1 flex flex-col lg:flex-row items-center justify-center gap-12 lg:gap-16">
        
        {/* Left Side: Content Block */}
        <div className="flex-1 text-center lg:text-left space-y-6 md:space-y-8 max-w-2xl">
          <div className="space-y-4">
            {/* Tagline / Indicator */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="inline-flex items-center gap-2 px-3 py-1 bg-purple-500/10 border border-purple-500/30 rounded-full text-[10px] font-black text-purple-300 uppercase tracking-widest"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-350 animate-pulse text-amber-300" />
              <span>Next Generation Interactive Education</span>
            </motion.div>

            {/* Headline */}
            <motion.h2
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="text-4xl sm:text-5xl lg:text-6 text-white font-black tracking-tight leading-[1.1] !font-display"
              id="welcome-title-headline"
            >
              Welcome to <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-purple-400 bg-clip-text text-transparent">GrowGood</span>
            </motion.h2>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="text-sm sm:text-base text-slate-400 leading-relaxed max-w-xl mx-auto lg:mx-0 font-medium"
              id="welcome-subtitle-para"
            >
              Where children learn, explore, and grow through personalized adventures.
            </motion.p>
          </div>

          {/* Core Feature bullet grid (Small subtle microbenefits parent-friendly) */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg mx-auto lg:mx-0"
          >
            {[
              { icon: Compass, label: "AI Avatar Customizations", desc: "Digital persona designed from photo uploads.", color: "text-purple-400" },
              { icon: Star, label: "Interactive Quest Maps", desc: "Build habits, science paths, and math trials.", color: "text-amber-400" },
            ].map((feat, idx) => {
              const IconComp = feat.icon;
              return (
                <div key={idx} className="flex gap-2.5 items-start text-left bg-slate-800/20 border border-slate-700/35 p-3 rounded-2xl backdrop-blur-sm">
                  <div className={`p-1.5 rounded-lg bg-slate-850/80 shrink-0 ${feat.color}`}>
                    <IconComp className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-[11.5px] font-black text-rose-100 uppercase tracking-wide leading-none">{feat.label}</h4>
                    <p className="text-[10px] text-slate-450 mt-1 leading-normal font-semibold">{feat.desc}</p>
                  </div>
                </div>
              );
            })}
          </motion.div>

          {/* CTA Action Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="pt-2 text-center lg:text-left"
          >
            <motion.button
              onClick={handleStartClick}
              onHoverStart={() => setIsHovered(true)}
              onHoverEnd={() => setIsHovered(false)}
              className="relative group bg-gradient-to-r from-emerald-450 via-teal-500 to-purple-600 hover:from-emerald-400 hover:to-purple-500 text-white font-black text-sm md:text-base uppercase tracking-widest py-4 md:py-4.5 px-10 md:px-12 rounded-3xl cursor-pointer transition-all focus:outline-none shadow-xl shadow-emerald-500/10 hover:shadow-purple-550/20 overflow-hidden border-b-4 border-emerald-700 active:scale-98 active:translate-y-0.5"
              id="get-started-cta-btn"
            >
              {/* Pulsing overlay inside */}
              <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="relative flex items-center justify-center gap-2">
                <span>GET STARTED</span>
                <motion.div
                  animate={{ x: isHovered ? 4 : 0 }}
                  transition={{ repeat: Infinity, repeatType: "reverse", duration: 0.6 }}
                >
                  <ArrowRight className="w-5 h-5 text-white" />
                </motion.div>
              </div>
            </motion.button>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-3.5 pl-1">
              🎉 Early Access Pass • Free setup in 30 seconds
            </p>
          </motion.div>
        </div>

        {/* Right Side: Beautiful Interactive Mascot/Forest Scene (High fidelity SVG) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.3 }}
          className="flex-1 w-full max-w-md lg:max-w-xl flex items-center justify-center relative select-none"
        >
          {/* Ambient Glowing Aura */}
          <div className="absolute w-[80%] h-[80%] bg-gradient-to-tr from-emerald-500/20 to-purple-500/20 rounded-full filter blur-3xl opacity-50 animate-pulse pointer-events-none" />

          {/* Premium Vector SVG Illustration with mascot */}
          <svg className="w-full max-w-[380px] md:max-w-[420px] h-auto drop-shadow-2xl" viewBox="0 0 500 500" fill="none" xmlns="http://www.w3.org/2000/svg">
            
            {/* Background platform/ground */}
            <ellipse cx="250" cy="420" rx="140" ry="22" fill="#132B31" opacity="0.6" />
            <path d="M120,410 C180,418 320,418 380,410 C390,414 410,425 400,432 C380,439 120,439 100,432 C90,425 110,414 120,410 Z" fill="url(#groundGrad)" />

            {/* Glowing magic plants around ground */}
            <path d="M140,415 C120,380 110,380 90,390 C110,405 120,410 140,415 Z" fill="#2DD4BF" opacity="0.8" />
            <path d="M360,415 C380,380 390,380 410,390 C390,405 380,410 360,415 Z" fill="#A855F7" opacity="0.8" />

            {/* Main Interactive Mascot: SPROUTY (The Sprout Buddy) */}
            <g id="sprouty-mascot">
              
              {/* Sprouty Body */}
              <rect x="180" y="240" width="140" height="150" rx="70" fill="url(#mascotBodyGrad)" stroke="#1E1E24" strokeWidth="6" />
              
              {/* SPROUTY FACE */}
              {/* Cute Starry Eyes */}
              <circle cx="215" cy="300" r="10" fill="#0F172A" />
              <circle cx="212" cy="297" r="3" fill="#FFFFFF" />
              <path d="M211,304 C214,306 218,306 220,304" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />

              <circle cx="285" cy="300" r="10" fill="#0F172A" />
              <circle cx="282" cy="297" r="3" fill="#FFFFFF" />
              <path d="M281,304 C284,306 288,306 290,304" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />

              {/* Glowing Rosy Cheeks */}
              <circle cx="198" cy="316" r="11" fill="#F43F5E" opacity="0.3" filter="blur(2px)" />
              <circle cx="302" cy="316" r="11" fill="#F43F5E" opacity="0.3" filter="blur(2px)" />

              {/* Sweet Happy Smile */}
              <path d="M242,320 C242,330 258,330 258,320" stroke="#0F172A" strokeWidth="5.5" strokeLinecap="round" fill="none" />
              
              {/* Fun modern orange sunglasses / learning headphones */}
              <path d="M165,290 C165,210 335,210 335,290" stroke="url(#headphoneBand)" strokeWidth="10" strokeLinecap="round" fill="none" />
              <rect x="156" y="275" width="22" height="38" rx="10" fill="#EF4444" stroke="#1E1E24" strokeWidth="4" />
              <rect x="322" y="275" width="22" height="38" rx="10" fill="#EF4444" stroke="#1E1E24" strokeWidth="4" />
              
              {/* Growing Green Magic Sprout Leaf on head */}
              <path d="M250,237 Q250,170 200,165 Q240,165 248,215 Q252,150 295,155 Q262,165 250,237 Z" fill="url(#sproutGoldGrad)" stroke="#1E1E24" strokeWidth="4" strokeLinejoin="round" />
              
              {/* Cute yellow star pinned on leaf */}
              <polygon points="250,162 253,169 261,170 255,175 257,183 250,179 243,183 245,175 239,170 247,169" fill="#FBBF24" stroke="#D97706" strokeWidth="1" />
            </g>

            {/* Educational props held/around him */}
            {/* Magical Glowing Book */}
            <g id="magic-book" transform="translate(325, 310)">
              <rect x="0" y="0" width="75" height="55" rx="8" fill="#6366F1" stroke="#1E1E24" strokeWidth="4.5" />
              <path d="M37,4 L37,50" stroke="#1E1E24" strokeWidth="2.5" />
              <path d="M12,12 H26" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M12,22 H26" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M48,12 H62" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M48,22 H62" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
              {/* Rising magic sparkle from book */}
              <circle cx="37" cy="-10" r="11" fill="#FBBF24" opacity="0.35" filter="blur(2px)" />
              <polygon points="37,-16 39,-11 44,-10 39,-9 37,-4 35,-9 30,-10 35,-11" fill="#FBBF24" />
            </g>

            {/* Glowing floating star bubble on left */}
            <g id="floating-star" transform="translate(100, 230)">
              <circle cx="20" cy="20" r="28" fill="#1E293B" opacity="0.4" stroke="#7DD3FC" strokeWidth="1.5" />
              <polygon points="20,10 23,17 30,18 25,23 27,30 20,26 13,30 15,23 10,18 17,17" fill="#F59E0B" />
            </g>
            
            {/* Glowing rocket atom icon on top right */}
            <g id="floating-rocket" transform="translate(370, 160)">
              <circle cx="15" cy="15" r="24" fill="#1E293B" opacity="0.4" stroke="#F472B6" strokeWidth="1.5" />
              <path d="M10,22 L15,10 L20,22 L15,20 Z" fill="#F43F5E" />
              <circle cx="15" cy="16" r="2" fill="#FFFFFF" />
            </g>

            {/* Definitions of Gradients */}
            <defs>
              <linearGradient id="groundGrad" x1="250" y1="410" x2="250" y2="435" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#115E59" />
                <stop offset="100%" stopColor="#0F172A" />
              </linearGradient>
              <linearGradient id="mascotBodyGrad" x1="250" y1="240" x2="250" y2="390" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#34D399" />
                <stop offset="50%" stopColor="#059669" />
                <stop offset="100%" stopColor="#064E3B" />
              </linearGradient>
              <linearGradient id="sproutGoldGrad" x1="248" y1="150" x2="248" y2="237" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#22C55E" />
                <stop offset="100%" stopColor="#15803D" />
              </linearGradient>
              <linearGradient id="headphoneBand" x1="250" y1="210" x2="250" y2="295" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#4F46E5" />
                <stop offset="100%" stopColor="#818CF8" />
              </linearGradient>
            </defs>
          </svg>

          {/* Staggered micro labels surrounding the mascot */}
          <div className="absolute top-[20%] left-[8%] bg-slate-800/80 backdrop-blur-md px-3 py-1.5 rounded-2xl border border-slate-700/50 shadow-md text-[9.5px] font-black text-white flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>AI PERSONA READY</span>
          </div>

          <div className="absolute bottom-[18%] right-[10%] bg-slate-800/85 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-slate-705/50 shadow-md text-[9.5px] font-black text-amber-300 flex items-center gap-1.5">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span>+150 LEARNING QUESTS</span>
          </div>
        </motion.div>
      </main>

      {/* FOOTER CO-OP COMPLIANCE & ACCLAIMS */}
      <footer className="relative z-10 w-full bg-slate-950/40 border-t border-slate-850 py-5">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left">
          <p className="text-[10px] sm:text-xs text-slate-500 font-extrabold uppercase tracking-wider">
            © 2026 GrowGood, Inc. • ALL REVERSED RIGHTS SECURED
          </p>
          <div className="flex gap-6 text-slate-400 text-[11px] font-semibold">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> No ads or internal sales
            </span>
            <span className="flex items-center gap-1">
              <Heart className="w-3.5 h-3.5 text-rose-450 shrink-0 text-rose-400" /> Family co-learning logs
            </span>
          </div>
        </div>
      </footer>

    </div>
  );
}
