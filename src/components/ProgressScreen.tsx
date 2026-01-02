'use client';

import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { 
  GraduationCap, 
  Briefcase, 
  Heart, 
  Home, 
  Baby, 
  Plane,
  PiggyBank,
  Crown,
  Lock,
  CheckCircle,
  TrendingUp,
  Star,
  Award
} from 'lucide-react';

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

interface ProgressScreenProps {
  playerData: PlayerData;
}

interface LifeStage {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  unlockLevel: number;
  milestones: string[];
  rewards: string[];
}

const lifeStages: LifeStage[] = [
  {
    id: 'student',
    title: 'Student Life',
    description: 'Learning the basics of money management while studying',
    icon: <GraduationCap className="w-6 h-6" />,
    unlockLevel: 1,
    milestones: [
      'Open your first bank account',
      'Create a simple budget',
      'Learn about compound interest',
      'Avoid unnecessary debt'
    ],
    rewards: ['Financial Literacy Badge', 'Student Saver Badge']
  },
  {
    id: 'first-job',
    title: 'First Job',
    description: 'Starting your career and earning your first regular income',
    icon: <Briefcase className="w-6 h-6" />,
    unlockLevel: 3,
    milestones: [
      'Land your first job',
      'Set up emergency fund',
      'Start retirement contributions',
      'Build credit responsibly'
    ],
    rewards: ['Career Starter Badge', 'Emergency Fund Badge']
  },
  {
    id: 'family',
    title: 'Family Life',
    description: 'Managing finances for a growing family',
    icon: <Heart className="w-6 h-6" />,
    unlockLevel: 7,
    milestones: [
      'Buy your first home',
      'Start college savings',
      'Increase life insurance',
      'Plan for major expenses'
    ],
    rewards: ['Homeowner Badge', 'Family Planner Badge']
  },
  {
    id: 'wealth-building',
    title: 'Wealth Building',
    description: 'Growing your assets and investments',
    icon: <TrendingUp className="w-6 h-6" />,
    unlockLevel: 12,
    milestones: [
      'Diversify investments',
      'Maximize retirement contributions',
      'Pay off mortgage',
      'Build multiple income streams'
    ],
    rewards: ['Investor Badge', 'Wealth Builder Badge']
  },
  {
    id: 'retirement',
    title: 'Retirement',
    description: 'Enjoying the fruits of your financial planning',
    icon: <Crown className="w-6 h-6" />,
    unlockLevel: 17,
    milestones: [
      'Achieve financial independence',
      'Create retirement income plan',
      'Estate planning',
      'Enjoy your golden years'
    ],
    rewards: ['Financial Independence Badge', 'Retirement Master Badge']
  }
];

