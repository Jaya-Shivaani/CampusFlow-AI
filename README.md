# CampusFlow AI — Autonomous Placement Application Agent

**Built for Vlinder "Beyond the Chat Box" AI Agent Hackathon — Track 1: Autopilot**

CampusFlow AI is an autonomous, multi-step placement automation agent for college students. Instead of acting as a passive chatbot, it observes incoming placement notifications (PDFs or pasted announcements), extracts structured requirements via Gemini, evaluates eligibility against persistent student memory, creates tailored checklists, updates a MongoDB + CSV tracker, generates downloadable `.ICS` deadline reminders, drafts personalized emails, and enforces a **Human-in-the-Loop Safety Gate** before any external communication.

---

## Architecture

### Agent Execution Loop
`Observe → Understand → Plan → Select Tool → Execute → Verify → Remember`

### Modular Agent Components (`backend/src/agents/`)
- **Orchestrator (`orchestrator.js`)**: Coordinates the 7-phase autonomous loop, handles conditional branching (`Eligible` vs `Not Eligible` vs `Needs Manual Review`), manages error recovery, and streams live step updates via Server-Sent Events (SSE).
- **Placement Analyzer Agent (`placementAnalyzerAgent.js`)**: Coordinates PDF text extraction and structured Gemini JSON extraction.
- **Eligibility Checker (`eligibilityCheckerAgent.js`)**: Evaluates CGPA, graduation batch, and skills against the student's persistent profile, preventing invalid workflows and flagging incomplete notices for manual review.
- **Application Planner (`applicationPlannerAgent.js`)**: Generates tailored 5-step checklists, updates MongoDB & CSV tracker, and drafts personalized emails.
- **Reminder Manager (`reminderManagerAgent.js`)**: Schedules deadline reminders and generates RFC 5545 `.ICS` calendar files.
- **Profile Memory Manager (`profileMemoryManager.js`)**: Persists student education, skills, preferences, and approval/rejection feedback in MongoDB.

### Real Tool System (`backend/src/tools/`)
1. **PDF Reader Tool** (`pdfReaderTool.js`) — Parses PDFs using `pdf-parse` with empty/corrupt file validation.
2. **Placement Information Extractor** (`placementExtractorTool.js`) — Structured JSON extraction via Google Gemini API (`@google/genai`).
3. **Student Profile Retrieval Tool** (`profileRetrievalTool.js`) — Reads/initializes persistent `StudentProfile` in MongoDB.
4. **Eligibility Evaluation Tool** (`eligibilityEvaluationTool.js`) — Deterministic cutoff checks + Gemini nuanced reasoning.
5. **Application Tracker Tool** (`applicationTrackerTool.js`) — Persists opportunities in MongoDB and exports `backend/exports/placement-tracker.csv`.
6. **Reminder Generator Tool** (`reminderGeneratorTool.js`) — Creates `Reminder` records and valid `.ICS` calendar files.
7. **Email Draft Generator** (`emailDraftGeneratorTool.js`) — Generates personalized application email drafts queued for human approval.
8. **Execution Logger** (`executionLoggerTool.js`) — Records real-time steps to MongoDB (`ExecutionRun`) and broadcasts via SSE.

---

## Tech Stack
- **Frontend**: React 19, Vite, Tailwind CSS v4, Lucide React, Recharts
- **Backend**: Node.js, Express.js, Mongoose, Multer, `pdf-parse`
- **Database**: MongoDB
- **AI**: Google Gemini API (`@google/genai`, structured JSON schemas)

---

## Setup Instructions

### 1. Prerequisites
- Node.js v20+
- MongoDB running locally (default `mongodb://127.0.0.1:27017/campusflow`) or a MongoDB Atlas URI
- A Google Gemini API key

### 2. Configure Environment Variables
Copy `.env.example` to `backend/.env` and fill in your credentials:

```bash
cp .env.example backend/.env
```

Edit `backend/.env`:
```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
MONGODB_URI=mongodb://127.0.0.1:27017/campusflow
GEMINI_API_KEY=your_actual_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
```

### 3. Install Dependencies
```bash
cd backend && npm install
cd ../frontend && npm install
```

### 4. Run the Application
Start the backend (port 5000):
```bash
cd backend
npm run dev
```

Start the frontend (port 5173):
```bash
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Demonstration Scenarios (Built-in)
1. **Scenario A (Eligible Full Stack Role — NovaTech Cloud Systems)**: Student (8.2 CGPA, 2026 batch) meets all criteria. Agent extracts details, verifies eligibility, builds a 5-step checklist, updates CSV tracker, schedules an `.ICS` reminder, and queues a personalized email draft for human approval.
2. **Scenario B (Ineligible — QuantEdge Analytics)**: Requires 9.0 CGPA. Agent detects the mismatch against student's 8.2 CGPA, explains why, logs as `Ineligible`, and halts application/reminder/email workflows.
3. **Scenario C (Incomplete Info — Aetheris AI Labs)**: Omits CGPA cutoff and graduation year. Agent refuses to guess and creates a **Manual Verification** approval request.
