# Present Sir

**Deterministic Attendance Intelligence Platform** — track class attendance, calculate safe skip limits and recovery targets with pure deterministic math, and automate timetable/holiday ingestion and attendance workflows with Human-in-the-Loop (HITL) AI agents.

**Live Demo:** [https://present-sir-tau.vercel.app/](https://present-sir-tau.vercel.app/)

---

## Key Features

- **Deterministic Attendance Math Engine (`server/services/attendanceMath.js`)**: Pure, unit-tested functions calculate attendance percentages, maximum safe skips (`maxSafeSkips`), and required recovery classes (`classesRequiredToReachTarget`)—never delegated to an LLM.
- **Human-in-the-Loop (HITL) AI Workflows**: AI-extracted timetables, holiday calendars, condonation claims, and batch consensus reports are staged as `PENDING_APPROVAL` actions for explicit user confirmation before writing to MongoDB.
- **AI Document & Timetable Ingestion**: Upload timetable or holiday files via `POST /api/ingest/*`, review and edit extracted slots in the UI (`IngestEditor`), and confirm to persist.
- **Attendance Agents**:
  - **Detention Shield** — monitors subjects at risk of falling below target thresholds.
  - **Trip Strategist** — simulates upcoming absences to plan safe trips.
  - **Condonation** — processes medical/duty condonation requests with file upload support.
  - **Batch Consensus** — reports and stages batch-wide class updates.
- **Multi-LLM Fallback**: Uses `@google/genai` (`gemini-3.8-flash`) on the server with optional OpenAI-compatible fallback (`FALLBACK_LLM_API_KEY`, e.g. OpenRouter) on quota/availability errors.
- **Dark / Light Theme & Auth**: JWT + bcrypt authentication (`register`, `login`, `me`) and responsive React UI with theme toggling.

---

## Tech Stack

- **Frontend (`client/`):** React 18, Vite, React Router DOM, Tailwind CSS, Axios, Lucide React
- **Backend (`server/`):** Node.js (ESM), Express.js, MongoDB & Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, Multer
- **AI (Server-Side Only):** `@google/genai` (`gemini-3.8-flash`), `openai` (optional fallback client)
- **Testing:** Jest (`server/tests/`)

---

## Project Structure

```text
present-sir/
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── api/             # Axios instance with JWT interceptor
│   │   ├── components/      # Layout, IngestEditor
│   │   ├── context/         # AuthContext, ThemeContext
│   │   └── pages/           # Landing, Login, Register, Dashboard, Today, Import, Agents, Approvals
│   └── package.json
├── server/                  # Express + MongoDB backend
│   ├── middleware/          # JWT auth middleware
│   ├── models/              # User, Subject, TimetableSlot, AttendanceSession, Holiday, PendingAction
│   ├── routes/              # auth, attendance, ingest, agents
│   ├── services/            # attendanceMath.js, geminiIngest.js, llmClient.js
│   ├── tests/               # attendanceMath.test.js, auth.test.js
│   ├── seed.js              # Database seeder
│   └── index.js             # Express app entry point
└── package.json             # Root scripts
```

---

## Getting Started

### Prerequisites

- Node.js (v18+ recommended)
- MongoDB instance (local or MongoDB Atlas)
- Google Gemini API key

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/swarajpattnaik84coder/Present-sir.git
cd Present-sir
npm --prefix server install
npm --prefix client install
```

### 2. Configure Environment Variables

Create `server/.env` from `server/.env.example`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/present-sir
JWT_SECRET=your_jwt_secret_key_here
GEMINI_API_KEY=your_gemini_api_key_here

# Optional Multi-LLM Fallback (OpenAI-compatible: OpenRouter, Groq, OpenAI, etc.)
FALLBACK_LLM_API_KEY=
FALLBACK_LLM_BASE_URL=https://openrouter.ai/api/v1
FALLBACK_LLM_MODEL=meta-llama/llama-3.2-11b-vision-instruct:free
```

Optionally, create `client/.env` if your backend runs on a custom URL (defaults to `http://localhost:5000/api`):

```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Run Locally

Start the backend server (from the repository root):

```bash
npm run dev
```

Start the frontend dev server in another terminal:

```bash
npm run client
```

### 4. Seed & Test

```bash
# Seed sample data
npm run seed

# Run backend unit tests
npm test
```

---

## API Overview

| Prefix | Endpoints | Description |
| :--- | :--- | :--- |
| `/api/health` | `GET /` | Server health check |
| `/api/auth` | `POST /register`, `POST /login`, `GET /me` | User registration, login, and session check |
| `/api/attendance` | `GET /dashboard`, `GET /today`, `POST /mark`, `PUT /baseline/:subjectId` | Dashboard stats, daily schedule, marking, and baselines |
| `/api/ingest` | `POST /timetable`, `POST /holidays`, `POST /confirm/:pendingActionId` | AI file extraction & HITL confirmation |
| `/api/agents` | `GET /detention-shield`, `POST /trip-strategist`, `POST /condonation`, `POST /batch-consensus/report`, `GET /pending`, `POST /pending/:id/resolve` | Attendance agents & pending approval resolution |
