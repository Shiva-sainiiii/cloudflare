# Cloudflare AI Chatbot (Next.js + Gemini)

## Local (optional)
1. `npm install`
2. `.env.local` file banao: `GEMINI_API_KEY=tumhari_key`
3. `npm run dev` -> http://localhost:3000

## Deploy (GitHub se)
1. Zip extract karo, files GitHub repo ke root me push karo.
2. Cloudflare > Workers & Pages > Create application > Import a repository.
3. Project name: `cf-chatbot` (wrangler.jsonc ke "name" se same).
4. Build command: `npx opennextjs-cloudflare build`
   Deploy command: `npx opennextjs-cloudflare deploy`
5. Deploy ke baad: Worker > Settings > Variables and Secrets > Add
   Type: Secret, Name: `GEMINI_API_KEY`
