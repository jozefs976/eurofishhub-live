EUROFISHHUB — CIST IZVORNI KOD ZA ARHIVU, GITHUB I VERCEL (2026-12-04)
========================================================================

Ovaj ZIP sadrzi kompletan cist izvorni kod (bez node_modules i bez dist foldera):
  - src/                 : kompletan izvorni kod aplikacije (React + TypeScript)
  - api/                 : Vercel serverless API rute (Polar webhook, checkout, EU AI pred-provera)
  - public/              : ikonice, PWA manifest i staticki fajlovi
  - vercel.json          : Vercel routing konfiguracija
  - server.ts            : Node.js/Express backend server (RHMZ, AI, izvoz, Polar)
  - firestore.rules      : bezbednosna pravila Firestore baze
  - firebase-blueprint.json & firebase-applet-config.json : sema i config baze
  - package.json & tsconfig.json & vite.config.ts : zavisnosti i build podesavanja
  - capacitor.config.ts & GOOGLE_PLAY_AAB.md : priprema za Android .AAB

BRZA OBJAVA NA GITHUB / VERCEL ILI OBNOVA SA USB-A:
  1. Sacuvaj ZIP kao arhivu na USB-u, zatim ga raspakuj u privremeni folder.
  2. Kopiraj .env.example u .env (ili unesi kljuceve u Vercel Environment Variables):
     GEMINI_API_KEY, POLAR_ACCESS_TOKEN, POLAR_WEBHOOK_SECRET, POLAR_PRODUCT_ID_EU_*, FIREBASE_SERVICE_ACCOUNT_JSON.
  3. Za lokalno pokretanje: npm install && npm run build && npm start
