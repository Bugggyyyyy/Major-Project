/**
 * Hugging Face Service for FinQuest
 * Generates AI-powered financial life events using Hugging Face Inference API
 */

// API Configuration
const HF_API_KEY = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_HUGGING_FACE_API_KEY) || 'YOUR_HUGGING_FACE_API_KEY_HERE';
const HF_API_URL = 'https://api-inference.huggingface.co/models/';

// Using Mistral-7B for better financial content generation
const MODEL = 'mistralai/Mistral-7B-Instruct-v0.1';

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

/**
 * Generate a financial life event using Hugging Face API
 */
export async function generateLifeEvent(playerContext: PlayerContext): Promise<GeneratedEvent> {
  // Check if API key is configured
  if (HF_API_KEY === 'YOUR_HUGGING_FACE_API_KEY_HERE') {
    console.warn('Hugging Face API key not configured. Using mock event generation.');
    return generateMockEvent(playerContext);
  }

  try {
    const prompt = buildPrompt(playerContext);
    
    const response = await fetch(`${HF_API_URL}${MODEL}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${HF_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputs: prompt,
        parameters: {
          max_new_tokens: 500,
          temperature: 0.8,
          top_p: 0.9,
          return_full_text: false,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Hugging Face API error: ${response.status}`);
    }

    const data = await response.json();
    const generatedText = Array.isArray(data) ? data[0]?.generated_text : data.generated_text;

    // Parse the AI response
    const event = parseAIResponse(generatedText, playerContext);
    return event;

  } catch (error) {
    console.error('Error generating event with Hugging Face:', error);
    // Fallback to mock event
    return generateMockEvent(playerContext);
  }
}

/**
 * Build a prompt for the AI model
 */
function buildPrompt(context: PlayerContext): string {
  const debtToIncome = context.income > 0 ? (context.debt / context.income).toFixed(2) : '0';
  const savingsRate = context.balance + context.savings > 0 
    ? ((context.savings / (context.balance + context.savings)) * 100).toFixed(0)
    : '0';

  return `You are a financial simulator creating realistic life events for an Indian user. 

Player Context:
- Monthly Income: ₹${context.income.toLocaleString('en-IN')}
- Current Balance: ₹${context.balance.toLocaleString('en-IN')}
- Savings: ₹${context.savings.toLocaleString('en-IN')}
- Debt: ₹${context.debt.toLocaleString('en-IN')}
- Life Stage: ${context.currentStage}
- Debt-to-Income Ratio: ${debtToIncome}
- Savings Rate: ${savingsRate}%

Generate a realistic financial life event with:
1. Event title (brief, engaging)
2. Event description (2-3 sentences, Indian context)
3. Category: opportunity, challenge, milestone, expense, income, investment, or debt
4. Three decision options with financial impacts in Indian Rupees (₹)

Format your response as JSON:
{
  "title": "Event title here",
  "description": "Event description here",
  "category": "category here",
  "decisions": [
    {"text": "Option 1", "preview": "Impact preview", "balanceChange": 0, "incomeChange": 0},
    {"text": "Option 2", "preview": "Impact preview", "balanceChange": 0, "debtChange": 0},
    {"text": "Option 3", "preview": "Impact preview", "savingsChange": 0}
  ]
}`;
}

/**
 * Parse AI response and extract event data
 */
function parseAIResponse(aiResponse: string, context: PlayerContext): GeneratedEvent {
  try {
    // Try to extract JSON from the response
    const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      
      // Determine event type based on category and context
      const eventType = determineEventType(parsed.category, parsed.decisions);
      
      return {
        title: parsed.title || 'Financial Decision',
        description: parsed.description || 'A financial opportunity has appeared.',
        category: parsed.category || 'general',
        eventType: eventType,
        decisions: parsed.decisions || [],
      };
    }
  } catch (error) {
    console.error('Failed to parse AI response:', error);
  }

  // Fallback if parsing fails
  return generateMockEvent(context);
}

/**
 * Determine event type from category and decisions
 */
