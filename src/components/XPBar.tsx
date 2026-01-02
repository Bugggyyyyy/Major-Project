'use client';

import { Star, Trophy } from 'lucide-react';
import { Progress } from './ui/progress';

interface XPBarProps {
  level: number;
  currentXP: number;
  maxXP: number;
  showLevelUp: boolean;
}

export function XPBar({ level, currentXP, maxXP, showLevelUp }: XPBarProps) {
  const MAX_LEVEL = 20;
  const xpPercentage = maxXP > 0 ? (currentXP / maxXP) * 100 : 100;
  const isMaxLevel = level >= MAX_LEVEL;

  return (
    <div className="p-4 bg-gradient-to-r from-finquest-blue-50 to-finquest-green-50">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className={`flex items-center gap-1 px-2 py-1 rounded-full ${
            isMaxLevel 
              ? 'bg-finquest-gold-200 border-2 border-finquest-gold-400' 
              : 'bg-finquest-gold-100 border border-finquest-gold-300'
          } ${showLevelUp ? 'level-up-animation' : ''}`}>
            <Star className="w-4 h-4 text-finquest-gold-600" fill="currentColor" />
            <span className="text-finquest-gold-700 font-medium">
              Level {level}{isMaxLevel && ' (MAX)'}
            </span>
          </div>
          {showLevelUp && (
            <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-finquest-gold-200 text-finquest-gold-800 level-up-animation">
              <Trophy className="w-4 h-4" />
              <span className="text-sm font-medium">
                {isMaxLevel ? 'Max Level!' : 'Level Up!'}
              </span>
            </div>
          )}
        </div>
        <div className="text-sm text-finquest-blue-600 font-medium">
          {isMaxLevel ? (
            <span className="text-finquest-gold-600 font-bold">Master Level Reached!</span>
          ) : (
            `${currentXP} / ${maxXP} XP`
          )}
        </div>
      </div>
      
      <div className="relative">
        <Progress 
          value={xpPercentage} 
          className="h-3 bg-finquest-blue-100"
        />
        <div 
          className={`absolute top-0 left-0 h-3 rounded-full transition-all duration-500 ${
            isMaxLevel 
              ? 'bg-gradient-to-r from-finquest-gold-500 to-finquest-gold-600' 
              : 'bg-gradient-to-r from-finquest-gold-400 to-finquest-gold-500'
          }`}
          style={{ width: `${xpPercentage}%` }}
        />
      </div>
    </div>
  );
}