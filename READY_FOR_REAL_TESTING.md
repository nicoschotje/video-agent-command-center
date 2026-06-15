# Ready For Real Testing

The project is ready for real testing only after all of these are true:

- `npm run test` passes
- `npm run lint` passes
- `npm run typecheck` passes
- `npm run build` passes
- browser mock workflow passes
- `/settings/preflight` shows ready for OpenAI/Sora
- dry run passes
- real key is added to `.env.local` or hosting secrets
- live confirmation string is entered

## Local `.env.local` Example

Use placeholders only until you intentionally add real credentials:

```bash
VIDEO_PROVIDER=openai_sora
ALLOW_REAL_VIDEO_GENERATION=true
OPENAI_API_KEY=replace_me
OPENAI_SORA_MODEL=sora-2
USE_OPENAI_PROMPT_AGENT=false
OPENAI_PROMPT_AGENT_MODEL=gpt-5.5
NEXT_PUBLIC_APP_URL=http://localhost:3001
```

## Safe Rollback

```bash
VIDEO_PROVIDER=mock
ALLOW_REAL_VIDEO_GENERATION=false
OPENAI_API_KEY=
```

## Final Live Confirmation

Live generation requires:

```text
I_UNDERSTAND_THIS_MAY_COST_MONEY
```