function determineEventType(
  category: string,
  decisions: any[]
): 'expense' | 'income' | 'investment' | 'debt' | 'career' | 'emergency' | 'purchase' | 'general' {
  if (category === 'challenge') return 'emergency';
  if (category === 'opportunity') return 'investment';
  if (category === 'income') return 'career';
  if (category === 'expense') return 'purchase';
  if (category === 'debt') return 'debt';
  
  // Analyze decisions for clues
  const decisionText = JSON.stringify(decisions).toLowerCase();
  if (decisionText.includes('emergency') || decisionText.includes('medical')) return 'emergency';
  if (decisionText.includes('career') || decisionText.includes('job')) return 'career';
  if (decisionText.includes('invest')) return 'investment';
  if (decisionText.includes('loan') || decisionText.includes('debt')) return 'debt';
  if (decisionText.includes('buy') || decisionText.includes('purchase')) return 'purchase';
  
  return 'general';
}

/**
 * Generate mock events for development and fallback
 */
function generateMockEvent(context: PlayerContext): GeneratedEvent {
  const events: GeneratedEvent[] = [
    {
      title: 'Festive Shopping Season',
      description: 'Diwali is approaching and you want to buy gifts for family and friends. You also need new clothes. How will you manage your festive expenses?',
      category: 'expense',
      eventType: 'purchase',
      decisions: [
        {
          text: 'Set a budget of ₹25,000',
          preview: '-₹25,000 balance, disciplined spending',
          balanceChange: -25000,
        },
        {
          text: 'Use credit card (pay EMI)',
          preview: '+₹35,000 debt, -₹3,000/month',
          debtChange: 35000,
        },
        {
          text: 'Shop smartly during sales',
          preview: '-₹15,000 balance, +₹5,000 savings',
          balanceChange: -15000,
          savingsChange: 5000,
        },
      ],
    },
    {
      title: 'Freelance Project Offer',
      description: 'A former colleague offers you a freelance web development project worth ₹80,000. It will require 40 hours of work over the next month, mostly on weekends.',
      category: 'opportunity',
      eventType: 'income',
      decisions: [
        {
          text: 'Accept the project',
          preview: '+₹80,000 balance, extra income',
          balanceChange: 80000,
        },
        {
          text: 'Negotiate to ₹1,00,000',
          preview: '+₹1,00,000 balance if successful',
          balanceChange: 100000,
        },
        {
          text: 'Decline to focus on upskilling',
          preview: '-₹10,000 course investment, +₹20,000 future income',
          balanceChange: -10000,
          incomeChange: 20000,
        },
      ],
    },
    {
      title: 'Medical Insurance Premium Due',
      description: 'Your annual health insurance premium of ₹18,000 is due. Given recent medical inflation, you are also considering upgrading your coverage.',
      category: 'expense',
      eventType: 'expense',
      decisions: [
        {
          text: 'Pay and continue current plan',
          preview: '-₹18,000 balance, adequate coverage',
          balanceChange: -18000,
        },
        {
          text: 'Upgrade to comprehensive plan',
          preview: '-₹35,000 balance, better protection',
          balanceChange: -35000,
        },
        {
          text: 'Skip this year (risky)',
          preview: '₹0 spent, no health coverage',
          balanceChange: 0,
        },
      ],
    },
    {
      title: 'Stock Market Opportunity',
      description: 'Your research shows a promising blue-chip stock is at a 12-month low. Analysts expect 15-20% returns in 6 months. You have excess savings to invest.',
      category: 'opportunity',
      eventType: 'investment',
      decisions: [
        {
          text: 'Invest ₹1,00,000 in stocks',
          preview: '-₹1,00,000 savings, potential +₹1,15,000 return',
          savingsChange: -100000,
          balanceChange: 115000,
        },
        {
          text: 'Start SIP of ₹10,000/month',
          preview: '-₹10,000/month, steady growth',
          savingsChange: -10000,
        },
        {
          text: 'Invest in mutual funds instead',
          preview: '-₹50,000 savings, safer returns',
          savingsChange: -50000,
          balanceChange: 58000,
        },
      ],
    },
    {
      title: 'Rental Property Opportunity',
      description: 'A friend is moving abroad and offering to rent their 2BHK apartment to you at ₹15,000/month, which is ₹5,000 below market rate. Your current rent is ₹12,000.',
      category: 'opportunity',
      eventType: 'expense',
      decisions: [
        {
          text: 'Move to the bigger apartment',
          preview: '-₹3,000/month rent, better space',
          balanceChange: -36000,
        },
        {
          text: 'Stay in current apartment',
          preview: '₹0 change, save the difference',
          balanceChange: 0,
          savingsChange: 36000,
        },
        {
          text: 'Negotiate to ₹13,000/month',
          preview: '-₹1,000/month, good deal',
          balanceChange: -12000,
        },
      ],
    },
    {
      title: 'Laptop Breakdown',
      description: 'Your 4-year-old laptop suddenly stopped working. Repair costs ₹15,000 but a new laptop with better specs costs ₹55,000. You work from home frequently.',
      category: 'challenge',
      eventType: 'emergency',
      decisions: [
        {
          text: 'Repair the old laptop',
          preview: '-₹15,000 balance, temporary fix',
          balanceChange: -15000,
        },
        {
          text: 'Buy new laptop (full payment)',
          preview: '-₹55,000 balance, long-term investment',
          balanceChange: -55000,
        },
        {
          text: 'Buy with EMI (0% interest)',
          preview: '+₹45,000 debt, -₹5,000/month for 9 months',
          debtChange: 45000,
        },
      ],
    },
    {
      title: 'Skill Development Workshop',
      description: 'A 3-day certification workshop on cloud computing is happening next month. It costs ₹25,000 but could boost your career prospects significantly.',
      category: 'opportunity',
      eventType: 'career',
      decisions: [
        {
          text: 'Enroll immediately',
          preview: '-₹25,000 balance, +₹30,000 income potential',
          balanceChange: -25000,
          incomeChange: 30000,
        },
        {
          text: 'Ask employer to sponsor',
          preview: '₹0 cost if approved, +₹30,000 income',
          balanceChange: 0,
          incomeChange: 30000,
        },
        {
          text: 'Take free online courses instead',
          preview: '₹0 cost, +₹10,000 income potential',
          balanceChange: 0,
          incomeChange: 10000,
        },
      ],
    },
    {
      title: 'Wedding Invitation',
      description: 'Your cousin is getting married in Goa next month. Attending will cost around ₹40,000 (travel, stay, gift). Not attending might strain family relationships.',
      category: 'expense',
      eventType: 'expense',
      decisions: [
        {
          text: 'Attend the wedding',
          preview: '-₹40,000 balance, strong family bonds',
          balanceChange: -40000,
        },
        {
          text: 'Attend only ceremonies (₹20,000)',
          preview: '-₹20,000 balance, shorter visit',
          balanceChange: -20000,
        },
        {
          text: 'Send gift and apologize',
          preview: '-₹8,000 balance, save on travel',
          balanceChange: -8000,
        },
      ],
    },
  ];

  // Choose event based on player's financial situation
  if (context.balance < 50000) {
    // Low balance - give income opportunities
    return events[1]; // Freelance project
  } else if (context.debt > context.income * 2) {
    // High debt - focus on debt management
    return events[2]; // Insurance premium (expense management)
  } else if (context.savings > 200000) {
    // Good savings - investment opportunities
    return events[3]; // Stock market
  } else {
    // Random event for variety
    const randomIndex = Math.floor(Math.random() * events.length);
    return events[randomIndex];
  }
}

