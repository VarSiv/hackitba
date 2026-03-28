# Tiendanube Marketing Platform

AI-powered marketing platform for Tiendanube stores.

## Stack
- **Frontend**: React + Vite (deployed to Vercel)
- **Backend**: Node.js + Express (deployed to Vercel Functions)
- **Database**: Supabase (Postgres + Auth)
- **AI**: OpenAI GPT-4o

## Getting started

1. Copy `.env.example` to `.env` and fill in values
2. Install dependencies: `npm install`
3. Run Supabase migration in your project's SQL editor
4. Start dev servers: `npm run dev`

## Tiendanube OAuth setup
1. Create an app at https://www.tiendanube.com/partners
2. Set redirect URI to `http://localhost:3001/api/auth/tiendanube/callback`
3. Copy Client ID and Secret to `.env`
