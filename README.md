This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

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

## Deploy on Railway

This project is set up for Railway with a production Dockerfile, Prisma schema sync on boot, and standalone Next.js output.

### 1. Push the repo to GitHub

Commit the Railway files, then push to GitHub.

### 2. Create the Railway project

1. Go to [railway.com/new](https://railway.com/new).
2. Choose **Deploy from GitHub repo** and select this repository.
3. Railway will build with the `Dockerfile`.

### 3. Add Postgres (recommended) or keep Prisma Postgres

In the same Railway project, click **+ New → Database → PostgreSQL**.

On the **NepaliKhana web service → Variables**, add a reference:

```text
DATABASE_URL=${{Postgres.DATABASE_URL}}
```

If you keep Prisma Postgres instead, paste that `DATABASE_URL` as a service variable.

### 4. Set the rest of the variables

Set these on the web service (Variables tab):

| Variable | Example |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://your-service.up.railway.app` |
| `SMTP_HOST` | `smtp.gmail.com` |
| `SMTP_PORT` | `587` |
| `SMTP_SECURE` | `false` |
| `SMTP_USER` | your Gmail address |
| `SMTP_PASS` | Gmail app password |
| `SMTP_FROM` | `Nepali Khana <your@gmail.com>` |
| `GOOGLE_CLIENT_ID` | Google OAuth client id |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |

`NEXT_PUBLIC_SITE_URL` is baked in at **build** time. Generate a Railway domain first (**Settings → Networking → Generate Domain**), set this variable to `https://that-domain`, then **Redeploy**.

### 5. Google OAuth redirect

In Google Cloud Console, add this authorized redirect URI:

```text
https://YOUR_RAILWAY_DOMAIN/api/auth/google/callback
```

### 6. Seed the database once

After the first successful deploy (schema is pushed automatically on boot), seed from your computer with the **production** `DATABASE_URL` in `.env`:

```bash
npm run db:seed
```

Change the default admin password after you log in.

### 7. Custom domain (optional)

Settings → Networking → Custom Domain, then update `NEXT_PUBLIC_SITE_URL` and the Google redirect URI to match, and redeploy.
