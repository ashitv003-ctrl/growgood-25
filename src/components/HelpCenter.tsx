import React, { useState } from 'react';
import { HelpCircle, Search, Mail, Send, ChevronDown, ChevronUp, Clock, BookOpen, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

export default function HelpCenter() {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  // Parent queries form
  const [parentEmail, setParentEmail] = useState('');
  const [parentMessage, setParentMessage] = useState('');
  const [ticketSuccess, setTicketSuccess] = useState(false);
  const [ticketLoading, setTicketLoading] = useState(false);

  const faqs = [
    {
      q: "How do we edit our Child's Profile, Name, or Age group?",
      a: "Navigate to the 'Avatar Studio' or click 'Child Profiles' in the top-right account menu. You will find interactive input fields in the header panel to rename your child, change their numeric age, and update the age group recommendations immediately!"
    },
    {
      q: "What is the default Parent Security PIN and how do I reset it?",
      a: "The default developer PIN is 1234. To change it, verify your current PIN inside the 'Parents Guard' settings workspace. Under the 'Goals & Audio Limits' tab, enter your preferred new 4-digit code and save your preferences securely."
    },
    {
      q: "What benefits do we receive once keeping a Premium Pro subscription?",
      a: "Premium Pro subscribers unlock our entire dynamic library of AI-powered features: including full text-to-image Generation inside the AI story Bookmaker, real-time safety dialogue with the AI Tutor chatbot, custom curriculum recommenders, and rare premium wardrobe elements inside Avatar Studio!"
    },
    {
      q: "Is the GrowGood learning dojo safe or COPPA compliant?",
      a: "Absolutely. GrowGood is 100% kid-safe, ad-free, and parent-approved. No tracking exists in this sandbox workspace, all custom AI stories and tutor dialogues are filtered via specialized prompt guards to remain strictly safe and age-appropriate."
    },
    {
      q: "How do I cancel or update my subscriptions?",
      a: "To manage your subscriptions, click 'Subscription & Billing' from your account dropdown, or navigate to the 'Parents Guard' and adjust subscription status in the SaaS Control panel smoothly with one click."
    }
  ];

  const filteredFaqs = faqs.filter(
    f => f.q.toLowerCase().includes(searchQuery.toLowerCase()) || 
         f.a.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSubmitTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!parentEmail || !parentMessage.trim()) return;

    setTicketLoading(true);
    setTimeout(() => {
      setTicketLoading(false);
      setTicketSuccess(true);
      setParentMessage('');
    }, 1000);
  };

  return (
    <div className="bg-white rounded-3xl border-4 border-slate-100 p-6 shadow-xl max-w-4xl mx-auto text-left">
      {/* HEADER SECTION */}
      <div className="border-b border-slate-100 pb-5 mb-6">
        <span className="text-[10px] font-black text-purple-600 uppercase tracking-widest leading-none flex items-center gap-1">
          <HelpCircle className="w-3.5 h-3.5" /> Parents Help Center
        </span>
        <h2 className="text-2xl font-black text-slate-800 font-sans tracking-tight leading-none mt-1.5">
          GrowGood Dojo Knowledge Base & Help Desk
        </h2>
        <p className="text-slate-400 text-xs font-semibold leading-relaxed mt-2 pl-0.5">
          Find instant answers to billing queries, profile configuration, game level progressions, or submit inquiries directly to our support agents!
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* FAQs list (7 columns) */}
        <div className="lg:col-span-7 space-y-5">
          <h3 className="text-sm font-black text-slate-700 uppercase tracking-wider">
            🔎 Search Frequently Asked Questions
          </h3>

          {/* Search bar */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Search PIN code, subscription cancel, avatars..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-slate-50 border-2 border-slate-150 text-slate-700 placeholder-slate-400 rounded-2xl pl-10 pr-4 py-3 text-xs w-full focus:bg-white focus:outline-none transition-all"
            />
          </div>

          {/* Accordion container */}
          <div className="space-y-3">
            {filteredFaqs.length > 0 ? (
              filteredFaqs.map((faq, idx) => {
                const isExpanded = expandedIndex === idx;
                return (
                  <div 
                    key={idx}
                    className={`border rounded-2xl overflow-hidden transition-all duration-300 ${
                      isExpanded 
                        ? 'border-purple-200 bg-purple-50/20 shadow-sm' 
                        : 'border-slate-100 bg-white hover:bg-slate-50/50'
                    }`}
                  >
                    <button
                      onClick={() => setExpandedIndex(isExpanded ? null : idx)}
                      className="w-full px-4 py-3.5 flex items-center justify-between font-extrabold text-xs text-slate-800 text-left cursor-pointer"
                    >
                      <span className="pr-3 leading-snug">{faq.q}</span>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-purple-600 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                    </button>

                    {isExpanded && (
                      <div className="px-4 pb-4 pt-1 text-slate-550 text-xs leading-relaxed font-semibold border-t border-purple-50/50">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="text-center py-8 text-slate-400 bg-slate-50 rounded-2xl border-2 border-dashed">
                No matching FAQs found. Try typing a different search term!
              </div>
            )}
          </div>
        </div>

        {/* Support Help Desk Form (5 columns) */}
        <div className="lg:col-span-5 bg-slate-50 border border-slate-200/50 p-5 rounded-2xl flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-black text-slate-750 uppercase tracking-wider mb-1">
              ✉️ Contact Support Ticket
            </h3>
            <p className="text-[11px] text-slate-400 font-bold mb-4">
              Can't resolve your issue? Shoot over a message and our support staff will respond in under 24 hours!
            </p>

            {ticketSuccess ? (
              <div className="text-center py-6 bg-emerald-50 border border-emerald-250 p-4 rounded-xl space-y-3">
                <span className="text-4xl select-none animate-bounce block">✨</span>
                <h4 className="text-xs font-black text-emerald-950 uppercase tracking-wider">
                  Ticket Opened Successfully!
                </h4>
                <p className="text-[10px] text-emerald-800 leading-normal font-semibold">
                  We've registered your ticket. A senior support specialist will reach out to your certified email address shortly. Thank you!
                </p>
                <button
                  onClick={() => setTicketSuccess(false)}
                  className="bg-white hover:bg-slate-50 text-slate-700 text-[10px] font-black py-1.5 px-4 rounded-lg border shadow-xs cursor-pointer transition-colors"
                >
                  Submit Another Question
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitTicket} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider mb-1 select-none">
                    Certified Parent Email
                  </label>
                  <input
                    type="email"
                    required
                    value={parentEmail}
                    onChange={(e) => setParentEmail(e.target.value)}
                    className="block w-full px-3 py-2 bg-white border border-slate-250 rounded-xl outline-none text-xs text-slate-700 focus:bg-white"
                    placeholder="parent@example.com"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider mb-1 select-none">
                    Detailed Message
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={parentMessage}
                    onChange={(e) => setParentMessage(e.target.value)}
                    className="block w-full px-3 py-2 bg-white border border-slate-250 rounded-xl outline-none text-xs text-slate-700 focus:bg-white resize-none"
                    placeholder="Type your question or issue here..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={ticketLoading}
                  className="w-full bg-slate-800 hover:bg-slate-900 text-white font-black py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all shadow-md active:translate-y-0.5 cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{ticketLoading ? 'Generating ticket...' : 'Send Message'}</span>
                </button>
              </form>
            )}
          </div>

          <div className="mt-5 border-t border-slate-250/50 pt-4 flex items-center gap-2 text-[10px] text-slate-400 font-bold select-none leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>GrowGood parent logs remain protected under sandbox guidelines.</span>
          </div>
        </div>

      </div>
    </div>
  );
}
