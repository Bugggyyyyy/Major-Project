/**
 * API Service for FinQuest
 * Handles all communication with the backend
 */

import { projectId, publicAnonKey } from '../utils/supabase/info';

const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-87b13bb2`;

interface PlayerProfile {
  name: string;
  level: number;
  xp: number;
  maxXP: number;
  balance: number;
  income: number;
  debt: number;
  savings: number;
  savingsGoal: number;
  badges: string[];
  currentStage: string;
  totalQuizzes: number;
  correctAnswers: number;
  updatedAt?: string;
}

interface PlayerContext {
  balance: number;
  income: number;
  debt: number;
  savings: number;
  level: number;
  currentStage: string;
}

interface QuizOption {
  text: string;
  isCorrect: boolean;
  explanation: string;
  financialImpact: {
    balanceChange?: number;
    incomeChange?: number;
    debtChange?: number;
    savingsChange?: number;
  };
  reasoning: string;
}

interface QuizQuestion {
  id: string;
  title: string;
  scenario: string;
  category: string;
  difficulty: string;
  options: QuizOption[];
  learningPoint: string;
}

interface QuizResult {
  quizId: string;
  questionId: string;
  selectedOption: number;
  isCorrect: boolean;
  xpEarned: number;
  timestamp: string;
}

interface LifeOption {
  text: string;
  isRecommended: boolean;
  pros: string[];
  cons: string[];
  financialImpact: {
    balanceChange?: number;
    incomeChange?: number;
    debtChange?: number;
    savingsChange?: number;
  };
  roadmap: string[];
}

interface LifeScenario {
  id: string;
  userQuestion: string;
  title: string;
  analysis: string;
  options: LifeOption[];
  recommendation: string;
}

/**
 * Fetch with error handling
 */
async function fetchAPI(endpoint: string, options: RequestInit = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${publicAnonKey}`,
        ...options.headers,
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`API Error (${endpoint}):`, error);
    throw error;
  }
}

/**
 * Get user profile from backend
 */
export async function getUserProfile(userId: string): Promise<PlayerProfile | null> {
  try {
    const data = await fetchAPI(`/profile/${userId}`);
    return data.profile;
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return null;
  }
}

/**
 * Save user profile to backend
 */
export async function saveUserProfile(userId: string, profile: PlayerProfile): Promise<boolean> {
  try {
    await fetchAPI('/profile', {
      method: 'POST',
      body: JSON.stringify({ userId, profile }),
    });
    return true;
  } catch (error) {
    console.error('Error saving user profile:', error);
    return false;
  }
}

/**
 * Generate a quiz question
 */
export async function generateQuizQuestion(playerContext: PlayerContext): Promise<QuizQuestion | null> {
  try {
    const data = await fetchAPI('/quiz/generate', {
      method: 'POST',
      body: JSON.stringify({ playerContext }),
    });
    return data.question;
  } catch (error) {
    console.error('Error generating quiz question:', error);
    return null;
  }
}

/**
 * Save quiz result
 */
export async function saveQuizResult(
  userId: string,
  quizId: string,
  questionId: string,
  selectedOption: number,
  isCorrect: boolean,
  xpEarned: number
): Promise<boolean> {
  try {
    await fetchAPI('/quiz/result', {
      method: 'POST',
      body: JSON.stringify({
        userId,
        quizId,
        questionId,
        selectedOption,
        isCorrect,
        xpEarned,
      }),
    });
    return true;
  } catch (error) {
    console.error('Error saving quiz result:', error);
    return false;
  }
}

/**
 * Get quiz history
 */
export async function getQuizHistory(userId: string): Promise<QuizResult[]> {
  try {
    const data = await fetchAPI(`/quiz/history/${userId}`);
    return data.history || [];
  } catch (error) {
    console.error('Error fetching quiz history:', error);
    return [];
  }
}

/**
 * Calculate XP required for a level (max level 20)
 */
export function calculateMaxXP(level: number): number {
  if (level >= 20) return 0; // Max level reached
  
  // Progressive XP curve: starts at 100, increases by 100 each level
  return 100 + (level * 100);
}

/**
 * Calculate level from total XP
 */
export function calculateLevel(totalXP: number): { level: number; currentXP: number; maxXP: number } {
  let level = 1;
  let xpForNextLevel = 100;
  let totalXPNeeded = 0;
  
  while (level < 20 && totalXP >= totalXPNeeded + xpForNextLevel) {
    totalXPNeeded += xpForNextLevel;
    level++;
    xpForNextLevel = 100 + (level * 100);
  }
  
  const currentXP = totalXP - totalXPNeeded;
  const maxXP = level < 20 ? xpForNextLevel : 0;
  
  return { level, currentXP, maxXP };
}

/**
 * Analyze a life question and generate personalized options
 */
export async function analyzeLifeQuestion(
  userQuestion: string,
  playerContext: PlayerContext
): Promise<LifeScenario | null> {
  try {
    const data = await fetchAPI('/life/analyze', {
      method: 'POST',
      body: JSON.stringify({ userQuestion, playerContext }),
    });
    return data.scenario;
  } catch (error) {
    console.error('Error analyzing life question:', error);
    return null;
  }
}