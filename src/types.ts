/**
 * GrowGood - TypeScript Types & Interfaces
 */

export type AgeGroup = '3-5' | '6-8' | '9-10';

export interface LessonContent {
  type: 'quiz' | 'adventure' | 'interactive';
  steps: {
    question?: string;
    options?: string[];
    answer?: string;
    story?: string;
    imagePrompt?: string; // used for custom illustrations or icons
    fact?: string;
  }[];
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  category: 'math' | 'science' | 'reading' | 'creative' | 'sports' | 'nature' | 'space' | 'animals' | 'geography' | 'lifeskills' | 'coding';
  ageRange: AgeGroup;
  duration: string;
  points: number;
  isPremium: boolean;
  isFavorite?: boolean;
  thumbnailColor: string; // Tailwind bg color class
  iconName: string; // name of a lucide-react icon
  content: LessonContent;
}

export interface FacialProfile {
  faceShape: string;
  skinTone: string;
  hairColor: string;
  hairStyle: string;
  eyeShape: string;
  eyeColor: string;
  eyebrows: string;
  nose: string;
  mouth: string;
  smile: string;
  genderPresentation: string;
  approximateAge: string;
}

export interface AvatarConfig {
  skinColor: string;
  hairStyle: string;
  hairColor: string;
  eyesStyle: string;
  shirtStyle: string;
  shirtColor: string;
  accessory: string;
  style?: string; // e.g. classic, pixar, anime, superhero, explorer, space_adventurer, princess_fantasy, learning_buddy
  facialProfile?: FacialProfile;
}

export interface SubscriptionData {
  planId: 'monthly' | 'yearly' | 'lifetime' | 'GrowGood Dojo Pro';
  orderId: string;
  paymentId: string;
  startDate: string;
  endDate: string | null; // null for lifetime
  status: 'active' | 'cancelled' | 'expired';
}

export interface VideoProgress {
  videoId: string;
  watchedDuration: number; // in seconds
  totalDuration: number;   // in seconds
  completionPercentage: number; // 0 - 100
  isCompleted: boolean;
  xpEarned: number;
  updatedAt: string;
}

export interface UserProfile {
  name: string;
  email?: string;
  age: number;
  avatar: AvatarConfig;
  points: number;
  level: number;
  isPremium: boolean;
  subscriptionStatus?: 'FREE' | 'PREMIUM' | 'free' | 'premium';
  planType?: string;
  purchaseDate?: string;
  expiryDate?: string | null;
  paymentId?: string;
  subscription?: SubscriptionData;
  favorites: string[]; // lessonIds
  completedLessons: { [lessonId: string]: { completedAt: string; score: number } };
  continueWatching: { lessonId: string; lastStepIndex: number; updatedAt: string }[];
  videoProgress?: { [videoId: string]: VideoProgress };
  totalVideoWatchTime?: number; // total watch time in seconds
  streakDays?: number;
  lastActiveDate?: string;
  unlockedAccessories?: string[]; // e.g. ['crown', 'cape', 'wings', 'antenna', 'catears']
  badges?: string[]; // earned badge identifiers
  claimedMissions?: string[]; // e.g. ['2026-06-12:play-1']
  learningSpeed?: 'standard' | 'focused' | 'speedy';
  favoriteTopics?: string[]; // e.g. ['math', 'science', 'reading', 'creative', 'coding']
  interests?: string[]; // text interest tags
  isAdmin?: boolean;
  parentSettings?: ParentSettings;
  autoRenew?: boolean;
  preferences?: {
    favoriteAnimal?: string;
    favoriteColor?: string;
    favoriteSubject?: string;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface ParentSettings {
  screenTimeLimitMinutes: number;
  soundEnabled: boolean;
  narratorVoice: 'friendly-owl' | 'space-robot' | 'sunny-fairy';
  pinCode: string;
  dailyLessonsGoal?: number;
  dailyXpGoal?: number;
}
