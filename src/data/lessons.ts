import { Lesson, AgeGroup, UserProfile } from '../types';
import { LESSON_CATEGORIES as GENERATOR_CATEGORIES, generateLessons } from './generator';

export const LESSON_CATEGORIES = GENERATOR_CATEGORIES;

export const INITIAL_LESSONS: Lesson[] = generateLessons();

// Generates highly personalized lesson recommendations based on age, progress, interests, and learning strengths
export function getPersonalizedLessons(profile: UserProfile, ageGroup: AgeGroup): Lesson[] {
  const completedLessonIds = Object.keys(profile.completedLessons || {});
  
  // 1. Filter age-appropriate lessons
  const ageAppropriate = INITIAL_LESSONS.filter(les => les.ageRange === ageGroup);
  
  // 2. Calculate category completion statistics to compute learning strengths and practice areas
  const categories: ("math" | "science" | "reading" | "creative" | "sports" | "nature" | "space" | "animals" | "geography" | "lifeskills")[] = [
    "math", "science", "reading", "creative", "sports", "nature", "space", "animals", "geography", "lifeskills"
  ];
  
  const counts: Record<string, { total: number; completed: number }> = {};
  
  categories.forEach(cat => {
    const totalInCat = INITIAL_LESSONS.filter(l => l.category === cat && l.ageRange === ageGroup).length;
    const completedInCat = INITIAL_LESSONS.filter(l => l.category === cat && l.ageRange === ageGroup && completedLessonIds.includes(l.id)).length;
    counts[cat] = { total: totalInCat || 1, completed: completedInCat };
  });

  // Calculate ratio
  let strengthCat = categories[0];
  let practiceCat = categories[0];
  let maxRatio = -1;
  let minRatio = 2;

  categories.forEach(cat => {
    const r = counts[cat].completed / counts[cat].total;
    if (r > maxRatio) {
      maxRatio = r;
      strengthCat = cat;
    }
    if (r < minRatio) {
      minRatio = r;
      practiceCat = cat;
    }
  });

  // 3. Match preferred subject interests from profile preferences
  const candidateInterest = profile.preferences?.favoriteSubject as any;
  const preferredCat = categories.includes(candidateInterest) ? candidateInterest : strengthCat;

  // 4. Select genuine recommendation candidates
  const uncompletedAgeAppropriate = ageAppropriate.filter(les => !completedLessonIds.includes(les.id));
  
  const recommendations: Lesson[] = [];

  // Try recommending a lesson from their favorite interest or computed strength
  const interestMatch = uncompletedAgeAppropriate.find(les => les.category === preferredCat);
  if (interestMatch) {
    recommendations.push(interestMatch);
  }

  // Try recommending a lesson from their practice area to encourage growth
  const growthMatch = uncompletedAgeAppropriate.find(les => les.category === practiceCat && !recommendations.some(r => r.id === les.id));
  if (growthMatch) {
    recommendations.push(growthMatch);
  }

  // Fallback if we don't have enough candidates
  if (recommendations.length < 2 && uncompletedAgeAppropriate.length > 0) {
    const fallback = uncompletedAgeAppropriate.find(les => !recommendations.some(r => r.id === les.id));
    if (fallback) recommendations.push(fallback);
  }

  // If all are completed, suggest normal age lessons for fun practice review
  if (recommendations.length === 0 && ageAppropriate.length > 0) {
    recommendations.push(ageAppropriate[0]);
    if (ageAppropriate[1]) recommendations.push(ageAppropriate[1]);
  }

  // 5. Generate unique "AI Premium Personal Custom Quest" on-the-fly!
  const favAnimal = profile.preferences?.favoriteAnimal || "Panda";
  const favColor = profile.preferences?.favoriteColor || "Blue";
  
  const customQuestId = `ai-quest-${profile.name.toLowerCase().replace(/\s+/g, '-')}`;
  
  const aiCustomQuest: Lesson = {
    id: customQuestId,
    title: `✨ ${profile.name}'s Custom ${favColor} ${favAnimal} Expedition`,
    description: `A unique, interactive puzzle created dynamically helper robots using your favorite ${favColor} color and ${favAnimal} animal companion!`,
    category: preferredCat,
    ageRange: ageGroup,
    duration: '4 mins',
    points: 250,
    isPremium: true,
    thumbnailColor: 'bg-gradient-to-r from-teal-500 via-emerald-500 to-indigo-650 animate-pulse',
    iconName: 'Sparkles',
    content: {
      type: 'quiz',
      steps: [
        {
          story: `Welcome back, champion ${profile.name}! Your companion is a magical ${favColor} ${favAnimal} that has flown out from your dreamland to learn with you!`,
          fact: `The ${favColor} ${favAnimal} says did you know? Brain exercise is double the fun when you work with friendly animals!`
        },
        {
          question: ageGroup === '3-5'
            ? `Your ${favColor} ${favAnimal} found 4 sweet carrots and then 2 more next to a river. How many did they gather in total?`
            : ageGroup === '6-8'
            ? `If your ${favColor} ${favAnimal} walks 3 miles North, and 4 miles Green East, how long is the diagonal path? (3 + 4 + 5 triangle spacing)`
            : `Solve this logical brain teaser: If ${favAnimal.toUpperCase()} starts with '${favAnimal[0]}', and has ${favAnimal.length} letters, what is letter count times 10?`,
          options: ageGroup === '3-5'
            ? ["5 carrots", "6 carrots", "7 carrots"]
            : ageGroup === '6-8'
            ? ["5 miles", "7 miles", "12 miles"]
            : [`${favAnimal.length * 10}`, `${favAnimal.length * 5}`, `${favAnimal.length * 20}`],
          answer: ageGroup === '3-5' 
            ? "6 carrots" 
            : ageGroup === '6-8' 
              ? "5 miles" 
              : `${favAnimal.length * 10}`
        }
      ]
    }
  };

  return [aiCustomQuest, ...recommendations].slice(0, 3);
}
