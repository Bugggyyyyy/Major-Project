'use client';

import { QuizScreen } from './QuizScreen';

interface PlayerData {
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
}

interface EventScreenProps {
  playerData: PlayerData;
  userId: string;
  onAddXP: (amount: number) => void;
  onUpdatePlayer: (updates: Partial<PlayerData>) => void;
}

export function EventScreen({ playerData, userId, onAddXP, onUpdatePlayer }: EventScreenProps) {
  return <QuizScreen playerData={playerData} userId={userId} onAddXP={onAddXP} onUpdatePlayer={onUpdatePlayer} />;
}
