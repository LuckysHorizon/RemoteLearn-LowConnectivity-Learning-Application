# Vidyapath — Web Application SRD & Design Document

**Document Type:** Combined Software Requirements + UI/UX Design Reference  
**Version:** 2.0 — Web Edition  
**Platform:** Progressive Web Application (PWA) — Browser-First, No App Store Required  
**Architecture:** Offline-First PWA, Cloudflare-Backed, Service Worker Cached  
**Design Standard:** WCAG 2.1 AA Compliant  
**Development Budget:** Free / Zero-Cost Open Source Stack  
**Status:** Active — Ready for Development

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Platform Decision — Why Web](#2-platform-decision--why-web)
3. [Project Scope & Objectives](#3-project-scope--objectives)
4. [Free Technology Stack](#4-free-technology-stack)
5. [System Architecture](#5-system-architecture)
6. [User Classes & Personas](#6-user-classes--personas)
7. [Functional Requirements](#7-functional-requirements)
   - 7.1 Authentication & Onboarding
   - 7.2 Offline Learning System (PWA)
   - 7.3 Multi-Language & Live Translation
   - 7.4 Interactive Learning Module
   - 7.5 Quiz & Assessment System
   - 7.6 AI Tutor System
   - 7.7 Admin Panel
   - 7.8 Content Delivery System
   - 7.9 Sync System
   - 7.10 Download & Cache Manager
8. [Non-Functional Requirements](#8-non-functional-requirements)
9. [Data Model & Entities](#9-data-model--entities)
10. [API Specifications](#10-api-specifications)
11. [PWA & Service Worker Specification](#11-pwa--service-worker-specification)
12. [UI/UX Design System](#12-uiux-design-system)
    - 12.1 Design Philosophy
    - 12.2 Color Palette
    - 12.3 Typography
    - 12.4 Spacing & Layout Grid
    - 12.5 Component Library
    - 12.6 Responsive Breakpoints
    - 12.7 Iconography
13. [Screen Specifications](#13-screen-specifications)
    - Screen 01 — Landing Page
    - Screen 02 — Onboarding & Registration
    - Screen 03 — Student Dashboard
    - Screen 04 — Course Catalog
    - Screen 05 — Lesson Viewer
    - Screen 06 — AI Tutor Panel
    - Screen 07 — Quiz & Assessment
    - Screen 08 — Download & Cache Manager
    - Screen 09 — Progress & Analytics
    - Screen 10 — Language & Settings
    - Screen 11 — Admin Dashboard
    - Screen 12 — Admin Content Upload
14. [Accessibility Specifications](#14-accessibility-specifications)
15. [Security Requirements](#15-security-requirements)
16. [Deployment & Infrastructure](#16-deployment--infrastructure)
17. [Development Milestones](#17-development-milestones)
18. [Future Enhancements](#18-future-enhancements)
19. [Glossary](#19-glossary)

---

## 1. Executive Summary

**Vidyapath** is an offline-first educational web application built as a **Progressive Web Application (PWA)** for students in remote areas of India and similar low-connectivity regions. By delivering education through a web browser — rather than a native mobile app — the platform eliminates installation barriers, removes app store dependency, and makes content accessible on any device with a browser: Android phones, basic tablets, school computers, and shared community devices.

Students visit the web application, create an account using only a mobile number, and download course content directly to their browser cache and device storage via the Service Worker API. Once cached, the entire application and all downloaded lessons function without any internet connectivity.

The system comprises three unified surfaces served from a single domain:

- A **React PWA** for students (the primary learning interface)
- A **React Admin Panel** (served at `/admin`) for content management
- A **Node.js + Express backend API** handling authentication, content delivery, and sync

The entire platform is designed to run at **zero cost** using free tiers of modern web infrastructure. No native SDK, no app store submission, no device-specific build pipeline.

---

## 2. Platform Decision — Why Web

### Advantages of PWA over Native Mobile App

| Factor | Native App (Flutter) | Web PWA |
|--------|---------------------|---------|
| Installation | Requires APK download + install | Open browser, visit URL — done |
| Updates | User must manually update APK | Service Worker updates silently in background |
| Sharing | Share APK file (risk of old versions) | Share a URL |
| Cross-device | Android only (Phase 1) | Any device with a modern browser |
| School computers | Not supported | Fully supported |
| Storage access | Android file system | Cache Storage API + IndexedDB |
| Offline capability | Full native offline | Full via Service Worker (equivalent) |
| Cost | Google Play: $25 one-time | $0 — hosted on Vercel/Cloudflare free tier |
| Development effort | Two codebases (app + web admin) | One React codebase for both |
| Low-end device support | Requires APK compatibility | Browser handles compatibility |

### PWA Offline Capability — Technical Parity

Modern PWAs using Service Workers achieve equivalent offline capability to native apps:

- **Cache Storage API** stores HTML, CSS, JS, and media assets for offline access
- **IndexedDB** replaces SQLite/Hive for structured local data storage
- **Background Sync API** queues progress data for sync when connectivity returns
- **Workbox** (Google, free) manages cache strategies declaratively
- **Add to Home Screen** prompt makes the PWA behave like a native app on Android

### Browser Compatibility Target

| Browser | Version | Support Level |
|---------|---------|---------------|
| Chrome for Android | 80+ | Full — primary target |
| Samsung Internet | 12+ | Full |
| Firefox for Android | 85+ | Full |
| Chrome Desktop | 80+ | Full |
| Safari (iOS) | 14.5+ | Partial — no Background Sync |
| Edge | 80+ | Full |

---

## 3. Project Scope & Objectives

### Primary Objectives

| Objective | Description |
|-----------|-------------|
| Zero-install Access | Students access full learning experience from any browser — no installation |
| Offline-First PWA | Content cached via Service Worker; works completely offline after first load |
| Low-Device & Low-Bandwidth Support | Optimized for slow 2G/3G and 1–2GB RAM devices |
| Multi-Language | UI and content in 18+ Indian regional languages |
| AI-Assisted Learning | Contextual doubt-solving via embedded AI tutor |
| WCAG 2.1 AA | Accessible to users with visual and motor impairments |
| Zero Cost | All infrastructure on free tiers — $0 to operate |
| Single Codebase | Student PWA + Admin Panel in one React repo |

### Out of Scope (Version 1.0)

- Native iOS or Android app wrappers
- Live video streaming classes
- AR/VR content
- Paid subscriptions or in-app purchases
- Real-time collaborative study rooms

---

## 4. Free Technology Stack

Every component uses a free, open-source, or free-tier service.

### Frontend — React PWA

| Layer | Technology | License / Cost |
|-------|-----------|----------------|
| Framework | React 18 + Vite 5 | MIT — Free |
| Language | TypeScript 5 | Apache 2.0 — Free |
| PWA Runtime | Vite PWA Plugin (Workbox) | MIT — Free |
| Service Worker | Workbox 7 (Google) | Apache 2.0 — Free |
| Routing | React Router v6 | MIT — Free |
| State Management | Zustand | MIT — Free |
| Server State | TanStack Query (React Query) | MIT — Free |
| Local Database | Dexie.js (IndexedDB wrapper) | Apache 2.0 — Free |
| Styling | Tailwind CSS 3 | MIT — Free |
| UI Components | Radix UI (headless) | MIT — Free |
| Charts | Recharts | MIT — Free |
| Video Player | Video.js | Apache 2.0 — Free |
| PDF Viewer | react-pdf (PDF.js) | Apache 2.0 — Free |
| Audio Player | Howler.js | MIT — Free |
| Internationalization | i18next | MIT — Free |
| Form Validation | React Hook Form + Zod | MIT — Free |
| Icons | Lucide React | ISC — Free |
| Fonts | Google Fonts (Playfair Display + Instrument Sans) | OFL — Free |
| Animations | Framer Motion | MIT — Free |
| Hosting | Vercel (free tier) | Free up to 100GB/month |

### Backend — Node.js API

| Layer | Technology | License / Cost |
|-------|-----------|----------------|
| Runtime | Node.js 20 LTS | MIT — Free |
| Framework | Express.js 4 | MIT — Free |
| Language | TypeScript | Apache 2.0 — Free |
| ORM | Prisma 5 | Apache 2.0 — Free |
| Database | PostgreSQL via Supabase (free tier) | Free up to 500MB |
| File Storage | Cloudflare R2 | Free: 10GB storage, $0 egress |
| CDN | Cloudflare (free tier) | Free |
| Auth | JWT (RS256) + bcrypt | MIT — Free |
| Validation | Zod | MIT — Free |
| Rate Limiting | express-rate-limit | MIT — Free |
| File Processing | Multer + Sharp (images) | MIT — Free |
| Video Processing | FFmpeg (server-side) | LGPL — Free |
| Push Notifications | Web Push API + web-push library | Free |
| Email / OTP | Resend (3,000/month free) | Free tier |
| Deployment | Railway.app | Free: 500 hours/month |
| CI/CD | GitHub Actions | Free: 2,000 min/month |

### Free Tier Limits & Strategies

| Service | Free Limit | Strategy to Stay Free |
|---------|-----------|----------------------|
| Vercel | 100GB bandwidth/month | PWA caches assets; repeat visits cost near zero |
| Supabase | 500MB DB | Store only metadata in DB; all media in R2 |
| Cloudflare R2 | 10GB storage, $0 egress | Compress all video to <50MB per lesson at 360p |
| Railway | 500 hours/month | Enable auto-sleep; API wakes on request in ~2s |
| Resend | 3,000 emails/month | OTP via SMS (Twilio trial) as primary; email as fallback |
| OpenAI API | $5 free credit | Ollama WebAssembly for local inference; OpenAI as fallback only |

---

## 5. System Architecture

### High-Level Architecture

```
┌────────────────────────────────────────────────────────────────┐
│                   USER'S BROWSER (Any Device)                  │
│                                                                │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │              React PWA (Single Page App)                │  │
│  │  ┌──────────────────┐   ┌──────────────────────────┐   │  │
│  │  │   Student Portal  │   │   Admin Panel (/admin)   │   │  │
│  │  └──────────────────┘   └──────────────────────────┘   │  │
│  │  ┌──────────────────────────────────────────────────┐   │  │
│  │  │          Service Worker (Workbox)                │   │  │
│  │  │  Cache Strategy: Network-first for API           │   │  │
│  │  │                  Cache-first for assets/media    │   │  │
│  │  └──────────────────────────────────────────────────┘   │  │
│  │  ┌──────────────────┐   ┌──────────────────────────┐   │  │
│  │  │   IndexedDB       │   │   Cache Storage API      │   │  │
│  │  │   (Dexie.js)      │   │   (Videos, PDFs, Audio)  │   │  │
│  │  │   Progress, Quiz  │   │                          │   │  │
│  │  └──────────────────┘   └──────────────────────────┘   │  │
│  └───────────────────────────────┬─────────────────────────┘  │
└──────────────────────────────────┼─────────────────────────────┘
                                   │ HTTPS (when online)
                    ┌──────────────▼──────────────┐
                    │      Cloudflare CDN          │
                    │   (Free - Edge Network)      │
                    └──────────────┬──────────────┘
                                   │
         ┌─────────────────────────┼──────────────────────────┐
         │           BACKEND SERVICES                         │
         │  ┌─────────────────┐   ┌────────────────────────┐ │
         │  │  Node.js API     │   │   Cloudflare R2        │ │
         │  │  (Railway.app)   │   │   (Media Storage)      │ │
         │  └────────┬────────┘   └────────────────────────┘ │
         │           │                                         │
         │  ┌────────▼────────┐   ┌────────────────────────┐ │
         │  │  PostgreSQL      │   │  Ollama (Local WebAssm)│ │
         │  │  (Supabase)      │   │  + OpenAI (Fallback)   │ │
         │  └─────────────────┘   └────────────────────────┘ │
         └────────────────────────────────────────────────────┘
```

### PWA Cache Architecture

```
Service Worker Cache Buckets:
│
├── APP_SHELL (Cache-first, never expire)
│   ├── /index.html
│   ├── /assets/main.js
│   ├── /assets/main.css
│   └── /assets/fonts/
│
├── CONTENT_METADATA (Network-first, 5min stale-while-revalidate)
│   ├── /api/courses
│   ├── /api/lessons/:id
│   └── /api/quizzes/:id
│
├── MEDIA_CACHE (Cache-first, explicit user download)
│   ├── lesson-videos/:id.mp4     (stored in Cache Storage)
│   ├── lesson-pdfs/:id.pdf
│   └── lesson-audio/:id.mp3
│
└── SYNC_QUEUE (Background Sync API)
    ├── progress-updates[]
    ├── quiz-results[]
    └── ai-conversations[]
```

### Web Push Notification Flow

```
1. Student visits PWA → browser requests notification permission
2. Browser generates a push subscription object
3. App sends subscription to Node.js backend → stored in PostgreSQL
4. Admin triggers push from Admin Panel
5. Backend uses web-push library to send to Cloudflare/Google Push servers
6. Push server delivers to student's browser (even if PWA is closed)
7. Service Worker receives and displays the notification
```

---

## 6. User Classes & Personas

### Student — Primary User

| Attribute | Description |
|-----------|-------------|
| Age Range | 10–18 years |
| Device | Any browser: Android phone, tablet, school PC |
| Connectivity | 2G/3G intermittent; sometimes shared WiFi at school |
| Technical Ability | Can use a browser and type a URL; no app installation needed |
| Language | Regional Indian languages preferred |
| Goals | Download lessons, study offline, pass exams |
| Entry Point | Direct URL shared by school / QR code on school notice board |

**Persona — Arjun Verma, Age 16, Chhattisgarh**  
Arjun's school has 5 computers in a shared lab. He visits the computer lab on Thursdays and Saturday mornings. He opens Vidyapath in Chrome, downloads the week's content to the browser cache, then accesses the site from his basic Android phone at home — fully offline — for the rest of the week. He never needed to install anything.

---

### Administrator — Secondary User

| Attribute | Description |
|-----------|-------------|
| Device | Desktop or laptop, stable broadband |
| Access | `/admin` route, same domain — no separate product |
| Goals | Upload curriculum, publish lessons, track progress, push updates |
| Technical Skill | Comfortable with web dashboards |

---

### Teacher — Optional Tertiary User

| Attribute | Description |
|-----------|-------------|
| Role | Monitors class progress, assigns quizzes, shares content links |
| Access | Teacher dashboard within student portal |
| Device | Any browser |

---

## 7. Functional Requirements

### 7.1 Authentication & Onboarding

**REQ-AUTH-01** — Registration shall require only a mobile phone number. No email address, no app download.

**REQ-AUTH-02** — OTP verification shall use Twilio Verify (free trial) or a free SMS gateway. The OTP shall be 6 digits, valid for 5 minutes.

**REQ-AUTH-03** — On first visit, the browser shall display a "Add to Home Screen" prompt so the PWA can be launched like a native app from the device home screen.

**REQ-AUTH-04** — Authentication tokens (JWT) shall be stored in the browser's `localStorage` with a 30-day expiry. Refresh tokens shall be stored in an `HttpOnly` cookie.

**REQ-AUTH-05** — The system shall support offline login: if the user has a valid cached JWT, they shall be authenticated locally without network access.

**REQ-AUTH-06** — Administrators shall log in at `/admin/login` with email and password. Admin accounts are pre-provisioned — no self-registration.

**REQ-AUTH-07** — Session persistence shall use a "remember me" mechanism. Unchecked sessions expire on browser close.

**REQ-AUTH-08** — The system shall implement CSRF protection for all state-changing API requests using the Double Submit Cookie pattern.

---

### 7.2 Offline Learning System (PWA)

**REQ-PWA-01** — The application shall register a Service Worker on first visit that caches the application shell (HTML, CSS, JS, fonts) for offline access.

**REQ-PWA-02** — The Service Worker shall use a **Network-First** strategy for API calls (fresh data when online, cached when offline) and a **Cache-First** strategy for all static assets and downloaded media.

**REQ-PWA-03** — All downloaded lesson content (video, PDF, audio) shall be stored in the browser's **Cache Storage API**, accessible when offline. Each cached item shall be keyed by lesson ID.

**REQ-PWA-04** — Structural lesson data (title, description, key points, quiz questions) shall be stored in **IndexedDB** via Dexie.js, enabling offline search and navigation.

**REQ-PWA-05** — The PWA manifest shall define: `name`, `short_name`, `icons` (192px and 512px), `theme_color`, `background_color`, `display: standalone`, and `start_url: /`.

**REQ-PWA-06** — The offline indicator shall be rendered in the navigation bar at all times. It shall update in real-time as connectivity changes using the browser's `navigator.onLine` API and `online`/`offline` events.

**REQ-PWA-07** — When a student attempts to access a non-cached lesson while offline, the system shall display a clear offline state screen with an option to download the lesson when connectivity returns.

**REQ-PWA-08** — The Service Worker shall be updated silently in the background. A "New version available" banner shall prompt users to refresh when an update is ready.

---

### 7.3 Multi-Language & Live Translation

**REQ-LANG-01** — The web application shall support 18 Indian regional languages using `i18next` with JSON translation files.

**REQ-LANG-02** — Language switching shall be instant — no page reload — using i18next's in-memory translation switching.

**REQ-LANG-03** — Language preference shall be stored in `localStorage` and in the user's profile on the server.

**REQ-LANG-04** — Translation JSON files (approximately 50–80KB per language) shall be pre-cached by the Service Worker on language selection.

**REQ-LANG-05** — The browser's native Web Speech API (free, no external cost) shall provide text-to-speech narration for all lesson content. This requires no API key or third-party service.

**REQ-LANG-06** — Content not yet translated shall display a "Translation in progress" badge and fall back to English.

**REQ-LANG-07** — The language selector in the top navigation shall always be visible and accessible with a single click.

---

### 7.4 Interactive Learning Module

**REQ-LEARN-01** — The lesson viewer shall render MP4 video using Video.js (open source), PDF documents using react-pdf, and MP3 audio using Howler.js — all open source, zero cost.

**REQ-LEARN-02** — Video playback shall support speed control (0.75x, 1x, 1.25x, 1.5x, 2x) via the HTML5 `video.playbackRate` property — no library cost.

**REQ-LEARN-03** — Video and audio playback position shall be persisted to IndexedDB so that refreshing the browser or returning after closure resumes from the last position.

**REQ-LEARN-04** — PDF viewer shall support browser-native page navigation, zoom via pinch or scroll wheel, and text selection.

**REQ-LEARN-05** — Audio lessons shall support background tab playback via the browser's Media Session API, with lock screen controls on mobile.

**REQ-LEARN-06** — Lessons shall be displayed in a two-column layout on desktop (content left, chapter outline right) and a single-column layout with a sticky bottom drawer on mobile.

**REQ-LEARN-07** — Each lesson shall display a key points section rendered from structured JSON — displayed below the media player without scrolling past the fold on desktop.

**REQ-LEARN-08** — The lesson sidebar shall show chapter completion status (done, current, incomplete) with estimated durations.

---

### 7.5 Quiz & Assessment System

**REQ-QUIZ-01** — All quiz question banks shall be downloaded to IndexedDB when the student downloads a chapter, enabling fully offline quiz-taking.

**REQ-QUIZ-02** — Quiz attempts shall be written to IndexedDB immediately on submission, then synced to the server via Background Sync when online.

**REQ-QUIZ-03** — The quiz interface shall support MCQ (four options) and short-answer questions with client-side keyword matching.

**REQ-QUIZ-04** — Instant visual feedback shall be shown per question: correct answer turns jade green with a check icon; selected wrong answer turns red with an X icon.

**REQ-QUIZ-05** — A countdown timer shall be displayed using `requestAnimationFrame` — no third-party timer library needed.

**REQ-QUIZ-06** — The question navigator panel shall render a grid of numbered squares. Students may click any square to jump directly to that question.

**REQ-QUIZ-07** — The results screen shall display: overall score, time taken, correct vs. incorrect count, and a per-question breakdown with the correct answer and explanation.

**REQ-QUIZ-08** — Administrators shall build quizzes in the admin panel with a drag-and-drop question reorder interface.

---

### 7.6 AI Tutor System

**REQ-AI-01** — The AI tutor shall be available as a sidebar panel within the lesson viewer and as a full-screen chat at `/ai-tutor`.

**REQ-AI-02** — The AI tutor shall operate in two modes:
  - **Browser Mode:** Uses `window.ai` (Chrome's built-in Gemini Nano — free, on-device) where available
  - **Server Mode:** Calls the backend which proxies to a self-hosted Ollama instance (free) or OpenAI (rate-limited, uses free credits)

**REQ-AI-03** — The system shall detect support for `window.ai` (Chrome 127+) on first use. If unavailable, it shall fall back to server mode transparently.

**REQ-AI-04** — Every AI query shall include the current lesson title, subject, and grade as hidden context in the system prompt, ensuring subject-relevant answers.

**REQ-AI-05** — Responses shall be streamed to the browser using the Fetch API's ReadableStream, displaying text token-by-token for a responsive feel.

**REQ-AI-06** — Conversation history shall be stored in React state only (in-memory). It shall not persist to localStorage or IndexedDB to protect student privacy and save storage.

**REQ-AI-07** — Server-mode AI calls shall be rate-limited to 20 requests per user per day, enforced server-side, to preserve free credit limits.

**REQ-AI-08** — The AI tutor shall respond in the student's selected language by specifying language in the system prompt.

---

### 7.7 Admin Panel

**REQ-ADMIN-01** — The admin panel shall be served at the `/admin` route within the same React application, protected by role-based route guards.

**REQ-ADMIN-02** — Content upload shall support MP4, PDF, and MP3 files via a drag-and-drop interface using the browser's File API and Fetch API (no third-party uploader required).

**REQ-ADMIN-03** — Large file uploads shall use **chunked multipart upload** to Cloudflare R2 via pre-signed URLs, supporting files up to 2GB without timing out.

**REQ-ADMIN-04** — The server shall automatically generate video thumbnails using FFmpeg (server-side) and store them in R2.

**REQ-ADMIN-05** — Content shall be organized in the hierarchy: Subject → Grade → Chapter → Lesson. Admins shall navigate this tree in the sidebar.

**REQ-ADMIN-06** — The content table shall support sorting, filtering by status/subject/grade, and pagination (50 rows per page).

**REQ-ADMIN-07** — Admins shall be able to compose and send Web Push notifications to all users or filtered groups (by grade or subject).

**REQ-ADMIN-08** — The analytics dashboard shall show: Daily Active Users (DAU), lessons played, quiz completion rate, average quiz score, and storage usage — sourced from PostgreSQL aggregates.

**REQ-ADMIN-09** — Progress reports shall be exportable as CSV using a server-side streaming endpoint (no third-party export library).

---

### 7.8 Content Delivery System

**REQ-CDN-01** — All media shall be stored in Cloudflare R2 and served through Cloudflare's CDN edge network. Cloudflare's CDN has zero egress cost between R2 and the CDN edge.

**REQ-CDN-02** — Video files shall be stored in two resolutions: **360p** (for caching on mobile/slow connections) and **720p** (for desktop or fast connections). The client selects based on `navigator.connection.effectiveType`.

**REQ-CDN-03** — Cloudflare Transform Rules shall rewrite media URLs to strip query parameters before caching, maximizing cache hit rate on the CDN.

**REQ-CDN-04** — Pre-signed R2 URLs with a 24-hour expiry shall gate access to media files, preventing unauthorized hotlinking.

**REQ-CDN-05** — `Cache-Control` headers: `public, max-age=2592000, immutable` for versioned media assets; `no-cache` for API responses.

---

### 7.9 Sync System

**REQ-SYNC-01** — The Background Sync API (`SyncManager`) shall queue all progress updates and quiz results made while offline and deliver them when connectivity is restored — even if the browser tab is closed.

**REQ-SYNC-02** — If Background Sync API is unavailable (non-Chrome browsers), the app shall use a foreground sync attempt on every `online` event.

**REQ-SYNC-03** — Sync payloads shall use delta encoding — only records with `local_updated_at > server_synced_at` shall be transmitted.

**REQ-SYNC-04** — Conflict resolution: the server always wins for curriculum data; for student progress, the higher completion percentage is retained.

**REQ-SYNC-05** — Sync status shall be shown in the top navigation bar as one of: "Synced", "Syncing...", or "Pending — 3 updates queued".

**REQ-SYNC-06** — Failed syncs shall retry with exponential backoff: 30s, 2min, 10min, 1 hour.

**REQ-SYNC-07** — All sync operations shall be idempotent — retrying a sync shall never create duplicate records.

---

### 7.10 Download & Cache Manager

**REQ-DL-01** — The Download Manager page shall allow students to explicitly cache individual lessons or entire chapters for offline use.

**REQ-DL-02** — Downloading a lesson shall:
  1. Fetch the media URL from the API
  2. Use the Fetch API to download the media file
  3. Store the response in the Cache Storage API under a key of `lesson-media:{lessonId}`
  4. Store the lesson metadata in IndexedDB
  5. Update the download status indicator on the lesson card

**REQ-DL-03** — Download progress shall be displayed using the Fetch API's `ReadableStream`, reading `response.body` chunk by chunk to calculate percentage.

**REQ-DL-04** — The total size of cached content and the percentage of browser storage quota used shall be displayed using the `navigator.storage.estimate()` API.

**REQ-DL-05** — Students shall be able to remove cached content on a per-lesson basis, freeing storage using the Cache Storage API's `cache.delete()` method.

**REQ-DL-06** — A "Download All" button per chapter shall queue all lessons in the chapter for sequential download.

**REQ-DL-07** — The system shall warn users when browser storage usage exceeds 80% of the quota (typically 50% of free device storage).

---

## 8. Non-Functional Requirements

### 8.1 Performance

| Metric | Target | Measurement |
|--------|--------|-------------|
| Largest Contentful Paint (LCP) | Under 2.5 seconds | Lighthouse |
| Time to Interactive (TTI) | Under 3.5 seconds on 3G | Chrome DevTools |
| First Input Delay (FID) | Under 100ms | Core Web Vitals |
| Cumulative Layout Shift (CLS) | Under 0.1 | Lighthouse |
| Offline load time (PWA) | Under 800ms | Service Worker cache |
| Initial JS bundle | Under 200KB gzipped | Vite bundle analysis |
| API response P95 | Under 2 seconds | Railway metrics |
| Lighthouse PWA score | 90+ | Lighthouse CI |

### 8.2 Scalability

| Component | Free Tier Capacity | Notes |
|-----------|-------------------|-------|
| Vercel CDN | 100GB/month bandwidth | Cached PWA assets rarely re-downloaded |
| Railway API | ~1,000 concurrent requests | Auto-sleep saves hours |
| Supabase DB | 500MB, 60 connections | Metadata only; scales to ~100K users |
| Cloudflare R2 | 10GB, 1M Class B ops | Compress all media; rotate old content |

### 8.3 Browser Storage Limits

| Browser | Storage Quota | Notes |
|---------|--------------|-------|
| Chrome Android | ~60% free disk space | Typically 4–8GB on 16GB device |
| Firefox | ~50% free disk space | |
| Safari | 1GB per origin (iOS) | Limited — iOS users get warning |

The app shall monitor storage usage and warn students proactively before hitting limits.

### 8.4 Reliability

| Requirement | Target |
|-------------|--------|
| Core offline functionality | 100% without internet after first visit |
| Zero data loss | All writes committed to IndexedDB before sync attempt |
| Crash recovery | React error boundaries catch rendering errors gracefully |
| Service Worker stability | Workbox handles SW update race conditions |

---

## 9. Data Model & Entities

### Browser-Side (IndexedDB via Dexie.js)

```typescript
// Dexie Schema Definition

db.version(1).stores({
  lessons:       '++id, courseId, chapterId, title, mediaType, downloadStatus',
  courses:       '++id, subject, grade, language',
  progress:      '++id, lessonId, userId, percentage, positionSeconds, syncedAt',
  quizAttempts:  '++id, quizId, userId, score, answers, submittedAt, synced',
  aiHistory:     '++id, sessionId, role, content, createdAt',
  languagePack:  '++id, langCode, translations',
  syncQueue:     '++id, type, payload, createdAt, attempts',
  userProfile:   '++id, userId, name, grade, language, role',
});
```

### Server-Side (PostgreSQL — Supabase)

#### Users Table

| Field | Type | Description |
|-------|------|-------------|
| id | UUID PK | Primary key |
| phone | VARCHAR(15) UNIQUE | Mobile number |
| role | ENUM | STUDENT, TEACHER, ADMIN |
| grade | VARCHAR(10) | Class 6–12 |
| preferred_language | VARCHAR(5) | ISO code |
| push_subscription | JSONB | Web Push subscription object |
| created_at | TIMESTAMPTZ | |
| last_active_at | TIMESTAMPTZ | |
| is_active | BOOLEAN | |

#### Courses Table

| Field | Type | Description |
|-------|------|-------------|
| id | UUID PK | |
| title | VARCHAR(200) | |
| subject | VARCHAR(100) | |
| grade | VARCHAR(10) | |
| language | VARCHAR(5) | |
| thumbnail_url | TEXT | Cloudflare R2 URL |
| is_published | BOOLEAN | |
| created_by | UUID FK → users | |
| created_at | TIMESTAMPTZ | |

#### Chapters Table

| Field | Type | Description |
|-------|------|-------------|
| id | UUID PK | |
| course_id | UUID FK → courses | |
| title | VARCHAR(200) | |
| sequence_order | SMALLINT | |
| is_published | BOOLEAN | |

#### Lessons Table

| Field | Type | Description |
|-------|------|-------------|
| id | UUID PK | |
| chapter_id | UUID FK → chapters | |
| title | VARCHAR(200) | |
| description | TEXT | |
| media_type | ENUM | VIDEO, PDF, AUDIO |
| media_url | TEXT | R2 path (not public URL) |
| media_url_360p | TEXT | R2 path for 360p video |
| duration_seconds | INT | |
| file_size_bytes | BIGINT | |
| key_points | JSONB | String array |
| sequence_order | SMALLINT | |
| is_published | BOOLEAN | |

#### Progress Table

| Field | Type | Description |
|-------|------|-------------|
| id | UUID PK | |
| user_id | UUID FK → users | |
| lesson_id | UUID FK → lessons | |
| percentage | SMALLINT | 0–100 |
| position_seconds | INT | Resume position |
| completed_at | TIMESTAMPTZ | Null if incomplete |
| local_updated_at | TIMESTAMPTZ | Client timestamp |
| server_synced_at | TIMESTAMPTZ | Last sync |

#### Quizzes Table

| Field | Type | Description |
|-------|------|-------------|
| id | UUID PK | |
| lesson_id | UUID FK → lessons | |
| title | VARCHAR(200) | |
| time_limit_seconds | INT | 0 = unlimited |
| pass_percentage | SMALLINT | |
| questions | JSONB | Array of question objects |
| is_published | BOOLEAN | |

#### QuizAttempts Table

| Field | Type | Description |
|-------|------|-------------|
| id | UUID PK | |
| quiz_id | UUID FK → quizzes | |
| user_id | UUID FK → users | |
| score_percentage | SMALLINT | |
| answers | JSONB | Per-question answer + correctness |
| time_taken_seconds | INT | |
| submitted_at | TIMESTAMPTZ | |
| synced_from_offline | BOOLEAN | Was this a sync from IndexedDB? |

#### LanguagePacks Table

| Field | Type | Description |
|-------|------|-------------|
| id | UUID PK | |
| language_code | VARCHAR(5) | |
| language_name | VARCHAR(50) | |
| file_url | TEXT | R2 URL to translation JSON |
| file_size_bytes | BIGINT | |
| version | INT | For cache busting |
| is_active | BOOLEAN | |

---

## 10. API Specifications

**Base URL:** `https://api.vidyapath.app/v1`  
**Format:** JSON REST API  
**Auth:** Bearer JWT in Authorization header

### Authentication

```
POST  /auth/register           Register with phone number
POST  /auth/verify-otp         Verify OTP → returns { accessToken, refreshToken }
POST  /auth/refresh            Rotate refresh token
POST  /auth/logout             Invalidate session
GET   /auth/me                 Current user profile
```

### Content

```
GET   /courses                 List courses (query: ?grade=8&lang=hi)
GET   /courses/:id             Course detail + chapters
GET   /chapters/:id            Chapter + lessons list
GET   /lessons/:id             Lesson detail + key points
GET   /lessons/:id/media-url   Pre-signed CDN URL (24h expiry)
GET   /quizzes/:id             Quiz with questions (cacheable, ETag)
```

### Progress & Sync

```
PUT   /progress/:lessonId      Update progress (percentage + position)
POST  /sync/push               Bulk sync — body: { progress[], quizAttempts[] }
GET   /sync/pull               Delta pull — query: ?since=ISO_TIMESTAMP
```

### Quizzes

```
POST  /quizzes/:id/attempt     Submit quiz attempt
GET   /quizzes/:id/attempts    User's attempt history
```

### AI Tutor

```
POST  /ai/ask                  Body: { question, lessonId, language }
                               Response: ReadableStream (SSE)
```

### Web Push

```
POST  /push/subscribe          Register push subscription
DELETE /push/subscribe         Unsubscribe
```

### Admin

```
GET   /admin/dashboard         KPI metrics
GET   /admin/users             Paginated user list (query: ?page&grade&role)
PATCH /admin/users/:id         Update user (activate/deactivate)
GET   /admin/content           Paginated content list with filters
POST  /admin/content/upload    Initiate chunked upload → returns uploadId + presigned URLs
PATCH /admin/content/:id       Update metadata, change status
DELETE /admin/content/:id      Soft delete
POST  /admin/notifications     Send Web Push broadcast
GET   /admin/analytics         Aggregated learning metrics
GET   /admin/reports/export    CSV export (streaming response)
```

### Standard Response Envelope

```json
{
  "success": true,
  "data": {},
  "error": null,
  "meta": {
    "page": 1,
    "total": 284,
    "server_time": "2025-06-22T08:32:00Z"
  }
}
```

### Error Response

```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Your session has expired. Please log in again.",
    "field": null
  }
}
```

---

## 11. PWA & Service Worker Specification

### Web App Manifest (`/manifest.webmanifest`)

```json
{
  "name": "Vidyapath — Learn Without Limits",
  "short_name": "Vidyapath",
  "description": "Offline-first educational learning for students everywhere",
  "start_url": "/",
  "display": "standalone",
  "orientation": "portrait-primary",
  "theme_color": "#0d0f14",
  "background_color": "#f4f5f8",
  "icons": [
    { "src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any maskable" },
    { "src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any maskable" }
  ],
  "screenshots": [
    { "src": "/screenshots/dashboard.png", "sizes": "1280x800", "type": "image/png" }
  ],
  "categories": ["education"],
  "lang": "en",
  "scope": "/"
}
```

### Workbox Cache Strategies

```javascript
// workbox-config.js (used by Vite PWA Plugin)

// 1. App Shell — Cache First (never changes between deploys)
registerRoute(
  ({ request }) => request.destination === 'document',
  new CacheFirst({ cacheName: 'app-shell', plugins: [new ExpirationPlugin({ maxAgeSeconds: 86400 })] })
);

// 2. API Responses — Network First (fresh data, cached fallback)
registerRoute(
  ({ url }) => url.pathname.startsWith('/api/'),
  new NetworkFirst({ cacheName: 'api-cache', networkTimeoutSeconds: 5 })
);

// 3. Media — Cache First (explicitly downloaded by user)
registerRoute(
  ({ url }) => url.hostname.includes('cdn.vidyapath.app'),
  new CacheFirst({ cacheName: 'media-cache' })
);

// 4. Background Sync — Queue failed POST/PUT requests
const syncQueue = new BackgroundSyncPlugin('sync-queue', {
  maxRetentionTime: 24 * 60 // 24 hours in minutes
});
```

### Service Worker Lifecycle

```
1. Install     → Cache app shell assets
2. Activate    → Clear old caches from previous SW version
3. Fetch       → Intercept requests, apply cache strategy
4. Sync        → Fire when connectivity restored (Background Sync)
5. Push        → Receive and display Web Push notifications
6. Message     → Communicate with React app (cache status, update available)
```

### IndexedDB Schema (Dexie.js)

All student-facing data is stored in IndexedDB. This allows the app to function identically online and offline — the UI always reads from IndexedDB first, keeping data access instant and deterministic.

```typescript
class VidyapathDB extends Dexie {
  lessons!: Table<Lesson>;
  courses!: Table<Course>;
  chapters!: Table<Chapter>;
  progress!: Table<ProgressRecord>;
  quizAttempts!: Table<QuizAttempt>;
  quizzes!: Table<Quiz>;
  syncQueue!: Table<SyncQueueItem>;
  languagePacks!: Table<LanguagePack>;

  constructor() {
    super('VidyapathDB');
    this.version(1).stores({
      lessons:      '&id, chapterId, mediaType, downloadStatus',
      courses:      '&id, subject, grade',
      chapters:     '&id, courseId',
      progress:     '&id, lessonId, [userId+lessonId]',
      quizAttempts: '&id, quizId, submittedAt, synced',
      quizzes:      '&id, lessonId',
      syncQueue:    '++localId, type, createdAt',
      languagePacks:'&langCode',
    });
  }
}
```

---

## 12. UI/UX Design System

### 12.1 Design Philosophy

Vidyapath's visual language is governed by four principles:

**Authority through restraint.** The design uses deep ink-black backgrounds for navigation and Playfair Display for headings — a classical serif that signals educational credibility. The system avoids decorative trends and commits to a timeless, institutional quality.

**Offline confidence is visible.** The sync status indicator is never hidden. Students always know exactly what content is available offline. Green means ready. Amber means pending. Grey means not cached. This transparency builds trust in the tool.

**Content is the product.** The interface recedes when a lesson is playing. Video and text occupy maximum space. Navigation compresses to a sidebar. Decorative chrome disappears.

**Responsive without compromise.** The same design system must serve a desktop school computer in a computer lab, an Android phone held in one hand, and a shared tablet. All layouts are defined for three breakpoints, not one.

---

### 12.2 Color Palette

#### Primary — Ink (Neutrals)

| Token | Hex | Usage |
|-------|-----|-------|
| `--ink-900` | `#0d0f14` | Sidebar, dark surfaces, primary headings |
| `--ink-800` | `#1a1d26` | Admin sidebar, secondary dark surfaces |
| `--ink-700` | `#252835` | Dark card backgrounds |
| `--ink-600` | `#363a4e` | Body text on dark backgrounds |
| `--ink-400` | `#6b7089` | Secondary text, meta information |
| `--ink-300` | `#9196ae` | Placeholder text, disabled states |
| `--ink-200` | `#c4c7d6` | Input borders, dividers |
| `--ink-100` | `#e8eaf0` | Card borders, table rows |
| `--ink-50` | `#f4f5f8` | Page background |
| `--ink-0` | `#ffffff` | Card surfaces, input backgrounds |

#### Accent — Jade (Actions, Success, Offline)

| Token | Hex | Usage |
|-------|-----|-------|
| `--jade-700` | `#1a5e3c` | Hover, pressed states |
| `--jade-600` | `#227a4e` | Active text, label text |
| `--jade-500` | `#2d9966` | Primary buttons, progress bars, checkmarks |
| `--jade-400` | `#45b880` | Active nav, sidebar highlights |
| `--jade-300` | `#72cca0` | Text on dark jade backgrounds |
| `--jade-100` | `#d5f0e4` | Badge borders |
| `--jade-50` | `#edf9f3` | Badge backgrounds, card accents |

#### Semantic

| Color | Hex | Usage |
|-------|-----|-------|
| Amber 600 | `#d97706` | Pending sync, warnings, quiz timer |
| Amber 50 | `#fffbeb` | Warning badge backgrounds |
| Red 600 | `#dc2626` | Errors, wrong answers, destructive actions |
| Red 50 | `#fef2f2` | Error badge backgrounds |
| Blue 600 | `#2563eb` | Video content type badges |
| Blue 50 | `#eff6ff` | Video badge backgrounds |

---

### 12.3 Typography

#### Typeface Selection

| Role | Family | Source | License |
|------|--------|--------|---------|
| Display & Headings | Playfair Display | Google Fonts | OFL — Free |
| Body & UI | Instrument Sans | Google Fonts | OFL — Free |
| Labels & Code | JetBrains Mono | JetBrains / Google Fonts | OFL — Free |

#### Web Font Loading Strategy

```html
<!-- Preconnect for performance -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>

<!-- Load only required weights -->
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Instrument+Sans:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
```

Fonts are included in the Service Worker `app-shell` cache and load from cache on repeat visits.

#### Type Scale

| Level | Font | Size | Weight | Line Height | Letter Spacing |
|-------|------|------|--------|-------------|----------------|
| Display | Playfair Display | 56–64px | 700 | 1.05 | -2px |
| H1 | Playfair Display | 36–42px | 700 | 1.1 | -1.5px |
| H2 | Playfair Display | 28–32px | 600 | 1.15 | -1px |
| H3 | Playfair Display | 22–24px | 600 | 1.2 | -0.6px |
| H4 | Instrument Sans | 16px | 600 | 1.4 | 0 |
| Body | Instrument Sans | 14px | 400 | 1.7 | 0 |
| Small | Instrument Sans | 12px | 400 | 1.6 | 0 |
| Label | JetBrains Mono | 10px | 400 | 1.4 | 1.5px |
| Caption | Instrument Sans | 11px | 400 | 1.5 | 0.3px |

---

### 12.4 Spacing & Layout Grid

#### 8-Point Grid

| Token | Value | CSS Variable |
|-------|-------|-------------|
| xs | 4px | `--space-1` |
| sm | 8px | `--space-2` |
| md | 16px | `--space-4` |
| lg | 24px | `--space-6` |
| xl | 32px | `--space-8` |
| 2xl | 48px | `--space-12` |
| 3xl | 64px | `--space-16` |

#### Border Radius

| Token | Value | Usage |
|-------|-------|-------|
| `--r-sm` | 6px | Badges, chips, small icons |
| `--r-md` | 10px | Inputs, buttons |
| `--r-lg` | 16px | Cards |
| `--r-xl` | 22px | Modals, large panels |
| `--r-pill` | 9999px | Status pills, tags |

#### Shadow Scale

| Token | Value | Usage |
|-------|-------|-------|
| `--shadow-sm` | `0 1px 3px rgba(0,0,0,.07)` | Cards at rest |
| `--shadow-md` | `0 4px 12px rgba(0,0,0,.10)` | Cards on hover |
| `--shadow-lg` | `0 12px 32px rgba(0,0,0,.14)` | Modals, dropdowns |
| `--shadow-xl` | `0 24px 56px rgba(0,0,0,.18)` | Full-screen overlays |

---

### 12.5 Responsive Breakpoints

| Breakpoint | Width | Layout |
|-----------|-------|--------|
| Mobile | < 640px | Single column, bottom navigation tabs |
| Tablet | 640px – 1024px | Single column, collapsible sidebar |
| Desktop | > 1024px | Two-column, persistent sidebar (240px) |

The application uses CSS Grid and Flexbox for all layouts. No layout library is used. Tailwind CSS utility classes handle all responsive variants with `sm:`, `md:`, and `lg:` prefixes.

---

### 12.6 Component Library

#### Buttons

```
Primary:      bg-ink-900, text-white, hover:bg-jade-700, radius-md
Secondary:    bg-transparent, border ink-200, text-ink-700, hover:bg-ink-50
Jade Action:  bg-jade-500, text-white (download, complete actions)
Destructive:  bg-red-600, text-white (delete actions)
Ghost:        bg-transparent, no border, text-ink-600 (inline actions)
Disabled:     bg-ink-100, text-ink-400, cursor-not-allowed
```

#### Form Inputs

```
Default:  border-ink-200, bg-white, radius-md, padding 11px 14px
Focus:    border-jade-500, outline: 2px solid jade-100
Error:    border-red-400, bg-red-50
Label:    text-ink-600, 12px, weight 500, display block, mb-6px
Helper:   text-ink-400, 11px, mt-4px
```

#### Status Indicators

```
Offline Ready:    jade-50 bg, jade-400 dot, jade-700 text
Syncing:          amber-50 bg, amber-400 animated dot, amber-600 text
Sync Failed:      red-50 bg, red-400 dot, red-600 text
Downloaded:       jade pill with download-done icon
Not Downloaded:   ink-100 pill with download icon
```

#### Navigation — Desktop Sidebar

```
Container:    width 240px, bg-ink-900, full height
Brand:        Playfair Display, jade-500 wordmark
Nav groups:   JetBrains Mono labels, 9px, uppercase, ink-400
Nav items:    12.5px, icon + label, hover: bg rgba(255,255,255,.05)
Active item:  bg rgba(45,153,102,.15), text jade-400
Offline card: bottom of sidebar, bg rgba(255,255,255,.03), border rgba(255,255,255,.06)
```

#### Navigation — Mobile Bottom Bar

```
Container:    fixed bottom-0, bg-ink-900, border-top rgba(255,255,255,.08)
Items:        5 tabs, icon + label, centered
Active item:  jade-400 icon, jade text, jade underline indicator
Height:       64px, safe-area-bottom padding (iOS notch support)
```

---

### 12.7 Iconography

**Library:** Lucide Icons (ISC License — Free)  
**Import:** `lucide-react` package, tree-shaken by Vite  
**Size:** 16px (navigation), 18px (actions), 24px (feature highlights)  
**Stroke width:** 1.5px consistently

| Icon Name | Usage |
|-----------|-------|
| `LayoutDashboard` | Dashboard nav |
| `BookOpen` | Courses / Lessons |
| `BarChart2` | Progress |
| `CheckSquare` | Quizzes |
| `Download` | Downloads / Cache |
| `Globe` | Language |
| `Settings` | Settings |
| `WifiOff` | Offline indicator |
| `Play` | Video play |
| `FileText` | PDF |
| `Mic` | Audio |
| `Bot` | AI Tutor |
| `Upload` | Admin upload |
| `Bell` | Notifications |
| `Shield` | Security / Auth |
| `RefreshCw` | Sync |
| `Trash2` | Delete |
| `PencilLine` | Edit |
| `ChevronRight` | Navigation arrow |
| `Star` | Achievement |

---

## 13. Screen Specifications

### Screen 01 — Landing Page

**Route:** `/`  
**Auth Required:** No  
**Purpose:** First impression for new visitors arriving via URL or QR code

#### Layout

A full-viewport landing page with three sections:

**Hero Section:**
- Dark background (ink-900) with a radial jade gradient overlay
- Large Playfair Display headline: "Learn without limits." (56px, two lines)
- Subheading describing offline-first education in 14px Instrument Sans
- Two CTA buttons: "Start Learning Free" (jade-500) and "How It Works" (ghost)
- Three trust statistics below: "2M+ Students", "18 Languages", "Works Offline"

**Features Section:**
- Light background (ink-50)
- Three feature cards in a grid: Offline Learning, Multi-Language, AI Tutor
- Each card has an icon in a colored square, heading, and 2-sentence description

**Get Started Section:**
- Dark background (ink-900)
- Simple one-field form: mobile number input + "Continue" button
- Text: "No email. No app download. Just open and learn."
- Add to Home Screen instruction for Android users

---

### Screen 02 — Onboarding & Registration

**Route:** `/register`  
**Auth Required:** No  
**Offline:** No

#### Layout

A centered card on a two-tone background (ink-50 top-half, ink-900 bottom-half). The card is white, 480px wide on desktop, full-width on mobile, with a shadow-xl.

#### Registration Card

```
Header:
  Brand mark (30px jade square) + "Vidyapath" in Playfair Display
  Mono label: "CREATE ACCOUNT"
  Heading: "Get started in 2 minutes"
  Subtext: "No email required"

Step 1 — Identity:
  First Name + Last Name (side by side on desktop, stacked on mobile)
  Mobile Number (with +91 country prefix, pre-filled)

Step 2 — Profile:
  Role selector: three pill buttons (Student / Teacher / Admin)
  Grade: dropdown (visible only for Students)
  Preferred Language: dropdown with flag + language name pairs

Step 3 — OTP:
  6-digit OTP input (split into 6 individual character boxes)
  Resend timer (60 second countdown)
  "Verify" button

Footer:
  "Already have an account? Sign In"
```

#### OTP Input Design

Six individual 48px × 56px input boxes in a row. Border ink-200 default, jade-500 on focus, jade-500 solid when filled. Auto-advances cursor on digit entry. Supports paste from SMS.

---

### Screen 03 — Student Dashboard

**Route:** `/dashboard`  
**Auth Required:** Yes  
**Offline:** Yes — all data from IndexedDB

#### Desktop Layout (1024px+)

```
┌─────────────────────────────────────────────────────┐
│  SIDEBAR (240px, ink-900)  │  MAIN CONTENT           │
│  ─────────────────────────  ─────────────────────── │
│  Brand                      Top Bar                  │
│  Nav: Dashboard (active)    KPI Row (4 cards)        │
│  Nav: Courses               Continue Learning Card   │
│  Nav: Progress              Section: "All Subjects"  │
│  Nav: Quizzes               2x2 Subject Grid         │
│  Nav: Downloads             Quizzes Due Today        │
│  Nav: AI Tutor                                       │
│  Nav: Language                                       │
│  Nav: Settings                                       │
│                                                      │
│  Offline Status Widget                               │
│  User Profile Row                                    │
└─────────────────────────────────────────────────────┘
```

#### Mobile Layout (< 640px)

```
┌─────────────────────┐
│  Top Bar (sticky)   │  → Brand + Search + Avatar
│─────────────────────│
│  Greeting section   │
│  KPI row (2x2 grid) │
│  Continue Learning  │
│  Subject cards      │
│  (vertical scroll)  │
│─────────────────────│
│  BOTTOM NAV (fixed) │  → Home | Courses | Quiz | Downloads | AI
└─────────────────────┘
```

#### Top Bar Elements

- Greeting: "Good morning, Arjun" — Playfair 22px
- Streak: "5-day streak" — 12px, jade pill
- Search bar: rounded pill, icon + placeholder
- Language toggle: two-letter code pill (HI | EN)
- User avatar: 32px circle with initials

#### KPI Cards

Four cards in a horizontal row (desktop) or 2×2 grid (mobile):
- Hours Learned, Lessons Done, Quiz Average, Downloads Cached

Each card: white background, ink-100 border, ink-900 number in Playfair Display 26px, jade delta badge below.

#### Continue Learning Card

Prominent card spanning full content width. Shows the most recently accessed lesson with subject icon, title, chapter info, a progress bar, and a circular play button.

---

### Screen 04 — Course Catalog

**Route:** `/courses`  
**Auth Required:** Yes  
**Offline:** Partial (cached course metadata)

#### Layout

Full-width page with a sticky filter bar and a responsive course grid.

**Filter Bar (sticky at top of content):**
- Subject filter pills: All | Science | Mathematics | Languages | Social Studies
- Grade filter: dropdown
- Language filter: dropdown
- Download filter toggle: "Downloaded only"

**Course Grid:**
- Desktop: 3 columns
- Tablet: 2 columns
- Mobile: 1 column

**Course Card:**
```
Thumbnail: 16:9 ratio, auto-generated from first video frame
Subject badge: top-left corner pill
Title: Playfair Display, 16px
Grade + Language: 12px, ink-400
Chapter count + Lesson count: 11px, ink-400
Progress bar: 3px, jade-500 (for enrolled courses)
Download status pill: bottom-right
```

---

### Screen 05 — Lesson Viewer

**Route:** `/lesson/:lessonId`  
**Auth Required:** Yes  
**Offline:** Yes (if lesson is cached)

#### Desktop Layout

```
┌──────────────────────────────────────────────────────────────┐
│ Lesson Top Bar: [Back] [Chapter badge] [42% progress]       │
│ Progress strip: 3px jade bar                                 │
├────────────────────────────────┬─────────────────────────────┤
│ CONTENT AREA                   │ CHAPTER SIDEBAR (300px)     │
│                                │                             │
│ Video Player (Video.js)        │ Chapter 5 — 7 Lessons       │
│  ├── Custom controls           │ [1] Intro ✓ (14min, VIDEO)  │
│  ├── Offline badge             │ [2] Cell Structure ✓ (PDF)  │
│  ├── Speed selector            │ [3] Photosynthesis → (VID)  │
│  └── Progress bar              │ [4] Respiration (22min)     │
│                                │ [5] Nutrition (PDF)         │
│ Lesson Title (Playfair H3)     │ [6] Excretion (VID)        │
│ Description paragraph          │ [7] Quiz (10 Questions)     │
│                                │                             │
│ Key Takeaways Card             │ ─────────────────────────── │
│  (jade-50, jade left border)   │ AI TUTOR PANEL              │
│                                │  (embedded, collapsible)    │
└────────────────────────────────┴─────────────────────────────┘
```

#### Mobile Layout

- Video player: full width, 56.25% height (16:9)
- Controls: visible by default, auto-hide after 3s of inactivity
- Chapter outline: collapsed by default, opens as bottom sheet on tap
- AI tutor: floating button (bottom-right), opens as bottom sheet

#### Offline Lesson Unavailable State

When a lesson is not cached and the browser is offline:
```
Centered in content area:
  Icon: WifiOff (48px, ink-300)
  Heading: "This lesson is not downloaded"
  Body: "Download it when you have a connection to watch offline."
  Button: "Go to Downloads" (ghost, jade text)
```

---

### Screen 06 — AI Tutor Panel

**Route:** `/ai-tutor`  
**Auth Required:** Yes  
**Offline:** Partial (browser Gemini Nano if Chrome 127+)

#### Full-Screen Chat Layout

```
┌───────────────────────────────────┐
│ HEADER                            │
│  AI avatar + "Vidya AI"           │
│  Mode: "Using offline model" (badge) │
│  Context: "Answering about: Photosynthesis" │
│─────────────────────────────────────│
│ MESSAGE THREAD (scrollable)        │
│                                    │
│   [Student bubble, right-aligned]  │
│   What is chlorophyll?             │
│                                    │
│   [AI bubble, left-aligned]        │
│   Chlorophyll is the green         │
│   pigment in plant cells that...   │
│   (streamed token by token)        │
│                                    │
│   [Typing indicator — 3 dots]     │
│─────────────────────────────────────│
│ INPUT BAR (sticky bottom)          │
│  [Text input] [Voice] [Send]       │
│  "Ask anything about this lesson"  │
└───────────────────────────────────┘
```

#### AI Mode Indicator

An amber banner at the top when using offline mode:
```
"Using offline AI (Chrome Gemini Nano) — responses are private and free"
```

A jade banner when using server AI:
```
"Using Vidya AI — powered by open-source language models"
```

#### Message Bubbles

```
Student messages:
  Background: ink-900
  Text: white
  Border radius: 16px 16px 4px 16px (top-right corner flat)
  Max width: 70%
  Aligned: right

AI messages:
  Background: ink-50
  Border: 1px solid ink-100
  Text: ink-700
  Border radius: 4px 16px 16px 16px (top-left corner flat)
  Max width: 85%
  Aligned: left
  Rendered as Markdown (react-markdown, MIT license, free)
```

---

### Screen 07 — Quiz & Assessment

**Route:** `/quiz/:quizId`  
**Auth Required:** Yes  
**Offline:** Yes

#### Layout

```
Desktop:
┌────────────────────────────────┬──────────────────────────┐
│ QUESTION PANEL                 │ SIDEBAR (280px)           │
│                                │                           │
│ [Progress bar — 40% done]     │ Question Navigator Grid   │
│ [Timer: 07:32 amber badge]    │ (10 numbered squares)     │
│                                │                           │
│ Question 4 (mono label)        │ Score Ring (SVG donut)   │
│ "Which organelle contains..."  │ "3/3 Correct — 100%"     │
│ (Playfair 22px)                │                           │
│                                │ Offline Notice Card       │
│ [A] Option text                │                           │
│ [B] Option text  (selected)    │ Feedback Card             │
│ [C] Option text                │                           │
│ [D] Option text  (wrong/red)  │                           │
│                                │                           │
│ [Previous] ··· 4/10 ··· [Next]│                           │
└────────────────────────────────┴──────────────────────────┘

Mobile:
Full width question, options stacked.
Navigator hidden behind "Question Map" button (opens bottom sheet).
Timer shown in top-right of question area.
```

#### Results Screen

After submission, the user is navigated to `/quiz/:id/results`:

```
Header: "Quiz Complete" — Playfair H2
Score display: Large donut ring + percentage
Stats: Correct | Wrong | Time Taken (3 horizontal KPI chips)
Per-question list: Accordion, each question shows:
  - Question text
  - Student's answer (jade or red pill)
  - Correct answer (always shown)
  - Explanation text
CTA: "Retry Quiz" + "Continue Learning"
```

---

### Screen 08 — Download & Cache Manager

**Route:** `/downloads`  
**Auth Required:** Yes  
**Offline:** Yes

#### Layout

```
Top Bar:
  Title: "Downloads"
  Storage Gauge: "1.2 GB / 4.8 GB available"
  → Progress bar (48% full)
  "Manage Storage" button (ghost)

Tabs:
  [Active (2)] | [Cached (31)] | [Queued (3)]

Active Downloads List:
  Each item:
    ├── Type icon (colored square)
    ├── Filename + Subject + Chapter
    ├── Progress bar (real-time, Fetch ReadableStream)
    ├── "48% · 240 MB of 500 MB"
    └── [Pause] [Cancel] buttons

Cached Content List:
  Filter by subject
  Each item:
    ├── Type icon
    ├── Lesson title + chapter
    ├── File size
    ├── "Cached 2 days ago"
    └── [Delete from cache] button

Chapter Download Cards:
  Group uncached lessons by chapter.
  Each chapter card shows:
    - Chapter title
    - X lessons, Y MB total
    - "Download All" button
```

#### Storage Estimation

The storage bar uses `navigator.storage.estimate()`:

```javascript
const { usage, quota } = await navigator.storage.estimate();
const usedGB = (usage / 1e9).toFixed(1);
const totalGB = (quota / 1e9).toFixed(1);
```

---

### Screen 09 — Progress & Analytics

**Route:** `/progress`  
**Auth Required:** Yes  
**Offline:** Yes (IndexedDB data)

#### Layout

```
Header: "My Progress" + date range
        "5-day active streak" (jade badge)

Grid (desktop 2-col, mobile 1-col):

LEFT COLUMN:
  Weekly Activity Chart
  ├── 7-bar chart (Mon–Sun)
  ├── Bar height = hours studied
  ├── Jade bars for active days, ink-200 for rest
  └── Value label above each bar

  Achievement Badges (horizontal scroll)
  └── First Lesson | 5-Day Streak | Quiz Master | Offline Pioneer

RIGHT COLUMN:
  Subject Completion
  ├── Mathematics: 82% (jade bar)
  ├── Science: 58% (blue bar)
  ├── Hindi: 34% (amber bar)
  └── Social Studies: 0% (red bar)

  Quiz Performance Block
  ├── Average Score: 86% (jade square)
  └── Quizzes Completed: 24 (ink square)
```

---

### Screen 10 — Language & Settings

**Route:** `/settings`  
**Auth Required:** Yes  
**Offline:** Yes

#### Layout

```
Two-column on desktop:
  Left: Settings navigation list (Language | Accessibility | Offline | Account)
  Right: Active settings panel

Settings Navigation Items:
  Language & Region (active)
  Accessibility (WCAG)
  Offline & Sync
  Notifications
  Account
  About Vidyapath

Language & Region Panel:
  Section: Interface Language
  └── 3-column grid of language cards
      Each: language name + code + "Cached" / "Download Pack" button
      Active: jade-50 bg, jade border

  Section: Content Preferences
  └── Toggles:
      Auto-translate content (on)
      Voice narration in Hindi (on)

Accessibility Panel:
  2x2 grid of setting cards:
  ├── High Contrast (toggle)
  ├── Screen Reader Mode (toggle)
  ├── Large Text — 120% (toggle)
  └── Voice Navigation (toggle)
  
  Text size slider: Small / Default / Large / Extra Large
  Motion reduction toggle (respects prefers-reduced-motion)

Offline & Sync Panel:
  Auto-sync on reconnect (toggle, on by default)
  Download quality: Radio buttons (Low 240p | Medium 360p | High 720p)
  Clear all cached content: destructive red button with confirmation modal
  Sync log: last 5 sync events with timestamps
```

---

### Screen 11 — Admin Dashboard

**Route:** `/admin/dashboard`  
**Auth Required:** Yes (Admin role only)  
**Offline:** No

#### Layout

```
┌──────────────────────────────────────────────────────────┐
│  ADMIN SIDEBAR (220px, ink-800)  │  MAIN CONTENT         │
│  ────────────────────────────   ─────────────────────── │
│  Brand + "Admin Console"         Top Bar + Actions       │
│  Role badge: ADMINISTRATOR       KPI Row (4 cards)       │
│                                  Content Table           │
│  CONTENT:                        (recent uploads)        │
│    Overview (active)                                     │
│    Courses                                               │
│    Upload Content                                        │
│    Quizzes                                               │
│                                                          │
│  PLATFORM:                                               │
│    Users                                                 │
│    Analytics                                             │
│    Push Notifications                                    │
│    Settings                                              │
└──────────────────────────────────────────────────────────┘
```

#### KPI Cards (4)

| Card | Icon Color | Metric | Delta |
|------|-----------|--------|-------|
| Total Students | Jade | 12,840 | +328 this week |
| Published Lessons | Blue | 284 | +12 this week |
| Storage Used | Amber | 1.8 TB | +42 GB |
| Avg Quiz Score | Red | 94% | +2% vs last month |

#### Content Table Columns

Title | Subject | Grade | Type (badge) | Status (pill) | Size | Updated | Actions

Actions column: Edit (pencil) + Delete (trash) + Preview (eye) buttons.

Table supports: column sorting, search input, filter by type/status/grade, pagination 50 rows/page.

---

### Screen 12 — Admin Content Upload

**Route:** `/admin/upload`  
**Auth Required:** Yes (Admin role)  
**Offline:** No

#### Three-Step Upload Wizard

**Step 1 — Content Details:**
```
Fields:
  Subject (dropdown: Science | Mathematics | Hindi | Social Studies)
  Grade (dropdown: Class 6–12)
  Chapter (auto-populated from Subject selection)
  Lesson Title (text, max 200 chars)
  Description (textarea, max 1000 chars)
  Content Language (dropdown)
  Sequence Order (number)
  Key Points (repeatable text inputs, up to 8 bullets)
```

**Step 2 — File Upload:**
```
Drag & Drop Zone:
  Accepts: .mp4, .pdf, .mp3
  Visual: Large dashed border, file type icon in center
  Shows: Detected file type badge on drop

Upload Progress:
  Large progress bar (8px height)
  "Uploading to Cloudflare R2 — 48% · 240MB of 500MB"
  Upload speed: "12.4 MB/s"
  Chunked upload via pre-signed R2 URLs

Video Processing Status:
  After upload: "Processing — generating 360p version..."
  Progress: Indeterminate spinner with status text
  On complete: "Video ready — 360p and 720p versions available"

Thumbnail:
  Auto-captured at 5-second mark
  Option to "Choose different frame" (opens video scrubber)
```

**Step 3 — Review & Publish:**
```
Media preview (video player or PDF first page)
Editable metadata summary
Key points review
Status selector: Publish Now | Save as Draft | Schedule
[Save as Draft] button (ghost)
[Publish Lesson] button (jade-500, primary)
```

---

## 14. Accessibility Specifications

### WCAG 2.1 AA Compliance Checklist

#### Perceivable

| Criterion | Implementation |
|-----------|---------------|
| 1.1.1 Non-text content | All images and icons have `alt` attributes or `aria-label` |
| 1.2.2 Captions | Video.js supports VTT subtitle tracks |
| 1.3.1 Info and relationships | Semantic HTML5: `<nav>`, `<main>`, `<article>`, `<section>` |
| 1.4.3 Contrast (minimum) | All text ≥ 4.5:1 contrast ratio |
| 1.4.4 Resize text | All font sizes in `rem`; responds to browser font size settings |
| 1.4.10 Reflow | App reflows to single column at 320px width without horizontal scroll |

#### Operable

| Criterion | Implementation |
|-----------|---------------|
| 2.1.1 Keyboard | All interactive elements keyboard navigable; focus order matches reading order |
| 2.1.2 No keyboard trap | Modals use focus trap pattern with Escape key to close |
| 2.4.3 Focus order | Logical DOM order; `tabindex` used minimally |
| 2.4.7 Focus visible | Custom focus ring: 2px solid jade-500, 2px offset |
| 2.5.3 Label in name | Button labels match visible text |

#### Understandable

| Criterion | Implementation |
|-----------|---------------|
| 3.1.1 Language of page | `lang` attribute set dynamically on `<html>` based on selected language |
| 3.2.1 On focus | No context change on focus |
| 3.3.1 Error identification | Form errors identified in red with descriptive message |
| 3.3.2 Labels or instructions | All form inputs have visible labels |

#### Robust

| Criterion | Implementation |
|-----------|---------------|
| 4.1.2 Name, role, value | Radix UI components use ARIA roles internally |
| 4.1.3 Status messages | Live regions (`aria-live="polite"`) for sync status, download progress |

### High Contrast Mode

Activated in Settings. CSS class `high-contrast` added to `<html>`:

```css
.high-contrast {
  --ink-0:    #000000;
  --ink-900:  #ffffff;
  --jade-500: #00ff88;
  --amber-400:#ffcc00;
  --red-400:  #ff4444;
}
.high-contrast * {
  border-width: 2px !important;
}
```

### Reduced Motion

All CSS animations respect `prefers-reduced-motion`:

```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 15. Security Requirements

### Transport Security

- HTTPS enforced for all traffic at Cloudflare level with HSTS header
- TLS 1.3 minimum; TLS 1.0 and 1.1 disabled at Cloudflare edge
- HTTP to HTTPS redirect enforced by Cloudflare

### JWT Architecture

```
Access Token:
  Signing:    RS256 (asymmetric, private key on server)
  Expiry:     1 hour
  Payload:    { sub, role, grade, lang, iat, exp }
  Storage:    React state + Zustand store (memory only)

Refresh Token:
  Storage:    HttpOnly Secure SameSite=Strict cookie
  Expiry:     30 days
  Rotation:   New token issued on each use
```

### Web Security Headers

Set by Express + Helmet.js:

```
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' fonts.googleapis.com; font-src fonts.gstatic.com; img-src 'self' cdn.vidyapath.app data:; media-src cdn.vidyapath.app blob:;
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

### CSRF Protection

Double Submit Cookie pattern:
1. Server sets `csrf-token` cookie on login (not HttpOnly)
2. React reads cookie and adds `X-CSRF-Token` header to all state-changing requests
3. Server validates header matches cookie

### API Rate Limiting

```javascript
// express-rate-limit configuration
const limiter = rateLimit({
  windowMs: 60 * 1000,    // 1 minute window
  max: 100,               // 100 requests per minute per IP
  standardHeaders: true,
  legacyHeaders: false,
});

const aiLimiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000,  // 24 hours
  max: 20,                          // 20 AI requests per day per user
  keyGenerator: (req) => req.user.id,  // Per-user, not per-IP
});
```

### Input Validation

All API request bodies validated with Zod before processing:

```typescript
const updateProgressSchema = z.object({
  percentage:      z.number().int().min(0).max(100),
  positionSeconds: z.number().int().min(0),
  localUpdatedAt:  z.string().datetime(),
});
```

---

## 16. Deployment & Infrastructure

### Zero-Cost Infrastructure Map

| Service | Provider | Free Tier | Usage |
|---------|---------|-----------|-------|
| Frontend Hosting | Vercel | 100GB bandwidth/month | React PWA |
| API Server | Railway.app | 500 hours/month | Node.js API |
| Database | Supabase | 500MB PostgreSQL | Metadata only |
| Media Storage | Cloudflare R2 | 10GB, $0 egress | All media files |
| CDN | Cloudflare | Unlimited CDN | Media delivery |
| Push Notifications | Web Push API | Free (browser standard) | Push notifications |
| Error Tracking | Sentry | 5,000 errors/month | Frontend + API |
| Analytics | PostHog | 1M events/month | User analytics |
| CI/CD | GitHub Actions | 2,000 min/month | Deploy pipeline |
| OTP / SMS | Twilio Verify | $15 trial credit | ~700 OTPs |

### Vercel Configuration (`vercel.json`)

```json
{
  "rewrites": [
    { "source": "/api/(.*)", "destination": "https://api.vidyapath.app/v1/$1" },
    { "source": "/(.*)", "destination": "/index.html" }
  ],
  "headers": [
    {
      "source": "/assets/(.*)",
      "headers": [{ "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }]
    }
  ]
}
```

### GitHub Actions CI/CD Pipeline

```yaml
name: Deploy Vidyapath

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci
      - run: npm test
      - run: npm run lint

  build-and-deploy-frontend:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci && npm run build
      - uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
          vercel-args: '--prod'

  deploy-backend:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: bervProject/railway-deploy@v1
        with:
          railway-token: ${{ secrets.RAILWAY_TOKEN }}
```

### Environment Variables

```bash
# Backend — Railway
DATABASE_URL="postgresql://..."          # Supabase connection string
R2_ACCOUNT_ID="..."                      # Cloudflare account ID
R2_ACCESS_KEY_ID="..."                   # R2 access key
R2_SECRET_ACCESS_KEY="..."              # R2 secret key
R2_BUCKET_NAME="vidyapath-media"         # R2 bucket name
CDN_BASE_URL="https://cdn.vidyapath.app" # Cloudflare CDN URL
JWT_PRIVATE_KEY="..."                    # RS256 private key (PEM)
JWT_PUBLIC_KEY="..."                     # RS256 public key (PEM)
OPENAI_API_KEY="..."                     # Optional — AI fallback
VAPID_PUBLIC_KEY="..."                   # Web Push VAPID keys
VAPID_PRIVATE_KEY="..."
TWILIO_ACCOUNT_SID="..."                 # OTP sending
TWILIO_AUTH_TOKEN="..."

# Frontend — Vercel
VITE_API_BASE_URL="https://api.vidyapath.app/v1"
VITE_CDN_URL="https://cdn.vidyapath.app"
VITE_VAPID_PUBLIC_KEY="..."
```

---

## 17. Development Milestones

### Phase 1 — Foundation (Weeks 1–4)

| Task | Deliverable | Effort |
|------|-------------|--------|
| Monorepo setup | `/apps/web` + `/apps/api` in one GitHub repo | 1 day |
| Vite + React + TypeScript | Base project, routing, Tailwind | 2 days |
| PWA configuration | Vite PWA Plugin, manifest, basic SW | 2 days |
| Authentication (API) | JWT + OTP + RBAC endpoints | 4 days |
| Authentication (UI) | Register, OTP, Login screens | 3 days |
| Database schema | Prisma migration, Supabase setup | 2 days |
| R2 storage integration | Upload + presigned URL generation | 2 days |
| Admin panel scaffolding | Route guard, layout, navigation | 2 days |

### Phase 2 — Core Learning (Weeks 5–9)

| Task | Deliverable | Effort |
|------|-------------|--------|
| IndexedDB setup | Dexie schema, hooks, sync status | 3 days |
| Service Worker strategies | Workbox cache rules, offline shell | 3 days |
| Content API | Course / Chapter / Lesson endpoints | 4 days |
| Lesson viewer — Video | Video.js integration, custom controls, resume | 4 days |
| Lesson viewer — PDF | react-pdf integration, navigation, zoom | 3 days |
| Lesson viewer — Audio | Howler.js, background tab, Media Session | 2 days |
| Dashboard UI | KPI, continue learning, subject grid | 4 days |
| Course catalog | Browse, filter, download status | 3 days |

### Phase 3 — Offline & Downloads (Weeks 10–12)

| Task | Deliverable | Effort |
|------|-------------|--------|
| Cache Manager | Download lesson to Cache Storage | 4 days |
| Download progress UI | Fetch ReadableStream progress bar | 2 days |
| Storage quota display | navigator.storage.estimate() UI | 1 day |
| Background Sync | SyncManager + IndexedDB sync queue | 5 days |
| Conflict resolution | Server-wins merge logic | 2 days |
| Offline indicators | Connectivity detection, status badges | 2 days |
| SW update flow | "New version available" banner | 1 day |

### Phase 4 — Intelligence & Language (Weeks 13–16)

| Task | Deliverable | Effort |
|------|-------------|--------|
| i18next setup | 18 language JSON files | 3 days |
| Language switcher UI | Instant switch, cached packs | 2 days |
| Web Speech API TTS | Voice narration for lessons | 2 days |
| AI Tutor UI | Chat interface, streaming responses | 3 days |
| AI — browser (window.ai) | Chrome Gemini Nano integration | 3 days |
| AI — server fallback | Ollama proxy + rate limiting | 3 days |
| Quiz module | MCQ, offline, results, sync | 5 days |
| Progress & Analytics | Weekly chart, subject breakdown, badges | 3 days |

### Phase 5 — Admin & Polish (Weeks 17–20)

| Task | Deliverable | Effort |
|------|-------------|--------|
| Admin content manager | CRUD table, filters, pagination | 4 days |
| Chunked file upload | Multipart R2 upload with progress | 4 days |
| Admin analytics | DAU chart, quiz rates, CSV export | 3 days |
| Web Push notifications | VAPID setup, admin send UI | 3 days |
| WCAG audit | Screen reader testing, contrast fixes | 3 days |
| Lighthouse optimization | Bundle splitting, LCP, TTI fixes | 3 days |
| Cross-browser testing | Chrome, Firefox, Samsung Internet, Edge | 2 days |
| Beta launch | 100 students, QR code distribution | 3 days |

**Total Duration:** 20 weeks  
**Total Cost:** $0 (within all free tier limits)  
**Team Size:** Works for 1–3 developers

---

## 18. Future Enhancements

### Version 2.0

| Feature | Technology | Notes |
|---------|-----------|-------|
| Live Classes | WebRTC + simple-peer (free) | Low-bandwidth group video |
| Voice AI Tutor | Web Speech Recognition API | Free, browser-native |
| Teacher Dashboard | New route `/teacher` | Same React codebase |
| Collaborative Notes | Y.js (free, CRDT) | Real-time shared notes |
| iOS PWA improvements | Web Share API, Shortcuts API | Close gap with native |
| Offline quiz analytics | More granular IndexedDB tracking | No backend needed |
| AR Plant Cell | WebXR API (free, browser native) | Science visualizations |

### Version 3.0

- Adaptive learning (AI adjusts quiz difficulty based on performance)
- NCERT curriculum alignment and government school integration
- Parent monitoring dashboard with weekly SMS summary
- District-level admin role for NGO and government deployments
- Multi-school tenant architecture (single codebase, multiple domains)

---

## 19. Glossary

| Term | Definition |
|------|-----------|
| PWA | Progressive Web Application — a web application that uses modern browser APIs to deliver app-like experiences including offline access, push notifications, and home screen installation |
| Service Worker | A JavaScript file that runs separately from the main browser thread, intercepting network requests to implement caching strategies and enable offline functionality |
| IndexedDB | A browser-native transactional database for storing structured data persistently. Used as the local database for all student data |
| Dexie.js | A minimal IndexedDB wrapper library that provides a clean API for IndexedDB operations |
| Workbox | An open-source library from Google that simplifies Service Worker development by providing pre-built caching strategies |
| Cache Storage API | A browser storage system specifically designed for storing HTTP request/response pairs, used to cache media files for offline playback |
| Background Sync API | A Service Worker API that queues and replays failed or deferred network requests when connectivity is restored, even if the browser tab is closed |
| Web Push API | A browser-standard API for receiving push notifications without a native app, using VAPID keys for server authentication |
| VAPID | Voluntary Application Server Identification — a protocol for authenticating push notification servers to browsers |
| window.ai | A browser API (Chrome 127+) providing access to on-device AI (Google Gemini Nano) for inference entirely within the browser at no cost |
| Ollama | An open-source runtime for running large language models locally on a server, at zero API cost |
| Cloudflare R2 | Cloudflare's S3-compatible object storage with zero egress fees between R2 and the Cloudflare CDN edge |
| Chunked Upload | A file upload technique that splits large files into smaller chunks and uploads them sequentially or in parallel, allowing resume on failure |
| Presigned URL | A time-limited URL that grants temporary access to a private storage object without exposing credentials |
| IndexedDB Sync Queue | A table in IndexedDB that stores pending writes (progress updates, quiz results) made while offline, for transmission when connectivity is restored |
| WCAG | Web Content Accessibility Guidelines — W3C international standards for web accessibility |
| RS256 | RSA Signature with SHA-256 — an asymmetric JWT signing algorithm that uses a private key to sign and a public key to verify, keeping the signing key securely on the server |
| LCP | Largest Contentful Paint — a Core Web Vital measuring how quickly the main content of a page loads |
| TTI | Time to Interactive — a performance metric measuring how long until the page is fully interactive |
| Delta Sync | A synchronization method that only transfers records that have changed since the last sync, minimizing bandwidth usage on metered connections |

---

*End of Document*

---

**Project:** Vidyapath Web Application  
**Classification:** Internal — Open Source Educational Project  
**License:** MIT (application code) | CC BY 4.0 (educational content)  
**Version:** 2.0 — Web Edition  
**Prepared:** June 2025  
**Next Review:** Phase 2 completion checkpoint