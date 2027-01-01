export type UILanguage = 'tr' | 'en';
export type CEFRLevel = 'Pre-A1' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export type AgeGroup = 'child' | 'teen' | 'adult' | 'senior';
export type TeacherId = 'ogo' | 'emma' | 'alex';
export type LearningGoal =
  | 'everyday'
  | 'travel'
  | 'work'
  | 'school'
  | 'exam'
  | 'hobby';

export type NavTab = 'home' | 'learn' | 'speak' | 'words' | 'profile';

export type ProfileSubView =
  | 'overview'
  | 'analytics'
  | 'missions'
  | 'league'
  | 'achievements'
  | 'wardrobe'
  | 'family'
  | 'courses'
  | 'subscription'
  | 'notifications'
  | 'settings'
  | 'parental'
  | 'admin';

export type ExerciseType =
  | 'multiple_choice'
  | 'word_matching'
  | 'sentence_ordering'
  | 'fill_blank'
  | 'listening'
  | 'image_vocab'
  | 'translation'
  | 'spelling'
  | 'pronunciation'
  | 'reading'
  | 'writing'
  | 'speaking'
  | 'model_learn'
  | 'memory_game'
  | 'sound_phonics';

export interface VocabItem {
  id: string;
  unitId: string;
  cefr: CEFRLevel;
  term: string;
  translationTr: string;
  phonetic: string;
  partOfSpeech: string;
  exampleEn: string;
  exampleTr: string;
  icon: string; // clean icon key or glyph used tastefully
  difficulty: 1 | 2 | 3 | 4 | 5;
}

export interface GrammarTopic {
  id: string;
  titleEn: string;
  titleTr: string;
  summaryEn: string;
  summaryTr: string;
  examples: Array<{ en: string; tr: string; note?: string }>;
}

export interface MatchPair {
  left: string;
  right: string;
}

export interface ExerciseItem {
  id: string;
  type: ExerciseType;
  promptEn: string;
  promptTr: string;
  displayText?: string;
  audioText?: string;
  readingPassage?: string;
  emojiHint?: string;
  options?: string[];
  pairs?: MatchPair[];
  memoryPairs?: MatchPair[];
  phonicsHint?: string | { letter: string; soundLabel: string };
  hidePromptDisplay?: boolean;
  wordsToOrder?: string[];
  answerKey: string;
  explanationEn: string;
  explanationTr: string;
  assessmentCriteria?: string;
  difficulty: 1 | 2 | 3;
}

export interface LessonItem {
  id: string;
  unitId: string;
  lessonNumber: number;
  titleEn: string;
  titleTr: string;
  lessonType: 'vocabulary' | 'grammar' | 'listening' | 'reading' | 'writing' | 'speaking' | 'mixed';
  objectiveEn: string;
  objectiveTr: string;
  xpReward: number;
  estimatedMinutes: number;
  introSummaryEn: string;
  introSummaryTr: string;
  exercises: ExerciseItem[];
}

export interface CurriculumUnit {
  id: string;
  cefr: CEFRLevel;
  unitNumber: number;
  titleEn: string;
  titleTr: string;
  objectiveEn: string;
  objectiveTr: string;
  status: 'published' | 'preview' | 'planned';
  grammar: GrammarTopic;
  vocabIds: string[];
  lessons: LessonItem[];
}

export interface ReviewCardState {
  vocabId: string;
  intervalDays: 0 | 1 | 3 | 7 | 14 | 30;
  easeFactor: number;
  exposures: number;
  correctCount: number;
  incorrectCount: number;
  avgResponseMs: number;
  retentionScore: number; // 0-100
  lastReviewedAt: string | null;
  nextReviewAt: string;
}

export interface LessonProgressRecord {
  lessonId: string;
  status: 'not_started' | 'in_progress' | 'completed';
  bestScore: number;
  attempts: number;
  completedAt: string | null;
}

export interface SpeakingMessage {
  id: string;
  role: 'user' | 'teacher';
  text: string;
  turkishTranslation?: string;
  grammarCorrection?: string;
  betterExpression?: string;
  vocabularySuggestions?: string[];
  encouragement?: string;
  timestamp: string;
}

export interface SpeakingSessionRecord {
  id: string;
  teacherId: TeacherId;
  mode: 'adventure' | 'conversation';
  scenarioId?: string;
  scenarioTitle?: string;
  messages: SpeakingMessage[];
  summary?: {
    summary: string;
    summaryTurkish: string;
    grammarPoints: string[];
    keyVocabulary: string[];
    recommendedNextStep: string;
  };
  createdAt: string;
}

export type PronunciationAnalysisMethod =
  | 'word_match_transcript'
  | 'acoustic_provider'
  | 'ai_text_rubric';

export interface PronunciationRecord {
  id: string;
  targetText: string;
  recognizedText: string;
  clarityScore: number;
  method: PronunciationAnalysisMethod;
  acousticAvailable: boolean;
  phonemeScore?: number;
  fluencyScore?: number;
  stressScore?: number;
  wpm?: number;
  feedbackEn: string;
  feedbackTr: string;
  createdAt: string;
}