export function ProgressScreen({ playerData }: ProgressScreenProps) {
  const isStageUnlocked = (stage: LifeStage) => {
    return playerData.level >= stage.unlockLevel;
  };

  const isCurrentStage = (stage: LifeStage) => {
    return stage.id === playerData.currentStage;
  };

  const isStageCompleted = (stage: LifeStage) => {
    const currentIndex = lifeStages.findIndex(s => s.id === playerData.currentStage);
    const stageIndex = lifeStages.findIndex(s => s.id === stage.id);
    return stageIndex < currentIndex;
  };

  const getStageCardStyle = (stage: LifeStage) => {
    if (isStageCompleted(stage)) {
      return 'bg-finquest-green-50 border-finquest-green-300';
    }
    if (isCurrentStage(stage)) {
      return 'bg-finquest-blue-50 border-finquest-blue-300';
    }
    if (isStageUnlocked(stage)) {
      return 'bg-finquest-card border-finquest-blue-200';
    }
    return 'bg-gray-50 border-gray-200 opacity-60';
  };

  const getStageIcon = (stage: LifeStage) => {
    if (isStageCompleted(stage)) {
      return <CheckCircle className="w-6 h-6 text-finquest-green-600" />;
    }
    if (!isStageUnlocked(stage)) {
      return <Lock className="w-6 h-6 text-gray-400" />;
    }
    return stage.icon;
  };

  const getStageIconBg = (stage: LifeStage) => {
    if (isStageCompleted(stage)) {
      return 'bg-finquest-green-100';
    }
    if (isCurrentStage(stage)) {
      return 'bg-finquest-blue-100';
    }
    if (isStageUnlocked(stage)) {
      return 'bg-finquest-blue-100';
    }
    return 'bg-gray-100';
  };

  // Mobile layout (original)
  const mobileLayout = (
    <div className="p-4 space-y-6">
      {/* Header */}
      <Card className="p-4 bg-gradient-to-r from-finquest-blue-50 to-finquest-green-50 border-finquest-blue-200">
        <h1 className="text-xl font-bold text-finquest-blue-800 mb-2">Your Financial Journey</h1>
        <p className="text-finquest-blue-600">Track your progress through life's financial milestones</p>
        <div className="mt-3 flex items-center gap-2">
          <Badge className="bg-finquest-gold-100 text-finquest-gold-700">
            Level {playerData.level}
          </Badge>
          <Badge className="bg-finquest-blue-100 text-finquest-blue-700">
            {lifeStages.find(s => s.id === playerData.currentStage)?.title || 'Unknown Stage'}
          </Badge>
        </div>
      </Card>

      {/* Life Stages Timeline */}
      <div className="space-y-4">
        {lifeStages.map((stage, index) => (
          <div key={stage.id} className="relative">
            {/* Connecting Line */}
            {index < lifeStages.length - 1 && (
              <div className="absolute left-6 top-16 w-0.5 h-8 bg-finquest-blue-200 z-0" />
            )}
            
            <Card className={`p-4 relative z-10 ${getStageCardStyle(stage)}`}>
              <div className="flex items-start gap-4">
                {/* Stage Icon */}
                <div className={`p-3 rounded-full ${getStageIconBg(stage)}`}>
                  {getStageIcon(stage)}
                </div>

                {/* Stage Content */}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-bold text-gray-800">{stage.title}</h3>
                    {!isStageUnlocked(stage) && (
                      <Badge variant="outline" className="text-gray-500 border-gray-300">
                        Unlock at Level {stage.unlockLevel}
                      </Badge>
                    )}
                    {isCurrentStage(stage) && (
                      <Badge className="bg-finquest-blue-100 text-finquest-blue-700">
                        Current Stage
                      </Badge>
                    )}
                    {isStageCompleted(stage) && (
                      <Badge className="bg-finquest-green-100 text-finquest-green-700">
                        Completed
                      </Badge>
                    )}
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-3">{stage.description}</p>

                  {isStageUnlocked(stage) && (
                    <>
                      {/* Milestones */}
                      <div className="mb-3">
                        <h4 className="font-medium text-gray-700 mb-2">Key Milestones:</h4>
                        <div className="space-y-1">
                          {stage.milestones.map((milestone, idx) => (
                            <div key={idx} className="flex items-center gap-2 text-sm text-gray-600">
                              <div className={`w-2 h-2 rounded-full ${isStageCompleted(stage) ? 'bg-finquest-green-500' : 'bg-finquest-blue-300'}`} />
                              {milestone}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Rewards */}
                      <div>
                        <h4 className="font-medium text-gray-700 mb-2">Rewards:</h4>
                        <div className="flex gap-2 flex-wrap">
                          {stage.rewards.map((reward, idx) => (
                            <Badge 
                              key={idx} 
                              variant="outline"
                              className={`text-xs ${isStageCompleted(stage) ? 'bg-finquest-gold-50 text-finquest-gold-700 border-finquest-gold-200' : 'text-gray-500 border-gray-300'}`}
                            >
                              🏆 {reward}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </Card>
          </div>
        ))}
      </div>

      {/* Progress Summary */}
      <Card className="p-4 bg-finquest-card border-finquest-gold-200">
        <h3 className="font-bold text-finquest-gold-800 mb-2">Your Progress</h3>
        <div className="grid grid-cols-2 gap-4 text-center">
          <div>
            <p className="text-2xl font-bold text-finquest-blue-600">{playerData.badges.length}</p>
            <p className="text-sm text-gray-600">Badges Earned</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-finquest-green-600">
              {lifeStages.filter(s => isStageUnlocked(s)).length}
            </p>
            <p className="text-sm text-gray-600">Stages Unlocked</p>
          </div>
        </div>
      </Card>
    </div>
  );

  // Desktop layout with enhanced design
  const desktopLayout = (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-finquest-blue-50 to-finquest-green-50 rounded-xl p-8 border border-finquest-blue-200">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-finquest-blue-800 mb-2">Your Financial Journey</h1>
            <p className="text-finquest-blue-600 text-lg">Track your progress through life's financial milestones</p>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-center">
              <div className="flex items-center gap-2 mb-1">
                <Star className="w-5 h-5 text-finquest-gold-600" fill="currentColor" />
                <span className="text-2xl font-bold text-finquest-gold-700">Level {playerData.level}</span>
              </div>
              <p className="text-finquest-blue-600">Current Level</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-finquest-blue-700">{playerData.badges.length}</p>
              <p className="text-finquest-blue-600">Badges Earned</p>
            </div>
          </div>
        </div>
      </div>

      {/* Current Stage Highlight */}
      <Card className="p-8 bg-gradient-to-r from-finquest-blue-50 to-finquest-green-50 border-finquest-blue-300">
        <div className="flex items-center gap-6">
          <div className="p-4 bg-finquest-blue-100 rounded-full">
            {lifeStages.find(s => s.id === playerData.currentStage)?.icon || <Briefcase className="w-8 h-8" />}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-finquest-blue-800 mb-2">
              Current Stage: {lifeStages.find(s => s.id === playerData.currentStage)?.title || 'Unknown'}
            </h2>
            <p className="text-finquest-blue-600 text-lg">
              {lifeStages.find(s => s.id === playerData.currentStage)?.description || 'Continue your journey'}
            </p>
          </div>
        </div>
      </Card>

      {/* Life Stages Timeline - Horizontal Layout for Desktop */}
      <div className="space-y-8">
        <h2 className="text-2xl font-bold text-finquest-blue-800 flex items-center gap-2">
          <Award className="w-6 h-6 text-finquest-gold-600" />
          Life Stages Timeline
        </h2>
        
        <div className="grid grid-cols-1 gap-6">
          {lifeStages.map((stage, index) => (
            <Card key={stage.id} className={`p-6 relative ${getStageCardStyle(stage)}`}>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Stage Header */}
                <div className="flex items-start gap-4">
                  <div className={`p-4 rounded-full ${getStageIconBg(stage)}`}>
                    {getStageIcon(stage)}
                  </div>
                  <div>
                    <div className="flex items-center gap-3 mb-3">
                      <h3 className="text-xl font-bold text-gray-800">{stage.title}</h3>
                      {!isStageUnlocked(stage) && (
                        <Badge variant="outline" className="text-gray-500 border-gray-300">
                          Level {stage.unlockLevel}
                        </Badge>
                      )}
                      {isCurrentStage(stage) && (
                        <Badge className="bg-finquest-blue-100 text-finquest-blue-700">
                          Current
                        </Badge>
                      )}
                      {isStageCompleted(stage) && (
                        <Badge className="bg-finquest-green-100 text-finquest-green-700">
                          ✓ Completed
                        </Badge>
                      )}
                    </div>
                    <p className="text-gray-600">{stage.description}</p>
                  </div>
                </div>

                {isStageUnlocked(stage) && (
                  <>
                    {/* Milestones */}
                    <div>
                      <h4 className="font-bold text-gray-700 mb-3">Key Milestones</h4>
                      <div className="space-y-2">
                        {stage.milestones.map((milestone, idx) => (
                          <div key={idx} className="flex items-center gap-3 text-sm text-gray-600">
                            <div className={`w-3 h-3 rounded-full ${isStageCompleted(stage) ? 'bg-finquest-green-500' : 'bg-finquest-blue-300'}`} />
                            {milestone}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Rewards */}
                    <div>
                      <h4 className="font-bold text-gray-700 mb-3">Rewards</h4>
                      <div className="space-y-2">
                        {stage.rewards.map((reward, idx) => (
                          <div 
                            key={idx} 
                            className={`p-3 rounded-lg border text-sm ${isStageCompleted(stage) ? 'bg-finquest-gold-50 text-finquest-gold-700 border-finquest-gold-200' : 'bg-gray-50 text-gray-500 border-gray-200'}`}
                          >
                            <div className="flex items-center gap-2">
                              <span>🏆</span>
                              <span className="font-medium">{reward}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {!isStageUnlocked(stage) && (
                  <div className="lg:col-span-2 flex items-center justify-center text-center py-8">
                    <div>
                      <Lock className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                      <p className="text-gray-500 font-medium">Unlock at Level {stage.unlockLevel}</p>
                      <p className="text-gray-400 text-sm">Keep progressing to unlock this stage</p>
                    </div>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Progress Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 bg-finquest-card border-finquest-blue-200 text-center">
          <div className="p-3 bg-finquest-blue-100 rounded-full w-fit mx-auto mb-4">
            <Star className="w-6 h-6 text-finquest-blue-600" />
          </div>
          <p className="text-3xl font-bold text-finquest-blue-600 mb-2">{playerData.level}</p>
          <p className="text-finquest-blue-700 font-medium">Current Level</p>
        </Card>

        <Card className="p-6 bg-finquest-card border-finquest-gold-200 text-center">
          <div className="p-3 bg-finquest-gold-100 rounded-full w-fit mx-auto mb-4">
            <Award className="w-6 h-6 text-finquest-gold-600" />
          </div>
          <p className="text-3xl font-bold text-finquest-gold-600 mb-2">{playerData.badges.length}</p>
          <p className="text-finquest-gold-700 font-medium">Badges Earned</p>
        </Card>

        <Card className="p-6 bg-finquest-card border-finquest-green-200 text-center">
          <div className="p-3 bg-finquest-green-100 rounded-full w-fit mx-auto mb-4">
            <CheckCircle className="w-6 h-6 text-finquest-green-600" />
          </div>
          <p className="text-3xl font-bold text-finquest-green-600 mb-2">
            {lifeStages.filter(s => isStageUnlocked(s)).length}
          </p>
          <p className="text-finquest-green-700 font-medium">Stages Unlocked</p>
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