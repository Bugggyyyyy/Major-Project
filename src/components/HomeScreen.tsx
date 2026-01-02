'use client';

import { Wallet, PiggyBank, CreditCard, TrendingUp, Target, Gift, BarChart3, Calendar, Award } from 'lucide-react';
import { Card } from './ui/card';
import { Progress } from './ui/progress';
import { Button } from './ui/button';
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

interface HomeScreenProps {
  playerData: PlayerData;
  onAddXP: (amount: number) => void;
}

export function HomeScreen({ playerData, onAddXP }: HomeScreenProps) {
  const savingsProgress = (playerData.savings / playerData.savingsGoal) * 100;
  const netWorth = playerData.balance + playerData.savings - playerData.debt;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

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

  // Mobile layout (unchanged)
  const mobileLayout = (
    <div className="p-4 space-y-4">
      {/* Profile Section */}
      <Card className="p-4 bg-gradient-to-br from-finquest-blue-50 to-finquest-green-50 border-finquest-blue-200">
        <div className="flex items-center gap-3 mb-4">
          <Avatar className="w-16 h-16 border-2 border-finquest-blue-300">
            <AvatarFallback className="bg-finquest-blue-500 text-white text-xl">
              {playerData.name.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div>
            <h2 className="text-xl text-finquest-blue-800">Welcome back, {playerData.name}!</h2>
            <p className="text-finquest-blue-600">Level {playerData.level} Financial Explorer</p>
          </div>
        </div>

        {/* Net Worth */}
        <div className="text-center p-3 bg-white/50 rounded-lg border border-finquest-blue-200">
          <p className="text-sm text-finquest-blue-600 mb-1">Net Worth</p>
          <p className="text-2xl font-bold text-finquest-blue-800">{formatCurrency(netWorth)}</p>
        </div>
      </Card>

      {/* Financial Overview */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="p-3 bg-finquest-card border-finquest-green-200">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-1.5 bg-finquest-green-100 rounded-lg">
              <Wallet className="w-4 h-4 text-finquest-green-600" />
            </div>
            <span className="text-sm text-finquest-green-700">Balance</span>
          </div>
          <p className="font-bold text-finquest-green-800">{formatCurrency(playerData.balance)}</p>
        </Card>

        <Card className="p-3 bg-finquest-card border-finquest-blue-200">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-1.5 bg-finquest-blue-100 rounded-lg">
              <TrendingUp className="w-4 h-4 text-finquest-blue-600" />
            </div>
            <span className="text-sm text-finquest-blue-700">Income</span>
          </div>
          <p className="font-bold text-finquest-blue-800">{formatCurrency(playerData.income)}</p>
        </Card>

        <Card className="p-3 bg-finquest-card border-red-200">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-1.5 bg-red-100 rounded-lg">
              <CreditCard className="w-4 h-4 text-red-600" />
            </div>
            <span className="text-sm text-red-700">Debt</span>
          </div>
          <p className="font-bold text-red-800">{formatCurrency(playerData.debt)}</p>
        </Card>

        <Card className="p-3 bg-finquest-card border-finquest-gold-200">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-1.5 bg-finquest-gold-100 rounded-lg">
              <PiggyBank className="w-4 h-4 text-finquest-gold-600" />
            </div>
            <span className="text-sm text-finquest-gold-700">Savings</span>
          </div>
          <p className="font-bold text-finquest-gold-800">{formatCurrency(playerData.savings)}</p>
        </Card>
      </div>

      {/* Savings Goal */}
      <Card className="p-4 bg-finquest-card border-finquest-green-200">
        <div className="flex items-center gap-2 mb-3">
          <Target className="w-5 h-5 text-finquest-green-600" />
          <h3 className="font-medium text-finquest-green-800">Savings Goal Progress</h3>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-finquest-green-700">{formatCurrency(playerData.savings)}</span>
            <span className="text-finquest-green-700">{formatCurrency(playerData.savingsGoal)}</span>
          </div>
          <Progress value={savingsProgress} className="h-3 bg-finquest-green-100" />
          <p className="text-xs text-center text-finquest-green-600">
            {Math.round(savingsProgress)}% complete
          </p>
        </div>
      </Card>

      {/* Achievements */}
      <Card className="p-4 bg-finquest-card border-finquest-gold-200">
        <div className="flex items-center gap-2 mb-3">
          <Gift className="w-5 h-5 text-finquest-gold-600" />
          <h3 className="font-medium text-finquest-gold-800">Recent Achievements</h3>
        </div>
        <div className="flex gap-2 flex-wrap">
          {playerData.badges.map((badge, index) => (
            <div 
              key={index}
              className="flex items-center gap-1 px-2 py-1 bg-finquest-gold-50 border border-finquest-gold-200 rounded-full"
            >
              <span className="text-sm">{getBadgeIcon(badge)}</span>
              <span className="text-xs text-finquest-gold-700">{getBadgeName(badge)}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Daily Action */}
      <Card className="p-4 bg-gradient-to-r from-finquest-blue-50 to-finquest-green-50 border-finquest-blue-200">
        <h3 className="font-medium text-finquest-blue-800 mb-2">Daily Financial Tip</h3>
        <p className="text-sm text-finquest-blue-700 mb-3">
          Track your spending for a week to identify areas where you can save money!
        </p>
        <Button 
          onClick={() => onAddXP(10)}
          className="w-full bg-finquest-blue-600 hover:bg-finquest-blue-700 text-white"
        >
          Mark as Read (+10 XP)
        </Button>
      </Card>
    </div>
  );

  // Desktop layout with enhanced grid
  const desktopLayout = (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-finquest-blue-50 to-finquest-green-50 rounded-xl p-6 border border-finquest-blue-200">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-finquest-blue-800 mb-2">
              Welcome back, {playerData.name}! 👋
            </h2>
            <p className="text-finquest-blue-600">Ready to continue your financial journey?</p>
          </div>
          <div className="text-center p-4 bg-white/60 rounded-lg border border-finquest-blue-200">
            <p className="text-sm text-finquest-blue-600 mb-1">Net Worth</p>
            <p className="text-3xl font-bold text-finquest-blue-800">{formatCurrency(netWorth)}</p>
          </div>
        </div>
      </div>

      {/* Financial Overview Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <Card className="p-6 bg-finquest-card border-finquest-green-200">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-finquest-green-100 rounded-lg">
              <Wallet className="w-6 h-6 text-finquest-green-600" />
            </div>
            <div className="text-xs text-finquest-green-600 bg-finquest-green-50 px-2 py-1 rounded">
              Available
            </div>
          </div>
          <div>
            <p className="text-sm text-finquest-green-700 mb-1">Current Balance</p>
            <p className="text-2xl font-bold text-finquest-green-800">{formatCurrency(playerData.balance)}</p>
          </div>
        </Card>

        <Card className="p-6 bg-finquest-card border-finquest-blue-200">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-finquest-blue-100 rounded-lg">
              <TrendingUp className="w-6 h-6 text-finquest-blue-600" />
            </div>
            <div className="text-xs text-finquest-blue-600 bg-finquest-blue-50 px-2 py-1 rounded">
              Annual
            </div>
          </div>
          <div>
            <p className="text-sm text-finquest-blue-700 mb-1">Income</p>
            <p className="text-2xl font-bold text-finquest-blue-800">{formatCurrency(playerData.income)}</p>
          </div>
        </Card>

        <Card className="p-6 bg-finquest-card border-red-200">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-red-100 rounded-lg">
              <CreditCard className="w-6 h-6 text-red-600" />
            </div>
            <div className="text-xs text-red-600 bg-red-50 px-2 py-1 rounded">
              Outstanding
            </div>
          </div>
          <div>
            <p className="text-sm text-red-700 mb-1">Total Debt</p>
            <p className="text-2xl font-bold text-red-800">{formatCurrency(playerData.debt)}</p>
          </div>
        </Card>

        <Card className="p-6 bg-finquest-card border-finquest-gold-200">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-finquest-gold-100 rounded-lg">
              <PiggyBank className="w-6 h-6 text-finquest-gold-600" />
            </div>
            <div className="text-xs text-finquest-gold-600 bg-finquest-gold-50 px-2 py-1 rounded">
              Growing
            </div>
          </div>
          <div>
            <p className="text-sm text-finquest-gold-700 mb-1">Savings</p>
            <p className="text-2xl font-bold text-finquest-gold-800">{formatCurrency(playerData.savings)}</p>
          </div>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Savings Goal Progress */}
        <Card className="lg:col-span-2 p-6 bg-finquest-card border-finquest-green-200">
          <div className="flex items-center gap-3 mb-6">
            <Target className="w-6 h-6 text-finquest-green-600" />
            <h3 className="text-xl font-bold text-finquest-green-800">Savings Goal Progress</h3>
          </div>
          
          <div className="space-y-4">
            <div className="flex justify-between items-end">
              <div>
                <p className="text-3xl font-bold text-finquest-green-800">{formatCurrency(playerData.savings)}</p>
                <p className="text-finquest-green-600">Current Savings</p>
              </div>
              <div className="text-right">
                <p className="text-xl font-bold text-finquest-green-700">{formatCurrency(playerData.savingsGoal)}</p>
                <p className="text-finquest-green-600">Goal</p>
              </div>
            </div>
            
            <div className="space-y-2">
              <Progress value={savingsProgress} className="h-4 bg-finquest-green-100" />
              <div className="flex justify-between text-sm">
                <span className="text-finquest-green-700">{Math.round(savingsProgress)}% complete</span>
                <span className="text-finquest-green-700">
                  {formatCurrency(playerData.savingsGoal - playerData.savings)} remaining
                </span>
              </div>
            </div>
          </div>
        </Card>

        {/* Achievements */}
        <Card className="p-6 bg-finquest-card border-finquest-gold-200">
          <div className="flex items-center gap-3 mb-6">
            <Award className="w-6 h-6 text-finquest-gold-600" />
            <h3 className="text-xl font-bold text-finquest-gold-800">Achievements</h3>
          </div>
          
          <div className="space-y-3">
            {playerData.badges.map((badge, index) => (
              <div 
                key={index}
                className="flex items-center gap-3 p-3 bg-finquest-gold-50 border border-finquest-gold-200 rounded-lg"
              >
                <span className="text-xl">{getBadgeIcon(badge)}</span>
                <div>
                  <p className="font-medium text-finquest-gold-800">{getBadgeName(badge)}</p>
                  <p className="text-xs text-finquest-gold-600">Recently earned</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Daily Action */}
        <Card className="lg:col-span-2 p-6 bg-gradient-to-r from-finquest-blue-50 to-finquest-green-50 border-finquest-blue-200">
          <div className="flex items-center gap-3 mb-4">
            <Calendar className="w-6 h-6 text-finquest-blue-600" />
            <h3 className="text-xl font-bold text-finquest-blue-800">Daily Financial Tip</h3>
          </div>
          
          <p className="text-finquest-blue-700 mb-4">
            Track your spending for a week to identify areas where you can save money! Understanding your spending patterns is the first step toward better financial control.
          </p>
          
          <Button 
            onClick={() => onAddXP(10)}
            className="bg-finquest-blue-600 hover:bg-finquest-blue-700 text-white px-6"
          >
            Mark as Complete (+10 XP)
          </Button>
        </Card>

        {/* Quick Stats */}
        <Card className="p-6 bg-finquest-card border-finquest-blue-200">
          <div className="flex items-center gap-3 mb-6">
            <BarChart3 className="w-6 h-6 text-finquest-blue-600" />
            <h3 className="text-xl font-bold text-finquest-blue-800">Quick Stats</h3>
          </div>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-finquest-blue-600">Debt-to-Income</span>
              <span className="font-bold text-finquest-blue-800">
                {Math.round((playerData.debt / playerData.income) * 100)}%
              </span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-finquest-green-600">Savings Rate</span>
              <span className="font-bold text-finquest-green-800">
                {Math.round((playerData.savings / (playerData.savings + playerData.balance)) * 100)}%
              </span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-finquest-gold-600">Total Badges</span>
              <span className="font-bold text-finquest-gold-800">{playerData.badges.length}</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );

  return (
    <>
      <div className="lg:hidden">
        {mobileLayout}
      </div>
      <div className="hidden lg:block">
        {desktopLayout}
      </div>
    </>
  );
}