'use client';

import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Sparkles, TrendingUp, Trophy, Shield } from 'lucide-react';

interface AuthScreenProps {
  onAuthenticate: (name: string, financialData?: {
    balance: number;
    income: number;
    debt: number;
    savings: number;
    savingsGoal: number;
  }) => void;
}

export function AuthScreen({ onAuthenticate }: AuthScreenProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!isLogin && !name.trim()) {
      newErrors.name = 'Name is required';
    }
    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Please enter a valid email';
    }
    if (!password.trim()) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onAuthenticate(name || email.split('@')[0]);
    }
  };

  const features = [
    { icon: Trophy, text: 'Master financial concepts through quizzes' },
    { icon: TrendingUp, text: 'Track your progress to Level 20' },
    { icon: Shield, text: 'Learn which financial decisions are best' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-finquest-blue-50 via-finquest-background to-finquest-green-50 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl grid lg:grid-cols-2 gap-8 items-center">
        {/* Left side - Branding & Features (hidden on mobile) */}
        <div className="hidden lg:block space-y-8 p-8">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-finquest-blue-500 to-finquest-green-500 flex items-center justify-center">
                <Sparkles className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-4xl text-finquest-blue-800">FinQuest</h1>
                <p className="text-finquest-blue-600">Master Financial Wisdom</p>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <h2 className="text-2xl text-finquest-blue-800">
              Learn finance through interactive quizzes
            </h2>
            <div className="space-y-4">
              {features.map((feature, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-finquest-blue-100 flex items-center justify-center flex-shrink-0">
                    <feature.icon className="w-5 h-5 text-finquest-blue-600" />
                  </div>
                  <p className="text-finquest-blue-700 pt-2">{feature.text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gradient-to-r from-finquest-gold-100 to-finquest-gold-50 rounded-2xl p-6 border border-finquest-gold-200">
            <p className="text-finquest-gold-800">
              "FinQuest quizzes taught me the difference between good and bad financial decisions. I'm now at Level 15!"
            </p>
            <p className="text-finquest-gold-700 mt-2">— Priya, Advanced Learner</p>
          </div>
        </div>

        {/* Right side - Auth Form */}
        <div className="w-full">
          <div className="bg-finquest-card rounded-3xl shadow-2xl p-8 lg:p-12 border border-finquest-blue-100">
            {/* Mobile Logo */}
            <div className="lg:hidden flex items-center justify-center gap-2 mb-8">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-finquest-blue-500 to-finquest-green-500 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl text-finquest-blue-800">FinQuest</h1>
            </div>

            {/* Tab Toggle */}
            <div className="flex gap-2 mb-8 bg-finquest-blue-50 p-1.5 rounded-xl">
              <button
                type="button"
                onClick={() => setIsLogin(true)}
                className={`flex-1 py-2.5 rounded-lg transition-all ${
                  isLogin
                    ? 'bg-white shadow-sm text-finquest-blue-700'
                    : 'text-finquest-blue-600 hover:text-finquest-blue-700'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => setIsLogin(false)}
                className={`flex-1 py-2.5 rounded-lg transition-all ${
                  !isLogin
                    ? 'bg-white shadow-sm text-finquest-blue-700'
                    : 'text-finquest-blue-600 hover:text-finquest-blue-700'
                }`}
              >
                Sign Up
              </button>
            </div>

            {/* Welcome Message */}
            <div className="mb-8">
              <h2 className="text-2xl text-finquest-blue-800 mb-2">
                {isLogin ? 'Welcome back!' : 'Start your journey'}
              </h2>
              <p className="text-finquest-blue-600">
                {isLogin
                  ? 'Continue your financial adventure'
                  : 'Begin learning finance the fun way'}
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {!isLogin && (
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-finquest-blue-700">
                    Your Name
                  </Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={`h-12 bg-finquest-blue-50 border-finquest-blue-200 focus:border-finquest-blue-400 focus:ring-finquest-blue-400 ${
                      errors.name ? 'border-red-400' : ''
                    }`}
                  />
                  {errors.name && (
                    <p className="text-sm text-red-500">{errors.name}</p>
                  )}
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email" className="text-finquest-blue-700">
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`h-12 bg-finquest-blue-50 border-finquest-blue-200 focus:border-finquest-blue-400 focus:ring-finquest-blue-400 ${
                    errors.email ? 'border-red-400' : ''
                  }`}
                />
                {errors.email && (
                  <p className="text-sm text-red-500">{errors.email}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-finquest-blue-700">
                  Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`h-12 bg-finquest-blue-50 border-finquest-blue-200 focus:border-finquest-blue-400 focus:ring-finquest-blue-400 ${
                    errors.password ? 'border-red-400' : ''
                  }`}
                />
                {errors.password && (
                  <p className="text-sm text-red-500">{errors.password}</p>
                )}
              </div>

              {isLogin && (
                <div className="flex items-center justify-end">
                  <button
                    type="button"
                    className="text-sm text-finquest-blue-600 hover:text-finquest-blue-700"
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              <Button
                type="submit"
                className="w-full h-12 bg-gradient-to-r from-finquest-blue-600 to-finquest-green-600 hover:from-finquest-blue-700 hover:to-finquest-green-700 text-white shadow-lg hover:shadow-xl transition-all"
              >
                {isLogin ? 'Login to FinQuest' : 'Create Account'}
              </Button>
            </form>

            {/* Demo Account */}
            {isLogin && (
              <div className="mt-6 p-4 bg-finquest-gold-50 rounded-xl border border-finquest-gold-200">
                <p className="text-sm text-finquest-gold-800">
                  <strong>Demo Account:</strong> Just click Login to try the app!
                </p>
              </div>
            )}

            {/* Terms */}
            {!isLogin && (
              <p className="mt-6 text-xs text-center text-finquest-blue-600">
                By signing up, you agree to our Terms of Service and Privacy Policy.
                FinQuest is for educational purposes only.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}