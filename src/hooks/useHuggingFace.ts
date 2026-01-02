'use client';

import { useState, useCallback } from 'react';
import { generateLifeEvent, generateEventFromInput } from '../services/huggingface';

interface PlayerContext {
  balance: number;
  income: number;
  debt: number;
  savings: number;
  level: number;
  currentStage: string;
}

interface GeneratedEvent {
  title: string;
  description: string;
  category: 'opportunity' | 'challenge' | 'milestone' | 'expense' | 'income' | 'investment' | 'debt';
  eventType: 'expense' | 'income' | 'investment' | 'debt' | 'career' | 'emergency' | 'purchase' | 'general';
  decisions: Array<{
    text: string;
    preview: string;
    balanceChange?: number;
    incomeChange?: number;
    debtChange?: number;
    savingsChange?: number;
  }>;
}

export function useHuggingFace() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Generate an AI-powered life event based on player context
   */
  const generateEvent = useCallback(async (playerContext: PlayerContext): Promise<GeneratedEvent | null> => {
    setIsLoading(true);
    setError(null);

    try {
      const event = await generateLifeEvent(playerContext);
      return event;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate event';
      setError(errorMessage);
      console.error('Error generating event:', err);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Generate an event based on user's custom input
   */
  const generateFromUserInput = useCallback(async (
    userInput: string,
    playerContext: PlayerContext
  ): Promise<GeneratedEvent | null> => {
    setIsLoading(true);
    setError(null);

    try {
      const event = await generateEventFromInput(userInput, playerContext);
      return event;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate event from input';
      setError(errorMessage);
      console.error('Error generating event from input:', err);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    generateEvent,
    generateFromUserInput,
    isLoading,
    error,
  };
}
