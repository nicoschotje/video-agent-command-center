# Video Agent Command Center

Next.js TypeScript foundation for creating video briefs, generating polished AI-video prompts, approving prompts, and creating video jobs through a provider abstraction.

Current status: production-ready foundation in mock mode. The working MVP flow is preserved, and real paid video generation is guarded off by default.

## Current Features

- Preventive-maintenance benchmark dashboard for Boskalis, Van Oord, Jan De Nul, and DEME.
- Create a video brief.
- Generate a structured prompt plan server-side.
- Save prompts as awaiting approval.
- Approve prompts before generation.
- Generate mock video jobs through a server-only provider interface.
- View generated jobs in a gallery.
- Open video detail pages.
- Review prompts in the prompt library.
- View provider settings and real-generation guard status.
- Use optional Supabase migration/client foundations later.

## Local Mock Mode

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). If that port is busy, Next will print the alternate local URL.

Mock mode is active when:

```bash
VIDEO_PROVIDER=mock
ALLOW_REAL_VIDEO_GENERATION=false
```

## Verification

```bash
npm run verify
npm run test
npm run lint
npm run typecheck
npm run build
npm run check
```

## Preventive-Maintenance Dashboard

The home page is a static, local analytical dashboard built from the supplied research PDF:

```text
Deep Research Agent Workflow (1).pdf
```

Run it locally:

```bash
npm install
npm run dev
```

Build and verify:

```bash
npm run verify
```

The dashboard data lives in `lib/maintenance-data.ts`, and the local blueprint rules live in
`lib/maintenance-blueprint.ts`. To update the dashboard when the research changes, extract the new
PDF locally, update the company evidence, maturity scores, confidence labels, best practices, KPI
notes, and source notes in those files, then run `npm run verify`. Do not add claims that are not
supported by the supplied research, and keep inferred practices labeled with medium or low
confidence.

## Provider Abstraction

Provider code lives in `lib/providers/video/*` and is marked server-only.

Supported providers:

- `mock`: default, safe, deterministic, no paid API calls.
- `openai_sora`: guarded production provider implementation.
- `runway`: placeholder only.

The UI does not import providers directly. Client components call API routes, and API routes select providers server-side.

## Approval Safety Rules

Real generation is blocked unless all of these are true:

- `VIDEO_PROVIDER=openai_sora`
- `ALLOW_REAL_VIDEO_GENERATION=true`
- `OPENAI_API_KEY` is configured server-side
- the prompt is approved
- the video status is `awaiting_approval` or `failed`
- the request includes `I_UNDERSTAND_THIS_MAY_COST_MONEY`

Do not put `OPENAI_API_KEY` or `SUPABASE_SERVICE_ROLE_KEY` in `NEXT_PUBLIC_*` variables.

Use `/settings/preflight` and `POST /api/videos/generate` with `dryRun: true` before any live attempt.

## OpenAI Sora

The OpenAI Sora provider is isolated in `lib/providers/video/openaiSoraProvider.ts`.

It supports configured model strings:

- `sora-2`
- `sora-2-pro`

OpenAI’s current Videos API documentation says the Sora 2 video generation models and Videos API are deprecated and scheduled to shut down on September 24, 2026. Treat this provider as replaceable and do not hardcode Sora-specific assumptions into UI components.

This repo has not tested real Sora generation.

## OpenAI Agents SDK TODO

The current prompt builder is deterministic and returns validated structured output. An optional OpenAI Agents SDK prompt-improvement layer can be added later behind a server-only boundary, with fallback to the deterministic builder whenever `OPENAI_API_KEY` is missing. Do not call video generation from prompt generation.

## Supabase Foundation

Supabase is optional for mock mode.

Optional env vars:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
VIDEO_STORAGE_BUCKET=videos
```

Migration file:

```bash
supabase/migrations/20260615000000_video_foundation.sql
```

The migration creates:

- `videos`
- `prompt_templates`
- `video_reviews`
- `provider_settings`

RLS is enabled in the migration. Newer Supabase projects may not expose new tables to the Data API automatically, so production setup should add explicit grants and policies that match the final auth model.

To prepare Supabase later:

1. Create a Supabase project.
2. Apply `supabase/migrations/20260615000000_video_foundation.sql`.
3. Create a private storage bucket named by `VIDEO_STORAGE_BUCKET`.
4. Add Supabase env vars to `.env.local` or hosting secrets.
5. Verify `/settings/preflight`.

## API Routes

- `POST /api/video-briefs`
- `POST /api/videos/generate`
- `GET /api/videos`
- `GET /api/videos/[id]`
- `POST /api/videos/[id]/refresh-status`
- `POST /api/videos/[id]/retry`
- `GET /api/provider-settings`
- `GET /api/preflight`

## Readiness Docs

- `DEPLOYMENT.md`
- `READY_FOR_REAL_TESTING.md`
- `QA_CHECKLIST.md`
- `SECURITY_NOTES.md`

## npm Audit

`npm audit --omit=dev` currently reports 2 moderate findings through Next/PostCSS. npm suggests a forced fix that downgrades Next to `9.3.3`; do not apply that forced downgrade. Track the Next/PostCSS dependency path and update when a compatible patched Next release is available.
