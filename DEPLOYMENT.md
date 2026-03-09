# AfricaHit Deployment Guide
## By SASTech · Founded by Akin S. Sokpah · Liberia 🇱🇷

This guide covers everything you need to deploy AfricaHit to production using **Render** (for the backend) and **Vercel** (for the frontend).

---

## OVERVIEW

| Service | What it runs | Platform |
|---------|-------------|----------|
| Backend API + Database | Hono + Bun + SQLite (Prisma) | Render |
| Frontend Web App | React + Vite | Vercel |

---

## PART 1: DEPLOY BACKEND TO RENDER

### Step 1 — Create a Render Account
1. Go to https://render.com
2. Click **"Sign Up"** and create a free account
3. Connect your GitHub account when prompted

### Step 2 — Create a New Web Service
1. From your Render dashboard, click **"New +"**
2. Select **"Web Service"**
3. Connect your GitHub repo: **sastech-LR/AfricaHit**
4. Click **"Connect"**

### Step 3 — Configure the Web Service
Fill in these settings:

| Setting | Value |
|---------|-------|
| **Name** | `africahit-backend` |
| **Root Directory** | `backend` |
| **Environment** | `Node` |
| **Build Command** | `bun install && bunx prisma generate && bunx prisma migrate deploy` |
| **Start Command** | `bun run start` |
| **Plan** | Free (or Starter for better performance) |

### Step 4 — Add Environment Variables on Render
Go to **"Environment"** tab and add:

| Key | Value |
|-----|-------|
| `DATABASE_URL` | `file:./prod.db` |
| `BETTER_AUTH_SECRET` | Generate one at: https://generate-secret.vercel.app/32 |
| `BACKEND_URL` | `https://africahit-backend.onrender.com` (your Render URL after deploy) |
| `NODE_ENV` | `production` |

> **IMPORTANT:** After your first deploy, get your actual Render URL (e.g., `https://africahit-backend-xxxx.onrender.com`) and update `BACKEND_URL` to match.

### Step 5 — Deploy the Backend
1. Click **"Create Web Service"**
2. Wait for the build and deploy to complete (5-10 minutes)
3. Once deployed, copy your backend URL (e.g., `https://africahit-backend-xxxx.onrender.com`)
4. Test it by visiting: `https://your-backend-url.onrender.com/health` — you should see `{"data":{"status":"ok"}}`

### Step 6 — Set Admin Account on Render
After the backend deploys, you need to make sure your admin account is set up.

Option A — Using Render Shell:
1. Go to your Web Service on Render
2. Click **"Shell"** tab
3. Run: `bun run scripts/set-admin.ts`

Option B — Sign in via the app first, then promote:
1. Sign in at the website using `sokpahakinsaye@gmail.com`
2. You'll get a 6-digit code by email
3. Once signed in, your account is in the database
4. Then run the shell command above to give it admin role

---

## PART 2: DEPLOY FRONTEND TO VERCEL

### Step 1 — Create a Vercel Account
1. Go to https://vercel.com
2. Click **"Sign Up"** and create a free account
3. Connect your GitHub account

### Step 2 — Import the Project
1. From your Vercel dashboard, click **"Add New Project"**
2. Find and select **sastech-LR/AfricaHit**
3. Click **"Import"**

### Step 3 — Configure the Project
Set these options:

| Setting | Value |
|---------|-------|
| **Framework Preset** | Vite |
| **Root Directory** | `webapp` |
| **Build Command** | `bun run build` (or `npm run build`) |
| **Output Directory** | `dist` |
| **Install Command** | `bun install` |

### Step 4 — Add Environment Variables on Vercel
Click **"Environment Variables"** and add:

| Key | Value |
|-----|-------|
| `VITE_BACKEND_URL` | `https://your-backend-url.onrender.com` |

> Replace `your-backend-url` with the actual Render URL from Part 1 Step 5.

### Step 5 — Deploy the Frontend
1. Click **"Deploy"**
2. Wait for it to build (2-3 minutes)
3. Once done, Vercel gives you a URL like: `https://africahit.vercel.app`
4. You can add a custom domain in Vercel settings

---

## PART 3: CONNECT FRONTEND ↔ BACKEND (CORS FIX)

After deploying both, you need to tell the backend to allow requests from your Vercel domain.

### Update CORS on Render
1. Go to your Render Web Service → **Environment** tab
2. Update or add the `BACKEND_URL` to your final Vercel URL
3. The CORS is already configured to allow `*.vercel.app` and all Vibecode domains

If your custom domain is something like `africahit.com`, add it to the backend CORS list in `backend/src/index.ts`:
```
/^https:\/\/africahit\.com$/
```
Then commit and push — Render will auto-redeploy.

---

## PART 4: SET UP ADMIN ACCOUNT

### How Admin Login Works
AfricaHit uses **Email OTP (One-Time Password)**. No passwords needed.

