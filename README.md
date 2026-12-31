This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

Start PostgreSQL (needs Docker). The schema in `db/schema.sql` is created on the first start:

```bash
docker compose up -d --wait
```

A database made before 31/12/2026 needs the product tables brought up to date once:

```bash
docker compose exec -T db psql -U honghang -v ON_ERROR_STOP=1 honghang < db/migrations/2026-12-31-products.sql
```

Create `.env.local`:

```
DATABASE_URL=postgresql://honghang:honghang@localhost:5433/honghang
CORES_URL=http://localhost:8110
CORES_KEY=<key of the app>
NEXT_PUBLIC_GOOGLE_CLIENT_ID=<OAuth client id of type Web>
```

Customers sign in through the [cores](https://github.com/phongnv96/cores) service, see "Accounts" in its README. Its copy
for this app needs the same client id as `GOOGLE_CLIENT_ID`, and gives the key:

```bash
cores app set honghang --name "Vàng Bạc Hồng Hằng"
cores key issue honghang --name web --parts accounts
```

Photographs of products are kept in `uploads/` on a development machine. On Vercel create a Blob store and set
`BLOB_READ_WRITE_TOKEN`; without it uploading fails with a clear error. Links sent around carry the address of the production
domain; set `NEXT_PUBLIC_APP_URL` (`https://…`) to use another one.

The client id has to allow `http://localhost:3000` as a JavaScript origin. Prices and the admin page work without all this.

Make an admin for `/admin`, or change the password (it asks for it):

```bash
npm run admin:password -- <username>
```

Tests: `npm test` for the rules, and with the dev server running `npm run test:api` for the admin API and what visitors are
sent. The second writes to the local database and removes what it made.

Optional, 7 days of mock prices (overwrites the prices of those days):

```bash
docker compose exec -T db psql -U honghang honghang < db/seed-mock-gold-prices-7days.sql
```

Then run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
