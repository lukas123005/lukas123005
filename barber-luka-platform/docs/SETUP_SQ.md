# Udhëzuesi i plotë i ngritjes (hap pas hapi)

Koha: ~45 minuta. Të duhen llogari në: **Whop** (e ke), **Supabase** (falas), **Vercel** (falas), **GitHub** (e ke).

---

## 1. Supabase: databaza
1. Hyr te https://supabase.com → **New project**. Emri: `barber-luka`. Rajoni: **Frankfurt (eu-central-1)**. Ruaj fjalëkalimin e databazës.
2. Majtas → **SQL Editor** → **New query**. Hap skedarin `supabase/migrations/0001_init.sql`, kopjo gjithçka, ngjite dhe shtyp **Run**. Duhet të dalë "Success".
3. **Project Settings → API**. Kopjo:
   - `Project URL` → do jetë `NEXT_PUBLIC_SUPABASE_URL`
   - `service_role` (secret) → do jetë `SUPABASE_SERVICE_ROLE_KEY`. **Mos e nxirr kurrë publikisht.**
4. **Storage**: kontrollo që ekzistojnë bucket-et `customer-photos`, `reference`, `reports` dhe që janë **Private**.

## 2. Whop: aplikacioni, çelësi, webhook-u
Produkti yt dhe linku i pagesës ekzistojnë (`https://whop.com/checkout/plan_M5PoZldlGSYQ1`).

1. **ID e produktit**: Whop Dashboard → **Products** → hap produktin → ID fillon me `prod_...` (shihet edhe në URL). → `WHOP_PRODUCT_ID`
2. **Aplikacioni (për hyrjen me Whop)**: Dashboard → **Developer** → **Create app**. Emri: `Barber Luka Consultant`.
   - Kopjo **App ID** (`app_...`) → `WHOP_APP_ID`
   - Kopjo **API Key** e aplikacionit → `WHOP_API_KEY`
   - Te **OAuth / Redirect URLs** shto:
     - `https://DOMENI-YT.vercel.app/api/auth/callback`
     - `http://localhost:3000/api/auth/callback` (për prova)
   - Lejet (permissions): lexim përdoruesi (`read_user`) dhe lexim anëtarësish/aksesi (member/membership read).
3. **Webhook**: Dashboard → **Developer → Webhooks → Create webhook**
   - URL: `https://DOMENI-YT.vercel.app/api/webhooks/whop`
   - Ngjarjet: `membership.activated`, `membership.deactivated`, `membership.went_valid`, `membership.went_invalid`, `membership.updated`, `payment.succeeded`, `payment.failed`
   - Kopjo **Signing secret** (`ws_...`) → `WHOP_WEBHOOK_SECRET`, ashtu siç është, me `ws_`.
4. **ID-ja jote si admin**: profili yt në Whop → ID fillon me `user_...` → `ADMIN_WHOP_USER_IDS`

> Nëse emrat e menyve në Whop ndryshojnë pak, kërko "Developer", "Apps" ose "Webhooks". Vlerat që duhen janë po këto: `app_`, `prod_`, `ws_`, API key.

## 3. Vercel: publikimi
1. https://vercel.com → **Add New → Project** → zgjidh repo-n `lukas123005/lukas123005`.
2. **Root Directory**: `barber-luka-platform`. Framework: Next.js (vjen vetë).
3. **Environment Variables**: shto të gjitha nga tabela poshtë.
4. **Deploy**. Merr domenin (p.sh. `barber-luka.vercel.app`), vendose te `NEXT_PUBLIC_SITE_URL`, dhe **Redeploy**.
5. Kthehu te Whop dhe sigurohu që redirect URL dhe webhook URL përdorin këtë domen.

| Variabla | Nga merret | Sekrete? |
|---|---|---|
| `WHOP_API_KEY` | Whop → Developer → app → API key | **PO** |
| `WHOP_APP_ID` | Whop → Developer → app (`app_...`) | jo |
| `WHOP_PRODUCT_ID` | Whop → Products (`prod_...`) | jo |
| `WHOP_WEBHOOK_SECRET` | Whop → Webhooks (`ws_...`) | **PO** |
| `WHOP_CHECKOUT_URL` | `https://whop.com/checkout/plan_M5PoZldlGSYQ1` | jo |
| `ADMIN_WHOP_USER_IDS` | ID-ja jote `user_...` | jo |
| `NEXT_PUBLIC_SITE_URL` | domeni i Vercel, `https://...` | jo |
| `SESSION_SECRET` | 48 shkronja të rastit (`openssl rand -base64 48`) | **PO** |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → API → Project URL | jo |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → API → service_role | **PO** |

## 4. Ngarko bazën e njohurive
Në kompjuterin tënd (një herë):
```bash
cd barber-luka-platform
npm install
NEXT_PUBLIC_SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... npm run seed
```
Pa këtë hap, faqja përdor regjistrat e njëjtë nga kodi; me të, mund t'i ndryshosh te Supabase → Table editor.

## 5. Prova (para se ta shpërndash)
1. Hap `/demo`: shembulli duhet të dalë.
2. Te Whop → Webhooks → **Send test**: Vercel → Logs duhet të tregojë 200. (Një kërkesë pa nënshkrim të saktë merr 401, dhe kështu duhet.)
3. Bëj një blerje prove (ose jepi vetes akses falas te Whop, me 100% kupon) → hyr me Whop → `/start` → plotëso → rezultati → **Shkarko PDF**.
4. Hyr me llogarinë tënde: duhet të të çojë te `/admin`.
5. `/account` → **Fshi fotot dhe të dhënat e mia**: konsultat zhduken.

## 6. Para lançimit
- Hap secilin burim te `/admin` (AAD) dhe konfirmo që teksti përputhet; nuk mund t'i hapja nga ambienti im.
- Kontrollo shembujt e markave (Reuzel, Layrite, American Crew, Proraso, Head & Shoulders, Nizoral…) dhe produktet që shet ti vetë.
- Shto foto referimi për çdo prerje (vetëm foto me të drejta të tuat).
- Lokalisht: `cp .env.example .env.local`, plotëso, `npm run dev`.
