# YEC LUCKY DRAW — Premium Digital Raffle Platform

YEC Gilam brendi uchun yaratilgan zamonaviy, televizion lotereya darajasidagi elektron baraban (Lucky Draw / Raffle Wheel) web-ilovasi.

## Texnologiyalar
- **Frontend & Backend:** Next.js 16 (App Router), TypeScript, Tailwind CSS
- **Animatsiya:** Framer Motion, Canvas Confetti
- **Database & ORM:** PostgreSQL + Prisma ORM
- **Xavfsizlik:** `scrypt` + `timingSafeEqual` parol hash, HMAC-SHA256 imzolangan `HttpOnly` session cookie, login rate-limiting, server-side CSPRNG (`crypto.randomInt`) va atomar PostgreSQL tranzaksiya (`SELECT ... FOR UPDATE`).

---

## 1. Local ishga tushirish

```bash
npm install
npx prisma generate
```

## 2. Database yaratish

Vercel Postgres, Neon, Supabase yoki lokal PostgreSQL serverda yangi database yarating va uning connection string'ini oling.

## 3. Environment Variables sozlash

`.env.example` faylidan nusxa olib `.env` faylini yarating:

```bash
cp .env.example .env
```

`.env` faylini to‘ldiring:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/yec_lucky_drum?sslmode=require"
ADMIN_PHONE="+998976111330"
ADMIN_PASSWORD_HASH="<generated-scrypt-hash>"
SESSION_SECRET="<generated-64-char-hex-secret>"
```

**`ADMIN_PASSWORD_HASH` generatsiya qilish:**
```bash
node -e "const c=require('crypto');const s=c.randomBytes(16).toString('hex');console.log(s+':'+c.scryptSync('yec',s,64).toString('hex'))"
```

**`SESSION_SECRET` generatsiya qilish:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## 4. Migration bajarish va Admin seed qilish

```bash
npx prisma migrate deploy
npx prisma db seed
```

So‘ngra lokal serverni ishga tushiring:
```bash
npm run dev
```

## 5. Vercel'ga ulash

1. Loyihani GitHub repository'ga push qiling.
2. [Vercel Dashboard](https://vercel.com) orqali **Add New Project** tugmasini bosing va repository'ni tanlang.
3. **Environment Variables** bo‘limiga quyidagilarni kiriting:
   - `DATABASE_URL`
   - `ADMIN_PHONE`
   - `ADMIN_PASSWORD_HASH`
   - `SESSION_SECRET`

## 6. Production Deploy

Vercel avtomatik ravishda `npm run build` (`prisma generate && next build`) buyrug‘ini bajaradi.
Production database'ga migration qo‘llash uchun lokaldan (production `DATABASE_URL` bilan):

```bash
npx prisma migrate deploy
npx prisma db seed
```

## 7. Admin login ma'lumotlarini sozlash

- Tizimda faqat bitta administrator akkaunti mavjud (`Admin` jadvali).
- Parolni o‘zgartirish uchun yangi `ADMIN_PASSWORD_HASH` generatsiya qilib, environment variable'ni yangilang va `npx prisma db seed` buyrug‘ini qayta bajaring.
- Hech qachon haqiqiy parol yoki `.env` faylini GitHub'ga joylashtirmang.
