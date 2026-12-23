<div align="center">
  <img src="frontend/public/images/learnos-logo.png" alt="LearnOS Logo" width="84" />
  <h1>LearnOS</h1>
  <p><strong>The Next-Gen Cognitive Learning Operating System</strong></p>
  <p>
    An AI-powered learning and career-readiness workspace combining real-time voice interviews (<strong>InterviewIQ</strong>), a multilingual <strong>Scholar AI Tutor</strong>, structured syllabus tracking, phased career roadmaps, and verifiable downloadable credentials.
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-19.3-61DAFB?style=flat-square&logo=react&logoColor=000" alt="React" />
    <img src="https://img.shields.io/badge/TypeScript-6.0-3178C6?style=flat-square&logo=typescript&logoColor=fff" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Vite-8.3-646CFF?style=flat-square&logo=vite&logoColor=fff" alt="Vite" />
    <img src="https://img.shields.io/badge/FastAPI-0.115+-009688?style=flat-square&logo=fastapi&logoColor=fff" alt="FastAPI" />
    <img src="https://img.shields.io/badge/Python-3.13-3776AB?style=flat-square&logo=python&logoColor=fff" alt="Python" />
    <img src="https://img.shields.io/badge/Voice_TTS-Neerja_Neural-0284C7?style=flat-square" alt="Edge TTS" />
  </p>
</div>

---

## Core Modules

### 1. InterviewIQ (Flagship Voice AI Coach)
- **Interactive Sphere Stage (`NeonSphereOrb` + `SphereSetupModal`)**: Configure your round (`HR Interview`, `Technical Interview`, or `Full Mock Round`), target role, experience level (`Fresher` through `Experienced`), and language (`English`, `हिन्दी`, `Hinglish`).
- **Voice-First Flow**: Pre-warmed **Neerja Neural TTS** (`en-IN-NeerjaNeural` via `edge-tts`) reads each prompt aloud from the animated sphere before unlocking the answer area, paired with browser speech-to-text microphone dictation.
- **4-Axis Rubric Evaluation**: Scores answers across **Relevance**, **Accuracy**, **Clarity**, and **Completeness** alongside feedback and a model answer, and saves recent attempts per account.
- **Live Guest Trial**: Includes a no-login 2-question **InterviewIQ** demo directly on the landing page.

### 2. Overview Workspace & Study Activity Widget
- **Quick-Launch Command Hub**: One-click cards into **InterviewIQ**, **AI Tutor**, **My Syllabus**, and **Career Roadmap**, paired with animated pill-unfold KPI summary tiles.
- **Dynamic `<StudyActivityWidget />`**: Interactive `Day / Week / Month / Year` analytics switching smoothly between segmented daily focus timelines and pill-cap activity columns derived from tracked study duration, mastered topics, and interview sessions.

### 3. Scholar AI Tutor
- Single-viewport conversational workspace powered by an embedded **Scholar Orb** header with automatic voice playback, replay controls, mic dictation, quick follow-up chips, subject focus input, and depth levels (`Beginner`, `Intermediate`, `Advanced`) in **English**, **Hindi**, or **Hinglish**.

### 4. My Syllabus
- Organize courses by subject, unit, and topic with status progression (`not_started` → `in_progress` → `completed`), priority badges (`High` / `Medium` / `Low`), exam countdowns, and inline notes.
- **AI Topic Breakdown (`/api/syllabus/breakdown`)**: Splits complex topics into actionable subtasks and study tips.
- **Lecture Video Repository (`/api/videos/search`)**: Searches and attaches YouTube university lectures right inside each topic card.

### 5. Career Roadmap
- Generates structured multi-phase roadmaps (`/api/roadmap/generate`) for preset tracks (`Frontend Developer`, `Backend Developer`, `Full-Stack Developer`, `AI & Machine Learning Engineer`, `Cloud & DevOps Engineer`, `Cybersecurity Analyst`) or custom engineering titles, complete with interactive skill checklists, portfolio project prompts, and curated video courses.

### 6. Achievements & Credential Studio
- Tracks XP, rank tiers, and time/progress achievement badges.
- **Credential Studio**: Customize your recipient name and export high-resolution `.png` **Official LearnOS Member Badges**, individual badges, and **Certificates of Achievement**.

### 7. Authentication, Themes & Multi-Account Isolation
- **Auth**: Supports Firebase Authentication (Google Sign-In & Email/Password) with an in-app Firebase setup panel, plus optional Supabase configuration.
- **Account Isolation & Onboarding**: Scopes local workspace progress cleanly per signed-in account and provides a first-login flagship feature tour.
- **Themes & Motion**: Full Light/Dark theme switching with circular wave reveal (`WaveThemeTransition`), custom pill toggles (`ThemeToggleSwitch`, `PillToggle`), continuous scroll reveals on the landing page, and mobile-responsive bottom-dock navigation.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS (CDN config for Landing), Three.js, Lucide React, Firebase JS SDK, Supabase JS SDK |
| **Backend** | Python 3.13, FastAPI, Uvicorn, Pydantic v2, `edge-tts` (`en-IN-NeerjaNeural`), `aiohttp` |
| **AI Providers** | Google Gemini (`google-genai`, default `gemini-3.5-flash-lite`) or OpenAI (`openai`) via pluggable provider layer (`backend/app/ai/provider.py`) |
| **Deployment** | Vercel Multi-Service (`vercel.json`), Docker (`Dockerfile`), Render (`render.yaml`) |