/**
 * Generate event based on custom user input
 */
export async function generateEventFromInput(
  userInput: string,
  playerContext: PlayerContext
): Promise<GeneratedEvent> {
  // Check if API key is configured
  if (HF_API_KEY === 'YOUR_HUGGING_FACE_API_KEY_HERE') {
    console.warn('Hugging Face API key not configured. Using mock event generation.');
    return generateMockEventFromInput(userInput, playerContext);
  }

  try {
    const prompt = `You are a financial advisor helping an Indian user. They described this situation: "${userInput}"

Player's Financial Context:
- Monthly Income: ₹${playerContext.income.toLocaleString('en-IN')}
- Current Balance: ₹${playerContext.balance.toLocaleString('en-IN')}
- Savings: ₹${playerContext.savings.toLocaleString('en-IN')}
- Debt: ₹${playerContext.debt.toLocaleString('en-IN')}

Create a financial decision scenario with:
1. Clear title
2. Description relating to their input
3. Three realistic decision options with Indian Rupee amounts
4. Preview of financial impact for each option

Respond in JSON format:
{
  "title": "Title based on input",
  "description": "Detailed description",
  "category": "opportunity/challenge/expense",
  "decisions": [
    {"text": "Option 1", "preview": "Impact", "balanceChange": amount},
    {"text": "Option 2", "preview": "Impact", "debtChange": amount},
    {"text": "Option 3", "preview": "Impact", "savingsChange": amount}
  ]
}`;

    const response = await fetch(`${HF_API_URL}${MODEL}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${HF_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputs: prompt,
        parameters: {
          max_new_tokens: 500,
          temperature: 0.7,
          top_p: 0.9,
          return_full_text: false,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Hugging Face API error: ${response.status}`);
    }

    const data = await response.json();
    const generatedText = Array.isArray(data) ? data[0]?.generated_text : data.generated_text;

    return parseAIResponse(generatedText, playerContext);

  } catch (error) {
    console.error('Error generating event from input:', error);
    return generateMockEventFromInput(userInput, playerContext);
  }
}

