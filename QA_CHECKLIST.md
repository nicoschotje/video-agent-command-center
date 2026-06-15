# QA Checklist

## Mock Workflow

- Create brief.
- Generate prompt.
- Save prompt awaiting approval.
- Approve prompt.
- Generate mock job.
- Open detail page.
- Refresh status.
- Retry same prompt.
- Retry improved prompt.

## Settings

- Provider settings page loads.
- Provider settings shows active provider.
- Provider settings shows mock provider.
- Provider settings shows OpenAI Sora provider.
- Provider settings shows Runway placeholder.
- Provider settings links to preflight.
- Preflight page loads.
- Preflight shows safe mock mode.
- Preflight shows missing OpenAI key without exposing values.
- Preflight shows missing Supabase values without breaking mock mode.

## Dry Run

- Dry run without key returns missing requirements.
- Dry run with mock provider does not require live confirmation.
- Real provider is blocked without typed confirmation.
- Real provider is blocked without `ALLOW_REAL_VIDEO_GENERATION=true`.
- Real provider is blocked without `OPENAI_API_KEY`.
- Dry run does not call OpenAI.

## Layout

- Desktop dashboard has brief, prompt, and queue panels.
- Mobile layout has no horizontal overflow.
- Provider settings is readable on mobile.
- Preflight page is readable on mobile.
