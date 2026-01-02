'use client';

import { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { 
  MessageCircle,
  Sparkles,
  Loader2,
  CheckCircle2,
  XCircle,
  Lightbulb,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Award,
  AlertCircle,
  MapPin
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

interface LifeScreenProps {
  playerData: PlayerData;
  userId: string;
  onAddXP: (amount: number) => void;
  onUpdatePlayer: (updates: Partial<PlayerData>) => void;
}

interface LifeOption {
  text: string;
  isRecommended: boolean;
  pros: string[];
  cons: string[];
  financialImpact: {
    balanceChange?: number;
    incomeChange?: number;
    debtChange?: number;
    savingsChange?: number;
  };
  roadmap: string[];
}

interface LifeScenario {
  id: string;
  userQuestion: string;
  title: string;
  analysis: string;
  options: LifeOption[];
  recommendation: string;
}

type LifeStage = 'input' | 'analyzing' | 'options' | 'feedback';

export function LifeScreen({ playerData, userId, onAddXP, onUpdatePlayer }: LifeScreenProps) {
  const [lifeStage, setLifeStage] = useState<LifeStage>('input');
  const [userQuestion, setUserQuestion] = useState('');
  const [currentScenario, setCurrentScenario] = useState<LifeScenario | null>(null);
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

  const exampleQuestions = [
    'Should I buy a car or keep using public transport?',
    'Is it the right time to move out of my parents\' house?',
    'Should I take a personal loan to pay off my credit card debt?',
    'Should I invest in stocks or keep my money in a fixed deposit?',
    'Is it worth taking an education loan for an MBA?',
  ];

  const handleAnalyzeQuestion = async () => {
    if (!userQuestion.trim()) {
      setError('Please enter your financial situation or question');
      return;
    }

    setIsLoading(true);
    setError(null);
    setLifeStage('analyzing');

    try {
      const scenario = await api.analyzeLifeQuestion(userQuestion, {
        balance: playerData.balance,
        income: playerData.income,
        debt: playerData.debt,
        savings: playerData.savings,
        level: playerData.level,
        currentStage: playerData.currentStage,
      });

      if (scenario) {
        setCurrentScenario(scenario);
        setSelectedOption(null);
        setLifeStage('options');
      } else {
        setError('Failed to analyze your question. Please try again.');
        setLifeStage('input');
      }
    } catch (err) {
      console.error('Error analyzing life question:', err);
      setError('Failed to analyze your question. Please try again.');
      setLifeStage('input');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOptionSelect = (optionIndex: number) => {
    if (!currentScenario || selectedOption !== null) return;

    setSelectedOption(optionIndex);
    const option = currentScenario.options[optionIndex];

    // Calculate XP (30 for asking and making a decision)
    const xpEarned = 30;

    // Update player stats
    const updates: Partial<PlayerData> = {};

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

    // Show feedback with roadmap
    setLifeStage('feedback');
  };

  const handleAskAnother = () => {
    setUserQuestion('');
    setCurrentScenario(null);
    setSelectedOption(null);
    setError(null);
    setLifeStage('input');
  };

  return (
    <div className="p-4 lg:p-0 space-y-4">
      {/* Header */}
      <Card className="p-6 bg-gradient-to-r from-finquest-blue-50 to-finquest-green-50 border-finquest-blue-200">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-finquest-blue-600 rounded-xl">
            <MessageCircle className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-finquest-blue-800 mb-2">
              From Your Life
            </h2>
            <p className="text-finquest-blue-700">
              Got a real financial question or situation? Describe it, and get personalized options with a roadmap to guide your decision.
            </p>
          </div>
        </div>
      </Card>

      {/* Input Stage */}
      {lifeStage === 'input' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-4"
        >
          <Card className="p-6">
            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="w-5 h-5 text-finquest-blue-600" />
                  <h3 className="font-bold text-finquest-blue-800">
                    What financial decision are you facing?
                  </h3>
                </div>
                <Textarea
                  placeholder="Example: I'm thinking about buying a bike on EMI, but I'm not sure if I can afford it with my current income..."
                  value={userQuestion}
                  onChange={(e) => setUserQuestion(e.target.value)}
                  className="min-h-32 bg-finquest-blue-50 border-finquest-blue-200 focus:border-finquest-blue-400 focus:ring-finquest-blue-400"
                />
                {error && (
                  <div className="flex items-center gap-2 mt-2 text-red-600">
                    <AlertCircle className="w-4 h-4" />
                    <p className="text-sm">{error}</p>
                  </div>
                )}
              </div>

              <Button
                onClick={handleAnalyzeQuestion}
                disabled={!userQuestion.trim()}
                className="w-full bg-gradient-to-r from-finquest-blue-600 to-finquest-green-600 hover:from-finquest-blue-700 hover:to-finquest-green-700 text-white"
                size="lg"
              >
                Analyze My Situation
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </div>
          </Card>

          {/* Example Questions */}
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Lightbulb className="w-5 h-5 text-finquest-gold-600" />
              <h3 className="font-bold text-finquest-blue-800">Need inspiration?</h3>
            </div>
            <div className="space-y-2">
              {exampleQuestions.map((question, index) => (
                <button
                  key={index}
                  onClick={() => setUserQuestion(question)}
                  className="w-full text-left p-3 rounded-lg border border-finquest-blue-200 hover:border-finquest-blue-400 hover:bg-finquest-blue-50 transition-colors"
                >
                  <p className="text-sm text-finquest-blue-700">{question}</p>
                </button>
              ))}
            </div>
          </Card>
        </motion.div>
      )}

      {/* Analyzing Stage */}
      {lifeStage === 'analyzing' && (
        <Card className="p-8">
          <div className="flex flex-col items-center justify-center space-y-4">
            <Loader2 className="w-12 h-12 text-finquest-blue-600 animate-spin" />
            <p className="text-finquest-blue-700">Analyzing your situation and generating options...</p>
          </div>
        </Card>
      )}

      {/* Options Stage */}
      {lifeStage === 'options' && currentScenario && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-4"
        >
          {/* Analysis */}
          <Card className="p-6">
            <h3 className="font-bold text-finquest-blue-800 mb-3">
              {currentScenario.title}
            </h3>
            <div className="p-4 bg-finquest-blue-50 rounded-lg">
              <p className="text-finquest-blue-700 leading-relaxed">
                {currentScenario.analysis}
              </p>
            </div>
          </Card>

          {/* Options */}
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-finquest-blue-600" />
              <h3 className="font-bold text-finquest-blue-800">
                Your Options
              </h3>
            </div>

            <div className="space-y-3">
              {currentScenario.options.map((option, index) => (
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
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium text-finquest-blue-800">
                          {option.text}
                        </p>
                        {option.isRecommended && (
                          <Badge className="bg-finquest-gold-200 text-finquest-gold-800">
                            Recommended
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>
          </Card>
        </motion.div>
      )}

      {/* Feedback Stage */}
      {lifeStage === 'feedback' && currentScenario && selectedOption !== null && (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
            {/* Selected Option Detail */}
            <Card className={`p-6 ${
              currentScenario.options[selectedOption].isRecommended
                ? 'bg-green-50 border-green-200'
                : 'bg-finquest-blue-50 border-finquest-blue-200'
            }`}>
              <div className="flex items-start gap-4">
                {currentScenario.options[selectedOption].isRecommended ? (
                  <CheckCircle2 className="w-12 h-12 text-green-600 flex-shrink-0" />
                ) : (
                  <CheckCircle2 className="w-12 h-12 text-finquest-blue-600 flex-shrink-0" />
                )}
                <div className="flex-1">
                  <h3 className={`text-xl font-bold mb-2 ${
                    currentScenario.options[selectedOption].isRecommended
                      ? 'text-green-800'
                      : 'text-finquest-blue-800'
                  }`}>
                    You chose: {currentScenario.options[selectedOption].text}
                  </h3>
                  {currentScenario.options[selectedOption].isRecommended && (
                    <p className="text-green-700">
                      Great choice! This is the recommended option based on your financial situation.
                    </p>
                  )}
                </div>
              </div>
            </Card>

            {/* Pros and Cons */}
            <Card className="p-6">
              <h3 className="font-bold text-finquest-blue-800 mb-4">
                Understanding This Choice
              </h3>
              
              <div className="grid md:grid-cols-2 gap-4">
                {/* Pros */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                    <h4 className="font-medium text-green-800">Pros</h4>
                  </div>
                  <div className="space-y-1">
                    {currentScenario.options[selectedOption].pros.map((pro, index) => (
                      <div key={index} className="flex items-start gap-2 text-sm">
                        <span className="text-green-600 mt-0.5">•</span>
                        <span className="text-finquest-blue-700">{pro}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Cons */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 mb-2">
                    <XCircle className="w-5 h-5 text-orange-600" />
                    <h4 className="font-medium text-orange-800">Cons</h4>
                  </div>
                  <div className="space-y-1">
                    {currentScenario.options[selectedOption].cons.map((con, index) => (
                      <div key={index} className="flex items-start gap-2 text-sm">
                        <span className="text-orange-600 mt-0.5">•</span>
                        <span className="text-finquest-blue-700">{con}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Financial Impact */}
              {(currentScenario.options[selectedOption].financialImpact.balanceChange ||
                currentScenario.options[selectedOption].financialImpact.incomeChange ||
                currentScenario.options[selectedOption].financialImpact.debtChange ||
                currentScenario.options[selectedOption].financialImpact.savingsChange) && (
                <div className="mt-4 p-4 bg-finquest-blue-50 rounded-lg">
                  <h4 className="font-medium text-finquest-blue-800 mb-2">Financial Impact:</h4>
                  <div className="flex flex-wrap gap-3">
                    {currentScenario.options[selectedOption].financialImpact.balanceChange && (
                      <div className="flex items-center gap-1 text-sm">
                        {currentScenario.options[selectedOption].financialImpact.balanceChange! > 0 ? (
                          <TrendingUp className="w-4 h-4 text-green-600" />
                        ) : (
                          <TrendingDown className="w-4 h-4 text-red-600" />
                        )}
                        <span className={currentScenario.options[selectedOption].financialImpact.balanceChange! > 0 ? 'text-green-700' : 'text-red-700'}>
                          Balance: {formatCurrency(currentScenario.options[selectedOption].financialImpact.balanceChange!)}
                        </span>
                      </div>
                    )}
                    {currentScenario.options[selectedOption].financialImpact.savingsChange && (
                      <div className="flex items-center gap-1 text-sm">
                        {currentScenario.options[selectedOption].financialImpact.savingsChange! > 0 ? (
                          <TrendingUp className="w-4 h-4 text-green-600" />
                        ) : (
                          <TrendingDown className="w-4 h-4 text-red-600" />
                        )}
                        <span className={currentScenario.options[selectedOption].financialImpact.savingsChange! > 0 ? 'text-green-700' : 'text-red-700'}>
                          Savings: {formatCurrency(currentScenario.options[selectedOption].financialImpact.savingsChange!)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </Card>

            {/* Roadmap */}
            <Card className="p-6 bg-gradient-to-r from-finquest-gold-50 to-finquest-blue-50 border-finquest-gold-200">
              <div className="flex items-start gap-3">
                <MapPin className="w-6 h-6 text-finquest-gold-600 flex-shrink-0 mt-1" />
                <div className="flex-1">
                  <h4 className="font-bold text-finquest-blue-800 mb-3">Your Roadmap</h4>
                  <div className="space-y-3">
                    {currentScenario.options[selectedOption].roadmap.map((step, index) => (
                      <div key={index} className="flex items-start gap-3">
                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-finquest-blue-600 text-white flex items-center justify-center font-bold">
                          {index + 1}
                        </div>
                        <p className="text-finquest-blue-700 pt-1">{step}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Card>

            {/* Overall Recommendation */}
            <Card className="p-6 bg-gradient-to-r from-finquest-blue-50 to-finquest-green-50">
              <div className="flex items-start gap-3">
                <Award className="w-6 h-6 text-finquest-blue-600 flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-bold text-finquest-blue-800 mb-2">Overall Recommendation</h4>
                  <p className="text-finquest-blue-700">{currentScenario.recommendation}</p>
                </div>
              </div>
            </Card>

            {/* Actions */}
            <div className="flex gap-3">
              <Button 
                onClick={handleAskAnother}
                className="flex-1"
                variant="outline"
              >
                Ask Another Question
              </Button>
            </div>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}
