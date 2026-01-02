/**
 * Quiz Generation Service
 * Generates financial quiz questions using Hugging Face API
 */

interface PlayerContext {
  balance: number;
  income: number;
  debt: number;
  savings: number;
  level: number;
  currentStage: string;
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
  category: 'budgeting' | 'investing' | 'debt-management' | 'savings' | 'career' | 'emergency-fund' | 'insurance' | 'taxes';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  options: QuizOption[];
  context?: string;
  learningPoint: string;
}

const HF_API_KEY = Deno.env.get('HUGGING_FACE_API_KEY') || '';
const HF_API_URL = 'https://api-inference.huggingface.co/models/';
const MODEL = 'mistralai/Mistral-7B-Instruct-v0.1';

/**
 * Generate quiz question using Hugging Face
 */
export async function generateQuizQuestion(playerContext: PlayerContext): Promise<QuizQuestion> {
  if (!HF_API_KEY) {
    console.log('Hugging Face API key not configured, using curated quiz');
    return generateCuratedQuiz(playerContext);
  }

  try {
    const prompt = buildQuizPrompt(playerContext);
    
    const response = await fetch(`${HF_API_URL}${MODEL}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${HF_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputs: prompt,
        parameters: {
          max_new_tokens: 800,
          temperature: 0.7,
          top_p: 0.9,
          return_full_text: false,
        },
      }),
    });

    if (!response.ok) {
      console.error(`Hugging Face API error: ${response.status}`);
      return generateCuratedQuiz(playerContext);
    }

    const data = await response.json();
    const generatedText = Array.isArray(data) ? data[0]?.generated_text : data.generated_text;

    const quiz = parseQuizResponse(generatedText, playerContext);
    return quiz;

  } catch (error) {
    console.error('Error generating quiz with Hugging Face:', error);
    return generateCuratedQuiz(playerContext);
  }
}

/**
 * Build prompt for quiz generation
 */
function buildQuizPrompt(context: PlayerContext): string {
  const difficulty = context.level <= 7 ? 'beginner' : context.level <= 14 ? 'intermediate' : 'advanced';
  
  return `You are a financial education expert creating quiz questions for Indian users learning personal finance.

Player Context:
- Level: ${context.level} (${difficulty})
- Monthly Income: ₹${context.income.toLocaleString('en-IN')}
- Balance: ₹${context.balance.toLocaleString('en-IN')}
- Savings: ₹${context.savings.toLocaleString('en-IN')}
- Debt: ₹${context.debt.toLocaleString('en-IN')}
- Life Stage: ${context.currentStage}

Create an educational financial quiz question with:
1. A realistic scenario relevant to their financial situation
2. Four multiple choice options (one best answer, one good answer, two poor answers)
3. Mark which option is the best choice and why
4. Explain the financial impact of each choice
5. Include a key learning point

Format as JSON:
{
  "title": "Brief question title",
  "scenario": "Detailed scenario description (2-3 sentences, Indian context with ₹)",
  "category": "budgeting|investing|debt-management|savings|career|emergency-fund|insurance|taxes",
  "difficulty": "${difficulty}",
  "options": [
    {
      "text": "Option A description",
      "isCorrect": true,
      "explanation": "Why this is the best choice",
      "financialImpact": {"balanceChange": -50000, "savingsChange": 50000},
      "reasoning": "Detailed reasoning (1-2 sentences)"
    },
    {
      "text": "Option B description",
      "isCorrect": false,
      "explanation": "Why this is not optimal",
      "financialImpact": {"debtChange": 50000},
      "reasoning": "What makes this suboptimal"
    }
  ],
  "learningPoint": "Key financial lesson from this question"
}`;
}

/**
 * Parse AI-generated quiz response
 */
function parseQuizResponse(aiResponse: string, context: PlayerContext): QuizQuestion {
  try {
    const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      
      return {
        id: `quiz-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        title: parsed.title || 'Financial Decision',
        scenario: parsed.scenario || 'What would you do in this situation?',
        category: parsed.category || 'budgeting',
        difficulty: parsed.difficulty || (context.level <= 7 ? 'beginner' : 'intermediate'),
        options: parsed.options || [],
        learningPoint: parsed.learningPoint || 'Making informed financial decisions is crucial for long-term success.'
      };
    }
  } catch (error) {
    console.error('Failed to parse quiz response:', error);
  }

  return generateCuratedQuiz(context);
}

