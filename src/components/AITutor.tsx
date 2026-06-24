import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, Send, Sparkles, HelpCircle, ArrowRight, Lock, Bot, Loader2 } from "lucide-react";
import { collection, doc, setDoc, getDocs, orderBy, query } from "firebase/firestore";
import { db, auth, handleFirestoreError, OperationType } from "../lib/firebase";
import { UserProfile } from "../types";

interface Message {
  id: string;
  role: "user" | "tutor";
  text: string;
  timestamp: string;
}

interface AITutorProps {
  userProfile: UserProfile;
  onOpenSubscribe: () => void;
  onAddXP: (amount: number) => void;
}

const KIDS_SUGGESTIONS = [
  "🚀 Why are stars bright?",
  "🦕 How did dinosaurs walk?",
  "🐠 How do fish sleep under seawater?",
  "🧪 Why is the sky blue?",
  "💻 What is a computer loop?",
  "🎨 How do we mix green color?"
];

export default function AITutor({ userProfile, onOpenSubscribe, onAddXP }: AITutorProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    const fetchHistory = async () => {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        // Fallback or unauthenticated representation
        const welcomeMsg: Message = {
          id: "welcome",
          role: "tutor",
          text: `Hello there, cosmic explorer **${userProfile.name}**! 🌟 I'm **GrowBuddy**, your special learning pal! You can ask me absolutely anything about planets, dinosaurs, spelling, or colors! Let's learn something magical together today! 🦉✨`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages([welcomeMsg]);
        setHistoryLoading(false);
        return;
      }

      setHistoryLoading(true);
      try {
        const subColRef = collection(db, "users", currentUser?.uid || '', "tutorMessages");
        const qRef = query(subColRef, orderBy("createdAt", "asc"));
        const qSnapshot = await getDocs(qRef);

        if (!active) return;

        const fetchedMsgs: Message[] = [];
        qSnapshot.forEach((docSnap) => {
          const item = docSnap.data();
          fetchedMsgs.push({
            id: docSnap.id,
            role: item.role,
            text: item.text,
            timestamp: item.timestamp
          });
        });

        if (fetchedMsgs.length === 0) {
          const welcomeMsg: Message = {
            id: "welcome",
            role: "tutor",
            text: `Hello there, cosmic explorer **${userProfile.name}**! 🌟 I'm **GrowBuddy**, your special learning pal! You can ask me absolutely anything about planets, dinosaurs, spelling, or colors! Let's learn something magical together today! 🦉✨`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          };
          setMessages([welcomeMsg]);
        } else {
          setMessages(fetchedMsgs);
        }
      } catch (err) {
        console.error("Failed to load historical tutor chat:", err);
        if (currentUser) {
          try {
            handleFirestoreError(err, OperationType.GET, `users/${currentUser?.uid || ''}/tutorMessages`);
          } catch (wrappedErr) {
            console.error("Wrapped Firestore error logs:", wrappedErr);
          }
        }
        // Fallback default greeting
        const welcomeMsg: Message = {
          id: "welcome",
          role: "tutor",
          text: `Hello there, cosmic explorer **${userProfile.name}**! 🌟 I'm **GrowBuddy**, your special learning pal! You can ask me absolutely anything about planets, dinosaurs, spelling, or colors! Let's learn something magical together today! 🦉✨`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages([welcomeMsg]);
      } finally {
        if (active) {
          setHistoryLoading(false);
        }
      }
    };

    fetchHistory();
    return () => {
      active = false;
    };
  }, [userProfile.name]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading, historyLoading]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading || historyLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    const currentUser = auth.currentUser;

    // Persist User Message to Firestore
    if (currentUser) {
      const dbPath = `users/${currentUser?.uid || ''}/tutorMessages/${userMsg.id}`;
      try {
        await setDoc(doc(db, "users", currentUser?.uid || '', "tutorMessages", userMsg.id), {
          role: userMsg.role,
          text: userMsg.text,
          timestamp: userMsg.timestamp,
          createdAt: new Date().toISOString()
        });
      } catch (err) {
        console.error("Could not write user message to Firestore:", err);
        try {
          handleFirestoreError(err, OperationType.CREATE, dbPath);
        } catch (wrapped) {
          console.error("Wrapped Firestore error logs:", wrapped);
        }
      }
    }

    try {
      const response = await fetch("/api/tutor-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg].map(m => ({
            role: m.role === "user" ? "user" : "model",
            text: m.text
          }))
        })
      });

      const data = await response.json();
      
      const tutorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "tutor",
        text: data.text || "I was thinking so hard my feathers fluffled up! 🦉 Can you ask me again?",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, tutorMsg]);
      
      // Persist Tutor Reply to Firestore
      if (currentUser) {
        const dbPath = `users/${currentUser?.uid || ''}/tutorMessages/${tutorMsg.id}`;
        try {
          await setDoc(doc(db, "users", currentUser?.uid || '', "tutorMessages", tutorMsg.id), {
            role: tutorMsg.role,
            text: tutorMsg.text,
            timestamp: tutorMsg.timestamp,
            createdAt: new Date().toISOString()
          });
        } catch (err) {
          console.error("Could not write tutor reply to Firestore:", err);
          try {
            handleFirestoreError(err, OperationType.CREATE, dbPath);
          } catch (wrapped) {
            console.error("Wrapped Firestore error logs:", wrapped);
          }
        }
      }

      // Grant small exploration XP
      onAddXP(15);

    } catch (e) {
      console.error(e);
      const errTutorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "tutor",
        text: "Oh no, my antenna lost the signal! 📡 Can you try asking me again? I love curiosity!",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errTutorMsg]);

      // Save error message/fallback response to history
      if (currentUser) {
        const dbPath = `users/${currentUser?.uid || ''}/tutorMessages/${errTutorMsg.id}`;
        try {
          await setDoc(doc(db, "users", currentUser?.uid || '', "tutorMessages", errTutorMsg.id), {
            role: errTutorMsg.role,
            text: errTutorMsg.text,
            timestamp: errTutorMsg.timestamp,
            createdAt: new Date().toISOString()
          });
        } catch (err) {
          console.error("Could not write failure node to Firestore:", err);
          try {
            handleFirestoreError(err, OperationType.CREATE, dbPath);
          } catch (wrapped) {
            console.error("Wrapped Firestore error logs:", wrapped);
          }
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  // If client is not premium, lock the Tutor!
  if (!userProfile?.isPremium) {
    return (
      <div id="ai-tutor-gated" className="bg-white rounded-3xl border-4 border-slate-100 p-6 shadow-xl max-w-3xl mx-auto text-center space-y-6 relative overflow-hidden">
        {/* Floating decorations */}
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-purple-100 rounded-full opacity-50 blur-xl" />
        <div className="absolute -bottom-10 -left-10 w-28 h-28 bg-indigo-100 rounded-full opacity-50 blur-xl" />

        <div className="max-w-md mx-auto py-12 space-y-6 relative z-10">
          <div className="inline-flex self-center bg-purple-50 p-5 rounded-2xl border border-purple-100/60 relative">
            <Bot className="w-12 h-12 text-purple-600 animate-bounce-subtle" />
            <div className="absolute -top-1 -right-1 bg-amber-400 p-1 rounded-full text-indigo-950 border-2 border-white">
              <Lock className="w-3.5 h-3.5" />
            </div>
          </div>

          <div className="space-y-2">
            <span className="bg-purple-100 text-purple-700 font-extrabold text-[10px] tracking-widest uppercase py-1 px-3 rounded-full">
              ✨ Premium Feature Gate
            </span>
            <h3 className="text-2xl font-black text-slate-800 tracking-tight">Meet Your Personal AI Tutor!</h3>
            <p className="text-slate-500 text-xs leading-relaxed">
              Unlock the magic of **GrowBuddy**, a smart, friendly, kid-safe chatbot powered by Gemini that answers infinite questions, teaches concepts, and builds active curiosity!
            </p>
          </div>

          <div className="bg-purple-50/50 rounded-2xl p-4 border border-purple-100 text-left space-y-2">
            <p className="text-xs font-bold text-slate-700">What kids can ask GrowBuddy:</p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px] text-slate-500 font-medium">
              <li className="flex items-center gap-1.5 font-bold">🌟 "Why is seawater salty?"</li>
              <li className="flex items-center gap-1.5 font-bold">🚀 "How far away is Mars?"</li>
              <li className="flex items-center gap-1.5 font-bold">🦖 "How big was a T-Rex?"</li>
              <li className="flex items-center gap-1.5 font-bold">🦉 "Why do owls turn their heads?"</li>
            </ul>
          </div>

          <button
            onClick={onOpenSubscribe}
            className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black py-3 px-6 rounded-2xl shadow-lg border-b-4 border-indigo-800 text-xs uppercase tracking-wider transition-all active:translate-y-0.5 active:border-b-0 cursor-pointer flex items-center justify-center gap-2"
          >
            Start Premium Membership <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div id="ai-tutor" className="bg-white rounded-3xl border-4 border-purple-100 shadow-xl overflow-hidden max-w-4xl mx-auto flex flex-col h-[550px]">
      
      {/* Header Info */}
      <div className="bg-gradient-to-r from-purple-100 to-indigo-50 p-4 border-b-4 border-purple-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-purple-600 p-2.5 rounded-2xl text-white shadow relative">
            <Bot className="w-6 h-6" />
            <span className="absolute bottom-0.5 right-0.5 w-2 h-2 bg-emerald-400 border border-white rounded-full" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-800 text-sm flex items-center gap-1">
              GrowBuddy <span className="text-[10px] bg-purple-200 text-purple-800 font-extrabold px-1.5 rounded">AI Tutor</span>
            </h3>
            <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Active kid-safe sandbox environment</p>
          </div>
        </div>
        <div className="bg-amber-400 text-amber-950 font-black text-[10px] py-1 px-3 rounded-full flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5" /> Kid Safe AI Shield
        </div>
      </div>

      {/* Messages Scroll pane */}
      <div className="flex-1 overflow-y-auto p-5 bg-slate-50 space-y-4">
        {historyLoading ? (
          <div className="h-full flex flex-col items-center justify-center space-y-2 text-slate-400 py-20">
            <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
            <p className="text-xs font-bold font-sans">Syncing your learning history with Firestore...</p>
          </div>
        ) : (
          <>
            {messages.map((msg) => (
              <div 
                key={msg.id}
                className={`flex items-start gap-2.5 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
              >
                <div className={`p-1 rounded-xl text-lg ${msg.role === "user" ? "bg-indigo-100 text-indigo-700" : "bg-purple-100 text-purple-700"}`}>
                  {msg.role === "user" ? "👧" : "🦉"}
                </div>
                <div className="max-w-[80%] space-y-1">
                  <div 
                    className={`rounded-2xl px-4 py-2.5 text-xs font-medium leading-relaxed shadow-xs ${
                      msg.role === "user" 
                        ? "bg-indigo-600 text-white rounded-tr-none" 
                        : "bg-white text-slate-700 border border-slate-100 rounded-tl-none"
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className={`text-[9px] font-bold text-slate-400 block ${msg.role === "user" ? "text-right" : "text-left"}`}>
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex items-center gap-2.5">
                <div className="p-1 rounded-xl bg-purple-100 text-lg text-purple-700">🦉</div>
                <div className="bg-white border rounded-2xl px-4 py-2.5 shadow-xs flex items-center gap-1.5 text-slate-400 text-xs font-semibold">
                  <span>GrowBuddy is writing a fun answer...</span>
                  <span className="flex gap-1">
                    <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce" />
                    <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                    <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                  </span>
                </div>
              </div>
            )}
          </>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Suggestive quick clicks */}
      {messages.length < 5 && (
        <div className="bg-slate-50 px-5 pb-3">
          <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider mb-1.5">Tap a riddle helper:</p>
          <div className="flex flex-wrap gap-1.5">
            {KIDS_SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                disabled={isLoading}
                onClick={() => handleSend(suggestion)}
                className="bg-white hover:bg-purple-50 text-slate-600 hover:text-purple-700 font-bold py-1.5 px-3 rounded-full border border-slate-100 hover:border-purple-200 text-[10px] shadow-2xs transition-all active:scale-95 cursor-pointer select-none"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input panel Form */}
      <form 
        onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
        className="border-t-4 border-purple-100 p-3.5 flex items-center gap-2 bg-white"
      >
        <div className="relative flex-grow">
          <input
            type="text"
            value={input}
            disabled={isLoading}
            onChange={(e) => setInput(e.target.value)}
            className="w-full bg-slate-50 border-2 border-slate-200 focus:border-purple-500 rounded-2xl py-2.5 pl-4 pr-10 text-xs font-bold text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none transition-all"
            placeholder="Ask me anything: 'Why are bananas yellow?'"
          />
          <span className="absolute inset-y-0 right-3 flex items-center text-slate-400 pointer-events-none">
            <HelpCircle className="w-4 h-4" />
          </span>
        </div>
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="bg-purple-600 hover:bg-purple-500 text-white font-bold p-2.5 rounded-2xl shadow-sm transition-all focus:outline-none disabled:bg-slate-100 disabled:text-slate-300 disabled:shadow-none cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

    </div>
  );
}
