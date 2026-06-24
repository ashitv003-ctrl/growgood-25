import React from 'react';
import { Lock, Sparkles, Check, Flame, Trophy, Wand2, Compass } from 'lucide-react';

interface PremiumLockScreenProps {
  featureName: string;
  featureDescription: string;
  onOpenSubscribe: () => void;
}

export default function PremiumLockScreen({
  featureName,
  featureDescription,
  onOpenSubscribe
}: PremiumLockScreenProps) {
  return (
    <div 
      id="premium-lock-view" 
      className="bg-white rounded-3xl border-4 border-amber-200 p-8 shadow-xl max-w-3xl mx-auto text-left relative overflow-hidden animate-fade-in"
    >
      {/* Visual background decorations */}
      <div className="absolute -top-16 -right-16 w-36 h-36 bg-amber-100 rounded-full blur-2xl opacity-50" />
      <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-purple-100 rounded-full blur-xl opacity-60" />

      {/* Main layout divided into summary + pricing info */}
      <div className="relative z-10 flex flex-col md:flex-row items-stretch gap-8">
        
        {/* Left Side: Dynamic lock description */}
        <div className="flex-1 space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="inline-flex bg-amber-100/50 p-4 rounded-2xl border border-amber-200">
              <Lock className="w-10 h-10 text-amber-500 fill-amber-300" />
            </div>

            <div className="space-y-2">
              <div className="text-[10px] font-black uppercase tracking-widest text-amber-600 bg-amber-50 py-1 px-3 rounded-full inline-block">
                ✨ PREMIUM EXCLUSIVE FEATURE
              </div>
              <h3 className="text-2xl font-black text-slate-800 tracking-tight leading-none">{featureName}</h3>
              <p className="text-slate-500 text-xs leading-relaxed">{featureDescription}</p>
            </div>
          </div>

          {/* Core Unlocks List */}
          <div className="bg-slate-50 border border-slate-100/80 rounded-2xl p-4 space-y-3.5">
            <h4 className="text-[10px] font-black text-indigo-905 uppercase tracking-wider">🌟 Included with Premium Upgrade:</h4>
            
            <ul className="space-y-2 text-xs text-slate-600 font-bold">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500" /> Unlimited AI Tutor Chats 🤖
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500" /> Interactive Custom Storybooks 📖
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500" /> Access Advanced Roleplays 🚀
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500" /> All Cosmic Companion Items ✨
              </li>
            </ul>
          </div>
        </div>

        {/* Right Side: Fast checkout card CTA */}
        <div className="flex-1 bg-gradient-to-br from-indigo-950 via-indigo-900 to-slate-900 text-white rounded-3xl p-6 flex flex-col justify-between border-4 border-indigo-850 shadow-lg relative min-h-[300px]">
          <div className="absolute top-3 right-3">
            <Sparkles className="w-5 h-5 text-amber-300 animate-spin" style={{ animationDuration: '6s' }} />
          </div>

          <div className="space-y-4">
            <h4 className="text-lg font-black tracking-tight flex items-center gap-1.5 text-amber-300">
               Unlock GrowGood Pro
            </h4>
            <p className="text-[10px] text-indigo-200/90 leading-relaxed font-semibold">
              Select our top-performing premium subscription plan! Change plans or cancel anytime in one tap.
            </p>

            {/* Price list */}
            <div className="space-y-2.5 pt-2">
              <div className="flex justify-between items-center bg-white/10 p-2.5 rounded-xl border border-white/10">
                <div>
                  <p className="text-[11px] font-black leading-none">Pro Monthly</p>
                  <p className="text-[9px] text-indigo-250 font-bold">Billed monthly</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-black text-amber-300">₹299</p>
                  <p className="text-[7px] uppercase font-semibold text-slate-300">INR/mo</p>
                </div>
              </div>

              <div className="flex justify-between items-center bg-amber-500/10 p-2.5 rounded-xl border-2 border-amber-400">
                <div>
                  <p className="text-[11px] font-black leading-none text-amber-300 flex items-center gap-1">
                    Pro Annual <Flame className="w-2.5 h-2.5 fill-current animate-bounce" />
                  </p>
                  <p className="text-[9px] text-indigo-100 font-semibold">Save 45% (₹1,999 billed yearly)</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-black text-amber-300">₹166</p>
                  <p className="text-[7px] uppercase font-semibold text-slate-300">INR/mo</p>
                </div>
              </div>

              <div className="flex justify-between items-center bg-white/10 p-2.5 rounded-xl border border-white/10">
                <div>
                  <p className="text-[11px] font-black leading-none flex items-center gap-1">
                     Pro Lifetime Plan
                  </p>
                  <p className="text-[9px] text-indigo-250 font-bold">One-time payment forever!</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-black text-emerald-400">₹4,999</p>
                  <p className="text-[7px] uppercase font-semibold text-slate-350">One-Time</p>
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={onOpenSubscribe}
            className="w-full bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-indigo-950 font-black py-3 px-4 rounded-xl text-xs uppercase tracking-wider shadow-lg border-b-4 border-amber-700 transition-all active:translate-y-0.5 active:border-b-0 cursor-pointer mt-6"
          >
             Upgrade Instantly Now!
          </button>
        </div>

      </div>
    </div>
  );
}