/**
 * Generate curated quiz questions (fallback)
 */
function generateCuratedQuiz(context: PlayerContext): QuizQuestion {
  const quizBank: QuizQuestion[] = [
    {
      id: 'quiz-emergency-fund-1',
      title: 'Emergency Fund Planning',
      scenario: 'You have ₹2,00,000 in savings and want to build an emergency fund. Your monthly expenses are ₹40,000. How much should you ideally save as an emergency fund?',
      category: 'emergency-fund',
      difficulty: 'beginner',
      options: [
        {
          text: 'Save 6 months of expenses (₹2,40,000)',
          isCorrect: true,
          explanation: 'This is the gold standard for emergency funds. It provides adequate cushion for job loss, medical emergencies, or unexpected expenses.',
          financialImpact: { savingsChange: 40000 },
          reasoning: '6 months of expenses ensures you can handle most emergencies without going into debt. This is a widely recommended financial practice.'
        },
        {
          text: 'Save 3 months of expenses (₹1,20,000)',
          isCorrect: false,
          explanation: 'While 3 months is a good start, it may not be sufficient for major emergencies like extended job loss or serious medical issues.',
          financialImpact: { savingsChange: 20000 },
          reasoning: 'This is better than nothing but doesn\'t provide enough security for larger emergencies.'
        },
        {
          text: 'Save 1 month of expenses (₹40,000)',
          isCorrect: false,
          explanation: 'One month is too little. Most emergencies take longer to resolve, and you\'d likely need to take on debt.',
          financialImpact: { savingsChange: 10000, debtChange: 30000 },
          reasoning: 'This amount won\'t cover most emergencies and could force you into debt.'
        },
        {
          text: 'Invest everything for higher returns',
          isCorrect: false,
          explanation: 'Having no emergency fund is risky. Emergencies will force you to sell investments at a loss or take high-interest loans.',
          financialImpact: { balanceChange: 20000, debtChange: 80000 },
          reasoning: 'No emergency fund means you\'re one crisis away from financial disaster.'
        }
      ],
      learningPoint: 'An emergency fund of 6 months\' expenses is essential for financial security. It prevents you from going into debt during crises.'
    },
    {
      id: 'quiz-debt-management-1',
      title: 'Credit Card Debt Strategy',
      scenario: 'You have ₹1,00,000 in credit card debt at 36% annual interest and ₹50,000 in savings. You receive a ₹1,20,000 bonus. What should you do?',
      category: 'debt-management',
      difficulty: 'intermediate',
      options: [
        {
          text: 'Pay off the entire credit card debt (₹1,00,000)',
          isCorrect: true,
          explanation: 'Credit card debt at 36% interest is extremely expensive. Paying it off immediately saves you ₹36,000 per year in interest.',
          financialImpact: { balanceChange: 20000, debtChange: -100000 },
          reasoning: 'Eliminating high-interest debt is almost always the best financial move. The 36% you save is better than any investment return.'
        },
        {
          text: 'Pay 50% of debt, invest 50% in stocks',
          isCorrect: false,
          explanation: 'While diversification sounds good, the 36% credit card interest will eat up any investment gains. Debt should come first.',
          financialImpact: { debtChange: -50000, savingsChange: 60000 },
          reasoning: 'Even good stock returns of 15% can\'t match the 36% interest you\'re paying on credit card debt.'
        },
        {
          text: 'Invest entire bonus in mutual funds',
          isCorrect: false,
          explanation: 'Investing while carrying high-interest debt is financially inefficient. You\'re losing money on the interest differential.',
          financialImpact: { savingsChange: 120000, debtChange: 36000 },
          reasoning: 'The math doesn\'t work: paying 36% interest while earning maybe 12% returns means you\'re losing 24%.'
        },
        {
          text: 'Keep bonus in savings account',
          isCorrect: false,
          explanation: 'Savings accounts earn 3-4% while credit card debt costs 36%. You\'re losing 32% annually by not paying off the debt.',
          financialImpact: { balanceChange: 120000, debtChange: 36000 },
          reasoning: 'This is the worst option - you\'re actively losing money every day the debt remains unpaid.'
        }
      ],
      learningPoint: 'Always pay off high-interest debt before investing. The guaranteed "return" from avoiding 36% interest beats any investment.'
    },
    {
      id: 'quiz-investing-1',
      title: 'Investment Strategy',
      scenario: 'You are 25 years old with ₹2,00,000 to invest for retirement (40 years away). You have a stable job and emergency fund. Where should you invest?',
      category: 'investing',
      difficulty: 'intermediate',
      options: [
        {
          text: 'Invest 80% in equity mutual funds, 20% in debt',
          isCorrect: true,
          explanation: 'At 25, you have 40 years to ride out market volatility. Equity historically gives 12-15% returns over long periods, perfect for retirement.',
          financialImpact: { savingsChange: -200000, balanceChange: 2800000 },
          reasoning: 'Young investors should be aggressive. Time is your biggest asset - it allows you to recover from market downturns.'
        },
        {
          text: 'Keep everything in Fixed Deposits',
          isCorrect: false,
          explanation: 'FDs give 6-7% returns, which barely beats inflation. Over 40 years, you\'ll miss out on significant wealth creation from equities.',
          financialImpact: { savingsChange: -200000, balanceChange: 800000 },
          reasoning: 'FDs are too conservative for a 25-year-old. Inflation will erode most of your returns.'
        },
        {
          text: 'Invest in real estate',
          isCorrect: false,
          explanation: '₹2 lakhs is too little for real estate. Also, property is illiquid and comes with maintenance costs and taxes.',
          financialImpact: { savingsChange: -200000, balanceChange: 400000 },
          reasoning: 'Real estate needs much more capital and isn\'t suitable for small amounts or first-time young investors.'
        },
        {
          text: 'Buy individual stocks',
          isCorrect: false,
          explanation: 'Stock picking is risky and time-consuming. Most individual investors underperform diversified mutual funds.',
          financialImpact: { savingsChange: -200000, balanceChange: 0 },
          reasoning: 'Without expertise, individual stocks can lead to losses. Mutual funds provide diversification and professional management.'
        }
      ],
      learningPoint: 'Young investors with long time horizons should invest aggressively in equity through mutual funds for maximum wealth creation.'
    },
    {
      id: 'quiz-budgeting-1',
      title: 'The 50/30/20 Rule',
      scenario: 'You earn ₹60,000 per month. According to the 50/30/20 budgeting rule, how should you allocate your income?',
      category: 'budgeting',
      difficulty: 'beginner',
      options: [
        {
          text: '₹30,000 needs, ₹18,000 wants, ₹12,000 savings',
          isCorrect: true,
          explanation: 'This follows the 50/30/20 rule perfectly: 50% for needs, 30% for wants, 20% for savings and debt repayment.',
          financialImpact: { balanceChange: 18000, savingsChange: 12000 },
          reasoning: 'The 50/30/20 rule is a proven budgeting framework that balances current lifestyle with future financial security.'
        },
        {
          text: '₹50,000 needs, ₹10,000 wants, ₹0 savings',
          isCorrect: false,
          explanation: 'Spending all your income with no savings leaves you vulnerable to emergencies and unable to build wealth.',
          financialImpact: { balanceChange: 10000 },
          reasoning: 'Without savings, you have no financial cushion and can\'t work toward long-term goals.'
        },
        {
          text: '₹20,000 needs, ₹10,000 wants, ₹30,000 savings',
          isCorrect: false,
          explanation: 'While high savings seem good, allocating only ₹20,000 for needs is unrealistic for most people and unsustainable.',
          financialImpact: { savingsChange: 30000, balanceChange: -10000 },
          reasoning: 'Extreme frugality on needs can lead to burnout and is difficult to maintain long-term.'
        },
        {
          text: '₹40,000 wants, ₹15,000 needs, ₹5,000 savings',
          isCorrect: false,
          explanation: 'Prioritizing wants over needs and barely saving is a recipe for financial instability.',
          financialImpact: { balanceChange: -5000, savingsChange: 5000 },
          reasoning: 'This backwards approach leaves you with insufficient funds for necessities and minimal savings.'
        }
      ],
      learningPoint: 'The 50/30/20 rule (50% needs, 30% wants, 20% savings) is a simple and effective budgeting framework for financial health.'
    },
    {
      id: 'quiz-insurance-1',
      title: 'Life Insurance Selection',
      scenario: 'You are 28, married, with a home loan of ₹40 lakhs. You want life insurance. Which option makes the most financial sense?',
      category: 'insurance',
      difficulty: 'intermediate',
      options: [
        {
          text: 'Term insurance for ₹1 crore (₹12,000/year premium)',
          isCorrect: true,
          explanation: 'Term insurance offers maximum coverage at minimum cost. ₹1 crore covers your loan and provides for your family at just ₹12,000/year.',
          financialImpact: { balanceChange: -12000 },
          reasoning: 'Term insurance is pure protection - low cost, high coverage. Perfect for young families with liabilities.'
        },
        {
          text: 'Endowment plan ₹25 lakhs (₹50,000/year premium)',
          isCorrect: false,
          explanation: 'Endowment plans mix insurance and investment poorly. Returns are low (5-6%) and coverage is inadequate for your ₹40 lakh loan.',
          financialImpact: { balanceChange: -50000, savingsChange: 25000 },
          reasoning: 'Expensive, low coverage, poor returns. You can get better insurance and investment separately.'
        },
        {
          text: 'ULIP for ₹30 lakhs (₹60,000/year premium)',
          isCorrect: false,
          explanation: 'ULIPs have high charges, lock-in periods, and inadequate coverage. ₹30 lakhs won\'t cover your ₹40 lakh loan.',
          financialImpact: { balanceChange: -60000, savingsChange: 20000 },
          reasoning: 'ULIPs are complex, expensive, and provide neither good insurance nor good returns.'
        },
        {
          text: 'No insurance, invest the money instead',
          isCorrect: false,
          explanation: 'If something happens to you, your family faces ₹40 lakh debt with no income. Insurance is essential with liabilities.',
          financialImpact: { savingsChange: 12000, debtChange: 4000000 },
          reasoning: 'This is extremely risky. Your family could lose everything if something happens to you.'
        }
      ],
      learningPoint: 'Term insurance is the most cost-effective life insurance. Keep insurance and investment separate for maximum benefit.'
    },
    {
      id: 'quiz-career-1',
      title: 'Salary Negotiation',
      scenario: 'You received a job offer for ₹10 lakhs per year. The market rate for your skills is ₹12 lakhs. The company seems eager to hire you. What should you do?',
      category: 'career',
      difficulty: 'intermediate',
      options: [
        {
          text: 'Negotiate for ₹12 lakhs with evidence of market rates',
          isCorrect: true,
          explanation: 'Professional negotiation with data is expected. You can gain ₹2 lakhs/year, which compounds over your career.',
          financialImpact: { incomeChange: 16667 },
          reasoning: 'Negotiating is professional and expected. Over 5 years, this is ₹10 lakhs more in earnings and retirement savings.'
        },
        {
          text: 'Accept ₹10 lakhs immediately',
          isCorrect: false,
          explanation: 'Accepting the first offer leaves money on the table. You\'re worth ₹12 lakhs and should negotiate.',
          financialImpact: { incomeChange: 0 },
          reasoning: 'Not negotiating costs you ₹2 lakhs/year. Companies expect negotiation and often have room to increase.'
        },
        {
          text: 'Demand ₹15 lakhs or reject the offer',
          isCorrect: false,
          explanation: 'Demanding above market rate without justification appears unreasonable and could cost you the offer.',
          financialImpact: { incomeChange: 0, balanceChange: -50000 },
          reasoning: 'Unrealistic demands can backfire. Negotiate professionally within market rates.'
        },
        {
          text: 'Ask friends to negotiate on your behalf',
          isCorrect: false,
          explanation: 'Salary negotiation should be done personally and professionally. Using intermediaries appears unprofessional.',
          financialImpact: { incomeChange: 0 },
          reasoning: 'This makes you look inexperienced and damages your professional image before you even start.'
        }
      ],
      learningPoint: 'Always negotiate your salary professionally with market data. The difference compounds significantly over your career.'
    },
    {
      id: 'quiz-taxes-1',
      title: 'Tax-Saving Investment',
      scenario: 'You need to save ₹1.5 lakhs in taxes under Section 80C. You have ₹1.5 lakhs to invest. Which option is best?',
      category: 'taxes',
      difficulty: 'intermediate',
      options: [
        {
          text: 'ELSS mutual funds (equity-linked, 3-year lock-in)',
          isCorrect: true,
          explanation: 'ELSS has the shortest lock-in (3 years) among 80C options and historically gives 12-15% returns through equity exposure.',
          financialImpact: { savingsChange: -150000, balanceChange: 225000 },
          reasoning: 'ELSS combines tax saving with wealth creation. Shortest lock-in and highest potential returns among 80C options.'
        },
        {
          text: 'PPF (15-year lock-in, 7-8% returns)',
          isCorrect: false,
          explanation: 'PPF is safe but has a very long 15-year lock-in. Returns are low and don\'t beat inflation by much.',
          financialImpact: { savingsChange: -150000, balanceChange: 180000 },
          reasoning: 'Too conservative for young investors. Long lock-in period limits flexibility.'
        },
        {
          text: 'Traditional life insurance (₹1.5L premium)',
          isCorrect: false,
          explanation: 'Insurance-cum-investment products give poor returns (4-6%) and inadequate coverage. Not optimal for either goal.',
          financialImpact: { balanceChange: -150000, savingsChange: 60000 },
          reasoning: 'Worst option - expensive, poor returns, low coverage. Keep insurance and investment separate.'
        },
        {
          text: 'Fixed Deposits (5-year tax-saver FD)',
          isCorrect: false,
          explanation: 'Tax-saver FDs give 6-7% returns and are fully taxable at maturity. You\'re not really saving much tax.',
          financialImpact: { savingsChange: -150000, balanceChange: 105000 },
          reasoning: 'Limited returns that don\'t beat inflation meaningfully. Taxable interest reduces benefit.'
        }
      ],
      learningPoint: 'ELSS mutual funds offer the best combination of tax savings, returns, and liquidity among Section 80C options.'
    },
    {
      id: 'quiz-savings-1',
      title: 'Savings Account Interest',
      scenario: 'You keep ₹5 lakhs in a savings account earning 3% interest. You could move it to a liquid mutual fund earning 6%. Why should you consider switching?',
      category: 'savings',
      difficulty: 'beginner',
      options: [
        {
          text: 'Switch to liquid fund for 2x returns (₹30,000 vs ₹15,000)',
          isCorrect: true,
          explanation: 'Liquid funds are as safe as savings accounts but earn double the returns. You gain ₹15,000 extra per year with same-day withdrawal.',
          financialImpact: { savingsChange: -500000, balanceChange: 530000 },
          reasoning: 'Liquid funds offer savings account safety with fixed deposit returns. No reason to leave money idle in savings account.'
        },
        {
          text: 'Keep in savings account for instant access',
          isCorrect: false,
          explanation: 'Liquid funds also provide instant access (same-day withdrawal) but with better returns. You\'re losing ₹15,000/year unnecessarily.',
          financialImpact: { balanceChange: 15000 },
          reasoning: 'Misconception about access. Liquid funds are equally accessible but more profitable.'
        },
        {
          text: 'Put everything in stocks for 15% returns',
          isCorrect: false,
          explanation: 'Stocks are risky and volatile. Emergency funds should be in safe, liquid instruments, not the stock market.',
          financialImpact: { savingsChange: -500000, balanceChange: 0 },
          reasoning: 'Too risky for emergency funds. You might need to sell at a loss during emergencies.'
        },
        {
          text: 'Lock money in 5-year FD for 7% returns',
          isCorrect: false,
          explanation: 'FDs lock your money for years. Emergency funds must be liquid and accessible when needed.',
          financialImpact: { savingsChange: -500000, balanceChange: -50000 },
          reasoning: 'Defeats the purpose of emergency funds. You can\'t access locked FDs in emergencies without penalty.'
        }
      ],
      learningPoint: 'Liquid mutual funds offer the perfect balance for emergency funds - safety of savings account with returns close to FDs and instant access.'
    }
  ];

  // Select quiz based on player level and context
  const difficulty = context.level <= 7 ? 'beginner' : context.level <= 14 ? 'intermediate' : 'advanced';
  const appropriateQuizzes = quizBank.filter(q => q.difficulty === difficulty);
  
  // If player has high debt, prioritize debt-management quizzes
  if (context.debt > context.income * 2) {
    const debtQuiz = appropriateQuizzes.find(q => q.category === 'debt-management');
    if (debtQuiz) return debtQuiz;
  }
  
  // If player has low savings, prioritize emergency fund/savings quizzes
  if (context.savings < context.income * 3) {
    const savingsQuiz = appropriateQuizzes.find(q => 
      q.category === 'emergency-fund' || q.category === 'savings'
    );
    if (savingsQuiz) return savingsQuiz;
  }
  
  // Otherwise, return random appropriate quiz
  const randomIndex = Math.floor(Math.random() * (appropriateQuizzes.length || quizBank.length));
  return appropriateQuizzes[randomIndex] || quizBank[randomIndex];
}
