# Rakit PC Builder

Modern PC builder built with Next.js App Router, TypeScript, and Tailwind CSS. The original PHP and Python application remains under `Project_PC_Builder/` for reference and continued use.

## Local development

```bash
npm install
npm run dev
```

Open http://localhost:3000. The builder, budget estimate, and compatibility checks run in the browser and do not require an API key.

## Optional AI insight

Copy `.env.example` to `.env.local` and set `GEMINI_API_KEY`. Set the same variable in Vercel Project Settings → Environment Variables to enable the server-side Gemini insight endpoint. `GEMINI_MODEL` is optional and defaults to `gemini-2.0-flash`. Never commit the key.

## Shopee links

Shopee search links are generated automatically for recommended components. Set `SHOPEE_AFFILIATE_APP_ID` and `SHOPEE_AFFILIATE_SECRET` to enable product search and affiliate link generation through Shopee Affiliate Open API. If credentials are absent or the API cannot return an offer, the app falls back to a Shopee search link. `NEXT_PUBLIC_SHOPEE_AFFILIATE_ID` is optional and wraps fallback search links using Shopee's affiliate redirect format. Manual `shopeeAffiliateUrl` values in component data take priority.

## Deploy to Vercel

Import the repository into Vercel. The Next.js framework is detected automatically. Add `GEMINI_API_KEY` for AI insight and Shopee Affiliate variables if you have API access, then deploy. No XAMPP or database service is required.
