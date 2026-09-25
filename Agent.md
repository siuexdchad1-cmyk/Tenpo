# AGENTS.md

## Project overview
Tenpo is a local-first study/focus timer web app (Next.js App Router, TypeScript, Tailwind, Zustand, Supabase, Gemini API). Core principle: the app must work fully with zero signup — localStorage is the source of truth; Supabase sync is an optional add-on layer, never a requirement.

## Setup commands
- Install deps: `npm install`
- Start dev server: `npm run dev`
- Run tests: `npm run test`
- Run E2E tests: `npm run test:e2e`
- Type check: `npm run typecheck`

## Code style
- TypeScript strict mode, no `any` unless justified with a comment
- Functional React components only, no class components
- Tailwind utility classes only — no separate CSS files unless truly unavoidable
- Zustand stores live in `store/`, pure logic lives in `lib/` and must have no React or store imports (keeps it unit-testable)

## Architecture rules (do not violate)
- `lib/timer.ts` must use timestamp-delta timing (Date.now()), never a naive setInterval decrement
- `lib/rank.ts` must remain a pure function — no side effects, no store access inside it
- Never expose `SUPABASE_SERVICE_ROLE_KEY` or `GEMINI_API_KEY` to client code. Both are server-only, used only inside `app/api/*/route.ts` files
- Every Supabase table must have RLS enabled with a `user_id = auth.uid()` policy — no exceptions
- Ambient sounds are synthesized via Web Audio API, never loaded from audio files (copyright requirement)

## Testing instructions
- Unit test `lib/rank.ts` and `lib/timer.ts` thoroughly — these have the most edge cases (streaks, rest-day tokens, tab backgrounding)
- Run `npm run test` before considering any lib/ change done
- Add tests for new logic even if not explicitly asked

## Security considerations
- Run the `supabase-audit-authenticated` skill check after any change to RLS policies or auth flow
- The Gemini API route (`app/api/plan-goal/route.ts`) must check the per-user daily cap in `ai_usage` BEFORE calling the model, not after

## PR / commit guidelines
- Commit messages: `[Tenpo] <short description>`
- Don't commit `.env.local` or any file containing real API keys