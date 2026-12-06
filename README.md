# Orbis — World Map, 3D Atlas & UPSC Modern History

Production-ready web application powered by **zero external npm dependencies** using Node.js (`>=22`, built-in `node:http`, `node:crypto`, and `node:sqlite`) plus D3.js and local Natural Earth / Wikimedia-compiled geographic datasets.

## Features
- **Interactive Quiz Modes**: World (`195` countries), 6 Continents, rotating 3D Globe (`Speed 0–5x`), and Locate / Missed countries drill.
- **3D Atlas**: Colorful 8-shade political globe, country click dossiers (rulership, leader & position, demographics, languages, currency, borders), and animated **Famous Buildings** mode (country colors & names hidden).
- **UPSC Modern History (1450–1947)**: Animated historical timeline, route arcs, and Prelims active-recall quiz (Chronology, Map Pin, Viceroy & Facts).
- **Production Auth & Admin Command Deck**:
  - Server-side `scrypt` salted password hashing + `HttpOnly` session cookies (`30` days).
  - Canonical unique-username enforcement at the SQLite `UNIQUE` level (blocks case/space/punctuation lookalikes globally).
  - Rate-limited auth endpoints and security response headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`).
  - Role-protected **Command Deck** (`Telemetry & Pulse`, `Accounts & Uniqueness`, `UPSC & Atlas Studio` synced globally to all visitors, `Security & Audit`).

## Quick Start (Local)
```bash
node server.js
```
Open `http://127.0.0.1:8765`.

- If you set `ADMIN_USERNAME` and `ADMIN_PASSWORD` environment variables before starting, that Admin account is automatically ensured on boot.
- If `ADMIN_PASSWORD` is omitted and no admin exists yet, click **Sign in → First-time setup: Claim Owner Admin ID** on first visit to create your private Admin account (permanently locks once created).

## Deploy Options

### 1. Render (Blueprint included)
1. Push this folder to a GitHub/GitLab repository.
2. Create a new **Blueprint** or **Web Service** in Render using [`render.yaml`](render.yaml) (uses [`Dockerfile`](Dockerfile) with persistent disk at `/app/data`).
3. Set `ADMIN_PASSWORD` in Render's Environment Variables before launching.

### 2. Railway / Fly.io / Any Docker Host
```bash
docker build -t orbis .
docker run -d -p 8765:8765 -e ADMIN_PASSWORD="your-strong-password" -v orbis_data:/app/data orbis
```
Mount a persistent volume to `/app/data` so your SQLite database (`orbis.sqlite`) survives redeployments.

### 3. Node.js Host / VPS
Requires **Node.js 22+** (Node 24 recommended):
```bash
PORT=8765 HOST=0.0.0.0 ADMIN_PASSWORD="your-strong-password" npm start
```
Put Nginx or Caddy in front for automatic HTTPS (`X-Forwarded-Proto: https` automatically enables `Secure` cookies).
