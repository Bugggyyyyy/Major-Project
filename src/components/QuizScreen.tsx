'use client';

import { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { 
  Sparkles,
  CheckCircle2,
  XCircle,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Award,
  Brain,
  Lightbulb,
  Loader2,
  Trophy
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import * as api from '../services/api';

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

interface QuizScreenProps {
  playerData: PlayerData;
  userId: string;
  onAddXP: (amount: number) => void;
  onUpdatePlayer: (updates: Partial<PlayerData>) => void;
}

interface QuizOption {
  text: string;
  isCorrect: boolean;
  explanation: string;
  financialImpact: {
    balanceChange?: number;
    incomeChange?: number;
    debtChange?: number;
    savingsChange?: number;
  };
  reasoning: string;
}

interface QuizQuestion {
  id: string;
  title: string;
  scenario: string;
  category: string;
  difficulty: string;
  options: QuizOption[];
  learningPoint: string;
}

type QuizStage = 'question' | 'feedback' | 'loading';

export function QuizScreen({ playerData, userId, onAddXP, onUpdatePlayer }: QuizScreenProps) {
  const [quizStage, setQuizStage] = useState<QuizStage>('loading');
  const [currentQuestion, setCurrentQuestion] = useState<QuizQuestion | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Load a new question
  const loadNewQuestion = async () => {
    setIsLoading(true);
    setError(null);
    setQuizStage('loading');
    
    try {
      const question = await api.generateQuizQuestion({
        balance: playerData.balance,
        income: playerData.income,
        debt: playerData.debt,
        savings: playerData.savings,
        level: playerData.level,
        currentStage: playerData.currentStage,
      });

      if (question) {
        setCurrentQuestion(question);
        setSelectedOption(null);
        setQuizStage('question');
      } else {
        setError('Failed to load question. Please try again.');
      }
    } catch (err) {
      console.error('Error loading quiz question:', err);
      setError('Failed to load question. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Initial question load
  useEffect(() => {
    loadNewQuestion();
  }, []);

  const handleOptionSelect = async (optionIndex: number) => {
    if (!currentQuestion || selectedOption !== null) return;

    setSelectedOption(optionIndex);
    const option = currentQuestion.options[optionIndex];
    const isCorrect = option.isCorrect;

    // Calculate XP based on correctness and difficulty
    let xpEarned = 20; // Base XP
    if (isCorrect) {
      if (currentQuestion.difficulty === 'beginner') xpEarned = 30;
      else if (currentQuestion.difficulty === 'intermediate') xpEarned = 50;
      else if (currentQuestion.difficulty === 'advanced') xpEarned = 80;
    } else {
      xpEarned = 10; // Consolation XP for trying
    }

    // Update player stats
    const updates: Partial<PlayerData> = {
      totalQuizzes: playerData.totalQuizzes + 1,
      correctAnswers: playerData.correctAnswers + (isCorrect ? 1 : 0),
    };

    // Apply financial impacts
    if (option.financialImpact.balanceChange) {
      updates.balance = playerData.balance + option.financialImpact.balanceChange;
    }
    if (option.financialImpact.incomeChange) {
      updates.income = playerData.income + option.financialImpact.incomeChange;
    }
    if (option.financialImpact.debtChange) {
      updates.debt = Math.max(0, playerData.debt + option.financialImpact.debtChange);
    }
    if (option.financialImpact.savingsChange) {
      updates.savings = Math.max(0, playerData.savings + option.financialImpact.savingsChange);
    }

    onUpdatePlayer(updates);
    onAddXP(xpEarned);

    // Save quiz result to backend
    await api.saveQuizResult(
      userId,
      `quiz-${Date.now()}`,
      currentQuestion.id,
      optionIndex,
      isCorrect,
      xpEarned
    );

    // Show feedback
    setQuizStage('feedback');
  };

  const handleNextQuestion = () => {
    loadNewQuestion();
  };

  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      'budgeting': 'bg-blue-100 text-blue-700 border-blue-200',
      'investing': 'bg-green-100 text-green-700 border-green-200',
      'debt-management': 'bg-orange-100 text-orange-700 border-orange-200',
      'savings': 'bg-teal-100 text-teal-700 border-teal-200',
      'career': 'bg-purple-100 text-purple-700 border-purple-200',
      'emergency-fund': 'bg-red-100 text-red-700 border-red-200',
      'insurance': 'bg-indigo-100 text-indigo-700 border-indigo-200',
      'taxes': 'bg-amber-100 text-amber-700 border-amber-200',
    };
    return colors[category] || 'bg-gray-100 text-gray-700 border-gray-200';
  };

  const getDifficultyBadge = (difficulty: string) => {
    const badges: { [key: string]: { color: string; text: string } } = {
      'beginner': { color: 'bg-green-100 text-green-700', text: 'Beginner' },
      'intermediate': { color: 'bg-yellow-100 text-yellow-700', text: 'Intermediate' },
      'advanced': { color: 'bg-red-100 text-red-700', text: 'Advanced' },
    };
    return badges[difficulty] || badges['beginner'];
  };

  // Loading state
  if (quizStage === 'loading' || isLoading) {
    return (
      <div className="p-4 lg:p-0">
        <Card className="p-8">
          <div className="flex flex-col items-center justify-center space-y-4">
            <Loader2 className="w-12 h-12 text-finquest-blue-600 animate-spin" />
            <p className="text-finquest-blue-700">Generating your personalized quiz question...</p>
          </div>
        </Card>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="p-4 lg:p-0">
        <Card className="p-6">
          <div className="flex flex-col items-center justify-center space-y-4">
            <AlertCircle className="w-12 h-12 text-red-600" />
            <p className="text-red-700">{error}</p>
            <Button onClick={loadNewQuestion}>
              Try Again
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  if (!currentQuestion) return null;

  return (
    <div className="p-4 lg:p-0 space-y-4">
      {/* Quiz Stats */}
      <Card className="p-4 bg-gradient-to-r from-finquest-blue-50 to-finquest-green-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Brain className="w-6 h-6 text-finquest-blue-600" />
            <div>
              <p className="text-sm text-finquest-blue-600">Quiz Statistics</p>
              <p className="font-bold text-finquest-blue-800">
                {playerData.correctAnswers}/{playerData.totalQuizzes} Correct
                {playerData.totalQuizzes > 0 && 
                  ` (${Math.round((playerData.correctAnswers / playerData.totalQuizzes) * 100)}%)`
                }
              </p>
            </div>
          </div>
          <Trophy className="w-8 h-8 text-finquest-gold-500" />
        </div>
      </Card>

      {/* Question Stage */}
      {quizStage === 'question' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="p-6">
            {/* Question Header */}
            <div className="mb-6">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <Badge className={getCategoryColor(currentQuestion.category)}>
                  {currentQuestion.category.replace('-', ' ').toUpperCase()}
                </Badge>
                <Badge className={getDifficultyBadge(currentQuestion.difficulty).color}>
                  {getDifficultyBadge(currentQuestion.difficulty).text}
                </Badge>
              </div>
              
              <h2 className="text-xl font-bold text-finquest-blue-800 mb-3">
                {currentQuestion.title}
              </h2>
              
              <div className="p-4 bg-finquest-blue-50 rounded-lg">
                <p className="text-finquest-blue-700 leading-relaxed">
                  {currentQuestion.scenario}
                </p>
              </div>
            </div>

            {/* Options */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-5 h-5 text-finquest-blue-600" />
                <p className="font-medium text-finquest-blue-800">
                  Choose the best financial decision:
                </p>
              </div>

              {currentQuestion.options.map((option, index) => (
                <motion.button
                  key={index}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => handleOptionSelect(index)}
                  disabled={selectedOption !== null}
                  className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                    selectedOption === null
                      ? 'border-finquest-blue-200 hover:border-finquest-blue-400 hover:bg-finquest-blue-50'
                      : 'opacity-50 cursor-not-allowed border-gray-200'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-finquest-blue-100 flex items-center justify-center font-bold text-finquest-blue-700">
                      {String.fromCharCode(65 + index)}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-finquest-blue-800 mb-1">
                        {option.text}
                      </p>
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>
          </Card>
        </motion.div>
      )}

      {/* Feedback Stage */}
      {quizStage === 'feedback' && selectedOption !== null && (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
            {/* Result Card */}
            <Card className={`p-6 ${
              currentQuestion.options[selectedOption].isCorrect
                ? 'bg-green-50 border-green-200'
                : 'bg-orange-50 border-orange-200'
            }`}>
              <div className="flex items-start gap-4">
                {currentQuestion.options[selectedOption].isCorrect ? (
                  <CheckCircle2 className="w-12 h-12 text-green-600 flex-shrink-0" />
                ) : (
                  <XCircle className="w-12 h-12 text-orange-600 flex-shrink-0" />
                )}
                <div className="flex-1">
                  <h3 className={`text-xl font-bold mb-2 ${
                    currentQuestion.options[selectedOption].isCorrect
                      ? 'text-green-800'
                      : 'text-orange-800'
                  }`}>
                    {currentQuestion.options[selectedOption].isCorrect
                      ? 'Excellent Choice!'
                      : 'Not the best option, but you learned!'}
                  </h3>
                  <p className={
                    currentQuestion.options[selectedOption].isCorrect
                      ? 'text-green-700'
                      : 'text-orange-700'
                  }>
                    {currentQuestion.options[selectedOption].explanation}
                  </p>
                </div>
              </div>
            </Card>

            {/* All Options Breakdown */}
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Lightbulb className="w-5 h-5 text-finquest-blue-600" />
                <h3 className="font-bold text-finquest-blue-800">Understanding All Options</h3>
              </div>

              <div className="space-y-4">
                {currentQuestion.options.map((option, index) => (
                  <div
                    key={index}
                    className={`p-4 rounded-lg border-2 ${
                      option.isCorrect
                        ? 'border-green-300 bg-green-50'
                        : 'border-gray-200 bg-gray-50'
                    } ${selectedOption === index ? 'ring-2 ring-finquest-blue-400' : ''}`}
                  >
                    <div className="flex items-start gap-3 mb-2">
                      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                        option.isCorrect
                          ? 'bg-green-200 text-green-800'
                          : 'bg-gray-200 text-gray-700'
                      }`}>
                        {String.fromCharCode(65 + index)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-medium text-finquest-blue-800">
                            {option.text}
                          </p>
                          {option.isCorrect && (
                            <Badge className="bg-green-200 text-green-800">Best Choice</Badge>
                          )}
                          {selectedOption === index && (
                            <Badge className="bg-finquest-blue-200 text-finquest-blue-800">Your Choice</Badge>
                          )}
                        </div>
                        
                        <p className="text-sm text-gray-700 mb-2">
                          {option.reasoning}
                        </p>

                        {/* Financial Impact */}
                        {(option.financialImpact.balanceChange || 
                          option.financialImpact.incomeChange || 
                          option.financialImpact.debtChange || 
                          option.financialImpact.savingsChange) && (
                          <div className="flex flex-wrap gap-2 mt-2">
                            {option.financialImpact.balanceChange && (
                              <div className="flex items-center gap-1 text-xs">
                                {option.financialImpact.balanceChange > 0 ? (
                                  <TrendingUp className="w-4 h-4 text-green-600" />
                                ) : (
                                  <TrendingDown className="w-4 h-4 text-red-600" />
                                )}
                                <span className={option.financialImpact.balanceChange > 0 ? 'text-green-700' : 'text-red-700'}>
                                  Balance: {formatCurrency(option.financialImpact.balanceChange)}
                                </span>
                              </div>
                            )}
                            {option.financialImpact.savingsChange && (
                              <div className="flex items-center gap-1 text-xs">
                                {option.financialImpact.savingsChange > 0 ? (
                                  <TrendingUp className="w-4 h-4 text-green-600" />
                                ) : (
                                  <TrendingDown className="w-4 h-4 text-red-600" />
                                )}
                                <span className={option.financialImpact.savingsChange > 0 ? 'text-green-700' : 'text-red-700'}>
                                  Savings: {formatCurrency(option.financialImpact.savingsChange)}
                                </span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Learning Point */}
            <Card className="p-6 bg-gradient-to-r from-finquest-gold-50 to-finquest-blue-50 border-finquest-gold-200">
              <div className="flex items-start gap-3">
                <Award className="w-6 h-6 text-finquest-gold-600 flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-bold text-finquest-blue-800 mb-2">Key Learning</h4>
                  <p className="text-finquest-blue-700">{currentQuestion.learningPoint}</p>
                </div>
              </div>
            </Card>

            {/* Next Button */}
            <Button 
              onClick={handleNextQuestion}
              className="w-full"
              size="lg"
            >
              Next Question
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}
