# Kash Invest

Sophisticated private capital investment platform built with React + Vite + Tailwind.

## Features

### User Experience
- Clean fintech design — no emojis, pure professional SVG icons
- Products with balanced card sizing and daily/weekly earnings
- Invest with balance OR via Ashtech Mobile Money checkout
- Real-time earnings calculation + claim
- Deposits via Ashtech (full collect + OTP flow)
- Withdrawals
- Claim codes
- Full support ticket messaging system
- Notifications, account, referral links
- 1000 XAF welcome + 500 referral on first deposit
- PWA installable (APK-ready via browser)

### Admin Panel (kashinveste@gmail.com)
- Full user management: suspend, unsuspend, warn, credit, deduct
- Create / delete products with all fields
- Approve / decline withdrawals
- Send targeted notifications (all, active, new, specific)
- Create claim & discount codes
- Publish news & trust proofs
- View affiliates + full ticket reply system

### Ashtech Integration
The app mirrors the exact Edge Function pattern you provided:
- `_shared/ashtech.ts` logic in `src/lib/ashtech.ts`
- ashtech-deposit / ashtech-checkout / ashtech-status / ashtech-webhook simulation
- Supports all listed West/Central Africa currencies (XAF/XOF)
- OTP flows + status polling

### Push & PWA
- Full manifest + service worker in public/
- Installable PWA (add to home screen)
- Push notification handler ready (add VAPID keys in production on Vercel)

## Deploy
1. Deploy to Vercel
2. Add `ASHTECH_API_KEY` and Supabase Edge Function keys when ready
3. Push notifications: configure VAPID in Vercel + update sw.js

Email: kashinveste@gmail.com
