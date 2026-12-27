# ResumeLens — AI Resume Analyzer Frontend

A polished, responsive **Next.js 15 (App Router) + TypeScript + Tailwind CSS** frontend for **ResumeLens** (College Minor Project).

Designed with a high-contrast light and dark workspace, a lazy-loaded 3D ATS resume visual on the homepage, a public quick-scan experience, sanitized shareable previews, and full authenticated diagnostics — clearly separating **Demo Mode** from **Live Backend Mode** (`NEXT_PUBLIC_API_BASE_URL`).

---

## 1. Tech Stack

- **Framework:** Next.js `15.3.3` (App Router)
- **UI Library:** React `19.0.0`
- **Language:** TypeScript `^5.8.3` (Strict Mode)
- **Styling:** Tailwind CSS `^3.4.17` + CSS design tokens (`app/globals.css`)
- **3D & Motion:** `three`, `@react-three/fiber` v9, `@react-three/drei` v10, `motion`
- **Charts & Icons:** `recharts`, `lucide-react`

---

## 2. Routes & Folder Structure

```text
resume-analyzer-project/
├── app/
│   ├── page.tsx                  # "/" — Landing page, 3D ATS visual, embedded Public Quick Scan
│   ├── scan/page.tsx             # "/scan" — Dedicated public quick-scan page (no login required)
│   ├── preview/[id]/page.tsx     # "/preview/[id]" — Sanitized public shareable preview
│   ├── login/page.tsx            # "/login" — Sign in (preserves scanned report reference)
│   ├── signup/page.tsx           # "/signup" — Registration (preserves scanned report reference)
│   ├── forgot-password/page.tsx  # "/forgot-password" — Password recovery request
│   ├── reset-password/page.tsx   # "/reset-password" — Token-based password reset
│   ├── dashboard/page.tsx        # "/dashboard" — Workspace overview & progress chart
│   ├── upload/page.tsx           # "/upload" — Authenticated resume upload + optional JD
│   ├── analysis/page.tsx         # "/analysis" — Full diagnostic report (contact, summary, ATS, skills, rewrites)
│   ├── skills/page.tsx           # "/skills" — Technical/soft skills & missing keywords
│   ├── improvement/page.tsx      # "/improvement" — Before/after bullet rewrites + action verbs
│   ├── job-match/page.tsx        # "/job-match" — Job description comparison workspace
│   ├── history/page.tsx          # "/history" — Past resume reports table
│   ├── profile/page.tsx          # "/profile" — User profile & session info
│   ├── settings/page.tsx         # "/settings" — Theme & backend connection status
│   ├── globals.css               # Centralized light/dark theme tokens & reduced-motion rules
│   └── layout.tsx                # Root layout + no-flash theme init script + WorkspaceProvider
├── components/                   # Reusable UI, 3D canvas, charts, uploader, navigation
├── data/demoResumes.ts           # Sample reports & previews (clearly badged DEMO DATA)
├── hooks/useWorkspace.tsx        # Global workspace state, auth session & pending scan claiming
├── lib/format.ts                 # Formatting, score tones, and safe redirect helpers
├── services/                     # Backend integration layer (api, auth, resume, analysis, share)
├── types/                        # TypeScript interfaces (api, resume, user)
├── API_CONTRACTS.md              # Detailed HTTP contract specification for backend teammate
└── .env.example                  # Environment variables template
```

---

## 3. Local Setup & Running

### Frontend
1. Install dependencies:
   ```powershell
   npm install
   ```
2. Start the development server:
   ```powershell
   npm run dev
   ```
3. Open `http://localhost:3000`.

### Backend
1. Install backend dependencies:
   ```powershell
   npm --prefix backend install
   ```
2. Copy `backend/.env.example` to `backend/.env.local`. Configure MongoDB Atlas and a 32+ character JWT secret. For AI, the template uses Gemini 3.8 Flash; create a Gemini API key in [Google AI Studio](https://aistudio.google.com/apikey) and add it as `AI_API_KEY`. For email, enable Gmail 2-step verification, create an app password, and set `SMTP_USER` and `SMTP_PASSWORD`; the default host is Gmail SMTP.
3. Start the API:
   ```powershell
   npm run backend:dev
   ```
4. Copy `.env.example` to `.env.local`, keep `NEXT_PUBLIC_API_BASE_URL=http://localhost:5000` and `NEXT_PUBLIC_ENABLE_DEMO_FALLBACK=false`, then restart Next.js.

The backend persists users, reports, job matches, and share snapshots in MongoDB. Private uploaded files are stored in an expiring MongoDB staging collection and deleted after analysis. Gemini's free-tier availability and quotas can change, and Google may use free-tier prompts to improve its products; get user consent before sending sensitive resume data. AI endpoints return a configuration error until `AI_API_KEY` is set. Signup requires email OTP verification; Gmail SMTP credentials are required for signup verification and password-reset email. The backend never substitutes demo results for a failed AI call.

---

## 4. Environment Variables & Backend Integration

Copy `.env.example` to `.env.local`:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000
NEXT_PUBLIC_ENABLE_DEMO_FALLBACK=false
NEXT_PUBLIC_API_TIMEOUT_MS=15000
```

- Demo fallback is opt-in and should remain disabled in production or whenever real user data is used.
- Backend authentication uses an HTTP-only JWT cookie; bearer tokens are also accepted for compatible clients.
- See [API_CONTRACTS.md](./API_CONTRACTS.md) for all expected endpoints, payloads, response shapes, auth headers, and error formats.

---

## 5. Verification Commands

```powershell
npm run typecheck
npm run lint
npm run build
```


## 6. Landing page redesign & visual themes

The landing page now uses an editorial, document-first layout with motion inspired by the CareerZenith reference (not a direct copy):
- Staggered hero entrance, layered resume preview, floating insight card and soft background movement.
- Scroll-triggered workflow and feature reveals, hover lift, and a high-contrast closing CTA.
- Four persistent accent palettes: Indigo, Sage, Ocean and Plum.
- Existing Light / Dark / System appearance setting remains available.
- Theme preferences are stored with the existing workspace settings key.

The palette menu is in the top navigation beside the appearance toggle. Motion is intentionally restrained and the existing reduced-motion CSS preference remains in place.
