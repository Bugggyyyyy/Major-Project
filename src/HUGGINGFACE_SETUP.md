# Hugging Face Integration for FinQuest

## Overview

FinQuest now uses Hugging Face's Inference API to generate intelligent, context-aware financial life events based on the player's current financial situation.

## Features

✨ **AI-Generated Events**: Dynamic life events tailored to your financial situation
🎯 **Context-Aware**: Events adapt based on balance, debt, income, and savings
🇮🇳 **Indian Context**: All scenarios use Indian Rupees and relevant cultural contexts
🔄 **Fallback System**: Works without API key using curated mock events
💰 **Smart Decisions**: Each event offers 3 financial decision paths with real impacts

## Setup Instructions

### Step 1: Get Your Hugging Face API Key

1. Visit [Hugging Face](https://huggingface.co/)
2. Create a free account or sign in
3. Go to [Settings → Access Tokens](https://huggingface.co/settings/tokens)
4. Click "New token"
5. Name it "FinQuest" and select "Read" access
6. Copy the generated token

### Step 2: Configure Your Environment

1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```

2. Open `.env.local` and add your API key:
   ```env
   NEXT_PUBLIC_HUGGING_FACE_API_KEY=hf_xxxxxxxxxxxxxxxxxxxxx
   ```

3. Restart your development server:
   ```bash
   npm run dev
   ```

### Step 3: Verify Integration

1. Navigate to the Events screen
2. Click "Get AI Event" or "Generate Event"
3. Check browser console for logs:
   - ✅ If API key is valid: Events will be AI-generated
   - ⚠️ If API key is missing: Falls back to curated mock events

## How It Works

### AI Event Generation

The system uses Hugging Face's **Mistral-7B-Instruct** model to generate events:

```typescript
import { useHuggingFace } from '@/hooks/useHuggingFace';

const { generateEvent, isLoading } = useHuggingFace();

// Generate event based on player context
const event = await generateEvent({
  balance: 185000,
  income: 275000,
  debt: 95000,
  savings: 450000,
  level: 3,
  currentStage: 'first-job'
});
```

### Event Context

The AI considers:
- **Balance**: Current available money
- **Income**: Monthly income
- **Debt**: Total outstanding debt
- **Savings**: Long-term savings amount
- **Life Stage**: Student, first-job, family, etc.
- **Financial Ratios**: Debt-to-income, savings rate

### Example Generated Events

**Low Balance Scenario** (Balance < ₹50,000):
- Emergency medical expenses
- Freelance income opportunities
- Side hustle suggestions

**High Debt Scenario** (Debt > 2x Income):
- Debt consolidation options
- Extra income opportunities
- Expense reduction strategies

**Good Savings Scenario** (Savings > ₹2,00,000):
- Investment opportunities
- Asset purchase options
- Long-term financial planning

## API Usage & Costs

### Free Tier
- ✅ Hugging Face provides **free API access**
- ✅ Rate limited but sufficient for personal use
- ✅ No credit card required

### Rate Limits
- ~100 requests/hour (free tier)
- Each event generation = 1 request
- Sufficient for typical gameplay

### Model Used
- **Model**: `mistralai/Mistral-7B-Instruct-v0.1`
- **Why**: Excellent at financial scenarios, instruction following
- **Alternatives**: You can modify `/services/huggingface.ts` to use:
  - `meta-llama/Llama-2-7b-chat-hf`
  - `google/flan-t5-xxl`
  - `bigscience/bloom`

## Customization

### Change the AI Model

Edit `/services/huggingface.ts`:

```typescript
// Line 10: Change the model
const MODEL = 'your-preferred-model-name';
```

### Modify Event Types

Edit the prompt in `/services/huggingface.ts` → `buildPrompt()` function to:
- Change event categories
- Adjust decision option count
- Modify financial ranges
- Add new event types

### Adjust Mock Events

Edit `/services/huggingface.ts` → `generateMockEvent()` function to:
- Add more curated events
- Modify existing scenarios
- Change decision impacts

## Architecture

```
┌─────────────────────────────────────────────────┐
│  EventScreen Component                           │
│  (User Interface)                                │
└────────────────┬────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────┐
│  useHuggingFace Hook                             │
│  (React Hook - State Management)                 │
└────────────────┬───────────────────────��────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────┐
│  huggingface.ts Service                          │
│  (API Calls & Parsing)                           │
└────────────────┬────────────────────────────────┘
                 │
         ┌───────┴───────┐
         ▼               ▼
┌─────────────────┐  ┌──────────────────┐
│ Hugging Face    │  │ Mock Event       │
│ API             │  │ Generator        │
│ (If key set)    │  │ (Fallback)       │
└─────────────────┘  └──────────────────┘
```

## Troubleshooting

### "Using mock event generation" warning

**Cause**: API key not configured
**Solution**: Add your API key to `.env.local` and restart server

### API 401 Error

**Cause**: Invalid API key
**Solution**: 
1. Check your key at [Hugging Face Settings](https://huggingface.co/settings/tokens)
2. Ensure it starts with `hf_`
3. Regenerate if necessary

### API 503 Error (Model Loading)

**Cause**: Model is cold-starting on Hugging Face servers
**Solution**: 
- Wait 10-20 seconds and try again
- System automatically falls back to mock events

### Rate Limit Exceeded

**Cause**: Too many requests in short time
**Solution**:
- Wait a few minutes
- System uses cached mock events as backup

### Events Don't Match Player Context

**Cause**: AI model variability
**Solution**:
- Adjust temperature in `/services/huggingface.ts` (line 55)
- Lower temperature = more predictable
- Higher temperature = more creative

## Development vs Production

### Development Mode
- Uses `NEXT_PUBLIC_` prefix for client-side access
- API key visible in browser (acceptable for free tier)
- Fallback to mock events for offline development

### Production Deployment

For production, consider:

1. **Server-Side API Calls** (More secure):
   ```typescript
   // Create /app/api/generate-event/route.ts
   export async function POST(req: Request) {
     // Use server-side env: process.env.HUGGING_FACE_API_KEY
   }
   ```

2. **API Key Security**:
   - Never commit `.env.local` to git
   - Use environment variables in deployment platform
   - Rotate keys periodically

3. **Caching Strategy**:
   - Cache generated events
   - Reduce API calls
   - Improve performance

## Future Enhancements

Potential improvements:
- [ ] Event difficulty scaling with player level
- [ ] Seasonal events (Diwali, New Year, etc.)
- [ ] Multi-turn event chains
- [ ] Player choice history analysis
- [ ] Personalized event themes
- [ ] Regional variants (city-specific events)

## Support

- **Hugging Face Docs**: https://huggingface.co/docs/api-inference
- **Model Card**: https://huggingface.co/mistralai/Mistral-7B-Instruct-v0.1
- **FinQuest Issues**: Create an issue in your repository

## License

This integration uses:
- Hugging Face Inference API (Free tier)
- Mistral-7B-Instruct (Apache 2.0 License)

---

**Ready to enhance your financial learning journey with AI! 🚀**
