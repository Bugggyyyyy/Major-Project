import { useState, useEffect } from 'react';
import { HomeScreen } from './components/HomeScreen';
import { EventScreen } from './components/EventScreen';
import { ProgressScreen } from './components/ProgressScreen';
import { LifeScreen } from './components/LifeScreen';
import { XPBar } from './components/XPBar';
import { DesktopSidebar } from './components/DesktopSidebar';
import { Navigation } from './components/Navigation';
import { AuthScreen } from './components/AuthScreen';
import { OnboardingScreen } from './components/OnboardingScreen';
import * as api from './services/api';

const MAX_LEVEL = 20;

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [userId, setUserId] = useState<string>('');
  const [currentScreen, setCurrentScreen] = useState<'home' | 'event' | 'progress' | 'life'>('home');
  const [playerData, setPlayerData] = useState({
    name: 'Alex',
    level: 1,
    xp: 0,
    maxXP: 200,
    balance: 185000,    // ₹1,85,000
    income: 275000,     // ₹2,75,000
    debt: 95000,        // ₹95,000
    savings: 450000,    // ₹4,50,000
    savingsGoal: 1000000, // ₹10,00,000
    badges: [],
    currentStage: 'first-job',
    totalQuizzes: 0,
    correctAnswers: 0,
  });

  const [showLevelUp, setShowLevelUp] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Load user profile from backend
  useEffect(() => {
    if (isAuthenticated && userId) {
      loadUserProfile();
    }
  }, [isAuthenticated, userId]);

  // Auto-save profile periodically
  useEffect(() => {
    if (isAuthenticated && userId && !isSaving) {
      const saveInterval = setInterval(() => {
        saveUserProfile();
      }, 30000); // Save every 30 seconds

      return () => clearInterval(saveInterval);
    }
  }, [isAuthenticated, userId, playerData, isSaving]);

  const loadUserProfile = async () => {
    setIsLoading(true);
    try {
      const profile = await api.getUserProfile(userId);
      if (profile) {
        setPlayerData(profile);
      }
    } catch (error) {
      console.error('Error loading user profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveUserProfile = async () => {
    if (isSaving) return;
    
    setIsSaving(true);
    try {
      await api.saveUserProfile(userId, playerData);
    } catch (error) {
      console.error('Error saving user profile:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAuthenticate = (name: string) => {
    const generatedUserId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    setUserId(generatedUserId);
    setPlayerData(prev => ({ ...prev, name }));
    setIsAuthenticated(true);
    setNeedsOnboarding(true);
  };

  const handleOnboardingComplete = (financialData: {
    name: string;
    balance: number;
    income: number;
    debt: number;
    savings: number;
    savingsGoal: number;
  }) => {
    setPlayerData(prev => ({
      ...prev,
      ...financialData,
      maxXP: 200,
    }));
    setNeedsOnboarding(false);
  };

  const addXP = (amount: number) => {
    setPlayerData(prev => {
      // Check if already at max level
      if (prev.level >= MAX_LEVEL) {
        return prev;
      }

      const newXP = prev.xp + amount;
      const shouldLevelUp = newXP >= prev.maxXP;
      
      if (shouldLevelUp) {
        const newLevel = prev.level + 1;
        
        // Check if reaching max level
        if (newLevel >= MAX_LEVEL) {
          setShowLevelUp(true);
          setTimeout(() => setShowLevelUp(false), 800);
          return {
            ...prev,
            level: MAX_LEVEL,
            xp: 0,
            maxXP: 0, // No more XP needed at max level
          };
        }
        
        setShowLevelUp(true);
        setTimeout(() => setShowLevelUp(false), 600);
        
        const newMaxXP = api.calculateMaxXP(newLevel);
        
        return {
          ...prev,
          level: newLevel,
          xp: newXP - prev.maxXP,
          maxXP: newMaxXP,
        };
      }
      
      return { ...prev, xp: newXP };
    });
  };

  const updatePlayerData = (updates: Partial<typeof playerData>) => {
    setPlayerData(prev => ({ ...prev, ...updates }));
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case 'home':
        return <HomeScreen playerData={playerData} onAddXP={addXP} />;
      case 'event':
        return (
          <EventScreen 
            playerData={playerData} 
            userId={userId}
            onAddXP={addXP} 
            onUpdatePlayer={updatePlayerData}
          />
        );
      case 'progress':
        return <ProgressScreen playerData={playerData} />;
      case 'life':
        return (
          <LifeScreen 
            playerData={playerData} 
            userId={userId}
            onAddXP={addXP} 
            onUpdatePlayer={updatePlayerData}
          />
        );
      default:
        return <HomeScreen playerData={playerData} onAddXP={addXP} />;
    }
  };

  // Show auth screen if not authenticated
  if (!isAuthenticated) {
    return <AuthScreen onAuthenticate={handleAuthenticate} />;
  }

  // Show onboarding screen if needed
  if (needsOnboarding) {
    return <OnboardingScreen onComplete={handleOnboardingComplete} />;
  }

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-finquest-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-finquest-blue-600 mx-auto mb-4"></div>
          <p className="text-finquest-blue-700">Loading your progress...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-finquest-background">
      {/* Mobile Layout (screens smaller than lg) */}
      <div className="lg:hidden flex flex-col max-w-md mx-auto min-h-screen">
        {/* XP Bar at top */}
        <div className="sticky top-0 z-10 bg-finquest-card shadow-sm">
          <XPBar 
            level={playerData.level}
            currentXP={playerData.xp}
            maxXP={playerData.maxXP}
            showLevelUp={showLevelUp}
          />
        </div>

        {/* Main content */}
        <div className="flex-1">
          {renderScreen()}
        </div>

        {/* Bottom navigation */}
        <Navigation 
          currentScreen={currentScreen} 
          onScreenChange={setCurrentScreen}
        />
      </div>

      {/* Desktop Layout (lg screens and up) */}
      <div className="hidden lg:flex min-h-screen">
        {/* Sidebar */}
        <DesktopSidebar 
          currentScreen={currentScreen}
          onScreenChange={setCurrentScreen}
          playerData={playerData}
        />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col">
          {/* Desktop Header with XP Bar */}
          <div className="bg-finquest-card shadow-sm border-b border-finquest-blue-200">
            <div className="px-8 py-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h1 className="text-2xl font-bold text-finquest-blue-800">FinQuest</h1>
                  <p className="text-finquest-blue-600">Master Financial Wisdom Through Quizzes</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-finquest-blue-600">Welcome back,</p>
                  <p className="font-bold text-finquest-blue-800">{playerData.name}</p>
                  {isSaving && (
                    <p className="text-xs text-finquest-green-600 mt-1">Saving...</p>
                  )}
                </div>
              </div>
              <XPBar 
                level={playerData.level}
                currentXP={playerData.xp}
                maxXP={playerData.maxXP}
                showLevelUp={showLevelUp}
              />
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 p-8">
            <div className="max-w-6xl mx-auto">
              {renderScreen()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}