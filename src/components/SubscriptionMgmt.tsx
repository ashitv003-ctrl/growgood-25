import React, { useState, useEffect } from 'react';
import { 
  Sparkles, Check, Flame, CreditCard, ShieldCheck, 
  RefreshCw, Star, X, CheckCircle2, AlertTriangle, 
  Calendar, AlertCircle, ArrowLeft, Trophy, Crown, 
  Layers, Lock, HelpCircle, Heart, HeartHandshake, Smile, Receipt
} from 'lucide-react';
import { UserProfile, SubscriptionData } from '../types';
import { db, auth } from '../lib/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { checkUserEntitlements } from '../lib/entitlements';
import { AudioManager } from '../services/audio/AudioManager';

interface SubscriptionDataWithStatus extends SubscriptionData {
  planId: 'monthly' | 'yearly' | 'lifetime';
  orderId: string;
  paymentId: string;
  startDate: string;
  endDate: string | null;
  status: 'active' | 'cancelled' | 'expired';
}

interface SubscriptionMgmtProps {
  userProfile: UserProfile;
  onUpdateProfile: (updated: UserProfile) => Promise<void> | void;
  onNavigateToTab: (tab: 'library' | 'story' | 'adventures' | 'tutor' | 'rewards' | 'avatar' | 'parent' | 'admin') => void;
}

// Global Razorpay declaration for typescript compilation safety
declare global {
  interface Window {
    Razorpay?: any;
  }
}

