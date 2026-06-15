# Security Notes

## Mock Safety

Mock mode is the default and does not call paid video APIs.

## Secrets

- `OPENAI_API_KEY` is read only by server-only provider code.
- `SUPABASE_SERVICE_ROLE_KEY` is read only by server-only Supabase utilities.
- Do not create `NEXT_PUBLIC_*` variants of secret keys.

## Real Video Generation Guard

OpenAI Sora generation is blocked unless:

- `VIDEO_PROVIDER=openai_sora`
- `ALLOW_REAL_VIDEO_GENERATION=true`
- `OPENAI_API_KEY` is set server-side
- the prompt is approved
- the request includes `I_UNDERSTAND_THIS_MAY_COST_MONEY`

Dry runs validate these gates without calling OpenAI.

## npm Audit

`npm audit --omit=dev` reports 2 moderate findings through Next/PostCSS. The suggested force fix downgrades Next to `9.3.3`, so it has not been applied.
