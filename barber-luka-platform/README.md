# Barber Luka: Personal Hair & Grooming Consultant

Premium consultation platform sold through Whop. Next.js + Supabase + official Whop SDK.

- Setup guide (Albanian): [`docs/SETUP_SQ.md`](docs/SETUP_SQ.md)
- Architecture, engine, security: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)
- Database: [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql)
- Knowledge base: [`src/knowledge`](src/knowledge) · Engine: [`src/engine/recommend.ts`](src/engine/recommend.ts)

```bash
npm install
cp .env.example .env.local   # fill in values
npm test                     # engine + webhook tests
npm run dev
```
