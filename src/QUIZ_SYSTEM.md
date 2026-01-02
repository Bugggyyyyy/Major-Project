# FinQuest Quiz System

## Overview

FinQuest has been transformed into an educational quiz-based financial learning app where users:
- Answer financial quiz questions with multiple choice options
- Learn which financial decisions are best and why
- Progress through 20 levels by answering questions correctly
- Track their quiz performance and financial metrics

## Key Features

### 1. Quiz-Based Learning
- **AI-Generated Questions**: Uses Hugging Face API to generate personalized quiz questions based on player context
- **Curated Question Bank**: Falls back to 8 high-quality curated questions when AI is unavailable
- **Multiple Choice Format**: Each question has 4 options with one best answer
- **Educational Feedback**: Shows why each option is good or bad, not just correct/incorrect

### 2. Progression System
- **Max Level 20**: Players can reach a maximum of Level 20
- **Dynamic XP**: XP earned varies by difficulty (30 for beginner, 50 for intermediate, 80 for advanced)
- **Progressive Difficulty**: Questions adapt to player level (beginner: 1-7, intermediate: 8-14, advanced: 15-20)

### 3. Supabase Integration
- **User Profiles**: Saved to backend with all progress data
- **Quiz History**: Tracks all quiz attempts and results
- **Auto-Save**: Profile automatically saves every 30 seconds
- **Persistent Storage**: Uses Supabase KV store for data persistence

### 4. Question Categories
- Budgeting
- Investing
- Debt Management
- Savings
- Career
- Emergency Fund
- Insurance
- Taxes

## Technical Architecture

### Frontend (`/`)
- `App.tsx`: Main app with Supabase integration and max level logic
- `components/QuizScreen.tsx`: New quiz interface with feedback system
- `components/EventScreen.tsx`: Wrapper that renders QuizScreen
- `services/api.ts`: API client for backend communication

### Backend (`/supabase/functions/server/`)
- `index.tsx`: Hono server with quiz and profile endpoints
- `quiz.tsx`: Quiz generation service using Hugging Face API

### API Endpoints
- `GET /profile/:userId` - Get user profile
- `POST /profile` - Save/update user profile
- `POST /quiz/generate` - Generate new quiz question
- `POST /quiz/result` - Save quiz result
- `GET /quiz/history/:userId` - Get quiz history

## Environment Variables

### HUGGING_FACE_API_KEY
The Hugging Face API key is required for AI-generated questions. When not configured, the app falls back to curated questions.

**Setup Instructions:**
1. Get a free API key from https://huggingface.co/settings/tokens
2. In the Figma Make UI, the modal will appear to upload this key
3. The key is stored securely as HUGGING_FACE_API_KEY environment variable

## Quiz Question Format

```typescript
{
  id: string;
  title: string;
  scenario: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  options: [
    {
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
  ];
  learningPoint: string;
}
```

## Level Progression

| Level Range | Difficulty | XP per Level | Life Stage |
|------------|-----------|--------------|------------|
| 1-7 | Beginner | 200-900 | Student → First Job |
| 8-14 | Intermediate | 1000-1600 | First Job → Wealth Building |
| 15-20 | Advanced | 1700-2100 | Wealth Building → Retirement |

## Curated Question Topics

1. **Emergency Fund Planning** - Understanding 6-month emergency fund requirement
2. **Credit Card Debt Strategy** - Prioritizing high-interest debt payoff
3. **Investment Strategy** - Age-appropriate asset allocation
4. **Budgeting (50/30/20 Rule)** - Balanced budget framework
5. **Life Insurance Selection** - Term vs endowment vs ULIP comparison
6. **Salary Negotiation** - Professional negotiation techniques
7. **Tax-Saving Investment** - ELSS vs PPF vs traditional insurance
8. **Savings Account Interest** - Liquid funds vs savings accounts

## Future Enhancements

- Leaderboard system
- Achievement badges based on quiz performance
- Social features (share results, challenge friends)
- Personalized learning paths based on weak areas
- More question categories (real estate, crypto, etc.)
- Timed challenges and streak bonuses