1. Go to your live site → click **"Sign In"**
2. Enter `sokpahakinsaye@gmail.com`
3. Check your email for the 6-digit code
4. Enter the code to log in
5. You'll be automatically redirected to the homepage
6. An **"Admin"** link appears in the navbar for admin accounts

### First Time Admin Setup
When you first sign in, the admin role may need to be set:

**On Render:**
1. Go to Render → Your backend service → **Shell**
2. Run: `bun run scripts/set-admin.ts`
3. This sets `sokpahakinsaye@gmail.com` as admin

**Using Render Shell directly:**
```bash
node -e "
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
prisma.user.upsert({
  where: { email: 'sokpahakinsaye@gmail.com' },
  update: { role: 'admin' },
  create: { id: crypto.randomUUID(), name: 'Akin S. Sokpah', email: 'sokpahakinsaye@gmail.com', emailVerified: true, role: 'admin' }
}).then(u => { console.log('Admin set:', u.email); process.exit(0); });
"
```

---

## PART 5: ADMIN DASHBOARD — HOW TO USE IT

Once logged in as admin, click **"Admin"** in the navbar.

### Upload Music
1. Admin → **Tracks** tab → Click **"+ Add Track"**
2. Fill in: Title, Artist, Album (optional), Genre (optional)
3. **Audio URL**: Paste a direct link to the audio file (MP3/WAV)
   - You can upload to Google Drive, Dropbox, S3, or any file host
   - Make sure the URL ends in `.mp3` or is a direct audio link
4. **Cover Image URL**: Paste a link to the album art image
5. Check "Featured" to show it on the homepage
6. Click **"Add Track"**

### Upload Videos
1. Admin → **Videos** tab → Click **"+ Add Video"**
2. Fill in: Title, Artist, Genre (optional)
3. **Video URL**: Paste a direct link to the video file (MP4) or YouTube embed URL
4. **Thumbnail URL**: Paste a thumbnail image URL
5. Check "Featured" to show it on the homepage
6. Click **"Add Video"**

### Publish News
1. Admin → **News** tab → Click **"+ Add Article"**
2. Fill in: Title, Excerpt (short summary), Category, Image URL
3. Write the full article in the **Content** field
4. Check "Featured" to show it on the homepage
5. Click **"Publish Article"**

### View Stats
Admin → **Overview** tab shows:
- Total tracks, videos, news posts
- Total users registered
- Total plays and views

### Manage Users
Admin → **Users** tab shows all registered users and their roles.

---

## PART 6: USING A PERSISTENT DATABASE (UPGRADE)

The free Render plan uses an ephemeral filesystem — the SQLite database resets on each deploy.

**For persistent storage, use one of these options:**

### Option A: Render Persistent Disk (Paid)
1. Go to your Render service → **Disks**
2. Add a disk, mount at `/data`
3. Change `DATABASE_URL` to `file:/data/prod.db`

### Option B: Turso (Free SQLite in the Cloud)
1. Sign up at https://turso.tech (free tier available)
2. Create a database
3. Install: `cd backend && bun add @libsql/client`
4. Update Prisma to use libSQL provider
5. Set `DATABASE_URL` to your Turso connection string

### Option C: Railway (PostgreSQL)
1. Go to https://railway.app
2. Provision a PostgreSQL database
3. Change Prisma schema provider to `postgresql`
4. Update DATABASE_URL with Railway's connection string

---

## PART 7: CUSTOM DOMAIN

### On Vercel (Frontend)
1. Vercel Dashboard → Your project → **Domains**
2. Add your domain (e.g., `africahit.com`)
3. Update your domain's DNS to point to Vercel's nameservers
4. Vercel handles SSL automatically

### On Render (Backend)
1. Render Dashboard → Your service → **Custom Domains**
2. Add `api.africahit.com` (subdomain for the API)
3. Update DNS records as instructed by Render
4. Update `BACKEND_URL` and `VITE_BACKEND_URL` to use the new domain

---

## QUICK REFERENCE

| What | Where |
|------|-------|
| Frontend Live URL | https://africahit.vercel.app |
| Backend Health Check | https://your-backend.onrender.com/health |
| Admin Login | sokpahakinsaye@gmail.com (email OTP) |
| Admin Panel | /admin (visible after login) |
| GitHub Repo | https://github.com/sastech-LR/AfricaHit |
| Render Dashboard | https://dashboard.render.com |
| Vercel Dashboard | https://vercel.com/dashboard |

---

## SUPPORT & CONTACT

- **Platform**: AfricaHit
- **Company**: SASTech
- **Founder**: Akin S. Sokpah
- **Country**: Liberia 🇱🇷
- **Admin Email**: sokpahakinsaye@gmail.com
- **GitHub**: https://github.com/sastech-LR/AfricaHit
