'use client';

import { Home, Brain, Trophy, MessageCircle } from 'lucide-react';

interface NavigationProps {
  currentScreen: 'home' | 'event' | 'progress' | 'life';
  onScreenChange: (screen: 'home' | 'event' | 'progress' | 'life') => void;
}

export function Navigation({ currentScreen, onScreenChange }: NavigationProps) {
  const navItems = [
    {
      id: 'home' as const,
      label: 'Home',
      icon: Home
    },
    {
      id: 'event' as const,
      label: 'Quiz',
      icon: Brain
    },
    {
      id: 'life' as const,
      label: 'My Life',
      icon: MessageCircle
    },
    {
      id: 'progress' as const,
      label: 'Progress',
      icon: Trophy
    }
  ];

  return (
    <div className="bg-finquest-card border-t border-finquest-blue-200 p-2">
      <div className="flex justify-around">
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = currentScreen === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onScreenChange(item.id)}
              className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                isActive 
                  ? 'bg-finquest-blue-100 text-finquest-blue-700' 
                  : 'text-gray-500 hover:text-finquest-blue-600 hover:bg-finquest-blue-50'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}