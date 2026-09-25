// ==============================================================================
// TENPO SERVER-SIDE AI GOAL PLANNER (Google Gemini API)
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
    const { goalText, userId } = await req.json();

    if (!goalText || typeof goalText !== 'string') {
      return NextResponse.json(
        { error: 'Please provide a valid goal description.' },
        { status: 400 }
      );
    }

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

      // Increment daily counter in Supabase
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

      guestUsageMap.set(userIdentifier, {
        date: todayDateStr,
        count: callsToday + 1,
      });
    }

    // --------------------------------------------------------------------------
    // STEP 2: CALL GOOGLE GEMINI WITH STRUCTURED SCHEMA
    // --------------------------------------------------------------------------
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey.includes('YourGeminiApiKeyHere')) {
      // Return helpful structured mock if API key is not yet configured by user
      return NextResponse.json({
        subject: `Study Plan: ${goalText.slice(0, 30)}`,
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

    // Note: 'gemini-2.0-flash' is selected for fast, cost-efficient JSON inference.
    // Check Google AI Studio if specific region requires alternative flash aliases.
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.0-flash',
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
                    type: SchemaType.NUMBER,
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

    const prompt = `You are an elite academic curriculum planner. The user wants to learn or master the following goal: "${goalText}".
Break this down into a single comprehensive subject name and 4 to 10 progressive, high-impact topics with realistic estimated study hours for deep focus work.`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    const parsedJson = JSON.parse(responseText);
    return NextResponse.json(parsedJson);
  } catch (error: any) {
    console.error('Error in /api/plan-goal:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to process AI goal roadmap.' },
      { status: 500 }
    );
  }
}
