# Deployment

## GitHub Repo

1. Commit the current mock-safe foundation.
2. Push to GitHub.
3. Keep `.env.local` untracked.
4. Store production secrets only in hosting environment variables.

## Vercel Deployment

1. Import the GitHub repo into Vercel.
2. Use the default Next.js build command: `npm run build`.
3. Start with mock deployment variables:

```bash
VIDEO_PROVIDER=mock
ALLOW_REAL_VIDEO_GENERATION=false
USE_OPENAI_PROMPT_AGENT=false
NEXT_PUBLIC_APP_URL=https://your-app.example
```

4. Deploy and verify `/settings/preflight`.

## Environment Variables

Required for mock deployment:

```bash
VIDEO_PROVIDER=mock
ALLOW_REAL_VIDEO_GENERATION=false
NEXT_PUBLIC_APP_URL=https://your-app.example
```

Optional for Supabase:

```bash
NEXT_PUBLIC_SUPABASE_URL=replace_me
NEXT_PUBLIC_SUPABASE_ANON_KEY=replace_me
SUPABASE_SERVICE_ROLE_KEY=replace_me
VIDEO_STORAGE_BUCKET=videos
```

Optional for guarded OpenAI/Sora testing:

```bash
VIDEO_PROVIDER=openai_sora
ALLOW_REAL_VIDEO_GENERATION=true
OPENAI_API_KEY=replace_me
OPENAI_SORA_MODEL=sora-2
USE_OPENAI_PROMPT_AGENT=false
OPENAI_PROMPT_AGENT_MODEL=gpt-5.5
```

Do not enable ALLOW_REAL_VIDEO_GENERATION=true until mock mode, approval flow, dry-run, and preflight checks all pass.

## Supabase Production Setup

1. Create a Supabase project.
2. Apply `supabase/migrations/20260615000000_video_foundation.sql`.
3. Create a private storage bucket named by `VIDEO_STORAGE_BUCKET`, for example `videos`.
4. Configure RLS policies for the final auth model before exposing production data.
5. Add Supabase env vars to Vercel.
6. Confirm `/settings/preflight` shows Supabase ready.

## Real OpenAI/Sora Testing

1. Keep the Sora provider replaceable; do not hardcode Sora-specific behavior into UI.
2. Add `OPENAI_API_KEY` only to local `.env.local` or Vercel environment variables.
3. Set `VIDEO_PROVIDER=openai_sora`.
4. Set `ALLOW_REAL_VIDEO_GENERATION=true`.
5. Approve the prompt.
6. Run dry run.
7. Enter `I_UNDERSTAND_THIS_MAY_COST_MONEY` only when deliberately making a live call.

## Rollback to Mock Mode

```bash
VIDEO_PROVIDER=mock
ALLOW_REAL_VIDEO_GENERATION=false
OPENAI_API_KEY=
USE_OPENAI_PROMPT_AGENT=false
```

Redeploy after changing hosting env vars.

## Security Checklist

- No secret keys in client code.
- No secret keys in `NEXT_PUBLIC_*` variables.
- `/api/preflight` returns only safe statuses.
- `/api/provider-settings` returns only safe statuses.
- Prompt approval is required.
- Live confirmation is required.
- Dry run passes before live testing.

## Before Live Sora Test

- OPENAI_API_KEY added only to local .env.local or Vercel env vars
- VIDEO_PROVIDER=openai_sora
- ALLOW_REAL_VIDEO_GENERATION=true
- USE_OPENAI_PROMPT_AGENT optional
- prompt approved
- dry run passed
- typed confirmation provided
- expected cost understood
- Sora provider still replaceable
