'use client';

import { Home, Calendar, Trophy, Wallet, PiggyBank, CreditCard, TrendingUp, Star, Gift, MessageCircle } from 'lucide-react';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback } from './ui/avatar';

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

interface DesktopSidebarProps {
  currentScreen: 'home' | 'event' | 'progress' | 'life';
  onScreenChange: (screen: 'home' | 'event' | 'progress' | 'life') => void;
  playerData: PlayerData;
}

export function DesktopSidebar({ currentScreen, onScreenChange, playerData }: DesktopSidebarProps) {
  const navItems = [
    {
      id: 'home' as const,
      label: 'Dashboard',
      icon: Home,
      description: 'Overview and daily actions'
    },
    {
      id: 'event' as const,
      label: 'Quiz Challenge',
      icon: Calendar,
      description: 'Test your financial knowledge'
    },
    {
      id: 'life' as const,
      label: 'From Your Life',
      icon: MessageCircle,
      description: 'Ask real-life questions'
    },
    {
      id: 'progress' as const,
      label: 'Progress',
      icon: Trophy,
      description: 'Track your journey'
    }
  ];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const netWorth = playerData.balance + playerData.savings - playerData.debt;

  return (
    <div className="w-80 bg-finquest-card border-r border-finquest-blue-200 flex flex-col">
      {/* Player Profile */}
      <div className="p-6 border-b border-finquest-blue-200">
        <div className="flex items-center gap-3 mb-4">
          <Avatar className="w-12 h-12 border-2 border-finquest-blue-300">
            <AvatarFallback className="bg-finquest-blue-500 text-white">
              {playerData.name.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div>
            <h3 className="font-bold text-finquest-blue-800">{playerData.name}</h3>
            <div className="flex items-center gap-1">
              <Star className="w-3 h-3 text-finquest-gold-600" fill="currentColor" />
              <span className="text-sm text-finquest-blue-600">Level {playerData.level}</span>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm text-finquest-blue-600">Net Worth</span>
            <span className="font-bold text-finquest-blue-800">{formatCurrency(netWorth)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-finquest-green-600">Savings</span>
            <span className="font-medium text-finquest-green-700">{formatCurrency(playerData.savings)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-red-600">Debt</span>
            <span className="font-medium text-red-700">{formatCurrency(playerData.debt)}</span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="p-4 border-b border-finquest-blue-200">
        <h4 className="text-sm font-medium text-finquest-blue-700 mb-3">Navigation</h4>
        <div className="space-y-1">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = currentScreen === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => onScreenChange(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-left ${
                  isActive 
                    ? 'bg-finquest-blue-100 text-finquest-blue-700 border border-finquest-blue-200' 
                    : 'text-gray-600 hover:text-finquest-blue-700 hover:bg-finquest-blue-50'
                }`}
              >
                <Icon className="w-4 h-4" />
                <div>
                  <div className="font-medium">{item.label}</div>
                  <div className="text-xs opacity-75">{item.description}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Financial Overview */}
      <div className="p-4 border-b border-finquest-blue-200">
        <h4 className="text-sm font-medium text-finquest-blue-700 mb-3">Quick Overview</h4>
        <div className="grid grid-cols-2 gap-2">
          <div className="p-2 bg-finquest-green-50 rounded-lg border border-finquest-green-200">
            <div className="flex items-center gap-1 mb-1">
              <Wallet className="w-3 h-3 text-finquest-green-600" />
              <span className="text-xs text-finquest-green-700">Balance</span>
            </div>
            <p className="text-sm font-bold text-finquest-green-800">{formatCurrency(playerData.balance)}</p>
          </div>
          
          <div className="p-2 bg-finquest-blue-50 rounded-lg border border-finquest-blue-200">
            <div className="flex items-center gap-1 mb-1">
              <TrendingUp className="w-3 h-3 text-finquest-blue-600" />
              <span className="text-xs text-finquest-blue-700">Income</span>
            </div>
            <p className="text-sm font-bold text-finquest-blue-800">{formatCurrency(playerData.income)}</p>
          </div>
          
          <div className="p-2 bg-red-50 rounded-lg border border-red-200">
            <div className="flex items-center gap-1 mb-1">
              <CreditCard className="w-3 h-3 text-red-600" />
              <span className="text-xs text-red-700">Debt</span>
            </div>
            <p className="text-sm font-bold text-red-800">{formatCurrency(playerData.debt)}</p>
          </div>
          
          <div className="p-2 bg-finquest-gold-50 rounded-lg border border-finquest-gold-200">
            <div className="flex items-center gap-1 mb-1">
              <PiggyBank className="w-3 h-3 text-finquest-gold-600" />
              <span className="text-xs text-finquest-gold-700">Savings</span>
            </div>
            <p className="text-sm font-bold text-finquest-gold-800">{formatCurrency(playerData.savings)}</p>
          </div>
        </div>
      </div>

      {/* Recent Achievements */}
      <div className="p-4 flex-1">
        <h4 className="text-sm font-medium text-finquest-blue-700 mb-3 flex items-center gap-1">
          <Gift className="w-4 h-4 text-finquest-gold-600" />
          Recent Achievements
        </h4>
        <div className="space-y-2">
          {playerData.badges.slice(0, 3).map((badge, index) => {
            const getBadgeIcon = (badge: string) => {
              switch (badge) {
                case 'first-job': return '💼';
                case 'saver': return '🏦';
                case 'investor': return '📈';
                default: return '🏆';
              }
            };

            const getBadgeName = (badge: string) => {
              switch (badge) {
                case 'first-job': return 'First Job';
                case 'saver': return 'Super Saver';
                case 'investor': return 'Smart Investor';
                default: return 'Achievement';
              }
            };

            return (
              <div 
                key={index}
                className="flex items-center gap-2 p-2 bg-finquest-gold-50 border border-finquest-gold-200 rounded-lg"
              >
                <span className="text-sm">{getBadgeIcon(badge)}</span>
                <span className="text-xs text-finquest-gold-700 font-medium">{getBadgeName(badge)}</span>
              </div>
            );
          })}
          {playerData.badges.length > 3 && (
            <p className="text-xs text-center text-finquest-blue-600 mt-2">
              +{playerData.badges.length - 3} more achievements
            </p>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-finquest-blue-200">
        <div className="text-center">
          <Badge className="bg-finquest-gold-100 text-finquest-gold-700">
            Financial Explorer
          </Badge>
        </div>
      </div>
    </div>
  );
}