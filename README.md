# Azwaj

**Azwaj** is a React, Vite, and Tailwind CSS marriage/matchmaking web application (`~/Azwaj`) with Firebase integration, multi-language localization (`src/locales/`, 8 languages), automatic RTL/LTR direction syncing, mobile-first safe areas, and Vercel SPA routing (`vercel.json`).

## Project Overview

- **Stack:** React, Vite, Tailwind CSS, Firebase, `i18next` / `react-i18next`
- **Scale:** 11 directories, 68 files (audit baseline)
- **Localization & Direction:** Supports 8 locale sets under `src/locales/` and syncs `document.documentElement.lang` and `document.documentElement.dir` (`rtl` for RTL scripts such as `ur`, `ar`, `fa`, `ps`, `sd`, `he`; `ltr` otherwise) in `src/App.jsx`.
- **Responsive & Layout Safety:**
  - `src/index.css`: Safe-area CSS variables (`--sat`, `--sab`, `--sal`, `--sar`), `100dvh` support, overflow protection, `.app-header-safe`, `.app-main-safe`, `.app-bottom-nav-safe`, `.scroll-x-clean`, and `.modal-card-responsive`.
  - `src/App.jsx`, `src/components/Header.jsx`, `src/components/BottomNav.jsx`, `src/components/ChatWindow.jsx`: Dynamic viewport sizing (`min-h-dvh`), responsive container widths, removal of hardcoded `dir="rtl"` on shared chrome, and safe flex scrolling.
- **Deployment:** Configured for SPA rewrites via `vercel.json`.

## Codebase Audit Notes

- **Duplicate / Unused Candidates Flagged During Audit:** `src/i18n.js` and `src/components/Notifications.jsx` (verify external references before deleting).
- **Cleanup Before Commit:** Remove any temporary `.bak` files created during patching (`src/*.bak`, `src/components/*.bak`).

## Local Setup & Verification (Termux)

```bash
cd ~/Azwaj
npm install
npx vite build

Git Identity & Multi-Remote Setup
Keep repository-local identity isolated so other projects (such as alingo_video_maker) are unaffected:
cd ~/Azwaj
git config --local user.email "Azwajmarriage@gmail.com"
git remote -v

 * origin: https://github.com/azwaj-m/Azwaj.git
 * backup: https://github.com/azwaj-m/Azwaj.git
 * azwaj-ssh: git@github-azwaj:azwaj-m/Azwaj.git
Isolated SSH Alias (~/.ssh/config)
Host github-azwaj
  HostName github.com
  User git
  IdentityFile ~/.ssh/id_ed25519_azwaj
  IdentitiesOnly yes

Verify authentication and push committed changes:
ssh -T -o ConnectTimeout=10 git@github-azwaj
cd ~/Azwaj
git status
git push azwaj-ssh main

