import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
import * as quiz from "./quiz.tsx";
import * as life from "./life.tsx";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-87b13bb2/health", (c) => {
  return c.json({ status: "ok" });
});

// Get user profile
app.get("/make-server-87b13bb2/profile/:userId", async (c) => {
  try {
    const userId = c.req.param('userId');
    const profile = await kv.get(`user:${userId}`);
    
    if (!profile) {
      return c.json({ error: 'User not found' }, 404);
    }
    
    return c.json({ profile });
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return c.json({ error: 'Failed to fetch profile' }, 500);
  }
});

// Save or update user profile
app.post("/make-server-87b13bb2/profile", async (c) => {
  try {
    const body = await c.req.json();
    const { userId, profile } = body;
    
    if (!userId || !profile) {
      return c.json({ error: 'Missing userId or profile data' }, 400);
    }
    
    // Add timestamp
    const profileWithTimestamp = {
      ...profile,
      updatedAt: new Date().toISOString()
    };
    
    await kv.set(`user:${userId}`, profileWithTimestamp);
    
    return c.json({ success: true, profile: profileWithTimestamp });
  } catch (error) {
    console.error('Error saving user profile:', error);
    return c.json({ error: 'Failed to save profile' }, 500);
  }
});

// Generate quiz question
app.post("/make-server-87b13bb2/quiz/generate", async (c) => {
  try {
    const body = await c.req.json();
    const { playerContext } = body;
    
    if (!playerContext) {
      return c.json({ error: 'Missing player context' }, 400);
    }
    
    const question = await quiz.generateQuizQuestion(playerContext);
    
    return c.json({ question });
  } catch (error) {
    console.error('Error generating quiz question:', error);
    return c.json({ error: 'Failed to generate quiz question' }, 500);
  }
});

// Save quiz result
app.post("/make-server-87b13bb2/quiz/result", async (c) => {
  try {
    const body = await c.req.json();
    const { userId, quizId, questionId, selectedOption, isCorrect, xpEarned } = body;
    
    if (!userId || !questionId) {
      return c.json({ error: 'Missing required fields' }, 400);
    }
    
    const result = {
      quizId,
      questionId,
      selectedOption,
      isCorrect,
      xpEarned,
      timestamp: new Date().toISOString()
    };
    
    // Save individual result
    await kv.set(`quiz:${userId}:${questionId}`, result);
    
    // Update quiz history
    const historyKey = `quiz:${userId}:history`;
    const history = await kv.get(historyKey) || [];
    history.push(result);
    
    // Keep only last 100 results
    if (history.length > 100) {
      history.shift();
    }
    
    await kv.set(historyKey, history);
    
    return c.json({ success: true, result });
  } catch (error) {
    console.error('Error saving quiz result:', error);
    return c.json({ error: 'Failed to save quiz result' }, 500);
  }
});

// Get quiz history
app.get("/make-server-87b13bb2/quiz/history/:userId", async (c) => {
  try {
    const userId = c.req.param('userId');
    const history = await kv.get(`quiz:${userId}:history`) || [];
    
    return c.json({ history });
  } catch (error) {
    console.error('Error fetching quiz history:', error);
    return c.json({ error: 'Failed to fetch quiz history' }, 500);
  }
});

// Analyze life question
app.post("/make-server-87b13bb2/life/analyze", async (c) => {
  try {
    const body = await c.req.json();
    const { userQuestion, playerContext } = body;
    
    if (!userQuestion || !playerContext) {
      return c.json({ error: 'Missing user question or player context' }, 400);
    }
    
    const scenario = await life.analyzeLifeQuestion(userQuestion, playerContext);
    
    return c.json({ scenario });
  } catch (error) {
    console.error('Error analyzing life question:', error);
    return c.json({ error: 'Failed to analyze life question' }, 500);
  }
});

Deno.serve(app.fetch);