---

## Repository Structure

```text
Learnos/
├── backend/
│   ├── __init__.py
│   └── app/
│       ├── main.py              # FastAPI app, lifespan TTS warmup & /api/* endpoints
│       ├── ai/provider.py       # Gemini / OpenAI abstraction layer
│       ├── routes/
│       └── services/
│           └── video_service.py # YouTube lecture search service
├── frontend/
│   ├── public/images/           # LearnOS branding assets
│   ├── src/
│   │   ├── App.tsx              # App shell, Overview, InterviewIQ, Bottom Dock
│   │   ├── components/          # NeonSphereOrb, StudyActivityWidget, SphereSetupModal, AuthModal, toggles
│   │   ├── context/             # AuthContext
│   │   ├── lib/                 # API client, Firebase auth, speech/TTS, achievements PNG export, storage
│   │   └── pages/               # LandingPage, AITutorPage, SyllabusPage, CareerRoadmapPage, AchievementsPage
│   ├── index.html
│   └── package.json
├── database/
├── Dockerfile                   # Multi-stage Node 22 + Python 3.13 production image
├── render.yaml                  # Render Docker web service blueprint
├── vercel.json                  # Vercel multi-service config (FastAPI + Vite)
├── requirements.txt             # Backend Python dependencies
├── .env.example                 # Root backend/env template
└── frontend/.env.example        # Frontend Google/Supabase env template
```

---

## Local Development Setup

### Prerequisites
- **Node.js 22+** and **npm**
- **Python 3.11+** (Docker uses **Python 3.13**)
- A **Google Gemini API key** (from [Google AI Studio](https://aistudio.google.com/)) or **OpenAI API key**

### 1. Clone & Configure Environment Variables

```bash
git clone <your-repo-url>
cd Learnos
```

Create a root `.env` from `.env.example`:

```bash
cp .env.example .env
```

Set your AI provider keys in `.env`:

```env
AI_PROVIDER=gemini
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
```

*(Optional)* Configure frontend variables in `frontend/.env` using `frontend/.env.example` (`VITE_GOOGLE_CLIENT_ID`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`), or configure Firebase Web credentials directly inside the app's Auth modal.

### 2. Run the Backend (FastAPI + Neerja Neural TTS)

```bash
python -m venv .venv
# Windows PowerShell: .venv\Scripts\Activate.ps1
# macOS/Linux:        source .venv/bin/activate

pip install -r requirements.txt
python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
```

### 3. Run the Frontend (Vite Dev Server)

Open a second terminal:

```bash
cd frontend
npm install
npm run dev -- --port 5173
```

Open **http://localhost:5173** in your browser.

---

## Backend API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service health check |
| `GET` | `/api/ai/status` | Active AI provider and model status |
| `GET` | `/api/auth/status` | Authentication configuration status |
| `GET` | `/api/tts/voices` | Available neural speech voices |
| `GET` | `/api/tts/stream` | Streaming Edge-TTS audio endpoint |
| `POST` | `/api/tts` | Synthesize spoken audio (`en-IN-NeerjaNeural`) |
| `POST` | `/api/interview/question` | Generate an InterviewIQ question |
| `POST` | `/api/interview/evaluate` | Evaluate candidate answer across 4 rubric axes |
| `POST` | `/api/syllabus/breakdown` | Break a syllabus topic into subtopics & tips |
| `POST` | `/api/videos/search` | Search curated YouTube lecture videos |
| `POST` | `/api/roadmap/generate` | Generate a multi-phase career roadmap |
| `POST` | `/api/tutor/chat` | Scholar AI Tutor response & follow-ups |

---

## Build & Deployment

### Frontend Production Build
```bash
npm run build --prefix frontend
```

### Vercel (Multi-Service)
This repository includes [`vercel.json`](vercel.json) configured with two services:
- `app` (FastAPI entrypoint `backend.app.main:app`, routed at `/api/(.*)`)
- `frontend` (Vite app under `frontend/`, routed at `/(.*)`)

### Docker / Render
Build and run locally with Docker, or deploy directly using [`render.yaml`](render.yaml) (which uses [`Dockerfile`](Dockerfile) and health checks `/api/health`):

```bash
docker build -t learnos .
docker run -p 8000:8000 --env-file .env learnos
```
