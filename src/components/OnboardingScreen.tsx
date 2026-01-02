'use client';

import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card } from './ui/card';
import { Sparkles, TrendingUp, Wallet, CreditCard, PiggyBank, ArrowRight, ArrowLeft } from 'lucide-react';

interface FinancialData {
  name: string;
  balance: number;
  income: number;
  debt: number;
  savings: number;
  savingsGoal: number;
}

interface OnboardingScreenProps {
  onComplete: (data: FinancialData) => void;
}

export function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<FinancialData>({
    name: '',
    balance: 0,
    income: 0,
    debt: 0,
    savings: 0,
    savingsGoal: 1000000, // Default ₹10,00,000
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const validateStep = (currentStep: number) => {
    const newErrors: { [key: string]: string } = {};

    if (currentStep === 1) {
      if (!formData.name.trim()) {
        newErrors.name = 'Name is required';
      }
    } else if (currentStep === 2) {
      if (formData.balance < 0) {
        newErrors.balance = 'Balance cannot be negative';
      }
      if (formData.income <= 0) {
        newErrors.income = 'Please enter your annual income';
      }
    } else if (currentStep === 3) {
      if (formData.debt < 0) {
        newErrors.debt = 'Debt cannot be negative';
      }
      if (formData.savings < 0) {
        newErrors.savings = 'Savings cannot be negative';
      }
      if (formData.savingsGoal <= 0) {
        newErrors.savingsGoal = 'Please set a savings goal';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      if (step === 3) {
        onComplete(formData);
      } else {
        setStep(step + 1);
      }
    }
  };

  const handleBack = () => {
    setStep(step - 1);
  };

  const updateField = (field: keyof FinancialData, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-finquest-blue-50 via-finquest-background to-finquest-green-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-finquest-blue-500 to-finquest-green-500 flex items-center justify-center">
              <Sparkles className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-4xl text-finquest-blue-800">FinQuest</h1>
          </div>
          <p className="text-finquest-blue-600">Let's set up your financial profile</p>
        </div>

        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-center gap-2">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`h-2 rounded-full transition-all ${
                  s === step
                    ? 'w-12 bg-finquest-blue-600'
                    : s < step
                    ? 'w-8 bg-finquest-green-500'
                    : 'w-8 bg-finquest-blue-200'
                }`}
              />
            ))}
          </div>
          <p className="text-center text-sm text-finquest-blue-600 mt-2">
            Step {step} of 3
          </p>
        </div>

        {/* Form Card */}
        <Card className="p-8 lg:p-12 border border-finquest-blue-100">
          {/* Step 1: Basic Info */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="text-center mb-6">
                <h2 className="text-2xl text-finquest-blue-800 mb-2">Welcome to FinQuest!</h2>
                <p className="text-finquest-blue-600">First, tell us your name</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="name" className="text-finquest-blue-700">
                  Your Name *
                </Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Enter your name"
                  value={formData.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  className={`h-12 bg-finquest-blue-50 border-finquest-blue-200 focus:border-finquest-blue-400 focus:ring-finquest-blue-400 ${
                    errors.name ? 'border-red-400' : ''
                  }`}
                />
                {errors.name && (
                  <p className="text-sm text-red-500">{errors.name}</p>
                )}
              </div>
            </div>
          )}

          {/* Step 2: Income and Balance */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="text-center mb-6">
                <h2 className="text-2xl text-finquest-blue-800 mb-2">Your Income & Balance</h2>
                <p className="text-finquest-blue-600">This helps us personalize your learning journey</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="income" className="text-finquest-blue-700 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  Annual Income (₹) *
                </Label>
                <Input
                  id="income"
                  type="number"
                  placeholder="e.g., 500000"
                  value={formData.income || ''}
                  onChange={(e) => updateField('income', parseInt(e.target.value) || 0)}
                  className={`h-12 bg-finquest-blue-50 border-finquest-blue-200 focus:border-finquest-blue-400 focus:ring-finquest-blue-400 ${
                    errors.income ? 'border-red-400' : ''
                  }`}
                />
                {errors.income && (
                  <p className="text-sm text-red-500">{errors.income}</p>
                )}
                {formData.income > 0 && (
                  <p className="text-sm text-finquest-blue-600">
                    That's {formatCurrency(formData.income)} per year
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="balance" className="text-finquest-blue-700 flex items-center gap-2">
                  <Wallet className="w-4 h-4" />
                  Current Account Balance (₹)
                </Label>
                <Input
                  id="balance"
                  type="number"
                  placeholder="e.g., 50000"
                  value={formData.balance || ''}
                  onChange={(e) => updateField('balance', parseInt(e.target.value) || 0)}
                  className={`h-12 bg-finquest-blue-50 border-finquest-blue-200 focus:border-finquest-blue-400 focus:ring-finquest-blue-400 ${
                    errors.balance ? 'border-red-400' : ''
                  }`}
                />
                {errors.balance && (
                  <p className="text-sm text-red-500">{errors.balance}</p>
                )}
                {formData.balance > 0 && (
                  <p className="text-sm text-finquest-green-600">
                    {formatCurrency(formData.balance)} available
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Step 3: Debt, Savings & Goals */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="text-center mb-6">
                <h2 className="text-2xl text-finquest-blue-800 mb-2">Debt, Savings & Goals</h2>
                <p className="text-finquest-blue-600">Complete your financial profile</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="debt" className="text-finquest-blue-700 flex items-center gap-2">
                  <CreditCard className="w-4 h-4" />
                  Total Debt (₹)
                </Label>
                <Input
                  id="debt"
                  type="number"
                  placeholder="e.g., 100000 (enter 0 if no debt)"
                  value={formData.debt || ''}
                  onChange={(e) => updateField('debt', parseInt(e.target.value) || 0)}
                  className={`h-12 bg-finquest-blue-50 border-finquest-blue-200 focus:border-finquest-blue-400 focus:ring-finquest-blue-400 ${
                    errors.debt ? 'border-red-400' : ''
                  }`}
                />
                {errors.debt && (
                  <p className="text-sm text-red-500">{errors.debt}</p>
                )}
                <p className="text-sm text-finquest-blue-600">
                  Include loans, credit cards, etc.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="savings" className="text-finquest-blue-700 flex items-center gap-2">
                  <PiggyBank className="w-4 h-4" />
                  Current Savings (₹)
                </Label>
                <Input
                  id="savings"
                  type="number"
                  placeholder="e.g., 200000"
                  value={formData.savings || ''}
                  onChange={(e) => updateField('savings', parseInt(e.target.value) || 0)}
                  className={`h-12 bg-finquest-blue-50 border-finquest-blue-200 focus:border-finquest-blue-400 focus:ring-finquest-blue-400 ${
                    errors.savings ? 'border-red-400' : ''
                  }`}
                />
                {errors.savings && (
                  <p className="text-sm text-red-500">{errors.savings}</p>
                )}
                {formData.savings > 0 && (
                  <p className="text-sm text-finquest-green-600">
                    Great! You have {formatCurrency(formData.savings)} saved
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="savingsGoal" className="text-finquest-blue-700 flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  Savings Goal (₹) *
                </Label>
                <Input
                  id="savingsGoal"
                  type="number"
                  placeholder="e.g., 1000000"
                  value={formData.savingsGoal || ''}
                  onChange={(e) => updateField('savingsGoal', parseInt(e.target.value) || 0)}
                  className={`h-12 bg-finquest-blue-50 border-finquest-blue-200 focus:border-finquest-blue-400 focus:ring-finquest-blue-400 ${
                    errors.savingsGoal ? 'border-red-400' : ''
                  }`}
                />
                {errors.savingsGoal && (
                  <p className="text-sm text-red-500">{errors.savingsGoal}</p>
                )}
                {formData.savingsGoal > 0 && (
                  <p className="text-sm text-finquest-gold-600">
                    Your goal: {formatCurrency(formData.savingsGoal)}
                  </p>
                )}
              </div>

              {/* Summary */}
              <div className="mt-6 p-4 bg-finquest-blue-50 rounded-lg border border-finquest-blue-200">
                <p className="text-sm text-finquest-blue-700 mb-2">
                  <strong>Summary:</strong>
                </p>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-finquest-blue-600">Net Worth:</span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-finquest-blue-800">
                      {formatCurrency((formData.balance || 0) + (formData.savings || 0) - (formData.debt || 0))}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex gap-3 mt-8">
            {step > 1 && (
              <Button
                type="button"
                onClick={handleBack}
                variant="outline"
                className="flex-1 h-12"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            )}
            <Button
              onClick={handleNext}
              className="flex-1 h-12 bg-gradient-to-r from-finquest-blue-600 to-finquest-green-600 hover:from-finquest-blue-700 hover:to-finquest-green-700 text-white"
            >
              {step === 3 ? 'Start Learning!' : 'Next'}
              {step < 3 && <ArrowRight className="w-4 h-4 ml-2" />}
            </Button>
          </div>
        </Card>

        {/* Privacy Note */}
        <p className="text-xs text-center text-finquest-blue-600 mt-4">
          Your financial data is used only to personalize your learning experience. All values can be updated later.
        </p>
      </div>
    </div>
  );
}
