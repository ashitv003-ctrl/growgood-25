import { db } from './firebase';
import { doc, getDoc, getDocs, collection, query, limit } from 'firebase/firestore';
import { UserProfile } from '../types';

export interface Entitlements {
  canCreateChildProfile: boolean;
  canUploadPhoto: boolean;
  canPersonalizeAvatar: boolean;
  canAccessPremiumLessons: boolean;
  canUseAIVideoVision: boolean;
  planId: 'free' | 'explorer' | 'pro' | 'lifetime';
  planName: string;
  isPremium: boolean;
}

// Map a planKey or planId to its detailed locked/unlocked capabilities
export function getEntitlementsForPlan(planId: string | null | undefined): Entitlements {
  // Normalize planId
  const pid = planId || 'free';
  const normalized: 'free' | 'explorer' | 'pro' | 'lifetime' = 
    pid === 'lifetime' ? 'lifetime' :
    (pid === 'yearly' || pid === 'explorer' || pid === 'Pro Annual Explorer') ? 'explorer' :
    (pid === 'monthly' || pid === 'pro' || pid === 'GrowGood Dojo Pro' || pid === 'Pro Monthly Racer') ? 'pro' :
    'free';

  switch (normalized) {
    case 'lifetime':
      return {
        canCreateChildProfile: true,
        canUploadPhoto: true,
        canPersonalizeAvatar: true,
        canAccessPremiumLessons: true,
        canUseAIVideoVision: true,
        planId: 'lifetime',
        planName: 'Pro Lifetime Legend',
        isPremium: true
      };
    case 'pro':
      return {
        canCreateChildProfile: true,
        canUploadPhoto: true,
        canPersonalizeAvatar: true,
        canAccessPremiumLessons: true,
        canUseAIVideoVision: true, // PRO unlocks Everything including AI Video Vision
        planId: 'pro',
        planName: 'Pro Monthly Rider',
        isPremium: true
      };
    case 'explorer':
      return {
        canCreateChildProfile: true,
        canUploadPhoto: true,
        canPersonalizeAvatar: true,
        canAccessPremiumLessons: true,
        canUseAIVideoVision: false, // Keep locked for Explorer
        planId: 'explorer',
        planName: 'Explorer Plan',
        isPremium: true
      };
    case 'free':
    default:
      return {
        canCreateChildProfile: false,
        canUploadPhoto: false, // Locked
        canPersonalizeAvatar: false, // Locked
        canAccessPremiumLessons: false, // Locked
        canUseAIVideoVision: false, // Locked
        planId: 'free',
        planName: 'Free Basic Plan',
        isPremium: false
      };
  }
}

/**
 * Synchronous client-side entitlement check using loaded user profile state.
 * This guarantees instant, no-refresh UI unlocking immediately after profile state updates.
 */
export function checkProfileEntitlements(profile: UserProfile | null | undefined): Entitlements {
  if (!profile || profile.email === 'guest@growgood.io' || profile.email?.includes('guest')) {
    return getEntitlementsForPlan('free');
  }

  // Pure source-of-truth check
  const isPremiumSub = profile.isPremium || 
    profile.subscriptionStatus === 'PREMIUM' || 
    profile.subscriptionStatus === 'premium';

  if (isPremiumSub) {
    const sub = (profile.subscription ? profile.subscription : {}) as any;
    return getEntitlementsForPlan(sub.planId || profile.planType || 'pro');
  }

  return getEntitlementsForPlan('free');
}

/**
 * Asynchronous master service to query backend Firestore collections to calculate the verified entitlements.
 */
export async function checkUserEntitlements(userId: string): Promise<Entitlements> {
  if (!userId || userId === 'guest_user' || userId === 'guest') {
    return getEntitlementsForPlan('free');
  }

  try {
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    if (!userSnap.exists()) {
      return getEntitlementsForPlan('free');
    }

    const userData = userSnap.data() as UserProfile;

    const isPremiumSub = userData.isPremium || 
      userData.subscriptionStatus === 'PREMIUM' || 
      userData.subscriptionStatus === 'premium';

    if (isPremiumSub) {
      const sub = (userData.subscription ? userData.subscription : {}) as any;
      return getEntitlementsForPlan(sub.planId || userData.planType || 'pro');
    }

    // Fallback to active subcollections checklist
    const subsRef = collection(db, 'users', userId, 'subscriptions');
    const subsSnap = await getDocs(query(subsRef, limit(10)));
    
    let activePlanId: string | null = null;
    let newestActiveSub: any = null;

    subsSnap.forEach((docSnap) => {
      const sub = docSnap.data();
      if (sub?.status === 'active') {
        if (sub?.endDate) {
          const expireTime = new Date(sub.endDate).getTime();
          if (Date.now() > expireTime) {
            return; // Expired
          }
        }
        if (!newestActiveSub || new Date(sub?.startDate).getTime() > new Date(newestActiveSub?.startDate).getTime()) {
          newestActiveSub = sub;
          activePlanId = sub?.planId;
        }
      }
    });

    const sub = (userData.subscription ? userData.subscription : {}) as any;
    if (!activePlanId && userData.subscription && sub?.status === 'active') {
      if (sub?.endDate) {
        if (Date.now() <= new Date(sub.endDate).getTime()) {
          activePlanId = sub?.planId;
        }
      } else {
        activePlanId = sub?.planId;
      }
    }

    return getEntitlementsForPlan(activePlanId);
  } catch (err) {
    console.warn("Failed checking live db entitlements, fall back to free:", err);
    return getEntitlementsForPlan('free');
  }
}