/**
 * Generate mock event from user input (fallback)
 */
function generateMockEventFromInput(userInput: string, context: PlayerContext): GeneratedEvent {
  const lowerInput = userInput.toLowerCase();
  
  // Detect keywords and generate appropriate event
  if (lowerInput.includes('car') || lowerInput.includes('vehicle')) {
    return {
      title: 'Vehicle Purchase Decision',
      description: `Based on your input: "${userInput}". Here are smart financial approaches for your vehicle decision.`,
      category: 'expense',
      eventType: 'purchase',
      decisions: [
        {
          text: 'Buy with 60% down payment',
          preview: '-₹4,00,000 balance, +₹2,50,000 debt',
          balanceChange: -400000,
          debtChange: 250000,
        },
        {
          text: 'Save for 6 more months',
          preview: '+₹1,00,000 savings, better deal later',
          savingsChange: 100000,
        },
        {
          text: 'Consider pre-owned vehicle',
          preview: '-₹3,00,000 balance, no debt',
          balanceChange: -300000,
        },
      ],
    };
  }
  
  if (lowerInput.includes('job') || lowerInput.includes('promotion') || lowerInput.includes('career')) {
    return {
      title: 'Career Opportunity',
      description: `Career update: "${userInput}". Let's optimize your financial strategy.`,
      category: 'opportunity',
      eventType: 'career',
      decisions: [
        {
          text: 'Negotiate 20% salary increase',
          preview: '+₹55,000 monthly income',
          incomeChange: 55000,
        },
        {
          text: 'Accept with skill development',
          preview: '+₹40,000 income, -₹20,000 training cost',
          incomeChange: 40000,
          balanceChange: -20000,
        },
        {
          text: 'Request remote work option',
          preview: '+₹35,000 income, +₹10,000 saved on commute',
          incomeChange: 35000,
          savingsChange: 10000,
        },
      ],
    };
  }
  
  // Generic event for unrecognized input
  return {
    title: 'Your Financial Decision',
    description: `You mentioned: "${userInput}". Here are smart financial approaches to consider.`,
    category: 'challenge',
    eventType: 'general',
    decisions: [
      {
        text: 'Create detailed budget plan',
        preview: '+₹15,000 optimized savings',
        savingsChange: 15000,
      },
      {
        text: 'Consult financial advisor',
        preview: '-₹5,000 consultation, expert guidance',
        balanceChange: -5000,
      },
      {
        text: 'Research and decide independently',
        preview: 'Self-reliance, save consultation fee',
        balanceChange: 0,
      },
    ],
  };
}