# Wave Lord's Worlds

> **The Living Book** — an interactive 60 FPS ASCII art anthology following **Kage** through ten handcrafted worlds (with a roadmap to 365).

**Inspiration Credit:** Inspired by the ASCII art technique of kodakku.ascii - all art, characters, and story are original Wave Lord's Worlds.

## Play Live

Once GitHub Pages is enabled, your game will be live at:

```
https://[your-username].github.io/wave-lords-worlds/
```

## Repository Structure

```
wave-lords-worlds/
├── index.html                    # Entry point
├── src/
│   ├── engine/
│   │   ├── config.ts             # CONFIG (asciiCols, targetFPS, autoQuality)
│   │   ├── sprites.ts            # Cached glow (S/M/L/core), shadow, vignette, leather
│   │   ├── book.ts               # binding(), pages(), leaf(), sheet(), ornate cover
│   │   ├── chapters.ts           # Chapter metadata, dialogues, fake ticker lines
│   │   ├── worlds/
│   │   │   ├── temple.ts         # CH 1: Original Claude Wave Temple (enhanced)
│   │   │   ├── earlyWorlds.ts    # CH 0 Prologue, CH 2–4
│   │   │   └── lateWorlds.ts     # CH 5–10
│   │   └── livingBookEngine.ts   # Main 60 FPS loop, ASCII pass, auto-quality
│   ├── App.tsx                   # Living book UI shell
│   └── index.css                 # Tailwind base styles
├── assets/                       # Screenshots & promo art
├── .github/workflows/deploy.yml  # Auto-deploy to GitHub Pages
├── GAME_BIBLE.md                 # Lore, characters, visual rules
├── WORLDS_PLAN.md                # Worlds 1–10 specs + 11–365 roadmap
├── AI_LEARNINGS.md               # Performance & rendering lessons
└── README.md                     # This file
```

## Phone-Friendly GitHub Setup (No Laptop Needed)

### 1. Create the Repo on github.com
1. Open **github.com** in your phone browser and sign in.
2. Tap the **+** icon (top right) → **New repository**.
3. Set **Repository name** to `wave-lords-worlds`.
4. Choose **Public** (required for free GitHub Pages) or **Private** (if keeping source code private and deploying via GitHub Pro / separate build).
5. Tap **Create repository**.

### 2. Upload Files
1. On the new repo page, tap **uploading an existing file**.
2. Select your files (`index.html`, `README.md`, `GAME_BIBLE.md`, `WORLDS_PLAN.md`, `AI_LEARNINGS.md`, and `assets/`).
3. To add `.github/workflows/deploy.yml`, tap **Add file** → **Create new file**, type `.github/workflows/deploy.yml` as the filename, paste the workflow contents, and tap **Commit changes**.

### 3. Enable GitHub Pages
1. Open your repo → **Settings** → **Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Every push to `main` automatically builds and publishes to `https://[your-username].github.io/wave-lords-worlds/`.

### 4. Sync Updates
1. Tap any file on GitHub → tap the **pencil icon** (Edit).
2. Paste your updated code/doc.
3. Tap **Commit changes…** → **Commit changes**.
4. The Actions tab runs automatically and updates the live site in ~1 minute.

## Notifications Setup

### GitHub Stars & Issues
1. On your repo page, tap **Watch** → **Custom** → check **Issues**, **Pull requests**, **Releases** (or **All Activity**).
2. In **github.com/settings/notifications**, turn on **Email** and/or **Mobile** (install the GitHub mobile app for instant push notifications).

### itch.io Devlog Notify
1. Create a free account at **itch.io** → **Dashboard** → **Create new project**.
2. Upload the built HTML5 zip (or link your GitHub Pages URL) and set Kind of project to **HTML**.
3. Enable **Devlogs** on your project page and post world updates (`World 01`, `World 07`, etc.).
4. Under **Account Settings → Email**, enable notifications for **Comments**, **Followers**, and **Game updates**.

### Discord Webhook for Stars / Pushes
1. Open your Discord server → **Server Settings** → **Integrations** → **Webhooks** → **New Webhook**.
2. Pick a channel (e.g. `#wave-lords-updates`), copy the **Webhook URL**.
3. On GitHub, go to your repo → **Settings** → **Webhooks** → **Add webhook**.
4. Paste the URL with `/github` added at the end:
   `https://discord.com/api/webhooks/YOUR_ID/YOUR_TOKEN/github`
5. Set **Content type** to `application/json`.
6. Choose **Let me select individual events** → check **Stars**, **Issues**, **Pushes**, and **Workflow runs**.
7. Tap **Add webhook** — Discord will now ping you every time someone stars your repo!
