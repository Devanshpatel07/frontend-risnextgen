# RIS NextGen LMS — Frontend (`Next.js 15 App Router`)

Standalone frontend repository for **RIS NextGen Learning Management System**, including the public website, Razorpay INR & multi-currency international enrollment flow, Student LMS Portal (`/learn`), and consolidated Admin Management Console (`/admin`).

## Quick Start
```bash
cp .env.example .env.local
npm install
npm run dev
```

## Deploy on Vercel
- Connect this repository to Vercel (Root Directory: `.`).
- Set environment variables:
  - `NEXT_PUBLIC_API_ORIGIN` = `https://<your-backend-domain>`
  - `NEXT_PUBLIC_SITE_URL` = `https://<your-vercel-domain>`
- Next.js proxies `/api/:path*` to `NEXT_PUBLIC_API_ORIGIN/api/:path*` via [`next.config.ts`](./next.config.ts).
