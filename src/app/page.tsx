'use client';

import { useState } from 'react';
import { HomeScreen } from '../components/HomeScreen';
import { EventScreen } from '../components/EventScreen';
import { ProgressScreen } from '../components/ProgressScreen';
import { XPBar } from '../components/XPBar';
import { DesktopSidebar } from '../components/DesktopSidebar';
import { Navigation } from '../components/Navigation';
import { AuthScreen } from '../components/AuthScreen';

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentScreen, setCurrentScreen] = useState<'home' | 'event' | 'progress'>('home');
  const [playerData, setPlayerData] = useState({
    name: 'Alex',
    level: 3,
    xp: 450,
    maxXP: 600,
    balance: 185000,    // ₹1,85,000 (was $2,500)
    income: 275000,     // ₹2,75,000 (was $3,200)
    debt: 95000,        // ₹95,000 (was $1,200)
    savings: 450000,    // ₹4,50,000 (was $5,000)
    savingsGoal: 1000000, // ₹10,00,000 (was $10,000)
    badges: ['first-job', 'saver', 'investor'],
    currentStage: 'first-job'
  });

  const [showLevelUp, setShowLevelUp] = useState(false);

  const handleAuthenticate = (name: string) => {
    setPlayerData(prev => ({ ...prev, name }));
    setIsAuthenticated(true);
  };

  const addXP = (amount: number) => {
    setPlayerData(prev => {
      const newXP = prev.xp + amount;
      const shouldLevelUp = newXP >= prev.maxXP;
      
      if (shouldLevelUp) {
        setShowLevelUp(true);
        setTimeout(() => setShowLevelUp(false), 600);
        return {
          ...prev,
          level: prev.level + 1,
          xp: newXP - prev.maxXP,
          maxXP: prev.maxXP + 200
        };
      }
      
      return { ...prev, xp: newXP };
    });
  };

  const updatePlayerData = (updates: Partial<typeof playerData>) => {
    setPlayerData(prev => ({ ...prev, ...updates }));
  };

  if (!isAuthenticated) {
    return <AuthScreen onAuthenticate={handleAuthenticate} />;
  }

  const renderScreen = () => {
    switch (currentScreen) {
      case 'home':
        return <HomeScreen playerData={playerData} onAddXP={addXP} />;
      case 'event':
        return <EventScreen playerData={playerData} onAddXP={addXP} onUpdatePlayer={updatePlayerData} />;
      case 'progress':
        return <ProgressScreen playerData={playerData} />;
      default:
        return <HomeScreen playerData={playerData} onAddXP={addXP} />;
    }
  };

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
                  <p className="text-finquest-blue-600">Your Financial Adventure Continues</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-finquest-blue-600">Welcome back,</p>
                  <p className="font-bold text-finquest-blue-800">{playerData.name}</p>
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