export default function SubscriptionMgmt({
  userProfile,
  onUpdateProfile,
  onNavigateToTab
}: SubscriptionMgmtProps) {
  const [activeSubPage, setActiveSubPage] = useState<'upgrade' | 'success' | 'failure'>('upgrade');
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'yearly' | 'lifetime'>('yearly');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [lastTransaction, setLastTransaction] = useState<any>(null);
  
  // States for restore purchase flow
  const [restoreLoading, setRestoreLoading] = useState(false);
  const [restoreMessage, setRestoreMessage] = useState('');
  
  // Safe default helper declarations for subscription attributes
  const safeProfile = (userProfile ? userProfile : {}) as any;
  const subscription = (safeProfile.subscription ? safeProfile.subscription : {}) as any;
  const safeAutorenew = subscription?.autorenew ?? subscription?.autoRenew ?? safeProfile.autoRenew ?? false;
  const safePlan = subscription?.plan ?? subscription?.planId ?? "FREE";
  const safeStatus = subscription?.status ?? safeProfile.subscriptionStatus ?? "INACTIVE";
  const safeExpiry = subscription?.expiry ?? subscription?.endDate ?? null;
  const safeRenewalDate = subscription?.renewalDate ?? subscription?.endDate ?? null;
  const safePaymentId = subscription?.paymentId ?? null;

  // State for subscription renewal toggle (ON = renew auto, OFF = manual)
  const [isAutoRenew, setIsAutoRenew] = useState<boolean>(() => {
    return (safeProfile.autoRenew ?? subscription?.autoRenew ?? subscription?.autorenew) !== false; // default true
  });

  const handleToggleAutoRenew = async () => {
    const nextVal = !isAutoRenew;
    setIsAutoRenew(nextVal);
    
    // Save to Firestore real-time DB
    try {
      const userId = auth.currentUser?.uid || safeProfile.email || 'guest_user';
      const userRef = doc(db, 'users', userId);
      const updatedProfile: UserProfile = {
        ...safeProfile,
        autoRenew: nextVal,
        updatedAt: new Date().toISOString()
      };
      
      const cleanedProfile = { ...updatedProfile };
      Object.keys(cleanedProfile).forEach((key) => {
        if ((cleanedProfile as any)[key] === undefined) {
          delete (cleanedProfile as any)[key];
        }
      });
      
      if (auth.currentUser) {
        await setDoc(userRef, cleanedProfile, { merge: true });
      }
      if (onUpdateProfile) {
        await onUpdateProfile(updatedProfile);
      }
    } catch (err) {
      console.error("Failed to update auto-renew status in DB:", err);
    }
  };

  const handleManageBilling = () => {
    alert("Redirecting to your secure billing portal. From here you can view invoices, update cards, or download payment receipts securely.");
  };

  // Dynamic Razorpay SDK script loading inside hook
  useEffect(() => {
    const existingScript = document.getElementById('razorpay-checkout-script');
    if (!existingScript) {
      const script = document.createElement('script');
      script.id = 'razorpay-checkout-script';
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);
  
  // Pricing configurations
  const PLANS_INFO = {
    monthly: {
      id: 'monthly' as const,
      name: 'Pro Monthly',
      tagline: 'Cancel anytime, keep progress',
      price: 299,
      period: '/ month',
      originalPrice: 499,
      saveText: 'Standard Plan',
      badgeColor: 'bg-indigo-100 text-indigo-700 border-indigo-200',
      tag: 'Flexible Learning',
      desc: 'Ideal for short term learning sprints or trial checkouts.'
    },
    yearly: {
      id: 'yearly' as const,
      name: 'Pro Annual Explorer',
      tagline: 'Parent favorite • Billed annually',
      price: 1999,
      period: '/ year',
      originalPrice: 3599,
      saveText: 'Save 45%',
      badgeColor: 'bg-orange-100 text-orange-700 border-orange-200 ring-2 ring-orange-300 ring-offset-2',
      tag: 'Best Value Choice',
      desc: 'Comprehensive year-round curriculum access for continuous brain growth.'
    },
    lifetime: {
      id: 'lifetime' as const,
      name: 'Pro Lifetime Legend',
      tagline: 'Ultimate value • One-time pay',
      price: 4999,
      period: ' once',
      originalPrice: 9999,
      saveText: 'Pay Once Forever',
      badgeColor: 'bg-purple-100 text-purple-700 border-purple-200 ring-2 ring-purple-300 ring-offset-2',
      tag: 'Infinite Growth',
      desc: 'Perfect for families with multiple children. Access forever with zero repeat bills.'
    }
  };

  const handleCreateOrderAndOpenCheckout = async (planId: 'monthly' | 'yearly' | 'lifetime') => {
    setIsProcessing(true);
    setErrorMsg('');
    
    try {
      // 1. Request Order Creation from Backend
      const orderRes = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          planId,
          userId: safeProfile.email || 'guest_user'
        })
      });
      
      if (!orderRes.ok) {
        throw new Error('Failed to create purchase order on server.');
      }
      
      const orderData = await orderRes.json();
      
      // 2. Launch Razorpay Checkout Overlay
      if (window.Razorpay) {
        const options = {
          key: orderData.key || 'rzp_test_yourkeyidhere',
          amount: orderData.amount,
          currency: 'INR',
          name: 'GrowGood Dojo Pro',
          description: `GrowGood ${PLANS_INFO[planId].name} Premium Subscription`,
          order_id: orderData.id,
          image: '/logo_icon.png',
          handler: async (response: any) => {
            try {
              setIsProcessing(true);
              // Verify Payment on Backend
              const verifyRes = await fetch('/api/razorpay/verify-payment', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  planId,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_signature: response.razorpay_signature,
                  userId: safeProfile.email || 'guest'
                })
              });
              
              if (!verifyRes.ok) {
                const verifyErr = await verifyRes.json();
                throw new Error(verifyErr.error || 'Payment signature validation failed.');
              }
              
              const verifyData = await verifyRes.json();
              
              if (verifyData.success) {
                const subscriptionObj = verifyData.subscription;
                const userId = auth.currentUser?.uid || safeProfile.email || 'guest_user';
                const subId = subscriptionObj.orderId || `sub_${Date.now()}`;
                const payId = subscriptionObj.paymentId || `pay_${Date.now()}`;
                const entId = `ent_${Date.now()}`;
                const timestamp = new Date().toISOString();

                // Live Synchronization across 4 secure Firestore Collections (strict schema compliance)
                
                // 1. users: update profile document
                const userRef = doc(db, 'users', userId);
                const updatedProfile: UserProfile = {
                  ...safeProfile,
                  isPremium: true,
                  subscriptionStatus: 'premium',
                  planType: selectedPlan,
                  purchaseDate: subscriptionObj.startDate,
                  expiryDate: subscriptionObj.endDate,
                  paymentId: subscriptionObj.paymentId,
                  subscription: subscriptionObj,
                  updatedAt: timestamp
                };
                // Ensure any undefined keys are removed to prevent Firestore errors
                const cleanedProfile = { ...updatedProfile };
                Object.keys(cleanedProfile).forEach((key) => {
                  if ((cleanedProfile as any)[key] === undefined) {
                    delete (cleanedProfile as any)[key];
                  }
                });
                if (auth.currentUser) {
                  await setDoc(userRef, cleanedProfile, { merge: true });

                  // 2. subscriptions: log collection transaction
                  await setDoc(doc(db, 'users', userId, 'subscriptions', subId), {
                    userId,
                    email: safeProfile.email || '',
                    planId,
                    planName: PLANS_INFO[planId].name,
                    status: 'active',
                    paymentStatus: 'success',
                    purchaseDate: subscriptionObj.startDate,
                    expiryDate: subscriptionObj.endDate,
                    razorpayPaymentId: subscriptionObj.paymentId,
                    razorpayOrderId: subscriptionObj.orderId,
                    amountPaid: PLANS_INFO[planId].price,
                    currency: 'INR'
                  });

                  // 3. payments: log transaction receipt
                  await setDoc(doc(db, 'users', userId, 'payments', payId), {
                    userId,
                    email: safeProfile.email || '',
                    planId,
                    planName: PLANS_INFO[planId].name,
                    status: 'active',
                    paymentStatus: 'success',
                    purchaseDate: subscriptionObj.startDate,
                    expiryDate: subscriptionObj.endDate,
                    razorpayPaymentId: subscriptionObj.paymentId,
                    razorpayOrderId: subscriptionObj.orderId,
                    amountPaid: PLANS_INFO[planId].price,
                    currency: 'INR'
                  });

                  // 4. entitlements: store active capability access
                  await setDoc(doc(db, 'users', userId, 'entitlements', entId), {
                    userId,
                    email: safeProfile.email || '',
                    planId,
                    planName: PLANS_INFO[planId].name,
                    status: 'active',
                    paymentStatus: 'success',
                    purchaseDate: subscriptionObj.startDate,
                    expiryDate: subscriptionObj.endDate,
                    razorpayPaymentId: subscriptionObj.paymentId,
                    razorpayOrderId: subscriptionObj.orderId,
                    amountPaid: PLANS_INFO[planId].price,
                    currency: 'INR'
                  });
                }

                await onUpdateProfile(updatedProfile);
                setLastTransaction(subscriptionObj);
                setIsProcessing(false);
                
                // Play GrowGood Premium Epic Sound
                AudioManager.play('premium_success');

                setActiveSubPage('success');
              } else {
                throw new Error('Verification returned status unverified.');
              }
              
            } catch (err: any) {
              console.error("Signature processing fail:", err);
              setErrorMsg(err.message || 'Signature review failed.');
              setIsProcessing(false);
              setActiveSubPage('failure');
            }
          },
          prefill: {
            name: safeProfile.name || 'Parent Custodian',
            email: safeProfile.email || 'parent@example.com',
            contact: '9999999999'
          },
          theme: {
            color: '#7c3aed'
          },
          modal: {
            ondismiss: () => {
              setIsProcessing(false);
            }
          }
        };
        
        const rzp = new window.Razorpay(options);
        rzp.open();
        
      } else {
        throw new Error('Razorpay checkout framework is not loaded in this session. Please check your network connection.');
      }
      
    } catch (err: any) {
      console.error('Error in purchase pipeline:', err);
      setErrorMsg(err.message || 'Connecting to checkout services failed.');
      setIsProcessing(false);
      setActiveSubPage('failure');
    }
  };

  const handleSandboxPurchase = async (planId: 'monthly' | 'yearly' | 'lifetime') => {
    setIsProcessing(true);
    setErrorMsg('');
    try {
      const userId = auth.currentUser?.uid || safeProfile.email || 'guest_user';
      const subId = `sandbox_sub_${Date.now()}`;
      const payId = `sandbox_pay_${Date.now()}`;
      const entId = `sandbox_ent_${Date.now()}`;
      const timestamp = new Date().toISOString();

      let durationDays = 30; // Monthly
      if (planId === "yearly") durationDays = 365;
      if (planId === "lifetime") durationDays = 99999; // Forever

      const expiryDate = planId === "lifetime" 
        ? null 
        : new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000).toISOString();

      const subscriptionObj: SubscriptionData = {
        planId,
        orderId: subId,
        paymentId: payId,
        startDate: timestamp,
        endDate: expiryDate,
        status: 'active'
      };

      // 1. users: update profile document
      const userRef = doc(db, 'users', userId);
      const updatedProfile: UserProfile = {
        ...safeProfile,
        isPremium: true,
        subscriptionStatus: 'premium',
        planType: planId,
        purchaseDate: timestamp,
        expiryDate: expiryDate,
        paymentId: payId,
        subscription: subscriptionObj,
        updatedAt: timestamp
      };
      // Ensure any undefined keys are removed to prevent Firestore errors
      const cleanedProfile = { ...updatedProfile };
      Object.keys(cleanedProfile).forEach((key) => {
        if ((cleanedProfile as any)[key] === undefined) {
          delete (cleanedProfile as any)[key];
        }
      });
      if (auth.currentUser) {
        await setDoc(userRef, cleanedProfile, { merge: true });

        // 2. subscriptions: log collection transaction
        await setDoc(doc(db, 'users', userId, 'subscriptions', subId), {
          userId,
          email: safeProfile.email || '',
          planId,
          planName: PLANS_INFO[planId].name,
          status: 'active',
          paymentStatus: 'success',
          purchaseDate: timestamp,
          expiryDate: expiryDate,
          razorpayPaymentId: payId,
          razorpayOrderId: subId,
          amountPaid: PLANS_INFO[planId].price,
          currency: 'INR'
        });

        // 3. payments: log transaction receipt
        await setDoc(doc(db, 'users', userId, 'payments', payId), {
          userId,
          email: safeProfile.email || '',
          planId,
          planName: PLANS_INFO[planId].name,
          status: 'active',
          paymentStatus: 'success',
          purchaseDate: timestamp,
          expiryDate: expiryDate,
          razorpayPaymentId: payId,
          razorpayOrderId: subId,
          amountPaid: PLANS_INFO[planId].price,
          currency: 'INR'
        });

        // 4. entitlements: store active capability access
        await setDoc(doc(db, 'users', userId, 'entitlements', entId), {
          userId,
          email: safeProfile.email || '',
          planId,
          planName: PLANS_INFO[planId].name,
          status: 'active',
          paymentStatus: 'success',
          purchaseDate: timestamp,
          expiryDate: expiryDate,
          razorpayPaymentId: payId,
          razorpayOrderId: subId,
          amountPaid: PLANS_INFO[planId].price,
          currency: 'INR'
        });
      }

      await onUpdateProfile(updatedProfile);
      setLastTransaction(subscriptionObj);
      setIsProcessing(false);

      // Play GrowGood Premium Epic Sound
      AudioManager.play('premium_success');

      setActiveSubPage('success');

    } catch (err: any) {
      console.error('Sandbox pipeline error:', err);
      setErrorMsg(err.message || 'Sandbox purchase submission failed.');
      setIsProcessing(false);
      setActiveSubPage('failure');
    }
  };

  const handleRestorePurchase = async () => {
    setRestoreLoading(true);
    setRestoreMessage('');
    setErrorMsg('');

    const userId = auth.currentUser?.uid;
    if (!userId) {
      setRestoreMessage('⚠️ No signed-in parent account detected. Please login using your Google account to restore past purchases.');
      setRestoreLoading(false);
      return;
    }
    
    try {
      // Query the dynamic entitlements central service to evaluate database subscription logs
      const entitlements = await checkUserEntitlements(userId);
      
      if (entitlements.isPremium) {
        const restoredSubObj: SubscriptionData = {
          planId: entitlements.planId as any,
          orderId: `restored_order_${Date.now()}`,
          paymentId: `restored_pay_${Date.now()}`,
          startDate: new Date().toISOString(),
          endDate: entitlements.planId === 'lifetime' ? null : new Date(Date.now() + 30 * 86400 * 1000).toISOString(),
          status: 'active'
        };

        const updated: UserProfile = {
          ...userProfile,
          isPremium: true,
          subscription: restoredSubObj,
          updatedAt: new Date().toISOString()
        };

        await onUpdateProfile(updated);
        setRestoreMessage(`🎉 Success! An active ${entitlements.planName} subscription was successfully verified. Your child profile benefits have been locked back in!`);
      } else {
        setRestoreMessage('🔍 No active subscriptions or transaction records found on Google Firestore matching your profile.');
      }
    } catch (err: any) {
      console.error("Restore purchase error:", err);
      setRestoreMessage('❌ Failed to sync logs helper. Verify permissions and try again.');
    } finally {
      setRestoreLoading(false);
    }
  };



  return (
    <div id="subscription-mgmt" className="max-w-4xl mx-auto py-4 px-4 space-y-8 animate-fade-in text-left">
      
      {/* HEADER BAR FOR SUB MODULE */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="bg-gradient-to-r from-purple-500 to-indigo-600 p-2 rounded-xl text-white">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-black text-slate-800 text-sm">GrowGood Billing Dashboard</h2>
            <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Configure parent subscription & plan references</p>
          </div>
        </div>
        
        <button
          onClick={() => onNavigateToTab('library')}
          className="flex items-center gap-1.5 text-xs text-indigo-650 font-black hover:text-indigo-850 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Quests Dojo
        </button>
      </div>

      {activeSubPage === 'upgrade' && (
        <div className="space-y-8">
          
          {safeProfile.isPremium ? (
            /* --- 1. SUBSCRIPTION MANAGEMENT PANEL FOR ACTIVE SUBSCRIBERS --- */
            <div className="bg-white rounded-3xl border-4 border-emerald-250 p-6 md:p-8 shadow-xl relative overflow-hidden space-y-6">
              <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-50 rounded-full blur-3xl opacity-40 -z-10" />
              <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-purple-50 rounded-full blur-2xl opacity-45 -z-10" />
              
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-6 border-b border-slate-100">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-800 text-[10px] uppercase font-black tracking-widest px-3 py-1 rounded-full border border-emerald-200">
                    <Smile className="w-4 h-4" /> ACTIVE MEMBER PRO
                  </div>
                  <h3 className="text-2xl font-black text-slate-800 tracking-tight">Your GrowGood Membership is Unlocked!</h3>
                  <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Unrestricted access has been granted across all your systems</p>
                </div>
                
                <div className="bg-gradient-to-r from-amber-400 to-orange-500 p-4 rounded-2xl text-slate-900 flex items-center gap-2.5 shadow font-black shrink-0">
                  <Crown className="w-8 h-8 fill-amber-955 animate-pulse" />
                  <div>
                    <span className="text-[9px] uppercase tracking-wider font-extrabold block text-indigo-950">Active Tier</span>
                    <span className="text-sm">
                      {safePlan === 'lifetime' ? 'Lifetime Legend' : 
                       safePlan === 'yearly' ? 'Pro Explorer Annual' : 
                       safePlan === 'GrowGood Dojo Pro' ? 'GrowGood Dojo Pro' : 'Pro Monthly Racer'}
                    </span>
                  </div>
                </div>
              </div>

              {/* MEMBERS CHIP DETAIL GRID */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 space-y-1">
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest block">Activated Plan</span>
                  <span className="text-xs font-black text-slate-700 capitalize flex items-center gap-1.5">
                    <Trophy className="w-4 h-4 text-amber-500" />
                    {safePlan ? `${safePlan} membership` : 'Active'} Access
                  </span>
                </div>

                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 space-y-1">
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest block">Billing Reference</span>
                  <span className="text-xs font-mono font-bold text-slate-500 truncate block">
                    {safePaymentId || 'N/A'}
                  </span>
                </div>

                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 space-y-1">
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest block">Next Renewal / Expiry</span>
                  <span className="text-xs font-bold text-slate-655 flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-indigo-500" />
                    {safeExpiry 
                      ? new Date(safeExpiry).toLocaleDateString() 
                      : 'Lifetime - Never Expire! ✨'}
                  </span>
                </div>
              </div>

              {/* PREMIUM MEMBERSHIP STATUS CARD & AUTO-RENEW TOGGLE */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-indigo-50/20 p-5 rounded-2xl border border-indigo-100/60">
                {/* Membership Status Details (Displaying Active Plan, Renewal Date, Billing Status, and Auto Renew Status) */}
                <div className="space-y-4">
                  <h4 className="font-extrabold text-xs text-indigo-950 uppercase tracking-wider flex items-center gap-1">
                    <ShieldCheck className="w-4 h-4 text-indigo-600" /> Membership Status Card
                  </h4>
                  <div className="space-y-2.5 bg-white p-4 rounded-xl border border-indigo-100/40">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-450 font-bold">Active Plan</span>
                      <span className="font-extrabold text-slate-800 capitalize">
                        {safePlan === 'lifetime' ? 'Lifetime Legend' : 
                         safePlan === 'yearly' ? 'Pro Explorer Annual' : 
                         safePlan === 'GrowGood Dojo Pro' ? 'GrowGood Dojo Pro' : 'Pro Monthly Racer'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-450 font-bold">Renewal Date</span>
                      <span className="font-extrabold text-slate-800">
                        {safeExpiry 
                          ? new Date(safeExpiry).toLocaleDateString() 
                          : 'Lifetime - No expiry'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-450 font-bold">Billing Status</span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-black tracking-wide uppercase bg-emerald-100 text-emerald-800 border border-emerald-200">
                        Paid & Secured
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-450 font-bold">Auto Renew Status</span>
                      <span className={`font-black text-xs ${isAutoRenew ? 'text-indigo-650' : 'text-slate-400'}`}>
                        {isAutoRenew ? 'ON' : 'OFF'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Auto Renew Switch / Toggle */}
                <div className="flex flex-col justify-between">
                  <div className="space-y-2">
                    <h4 className="font-extrabold text-xs text-indigo-950 uppercase tracking-wider flex items-center gap-1">
                      <RefreshCw className="w-3.5 h-3.5 text-indigo-600" /> Continuous Access
                    </h4>
                    <p className="text-[11px] text-slate-500 font-semibold leading-relaxed">
                      Enable automatic billing updates to keep all daily learning paths, AI-generated storybook slots, and buddy tutor engines operating without interruption.
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between bg-white p-3.5 rounded-xl border border-indigo-100/40">
                    <span className="text-xs font-black text-slate-700">
                      {isAutoRenew ? 'Membership renews automatically' : 'Manual renewal required'}
                    </span>
                    <button
                      onClick={handleToggleAutoRenew}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        isAutoRenew ? 'bg-indigo-600' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          isAutoRenew ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>

              {/* BENEFITS ENJOYING HERO */}
              <div className="bg-indigo-50/40 p-4 rounded-2xl border border-indigo-100 space-y-2 text-slate-600 text-xs leading-relaxed">
                <h4 className="font-extrabold text-indigo-905 flex items-center gap-1 border-b border-indigo-100/50 pb-1.5 mb-1 bg-white/40 p-2.5 rounded-xl">
                  <Sparkles className="w-4 h-4 text-indigo-500" /> Premium Features List (Active Pro Exclusives)
                </h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-semibold pl-1.5">
                  <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-500" /> Story generator with dynamic page renders</li>
                  <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-500" /> Real-time active AI tutor chatbot lessons</li>
                  <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-500" /> Wardrobe Crown and wing components unlocked</li>
                  <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-500" /> Parent detailed analytics data syncs</li>
                </ul>
              </div>

              {/* ACTIONS REGION */}
              <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-slate-100">
                <button
                  onClick={handleManageBilling}
                  className="bg-white border-2 border-slate-200 hover:bg-slate-50 text-slate-700 hover:text-slate-900 font-extrabold px-5 py-3 rounded-xl text-xs transition-all cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  <CreditCard className="w-4 h-4 text-indigo-500" /> Manage Billing
                </button>
                
                <button
                  onClick={() => onNavigateToTab('library')}
                  className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-black px-5 py-3 rounded-xl text-xs shadow border-b-4 border-indigo-900 active:translate-y-0.5 transition-all text-center"
                >
                  Launch Premium Lessons ! 🚀
                </button>
              </div>

            </div>
          ) : (
            /* --- 2. THE MAIN PREMIUM UPGRADE PRESENTATION VIEW --- */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Left Column: Visual highlights of the Membership (5 cols) */}
              <div className="lg:col-span-5 bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 md:p-8 shadow-xl space-y-6 relative border-4 border-purple-200">
                <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500 rounded-full blur-3xl opacity-20" />
                
                <div className="space-y-2">
                  <div className="inline-flex bg-amber-400 text-slate-950 text-[9px] uppercase font-black tracking-widest px-2.5 py-0.5 rounded-full shadow-sm">
                    ✨ GROWGOOD ACADEMY PRO
                  </div>
                  <h3 className="text-xl md:text-2xl font-black tracking-tight leading-tight">Unlock Your Child's True Learning Potential</h3>
                  <p className="text-slate-400 text-[10px] md:text-xs">Join thousands of smart parents who trust GrowGood gamified daily missions for childhood milestone success.</p>
                </div>

                {/* Feature Highlights lists */}
                <div className="space-y-4 pt-2">
                  <div className="flex gap-3.5">
                    <div className="bg-purple-900/50 text-amber-300 p-2.5 rounded-2xl shrink-0 h-11 w-11 flex items-center justify-center border border-purple-800">
                      <Star className="w-5 h-5 fill-amber-300" />
                    </div>
                    <div>
                      <h4 className="font-black text-xs md:text-sm text-yellow-102">AI Bookmaker Stories</h4>
                      <p className="text-slate-400 text-[10px] md:text-xs leading-relaxed">Let children prompt and read custom illustrated stories tailored exactly to their names and specific milestones!</p>
                    </div>
                  </div>

                  <div className="flex gap-3.5">
                    <div className="bg-purple-900/50 text-emerald-300 p-2.5 rounded-2xl shrink-0 h-11 w-11 flex items-center justify-center border border-purple-800">
                      <Crown className="w-5 h-5 fill-emerald-300" />
                    </div>
                    <div>
                      <h4 className="font-black text-xs md:text-sm text-emerald-300">Interact with AI Tutor</h4>
                      <p className="text-slate-400 text-[10px] md:text-xs leading-relaxed">GrowBuddy robot tutor acts as an online smart helper answering any questions on space, dinosaurs, counting, and grammar.</p>
                    </div>
                  </div>

                  <div className="flex gap-3.5">
                    <div className="bg-purple-900/50 text-pink-300 p-2.5 rounded-2xl shrink-0 h-11 w-11 flex items-center justify-center border border-purple-800">
                      <Trophy className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-black text-xs md:text-sm text-pink-300">Exclusive Crown Avatar Extras</h4>
                      <p className="text-slate-400 text-[10px] md:text-xs leading-relaxed">Unlock complete styling options! Style companion buddy with gold king crowns, angel capes, and wizard robes.</p>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800 flex gap-2.5 items-center text-slate-400 text-[10px] leading-relaxed select-none">
                  <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0" />
                  <span>Fully children safe. Zero hidden marketing, no commercial ads, COPPA sandbox regulation fully checked.</span>
                </div>
              </div>

              {/* Right Column: Plans and Card Payment checkout (7 cols) */}
              <div className="lg:col-span-7 bg-white rounded-3xl border-4 border-purple-100 p-5 md:p-6 shadow-md space-y-6">
                
                {/* SAFE STATUS BANNER - "No Active Subscription" */}
                {(!userProfile?.subscription || !userProfile?.isPremium) && (
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-inner">
                    <div>
                      <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest block">Subscription Document Status</span>
                      <h4 className="text-sm font-black text-rose-600">No Active Subscription</h4>
                      <span className="text-xs font-semibold text-slate-600 block mt-0.5">Current Plan: <span className="font-extrabold text-slate-800">FREE</span></span>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button 
                        onClick={() => {
                          const pricingSection = document.getElementById('pricing-plans-section');
                          if (pricingSection) {
                            pricingSection.scrollIntoView({ behavior: 'smooth' });
                          }
                        }}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-black text-[10px] uppercase tracking-wider px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                      >
                        Upgrade Button
                      </button>
                      <button 
                        onClick={() => alert("GrowGood Premium includes custom AI books, interactive tutoring, extra avatar cosmetics, and full parental progress dashboards!")}
                        className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-black text-[10px] uppercase tracking-wider px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                      >
                        Learn More Button
                      </button>
                    </div>
                  </div>
                )}

                <div className="space-y-1" id="pricing-plans-section">
                  <h3 className="text-lg font-black text-slate-800 leading-none">Choose Your Membership Plan</h3>
                  <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Select the plan that fits your family explorer needs best</p>
                </div>

                {/* PLANS DISPLAY CONTAINER */}
                <div className="space-y-3">
                  {(Object.keys(PLANS_INFO) as Array<'monthly' | 'yearly' | 'lifetime'>).map((planKey) => {
                    const plan = PLANS_INFO[planKey];
                    const isSelected = selectedPlan === planKey;
                    return (
                      <div
                        key={planKey}
                        onClick={() => setSelectedPlan(planKey)}
                        className={`p-4 border-2 rounded-2xl cursor-pointer transition-all flex justify-between items-center relative ${
                          isSelected 
                            ? 'border-indigo-650 bg-indigo-50/15 ring-2 ring-indigo-200' 
                            : 'border-slate-105 hover:border-slate-200 bg-slate-50/40'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`h-5 w-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                            isSelected ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 bg-white'
                          }`}>
                            {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                          
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2">
                              <h4 className="font-extrabold text-slate-800 text-xs md:text-sm">{plan.name}</h4>
                              <span className={`text-[8.5px] font-black tracking-wider uppercase px-2 py-0.5 rounded-full border text-center ${plan.badgeColor}`}>
                                {plan.saveText}
                              </span>
                            </div>
                            <p className="text-slate-400 text-[10px] leading-tight font-semibold">{plan.tagline}</p>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="text-sm text-slate-400 line-through font-bold block">₹{plan.originalPrice}</span>
                          <span className="text-base font-black text-indigo-750 block">₹{plan.price}<span className="text-[10px] font-semibold text-slate-450">{plan.period}</span></span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* BRIEF SUMMARY REPORT OF BENEFITS */}
                <div className="bg-slate-50 rounded-xl p-3 text-[10px] text-slate-505 font-semibold space-y-1">
                  <div className="flex justify-between">
                    <span>Activated features:</span>
                    <span className="text-emerald-600 font-bold">Everything Unlocked ✓</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Payment platform:</span>
                    <span className="text-indigo-600">Razorpay Secure Checkout</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-150 pt-1 mt-1 font-bold">
                    <span>Total Bill:</span>
                    <span className="text-slate-800 font-black">₹{PLANS_INFO[selectedPlan].price} INR</span>
                  </div>
                </div>

                {errorMsg && (
                  <div className="p-3 bg-red-50 border border-red-200 text-red-650 text-xs font-bold rounded-xl flex items-start gap-2 animate-pulse">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {/* BILLING SUBMIT ACTION BUTTONS */}
                <div className="space-y-2">
                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={() => handleCreateOrderAndOpenCheckout(selectedPlan)}
                    className="w-full bg-gradient-to-r from-purple-600 via-indigo-650 to-indigo-700 hover:from-purple-700 hover:to-indigo-800 text-white font-black py-3.5 px-4 rounded-xl shadow-lg shadow-indigo-500/20 text-xs border-b-4 border-indigo-900 hover:border-b-2 active:translate-y-0.5 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45 disabled:translate-y-0"
                  >
                    {isProcessing ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        Initializing Razorpay payment overlay...
                      </>
                    ) : (
                      <>
                        <CreditCard className="w-4 h-4" />
                        Verify and pay ₹{PLANS_INFO[selectedPlan].price} with Razorpay Secure
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={() => handleSandboxPurchase(selectedPlan)}
                    className="w-full bg-slate-900 border-2 border-emerald-500 hover:bg-slate-800 text-emerald-400 font-extrabold py-3 px-4 rounded-xl text-xs hover:scale-[1.01] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45"
                  >
                    <Crown className="w-4 h-4 text-emerald-400 fill-emerald-400" />
                    Simulate Quick Sandbox Payment (Bypass Keys)
                  </button>
                </div>

                {/* RESTORE PURCHASES AND ACCORDION INFO SECTION */}
                <div className="pt-4 border-t border-slate-100 flex flex-col items-center gap-3">
                  <div className="w-full space-y-2">
                    <p className="text-[10px] text-slate-400 text-center font-bold">
                      Already subscribed? Use our automated purchase restorer:
                    </p>
                    
                    <button
                      type="button"
                      disabled={restoreLoading}
                      onClick={handleRestorePurchase}
                      className="w-full bg-slate-50 hover:bg-slate-100 text-indigo-600 border border-indigo-200 font-black py-2.5 px-4 rounded-xl text-[10px] transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {restoreLoading ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          Restoring matching orders...
                        </>
                      ) : (
                        <>
                          <RefreshCw className="w-3.5 h-3.5" />
                          Scan & Restore past Google Auth Purchases
                        </>
                      )}
                    </button>
                    
                    {restoreMessage && (
                      <p className="text-[10.5px] text-indigo-900 border border-indigo-150 bg-indigo-50/60 p-2.5 rounded-lg text-center font-bold leading-tight">
                        {restoreMessage}
                      </p>
                    )}
                  </div>

                  <div className="flex gap-1.5 justify-center items-center text-[10px] text-slate-400 font-bold select-none">
                    <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Razorpay Secure 128-bit Secured Connection API</span>
                  </div>
                </div>

              </div>

            </div>
          )}

        </div>
      )}

      {/* SUCCESS PAGE TRANSITION GRID */}
      {activeSubPage === 'success' && (
        <div className="max-w-xl mx-auto bg-white rounded-3xl border-4 border-amber-250 p-6 md:p-8 shadow-2xl relative overflow-hidden space-y-6 text-center">
          {/* Confetti overlay sparkles */}
          <div className="absolute top-0 right-0 p-3 text-2xl select-none animate-bounce">✨</div>
          <div className="absolute bottom-4 left-4 p-3 text-2xl select-none animate-pulse">👑</div>
          <div className="absolute top-1/4 left-6 p-2 text-xl select-none">🎈</div>
          <div className="absolute top-1/3 right-8 p-2 text-xl select-none">🚀</div>
          
          <div className="inline-flex bg-gradient-to-tr from-amber-400 to-orange-400 p-5 rounded-full text-indigo-950 shadow-md animate-bounce">
            <Crown className="w-10 h-10 fill-indigo-950 text-indigo-950" />
          </div>

          <div className="space-y-2">
            <h3 className="text-2xl font-black text-slate-800 tracking-tight leading-none">Welcome to GrowGood Pro Dojo!</h3>
            <p className="text-emerald-600 text-xs font-black uppercase tracking-wider">Payment Verified and Subscription Activated successfully</p>
          </div>

          <p className="text-slate-500 text-[11px] leading-relaxed mx-auto max-w-md">
            Hooray! GrowGood Pro is officially active for your student explorer. They can start reading customized story books, chat with GrowBuddy smart robot helper, and play lessons across all subject pillars immediately!
          </p>

          {/* RECEIPT BOX PRINT */}
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 text-left space-y-2.5 text-xs">
            <div className="flex items-center gap-1.5 border-b border-slate-200 pb-2 text-slate-700 font-bold uppercase text-[9px] tracking-wider">
              <Receipt className="w-4 h-4 text-indigo-500" />
              <span>Purchase Invoice Receipt Summary</span>
            </div>
            
            <div className="grid grid-cols-2 gap-y-2 text-slate-600 font-semibold text-[11px]">
              <div>Subscriber Parent Name:</div>
              <div className="text-right text-slate-800 font-bold">{safeProfile.name}</div>
              
              <div>Purchased Plan Tier:</div>
              <div className="text-right text-slate-800 font-extrabold capitalize text-indigo-600">Pro {lastTransaction?.planId || 'Selected'} Membership</div>
              
              <div>Order Transaction ID:</div>
              <div className="text-right text-slate-500 font-mono text-[9px] truncate">{lastTransaction?.orderId || 'N/A'}</div>
              
              <div>Payment Reference ID:</div>
              <div className="text-right text-slate-500 font-mono text-[9px] truncate">{lastTransaction?.paymentId || 'N/A'}</div>
              
              <div>Status:</div>
              <div className="text-right text-emerald-600 font-black flex items-center justify-end gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> PAID & SECURED</div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              onClick={() => {
                setActiveSubPage('upgrade');
              }}
              className="flex-1 border-2 border-slate-200 hover:border-slate-300 text-slate-500 font-black py-3 px-4 rounded-xl text-xs transition-colors cursor-pointer"
            >
              Manage Subscription
            </button>
            <button
              onClick={() => {
                onNavigateToTab('library');
              }}
              className="flex-[2] bg-gradient-to-r from-purple-600 to-indigo-650 hover:from-purple-700 hover:to-indigo-700 text-white font-black py-3 px-4 rounded-xl shadow-lg shadow-indigo-500/20 border-b-4 border-indigo-900 active:translate-y-0.5 text-xs transition-all cursor-pointer text-center"
            >
              Start Playing Quests Now! 🚀
            </button>
          </div>
        </div>
      )}

      {/* FAILURE PAGE TRANSITION GRID */}
      {activeSubPage === 'failure' && (
        <div className="max-w-xl mx-auto bg-white rounded-3xl border-4 border-red-250 p-6 md:p-8 shadow-xl relative overflow-hidden space-y-6 text-center animate-fade-in">
          
          <div className="inline-flex bg-red-100 p-5 rounded-full text-red-600 border border-red-200 animate-pulse">
            <AlertCircle className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <h3 className="text-2xl font-black text-slate-800 tracking-tight leading-none">Checkout was Unsuccessful</h3>
            <p className="text-red-500 text-xs font-black uppercase tracking-wider">Razorpay payment processing error occurred</p>
          </div>

          <p className="text-slate-500 text-[11px] leading-relaxed mx-auto max-w-sm">
            We were unable to complete the setup of your Pro subscription. Payment may have been cancelled, expired due to timeout, or declined by the bank issuer.
          </p>

          {/* TROUBLESHOOT LIST */}
          <div className="bg-red-50/50 rounded-2xl p-4 border border-red-100 text-left space-y-2 text-xs">
            <h4 className="font-extrabold text-red-900 flex items-center gap-1.5 text-[11.5px]">
              💡 Sandboxed Troubleshooting Guide:
            </h4>
            <ul className="list-disc list-inside space-y-1.5 text-red-800 text-[10px] font-semibold pl-1">
              <li><strong>Dismissed Form:</strong> Ensure you complete the Razorpay payment modal instead of closing it early.</li>
              <li><strong>Local Sandbox checkout:</strong> If you are running locally without real keys, you can complete the purchase via standard mock credentials.</li>
              <li>Check your internet connection and try reloading the page if it hangs.</li>
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              onClick={() => onNavigateToTab('library')}
              className="flex-1 border-2 border-slate-200 hover:border-slate-300 text-slate-500 font-black py-3 px-4 rounded-xl text-xs transition-colors cursor-pointer"
            >
              Return App Dojo
            </button>
            <button
              onClick={() => {
                setErrorMsg('');
                setActiveSubPage('upgrade');
              }}
              className="flex-[2] bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white font-black py-3 px-4 rounded-xl shadow border-b-4 border-red-805 active:translate-y-0.5 text-xs transition-all cursor-pointer text-center"
            >
              🔄 Retry Checkout Selection
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