export interface LeagueStandingRow {
  userId: string;
  displayName: string;
  cefrLevel: CEFRLevel | string;
  weeklyXp: number;
  totalXp: number;
  streak: number;
  rank: number;
  leagueTier?: 'bronze' | 'silver' | 'gold' | 'diamond';
  isCurrentUser: boolean;
}

export interface ClassroomSummary {
  id: string;
  schoolName: string;
  className: string;
  joinCode: string;
  cefrLevel: CEFRLevel;
  memberRole: 'student' | 'teacher';
  studentCount?: number;
  assignments: Array<{
    id: string;
    title: string;
    unitSlug: string | null;
    targetXp: number;
    dueDate: string | null;
  }>;
}

export interface BillingStatusInfo {
  tier: 'free' | 'plus' | 'pro';
  status: 'active' | 'trialing' | 'past_due' | 'cancelled';
  provider?: string;
  stripeConfigured: boolean;
  region?: 'TR' | 'GLOBAL';
  providers?: {
    stripe: boolean;
    google_play: boolean;
    iyzico: boolean;
    paytr: boolean;
  };
  billingInterval?: 'monthly' | 'yearly' | null;
  currency?: 'TRY' | 'EUR' | 'USD';
  autoRenew?: boolean;
  lastVerifiedAt?: string | null;
  trialEndsAt: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd?: boolean;
  trialEligible?: boolean;
}

export interface ParentalControlsState {
  parentEmail: string;
  consentVerified: boolean;
  dailyScreenLimitMinutes: number;
  hidePublicLeaderboards: boolean;
  disableExternalMessaging: boolean;
  audioStorageOptIn: boolean;
}

export type UserRole = 'learner' | 'parent' | 'content_editor' | 'admin';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  ageGroup: AgeGroup;
  uiLang: UILanguage;
  goal: LearningGoal;
  dailyGoalXp: number;
  currentLevel: CEFRLevel;
  preferredTeacher: TeacherId;
  supportTurkish: boolean;
  onboardingCompleted: boolean;
  createdAt: string;
}

export interface DailyActivity {
  date: string; // YYYY-MM-DD
  xp: number;
  lessonsCompleted: number;
  wordsReviewed: number;
  speakingTurns: number;
}

export type OgoOutfitType =
  | 'default'
  | 'explorer'
  | 'scientist'
  | 'athlete'
  | 'astronaut'
  | 'chef'
  | 'artist'
  | 'pirate'
  | 'wizard'
  | 'superhero';

export interface OgoShopState {
  unlockedOutfits: string[];
  unlockedRooms: string[];
  unlockedAccessories: string[];
  equippedOutfit: OgoOutfitType;
  equippedRoom: string;
  equippedAccessory: string;
  spentXp: number;
}

export interface FamilyProfileMeta {
  id: string;
  name: string;
  ageGroup: AgeGroup;
  preferredTeacher: TeacherId;
  accentColor: string;
  createdAt: string;
}

export interface LearnerState {
  profile: UserProfile;
  totalXp: number;
  hearts: number;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  todayXp: number;
  dailyHistory: DailyActivity[];
  lessonProgress: Record<string, LessonProgressRecord>;
  reviewSchedule: Record<string, ReviewCardState>;
  speakingSessions: SpeakingSessionRecord[];
  pronunciationHistory: PronunciationRecord[];
  earnedAchievements: string[];
  completedMissionDates: Record<string, string[]>; // date -> missionIds
  subscriptionTier: 'free' | 'plus' | 'pro';
  parentalControls: ParentalControlsState;
  placementScore: number | null;
  weakAreas: string[];
  savedWords: string[];
  publishedOverrides: Record<string, boolean>; // for admin content architecture demo
  ogoShop: OgoShopState;
  completedStoryIds: string[];
  offlineUnitIds: string[];
  completedGuidedMissionIds: string[];
}

export interface AdventureScenario {
  id: string;
  titleEn: string;
  titleTr: string;
  level: CEFRLevel;
  teacherId: TeacherId;
  goalEn: string;
  goalTr: string;
  openingLineEn: string;
  openingLineTr: string;
  suggestedPrompts: string[];
}

export interface GuidedMissionStep {
  id: string;
  promptEn: string;
  promptTr: string;
  hintWords: string[];
  acceptedKeywords: string[];
  sampleReplyEn: string;
  teacherSuccessEn: string;
  teacherSuccessTr: string;
}

export interface GuidedAdventureMission {
  id: string;
  titleEn: string;
  titleTr: string;
  level: CEFRLevel;
  teacherId: TeacherId;
  unitIds: string[];
  xpReward: number;
  goalEn: string;
  goalTr: string;
  introEn: string;
  introTr: string;
  steps: GuidedMissionStep[];
}
