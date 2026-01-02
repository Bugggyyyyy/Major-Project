/**
 * Life Question Analysis Service
 * Analyzes real-life financial questions using Hugging Face API
 */

interface PlayerContext {
  balance: number;
  income: number;
  debt: number;
  savings: number;
  level: number;
  currentStage: string;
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

const HF_API_KEY = Deno.env.get('HUGGING_FACE_API_KEY') || '';
const HF_API_URL = 'https://api-inference.huggingface.co/models/';
const MODEL = 'mistralai/Mistral-7B-Instruct-v0.1';

/**
 * Analyze life question using Hugging Face
 */
export async function analyzeLifeQuestion(
  userQuestion: string,
  playerContext: PlayerContext
): Promise<LifeScenario> {
  if (!HF_API_KEY) {
    console.log('Hugging Face API key not configured, using template analysis');
    return generateTemplateAnalysis(userQuestion, playerContext);
  }

  try {
    const prompt = buildLifePrompt(userQuestion, playerContext);
    
    const response = await fetch(`${HF_API_URL}${MODEL}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${HF_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputs: prompt,
        parameters: {
          max_new_tokens: 1200,
          temperature: 0.7,
          top_p: 0.9,
          return_full_text: false,
        },
      }),
    });

    if (!response.ok) {
      console.error(`Hugging Face API error: ${response.status}`);
      return generateTemplateAnalysis(userQuestion, playerContext);
    }

    const data = await response.json();
    const generatedText = Array.isArray(data) ? data[0]?.generated_text : data.generated_text;

    const scenario = parseLifeResponse(generatedText, userQuestion, playerContext);
    return scenario;

  } catch (error) {
    console.error('Error analyzing life question with Hugging Face:', error);
    return generateTemplateAnalysis(userQuestion, playerContext);
  }
}

/**
 * Build prompt for life question analysis
 */
function buildLifePrompt(userQuestion: string, context: PlayerContext): string {
  return `You are a financial advisor helping an Indian user with their real-life financial situation.

User's Financial Profile:
- Annual Income: ₹${context.income.toLocaleString('en-IN')}
- Current Balance: ₹${context.balance.toLocaleString('en-IN')}
- Total Debt: ₹${context.debt.toLocaleString('en-IN')}
- Savings: ₹${context.savings.toLocaleString('en-IN')}

User's Question: "${userQuestion}"

Provide a comprehensive analysis with exactly 3 actionable options. For each option, include:
1. A clear, concise option name
2. Whether it's recommended (true/false)
3. At least 3 pros
4. At least 3 cons
5. Financial impact (if applicable)
6. A 3-step roadmap to implement this option

Format your response as follows:
TITLE: [A concise title for their situation]
ANALYSIS: [2-3 sentences analyzing their situation]

OPTION 1: [Option name]
RECOMMENDED: [yes/no]
PROS:
- [Pro 1]
- [Pro 2]
- [Pro 3]
CONS:
- [Con 1]
- [Con 2]
- [Con 3]
ROADMAP:
1. [Step 1]
2. [Step 2]
3. [Step 3]

OPTION 2: [Option name]
[Same format]

OPTION 3: [Option name]
[Same format]

RECOMMENDATION: [1-2 sentences with overall recommendation]`;
}

/**
 * Parse AI response into LifeScenario
 */
function parseLifeResponse(
  responseText: string,
  userQuestion: string,
  context: PlayerContext
): LifeScenario {
  try {
    // Try to parse the AI response
    // This is a simplified parser - you may need to make it more robust
    
    const lines = responseText.split('\n').filter(line => line.trim());
    
    let title = 'Your Financial Decision';
    let analysis = 'Let\'s analyze your situation and explore your options.';
    let recommendation = 'Consider all factors carefully before making your decision.';
    const options: LifeOption[] = [];
    
    let currentSection = '';
    let currentOption: Partial<LifeOption> = {};
    let pros: string[] = [];
    let cons: string[] = [];
    let roadmap: string[] = [];
    
    for (const line of lines) {
      if (line.startsWith('TITLE:')) {
        title = line.replace('TITLE:', '').trim();
      } else if (line.startsWith('ANALYSIS:')) {
        analysis = line.replace('ANALYSIS:', '').trim();
      } else if (line.startsWith('OPTION')) {
        if (currentOption.text) {
          // Save previous option
          options.push({
            text: currentOption.text,
            isRecommended: currentOption.isRecommended || false,
            pros,
            cons,
            financialImpact: currentOption.financialImpact || {},
            roadmap,
          });
        }
        currentOption = { text: line.split(':').slice(1).join(':').trim() };
        pros = [];
        cons = [];
        roadmap = [];
      } else if (line.startsWith('RECOMMENDED:')) {
        currentOption.isRecommended = line.toLowerCase().includes('yes');
      } else if (line.startsWith('PROS:')) {
        currentSection = 'pros';
      } else if (line.startsWith('CONS:')) {
        currentSection = 'cons';
      } else if (line.startsWith('ROADMAP:')) {
        currentSection = 'roadmap';
      } else if (line.startsWith('RECOMMENDATION:')) {
        recommendation = line.replace('RECOMMENDATION:', '').trim();
      } else if (line.startsWith('-') || line.match(/^\d+\./)) {
        const content = line.replace(/^[-\d.]\s*/, '').trim();
        if (currentSection === 'pros') pros.push(content);
        else if (currentSection === 'cons') cons.push(content);
        else if (currentSection === 'roadmap') roadmap.push(content);
      }
    }
    
    // Save last option
    if (currentOption.text) {
      options.push({
        text: currentOption.text,
        isRecommended: currentOption.isRecommended || false,
        pros,
        cons,
        financialImpact: {},
        roadmap,
      });
    }
    
    // If parsing failed, use template
    if (options.length === 0) {
      return generateTemplateAnalysis(userQuestion, context);
    }
    
    return {
      id: `life-${Date.now()}`,
      userQuestion,
      title,
      analysis,
      options,
      recommendation,
    };
  } catch (error) {
    console.error('Error parsing life response:', error);
    return generateTemplateAnalysis(userQuestion, context);
  }
}

/**
 * Generate template analysis as fallback
 */
function generateTemplateAnalysis(userQuestion: string, context: PlayerContext): LifeScenario {
  const monthlyIncome = Math.round(context.income / 12);
  const debtToIncomeRatio = context.debt / context.income;
  const savingsRate = context.savings / (context.income + context.balance);
  
  // Analyze the question to provide relevant options
  const questionLower = userQuestion.toLowerCase();
  
  let scenario: Partial<LifeScenario> = {
    id: `life-${Date.now()}`,
    userQuestion,
  };
  
  // Detect question type and provide relevant analysis
  if (questionLower.includes('car') || questionLower.includes('bike') || questionLower.includes('vehicle')) {
    scenario = {
      ...scenario,
      title: 'Should You Buy a Vehicle?',
      analysis: `With your monthly income of ₹${monthlyIncome.toLocaleString('en-IN')}, current debt of ₹${context.debt.toLocaleString('en-IN')}, and savings of ₹${context.savings.toLocaleString('en-IN')}, let's evaluate whether purchasing a vehicle makes financial sense for you right now.`,
      options: [
        {
          text: 'Wait and save for a cash purchase',
          isRecommended: savingsRate < 0.3,
          pros: [
            'No interest payments or EMI burden',
            'Better bargaining power with cash',
            'No risk of default or credit impact',
            'Can wait for better deals or models'
          ],
          cons: [
            'Need to wait longer before owning vehicle',
            'May face inconvenience in daily commute',
            'Miss out on current offers',
            'Inflation may increase vehicle prices'
          ],
          financialImpact: {},
          roadmap: [
            'Calculate total vehicle cost including insurance and registration',
            'Set up automated monthly savings transfer to dedicated vehicle fund',
            'Research and compare vehicle options while saving',
            'Make purchase when you have 100% of the amount saved'
          ]
        },
        {
          text: 'Buy on EMI with 30% down payment',
          isRecommended: debtToIncomeRatio < 0.3 && context.savings > monthlyIncome * 6,
          pros: [
            'Get vehicle immediately for work/convenience',
            'Build credit score with timely payments',
            'Spread cost over time making it manageable',
            'Vehicle may appreciate your earning potential'
          ],
          cons: [
            'Pay significant interest over loan tenure',
            'Monthly EMI reduces disposable income',
            'Risk of default if income is affected',
            'Depreciation starts immediately'
          ],
          financialImpact: {
            debtChange: 50000,
            balanceChange: -15000
          },
          roadmap: [
            'Ensure EMI is less than 15% of monthly income',
            'Save for 30% down payment plus 6 months emergency fund',
            'Compare interest rates from banks and manufacturers',
            'Factor in running costs: fuel, insurance, maintenance'
          ]
        },
        {
          text: 'Use public transport and invest the savings',
          isRecommended: savingsRate > 0.3 || debtToIncomeRatio > 0.4,
          pros: [
            'Save money on purchase, insurance, fuel, maintenance',
            'Can invest savings for better returns',
            'No stress of loan or vehicle maintenance',
            'Environmentally friendly option'
          ],
          cons: [
            'Less convenience and flexibility',
            'Dependent on public transport schedules',
            'May need to leave earlier for commitments',
            'Possible social perception issues'
          ],
          financialImpact: {
            savingsChange: 10000
          },
          roadmap: [
            'Calculate monthly savings vs vehicle ownership costs',
            'Set up SIP to invest the difference amount',
            'Use ride-sharing for occasional long distances',
            'Re-evaluate after 1 year based on financial growth'
          ]
        }
      ],
      recommendation: debtToIncomeRatio > 0.4 
        ? 'Your debt-to-income ratio is high. Focus on debt reduction and building emergency fund before taking on vehicle debt.'
        : context.savings > monthlyIncome * 6 && debtToIncomeRatio < 0.3
        ? 'You have a good emergency fund. If the vehicle helps increase income or significantly improves quality of life, the EMI option could work with proper planning.'
        : 'Consider waiting and saving. This gives you flexibility and avoids interest costs while building a stronger financial foundation.'
    };
  } else if (questionLower.includes('loan') || questionLower.includes('borrow')) {
    scenario = {
      ...scenario,
      title: 'Should You Take a Loan?',
      analysis: `With existing debt of ₹${context.debt.toLocaleString('en-IN')} and monthly income of ₹${monthlyIncome.toLocaleString('en-IN')}, taking additional debt requires careful consideration of your repayment capacity and financial goals.`,
      options: [
        {
          text: 'Take the loan if it\'s for income-generating purpose',
          isRecommended: debtToIncomeRatio < 0.3,
          pros: [
            'Can increase earning potential',
            'Tax benefits on certain loans',
            'Leverage borrowed money for growth',
            'Build credit history'
          ],
          cons: [
            'Increases monthly financial burden',
            'Interest costs reduce overall returns',
            'Risk if income doesn\'t increase as planned',
            'Debt stress and reduced financial flexibility'
          ],
          financialImpact: {
            debtChange: 100000
          },
          roadmap: [
            'Calculate ROI - ensure returns exceed interest rate',
            'Keep total EMI under 40% of monthly income',
            'Maintain 6-month emergency fund separately',
            'Create detailed business/career plan before borrowing'
          ]
        },
        {
          text: 'Use existing savings instead',
          isRecommended: context.savings > 100000,
          pros: [
            'No interest costs',
            'No monthly EMI burden',
            'Full ownership immediately',
            'Flexibility to adjust spending'
          ],
          cons: [
            'Depletes emergency fund',
            'Opportunity cost of investments',
            'No credit building',
            'May leave you vulnerable to emergencies'
          ],
          financialImpact: {
            savingsChange: -80000
          },
          roadmap: [
            'Ensure you retain 6 months of expenses in emergency fund',
            'Use only surplus savings beyond emergency fund',
            'Plan to rebuild savings within 12 months',
            'Consider hybrid approach: partial savings + smaller loan'
          ]
        },
        {
          text: 'Delay the expense and save up',
          isRecommended: debtToIncomeRatio > 0.4 || !questionLower.includes('emergency'),
          pros: [
            'No debt burden',
            'Time to research and find better deals',
            'Builds financial discipline',
            'Interest earned on savings instead of paid'
          ],
          cons: [
            'Need to wait for the purchase',
            'May miss current opportunities',
            'Requires strong willpower',
            'Inflation may increase costs'
          ],
          financialImpact: {
            savingsChange: 5000
          },
          roadmap: [
            'Calculate monthly saving requirement',
            'Set up automatic transfers to separate savings account',
            'Cut non-essential expenses to accelerate savings',
            'Track progress monthly and adjust if needed'
          ]
        }
      ],
      recommendation: 'Loans for necessities or income-generation can be strategic, but avoid loans for lifestyle upgrades or depreciating assets. Ensure total EMIs stay under 40% of income.'
    };
  } else {
    // Generic financial decision
    scenario = {
      ...scenario,
      title: 'Analyzing Your Financial Decision',
      analysis: `Let's look at your situation: You earn ₹${monthlyIncome.toLocaleString('en-IN')} monthly, have ₹${context.savings.toLocaleString('en-IN')} in savings, and ₹${context.debt.toLocaleString('en-IN')} in debt. Here are your options.`,
      options: [
        {
          text: 'Take the conservative approach',
          isRecommended: debtToIncomeRatio > 0.4,
          pros: [
            'Minimal financial risk',
            'Maintains emergency fund',
            'No additional debt burden',
            'Peace of mind'
          ],
          cons: [
            'May miss growth opportunities',
            'Slower progress toward goals',
            'Possible regret of not taking action',
            'Limited learning experience'
          ],
          financialImpact: {},
          roadmap: [
            'Focus on building 6-month emergency fund first',
            'Pay off high-interest debt',
            'Start small investments in safe instruments',
            'Re-evaluate options after 6 months'
          ]
        },
        {
          text: 'Take calculated risk with safety net',
          isRecommended: debtToIncomeRatio < 0.3 && context.savings > monthlyIncome * 6,
          pros: [
            'Potential for higher returns',
            'Balanced approach to growth',
            'Learn while maintaining safety',
            'Faster goal achievement possible'
          ],
          cons: [
            'Moderate risk involved',
            'Requires active management',
            'May need to adjust strategy',
            'Initial stress and learning curve'
          ],
          financialImpact: {
            savingsChange: -20000,
            balanceChange: 5000
          },
          roadmap: [
            'Ensure 6-month emergency fund is intact',
            'Invest/spend only 25% of available surplus',
            'Track progress and adjust monthly',
            'Have exit strategy planned in advance'
          ]
        },
        {
          text: 'Wait and gather more information',
          isRecommended: context.level < 5,
          pros: [
            'Time to research thoroughly',
            'Avoid impulsive decisions',
            'Market conditions may improve',
            'Can save more in the meantime'
          ],
          cons: [
            'May miss current opportunities',
            'Indecision paralysis risk',
            'Opportunity cost of waiting',
            'Conditions may worsen instead'
          ],
          financialImpact: {},
          roadmap: [
            'Set a research deadline (2-4 weeks)',
            'Talk to 3 people who\'ve made similar decisions',
            'List must-have information before deciding',
            'Make decision by deadline regardless'
          ]
        }
      ],
      recommendation: context.debt > context.savings * 2 
        ? 'Focus on debt reduction before taking new financial commitments. Build emergency fund to 6 months of expenses.'
        : 'With your current financial position, you can consider moderate risks if you maintain a 6-month emergency fund and keep total EMIs under 40% of income.'
    };
  }
  
  return scenario as LifeScenario;
}
