# Tasbeeh Islamic Assistant API

## Render Web Service
- Root directory: `assistant-api`
- Build command: `npm install`
- Start command: `npm start`
- Health check: `/health`

## Environment variables
- `GROQ_API_KEY`: primary Groq API key (secret)
- `GROQ_API_KEY_2`: secondary Groq API key (secret; same Groq account is accepted as failover but does not add quota)
- `GROQ_MODEL`: `openai/gpt-oss-120b`
- `APP_ORIGIN`: exact deployed frontend origin, e.g. `https://YOUR-SITE.onrender.com`

The server tries key 1 first, then key 2 if the first request fails. Keys are never sent to the browser. Health endpoint does not expose key values.
