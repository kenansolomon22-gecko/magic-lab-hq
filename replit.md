# Magic Lab HQ

## Overview
A science-lab-themed landing page for Magic Lab — the official creator hub for Magic Eden ($ME token ecosystem). Features live Discord member count, game night countdown, bounty cards, announcements feed, falling $ME tokens on nuke, and a password-protected admin panel.

## Architecture
- **Frontend**: React + TypeScript + Tailwind CSS + Wouter (routing)
- **Backend**: Express.js + PostgreSQL via Drizzle ORM (Neon serverless driver)
- **Auth**: Session-based admin auth with password from ADMIN_PASSWORD env var
- **Styling**: Custom CSS animations, dark #09010f bg, purple/pink accent palette

## Key Files
- `client/src/pages/home.tsx` — Main landing page with all sections and effects
- `client/src/pages/admin.tsx` — Password-protected admin panel for managing bounties/announcements
- `client/src/App.tsx` — App router (/ and /admin routes)
- `client/src/index.css` — Custom animations and dark theme tokens
- `shared/schema.ts` — Database schema (bounties, announcements, siteConfig, users)
- `server/routes.ts` — API endpoints (public + admin CRUD)
- `server/storage.ts` — Database storage layer (IStorage interface + DatabaseStorage)
- `server/db.ts` — Drizzle database connection
- `server/discord-bot.ts` — Discord bot for auto-syncing bounties/announcements + guild member count

## Database Tables
- `bounties` — title, prize, split, deadline, description, imageUrl, color, sortOrder
- `announcements` — text, color, sortOrder
- `site_config` — key/value store (e.g. me_paid amount)
- `users` — standard user table (not actively used yet)

## Admin Panel (/admin)
- Password-protected via ADMIN_PASSWORD environment secret
- Session-based auth (24h expiry)
- CRUD for bounties and announcements
- Edit $ME Paid total
- Public site falls back to hardcoded data when DB is empty

## Discord Bot
- Auto-syncs bounties and announcements from Discord every 6 hours
- Bounties channel: #🎯bounties (GuildForum, ID: 1424897098775658629)
- Announcements channel: #🚨│announcements (GuildNews, ID: 1422402271341449236)
- Guild: Magic Lab (ID: 1421499587583021159)
- Full replace sync: deletes all existing + re-inserts from Discord (skips if 0 fetched)
- Real-time: also listens for new messages in bounty/announcement channels
- Exports `getGuildMemberCount()` for live Mages count via bot guild data
- Fallback: if bot unavailable, tries Discord invite API for member count

## Features
- **Nuke the Lab button** — confetti, falling $ME tokens, screen shake, sound
- **Live Bounty Cards** — from DB (or fallback), click for modal with details
- **Game Night Countdown** — every Sunday 9PM ET
- **Announcements Feed** — from DB (or fallback)
- **Live Stats Bar** — Mages (bot guild count) + $ME Paid (from DB config)
- **Scrolling Ticker** — marquee at bottom
- **Keyboard Shortcuts** — Space to nuke, B for random bounty

## Dependencies
- `canvas-confetti`, `react-icons`, `lucide-react`
- `express-session`, `@neondatabase/serverless`
- `drizzle-orm`, `drizzle-zod`

## Environment Secrets
- `ADMIN_PASSWORD` — admin panel login
- `SESSION_SECRET` — Express session secret
- `DATABASE_URL` — PostgreSQL connection
- `DISCORD_BOT_TOKEN` — Discord bot token (bot client ID: 1477552707093921792)

## External Links
- Discord: https://discord.gg/dccFG3EUaE
- X: https://x.com/magiclabhq
