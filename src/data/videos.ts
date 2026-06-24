import { AgeGroup } from '../types';

export interface ChildVideo {
  id?: string;
  title: string;
  description: string;
  category: 'math' | 'science' | 'reading' | 'creative' | 'coding' | 'lifeskills' | 'emotional' | 'nature';
  ageGroup: AgeGroup; // e.g. "3-5" | "6-8" | "9-10"
  duration: string; // e.g. "2:30"
  durationSeconds: number; // e.g. 150
  points: number; // XP to earn
  isPremium: boolean;
  thumbnailUrl: string; // Firebase Storage thumbnail URL
  videoUrl: string; // Firebase Storage physical file URL
  createdAt?: string;
}

export const VIDEO_CATEGORIES = [
  { id: 'math', label: 'Math', emoji: '🔢', color: 'bg-amber-150 border-amber-250 text-amber-700' },
  { id: 'science', label: 'Science', emoji: '🧪', color: 'bg-emerald-150 border-emerald-250 text-emerald-700' },
  { id: 'reading', label: 'Reading', emoji: '📖', color: 'bg-indigo-150 border-indigo-250 text-indigo-700' },
  { id: 'creative', label: 'Creative Arts', emoji: '🎨', color: 'bg-rose-150 border-rose-250 text-rose-700' },
  { id: 'coding', label: 'Coding', emoji: '💻', color: 'bg-violet-150 border-violet-250 text-violet-700' },
  { id: 'lifeskills', label: 'Life Skills', emoji: '🛡️', color: 'bg-purple-150 border-purple-250 text-purple-700' },
  { id: 'emotional', label: 'Emotional Intelligence', emoji: '❤️', color: 'bg-pink-150 border-pink-250 text-pink-700' },
  { id: 'nature', label: 'Nature', emoji: '🌱', color: 'bg-green-150 border-green-250 text-green-750' }
];

export const INITIAL_VIDEOS: ChildVideo[] = []; // No placeholder videos as requested

export function getRecommendedVideos(videos: ChildVideo[], profile: any, isPremium: boolean): ChildVideo[] {
  if (!videos || videos.length === 0) return [];
  
  const age = profile?.age || 5;
  let group: AgeGroup = '3-5';
  if (age >= 6 && age <= 8) group = '6-8';
  if (age >= 9) group = '9-10';

  const forAge = videos.filter(v => v.ageGroup === group);

  const favTopics = profile?.favoriteTopics || [];
  const favSubject = profile?.preferences?.favoriteSubject;
  const matchSet = new Set(favTopics);
  if (favSubject) {
    matchSet.add(favSubject);
  }

  return [...forAge].sort((a, b) => {
    const matchA = matchSet.has(a.category) ? 1 : 0;
    const matchB = matchSet.has(b.category) ? 1 : 0;
    if (matchA !== matchB) return matchB - matchA;
    return b.points - a.points;
  });
}

export function generateLearningPlaylist(videos: ChildVideo[], profile: any): { title: string; list: ChildVideo[] } {
  if (!videos || videos.length === 0) {
    return { title: 'Booster Playlist', list: [] };
  }
  
  const favTopics = profile?.favoriteTopics || ['math', 'science'];
  const name = profile?.name || 'Explorer';
  
  let selectedList: ChildVideo[] = [];
  
  favTopics.forEach(topic => {
    const topicVideos = videos.filter(v => v.category === topic);
    if (topicVideos.length > 0) {
      selectedList.push(topicVideos[Math.floor(Math.random() * topicVideos.length)]);
    }
  });

  if (selectedList.length === 0) {
    selectedList = videos.slice(0, 3);
  }

  return {
    title: `${name}'s Daily Smart Booster Playlist`,
    list: selectedList
  };
}
