'use client';

import { useState } from 'react';
import { useHuggingFace } from '../hooks/useHuggingFace';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Sparkles, Loader2, AlertCircle, CheckCircle } from 'lucide-react';

interface PlayerData {
  balance: number;
  income: number;
  debt: number;
  savings: number;
  level: number;
  currentStage: string;
}

interface AIEventGeneratorProps {
  playerData: PlayerData;
  onEventGenerated?: (event: any) => void;
}

export function AIEventGenerator({ playerData, onEventGenerated }: AIEventGeneratorProps) {
  const { generateEvent, isLoading, error } = useHuggingFace();
  const [lastEvent, setLastEvent] = useState<any>(null);
  const [showApiStatus, setShowApiStatus] = useState(false);

  const handleGenerate = async () => {
    setShowApiStatus(true);
    const event = await generateEvent({
      balance: playerData.balance,
      income: playerData.income,
      debt: playerData.debt,
      savings: playerData.savings,
      level: playerData.level,
      currentStage: playerData.currentStage,
    });

    if (event) {
      setLastEvent(event);
      if (onEventGenerated) {
        onEventGenerated(event);
      }
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'opportunity':
        return 'bg-finquest-green-100 text-finquest-green-700 border-finquest-green-200';
      case 'challenge':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'milestone':
        return 'bg-finquest-gold-100 text-finquest-gold-700 border-finquest-gold-200';
      case 'expense':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'income':
        return 'bg-finquest-green-100 text-finquest-green-700 border-finquest-green-200';
      case 'investment':
        return 'bg-finquest-blue-100 text-finquest-blue-700 border-finquest-blue-200';
      case 'debt':
        return 'bg-orange-100 text-orange-700 border-orange-200';
      default:
        return 'bg-finquest-blue-100 text-finquest-blue-700 border-finquest-blue-200';
    }
  };

  const isApiConfigured = typeof window !== 'undefined' && 
    process.env.NEXT_PUBLIC_HUGGING_FACE_API_KEY && 
    process.env.NEXT_PUBLIC_HUGGING_FACE_API_KEY !== 'YOUR_HUGGING_FACE_API_KEY_HERE';

  return (
    <div className="space-y-4">
      {/* API Status Indicator */}
      {showApiStatus && (
        <Card className="p-4 border-2">
          <div className="flex items-start gap-3">
            {isApiConfigured ? (
              <>
                <CheckCircle className="w-5 h-5 text-finquest-green-600 mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-finquest-green-700">AI Generation Active</p>
                  <p className="text-sm text-finquest-green-600">
                    Using Hugging Face Mistral-7B model for intelligent event generation
                  </p>
                </div>
              </>
            ) : (
              <>
                <AlertCircle className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-orange-700">Mock Mode Active</p>
                  <p className="text-sm text-orange-600">
                    Using curated events. Add Hugging Face API key for AI generation.
                  </p>
                  <p className="text-xs text-orange-500 mt-1">
                    See HUGGINGFACE_SETUP.md for setup instructions
                  </p>
                </div>
              </>
            )}
          </div>
        </Card>
      )}

      {/* Generate Button */}
      <Button
        onClick={handleGenerate}
        disabled={isLoading}
        className="w-full bg-gradient-to-r from-finquest-blue-500 to-finquest-blue-600 hover:from-finquest-blue-600 hover:to-finquest-blue-700 text-white"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Generating AI Event...
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4 mr-2" />
            Generate AI Event
          </>
        )}
      </Button>

      {/* Error Display */}
      {error && (
        <Card className="p-4 bg-red-50 border-red-200">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
            <div>
              <p className="font-medium text-red-700">Generation Error</p>
              <p className="text-sm text-red-600">{error}</p>
            </div>
          </div>
        </Card>
      )}

      {/* Event Preview */}
      {lastEvent && (
        <Card className="p-4 border-2 border-finquest-blue-200">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-semibold text-finquest-blue-800">{lastEvent.title}</h3>
              <Badge className={getCategoryColor(lastEvent.category)}>
                {lastEvent.category}
              </Badge>
            </div>
            
            <p className="text-sm text-finquest-blue-700">{lastEvent.description}</p>
            
            <div className="space-y-2 pt-2 border-t border-finquest-blue-100">
              <p className="text-xs text-finquest-blue-600">Decision Options:</p>
              {lastEvent.decisions.map((decision: any, idx: number) => (
                <div
                  key={idx}
                  className="p-2 bg-finquest-blue-50 rounded-md border border-finquest-blue-100"
                >
                  <p className="text-sm text-finquest-blue-800">{decision.text}</p>
                  <p className="text-xs text-finquest-blue-600 mt-1">{decision.preview}</p>
                </div>
              ))}
            </div>
          </div>
        </Card>
      )}

      {/* Player Context Display */}
      <Card className="p-4 bg-finquest-blue-50 border-finquest-blue-200">
        <p className="text-xs text-finquest-blue-600 mb-2">
          AI considers your financial context:
        </p>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div>
            <span className="text-finquest-blue-600">Balance:</span>{' '}
            <span className="text-finquest-blue-800">{formatCurrency(playerData.balance)}</span>
          </div>
          <div>
            <span className="text-finquest-blue-600">Income:</span>{' '}
            <span className="text-finquest-blue-800">{formatCurrency(playerData.income)}</span>
          </div>
          <div>
            <span className="text-finquest-blue-600">Debt:</span>{' '}
            <span className="text-finquest-blue-800">{formatCurrency(playerData.debt)}</span>
          </div>
          <div>
            <span className="text-finquest-blue-600">Savings:</span>{' '}
            <span className="text-finquest-blue-800">{formatCurrency(playerData.savings)}</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
