# AGENTS.md

## Project

Video Agent Command Center is a Next.js TypeScript MVP for approval-gated AI video generation workflows.

## Current Mode

- Mock mode is the safe default.
- Do not call paid or real video generation APIs unless all real-generation guards pass.
- Keep provider calls behind `lib/providers/video/*`.
- Use API routes for client-triggered generation. Client components must not import server-only provider code.

## Engineering Rules

- Keep TypeScript strict.
- Put domain state transitions and guards in `lib/video-workflow.ts`.
- UI can simulate workflow state, but validation and approval rules must stay testable as pure functions.
- Add tests when changing brief validation, approval, or provider job creation behavior.
- Do not commit secrets. Use `.env.example` for documented configuration only.
- Never expose `OPENAI_API_KEY` or `SUPABASE_SERVICE_ROLE_KEY` to browser/client code.
- OpenAI Sora support is intentionally replaceable because Sora 2 / Videos API is deprecated.

## Verification

Run before handoff:

```bash
npm run test
npm run lint
npm run typecheck
npm run build
```
