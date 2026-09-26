// ==============================================================================
// TENPO SERVER-SIDE AI TASK SPLITTER / GOAL PLANNER (Google Gemini API)
// STRICT COST CONTROL: Rate-limited to max 5 calls/user/day before contacting AI.
// Never exposes GEMINI_API_KEY or SUPABASE_SERVICE_ROLE_KEY to client bundle.
// ==============================================================================

import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI, SchemaType } from '@google/generative-ai';
import { supabaseServer } from '@/lib/supabaseServer';

// Configurable free-tier cap (default 5 calls per day)
const DAILY_FREE_TIER_CAP = 5;

// In-memory fallback rate limiter for guest / unauthenticated requests
const guestUsageMap = new Map<string, { date: string; count: number }>();

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const goalText = body?.goalText || body?.taskTitle || body?.prompt;
    const userId = body?.userId;

    if (!goalText || typeof goalText !== 'string' || !goalText.trim()) {
      return NextResponse.json(
        { error: 'Please provide a valid goal description.' },
        { status: 400 }
      );
    }

    const trimmedGoal = goalText.trim().slice(0, 500);
    const todayDateStr = new Date().toISOString().split('T')[0];
    const userIdentifier = userId || 'guest_user';

    // --------------------------------------------------------------------------
    // STEP 1: COST CONTROL & DAILY RATE-LIMIT CHECK (Runs BEFORE calling Gemini)
    // --------------------------------------------------------------------------
    let callsToday = 0;

    if (supabaseServer && userId && userId !== 'guest-local-user') {
      // Query Supabase ai_usage table using server service-role client
      const { data: usageRecord, error: readError } = await supabaseServer
        .from('ai_usage')
        .select('calls_today, date')
        .eq('user_id', userId)
        .maybeSingle();

      if (!readError && usageRecord) {
        if (usageRecord.date === todayDateStr) {
          callsToday = usageRecord.calls_today || 0;
        }
      }

      if (callsToday >= DAILY_FREE_TIER_CAP) {
        return NextResponse.json(
          {
            error: `Daily AI planning limit reached (${DAILY_FREE_TIER_CAP}/${DAILY_FREE_TIER_CAP} calls). Please come back tomorrow!`,
          },
          { status: 429 }
        );
      }
    } else {
      // Fallback guest rate limit
      const existing = guestUsageMap.get(userIdentifier);
      if (existing && existing.date === todayDateStr) {
        callsToday = existing.count;
      }

      if (callsToday >= DAILY_FREE_TIER_CAP) {
        return NextResponse.json(
          {
            error: `Daily AI planning limit reached (${DAILY_FREE_TIER_CAP}/${DAILY_FREE_TIER_CAP} calls). Sign in or come back tomorrow!`,
          },
          { status: 429 }
        );
      }
    }

    // --------------------------------------------------------------------------
    // STEP 2: CALL GOOGLE GEMINI WITH STRUCTURED SCHEMA
    // --------------------------------------------------------------------------
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey.includes('YourGeminiApiKeyHere')) {
      // Return helpful structured mock if API key is not yet configured by user
      return NextResponse.json({
        subject: `Study Plan: ${trimmedGoal.slice(0, 30)}`,
        topics: [
          { name: 'Core Foundations & Mental Models', estimatedHours: 6 },
          { name: 'Architecture & Core Principles', estimatedHours: 8 },
          { name: 'Hands-on Implementation Practice', estimatedHours: 10 },
          { name: 'Performance Optimization & Edge Cases', estimatedHours: 6 },
          { name: 'Capstone Project & Synthesis', estimatedHours: 12 },
        ],
      });
    }

    const genAI = new GoogleGenerativeAI(apiKey);

    // Default to lightweight, low-demand model (gemini-1.5-flash) or configured via GEMINI_MODEL
    const modelName = process.env.GEMINI_MODEL || 'gemini-1.5-flash';

    const getModelConfig = (mName: string) =>
      genAI.getGenerativeModel({
        model: mName,
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: SchemaType.OBJECT,
            properties: {
              subject: {
                type: SchemaType.STRING,
                description: 'A concise, academic or professional subject title.',
              },
              topics: {
                type: SchemaType.ARRAY,
                description: 'Between 4 and 10 sequential topics forming a progressive learning syllabus.',
                items: {
                  type: SchemaType.OBJECT,
                  properties: {
                    name: {
                      type: SchemaType.STRING,
                      description: 'Specific topic or concept title.',
                    },
                    estimatedHours: {
                      type: SchemaType.INTEGER,
                      description: 'Estimated focused study hours (integer between 2 and 25).',
                    },
                  },
                  required: ['name', 'estimatedHours'],
                },
              },
            },
            required: ['subject', 'topics'],
          },
        },
      });

    const prompt = `You are an elite academic curriculum planner. The user wants to learn or master the following goal: "${trimmedGoal}".
Break this down into a single comprehensive subject name and 4 to 10 progressive, high-impact topics with realistic estimated study hours for deep focus work.`;

    let result;
    try {
      const model = getModelConfig(modelName);
      result = await model.generateContent(prompt);
    } catch (primaryErr: any) {
      // If primary model encounters high demand (503/429) or capacity limits, automatically fallback to ultra-lightweight gemini-1.5-flash-8b
      if (modelName !== 'gemini-1.5-flash-8b') {
        console.warn(`Primary model ${modelName} high demand/error, falling back to gemini-1.5-flash-8b:`, primaryErr?.message);
        const fallbackModel = getModelConfig('gemini-1.5-flash-8b');
        result = await fallbackModel.generateContent(prompt);
      } else {
        throw primaryErr;
      }
    }

    const rawText = result.response.text();

    // Strip markdown code fences if model wrapped response in ```json ... ```
    const cleanedText = rawText
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    const parsedJson = JSON.parse(cleanedText);

    // Validate structured response shape
    if (
      !parsedJson ||
      typeof parsedJson.subject !== 'string' ||
      !Array.isArray(parsedJson.topics) ||
      parsedJson.topics.length === 0
    ) {
      throw new Error('AI response did not match the expected syllabus structure.');
    }

    const validatedPlan = {
      subject: parsedJson.subject.trim(),
      topics: parsedJson.topics.map((t: any, index: number) => ({
        name: typeof t.name === 'string' && t.name.trim() ? t.name.trim() : `Topic ${index + 1}`,
        estimatedHours:
          typeof t.estimatedHours === 'number' && !isNaN(t.estimatedHours)
            ? Math.max(1, Math.min(50, Math.round(t.estimatedHours)))
            : 5,
      })),
    };

    // --------------------------------------------------------------------------
    // STEP 3: INCREMENT USAGE COUNTER (Only upon successful generation)
    // --------------------------------------------------------------------------
    if (supabaseServer && userId && userId !== 'guest-local-user') {
      await supabaseServer.from('ai_usage').upsert(
        {
          user_id: userId,
          date: todayDateStr,
          calls_today: callsToday + 1,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      );
    } else {
      guestUsageMap.set(userIdentifier, {
        date: todayDateStr,
        count: callsToday + 1,
      });
    }

    return NextResponse.json(validatedPlan);
  } catch (error: any) {
    console.error('Error in /api/ai/split-task:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to process AI goal roadmap.' },
      { status: 500 }
    );
  }
}
