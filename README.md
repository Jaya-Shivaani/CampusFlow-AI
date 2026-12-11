# CampusFlow AI — Autonomous Placement Application Agent

**Built for Vlinder "Beyond the Chat Box" AI Agent Hackathon — Track 1: Autopilot**

CampusFlow AI is an autonomous, multi-step placement automation agent for college students. Instead of acting as a passive chatbot, it ingests placement notifications (PDFs or pasted announcements), extracts structured requirements via Gemini, evaluates eligibility against persistent student memory, routes outcomes to the right real-world recipient (**Recruiter**, **Placement Cell / TPO**, or **Mentor Digest**), creates tailored checklists, updates a MongoDB + CSV tracker, generates `.ICS` + one-click Google Calendar events, and dispatches real emails via **Nodemailer SMTP** after passing a **Human-in-the-Loop Safety Gate**.

---

## Measurable Value: Before vs. After

| Workflow Step | Manual Student Process | CampusFlow AI (Autopilot) | Time Saved |
|---|---|---|---|
| Read PDF / WhatsApp / Email notice | ~5 min | ~1.5 sec (`PDF Reader Tool` + `Gemini Extractor`) | ~5 min |
| Cross-check CGPA, batch, skills vs. profile | ~4 min | ~1.2 sec (`Eligibility Evaluation Tool`) | ~4 min |
| Build role-specific preparation checklist | ~5 min | ~1.5 sec (`Application Planner`) | ~5 min |
| Update placement spreadsheet / tracker | ~4 min | ~50 ms (`MongoDB` + `placement-tracker.csv`) | ~4 min |
| Create deadline calendar reminder | ~3 min | ~50 ms (`.ICS` + **Google Calendar** link) | ~3 min |
| Draft & route email (Recruiter / TPO) | ~7 min | ~1.5 sec (`Gemini Drafter` + `Nodemailer SMTP`) | ~7 min |
| **Total per Placement Notification** | **~28 minutes** across 6 tools | **~6–10 seconds** end-to-end | **~28 min saved (99% faster)** |

---

## Information Routing & Real-World Actions

CampusFlow AI does not just write local files—it routes decisions to specific people/channels and executes real network actions upon human approval:

1. **Eligible → Recruiter / Hiring Contact (`send_email_draft`)**
   - Generates a personalized application email addressed to the recruiter (`extracted.contactEmail` / `recipientHint`), builds a 5-step checklist, exports CSV, creates `.ICS` + Google Calendar reminder, and **sends the email via Nodemailer SMTP** (custom SMTP or Ethereal SMTP relay with verifiable preview URL) once approved.
2. **Not Eligible → Mentor Digest & Safety Halt**
   - Explains the exact academic/CGPA mismatch, logs the opportunity as `Ineligible`, routes the gap summary to the student's **Mentor (`mentorEmail`)** / optional `WEBHOOK_URL`, and **halts** recruiter outreach, checklist, and reminder creation.
3. **Needs Manual Review → Placement Cell / TPO (`manual_eligibility_review`)**
   - Refuses to guess missing criteria (e.g., omitted CGPA or batch), drafts a clarification email routed to the **Training & Placement Officer (`tpo@campus.edu`)**, and dispatches it via SMTP once approved.

---

## Architecture

### Agent Execution Loop
`Observe → Understand → Plan → Select Tool → Execute → Verify → Remember`

### Modular Agent Components (`backend/src/agents/`)
- **Orchestrator (`orchestrator.js`)**: Coordinates the 7-phase autonomous loop, conditional routing, transient retry recovery, and live SSE streaming.
- **Placement Analyzer Agent (`placementAnalyzerAgent.js`)**: Coordinates PDF text extraction and structured Gemini JSON extraction.
- **Eligibility Checker (`eligibilityCheckerAgent.js`)**: Evaluates CGPA, graduation batch, and skills against persistent student memory.
- **Application Planner (`applicationPlannerAgent.js`)**: Generates tailored 5-step checklists, updates MongoDB & CSV tracker, and drafts personalized emails.
- **Reminder Manager (`reminderManagerAgent.js`)**: Schedules deadline reminders with `.ICS` + Google Calendar links.
- **Profile Memory Manager (`profileMemoryManager.js`)**: Persists student education, skills, routing contacts, and approval/rejection feedback in MongoDB.

### Real Tool System (`backend/src/tools/`)
1. **PDF Reader Tool** (`pdfReaderTool.js`) — Parses PDFs using `pdf-parse` with empty/corrupt file validation.
2. **Placement Information Extractor** (`placementExtractorTool.js`) — Structured JSON extraction via Google Gemini API (`@google/genai`).
3. **Student Profile Retrieval Tool** (`profileRetrievalTool.js`) — Reads/initializes persistent `StudentProfile` in MongoDB.
4. **Eligibility Evaluation Tool** (`eligibilityEvaluationTool.js`) — Deterministic cutoff checks + Gemini nuanced reasoning.
5. **Application Tracker Tool** (`applicationTrackerTool.js`) — Persists opportunities in MongoDB and exports `backend/exports/placement-tracker.csv`.
6. **Reminder Generator Tool** (`reminderGeneratorTool.js`) — Creates `Reminder` records, `.ICS` files, and Google Calendar event links.
7. **Email Draft Generator** (`emailDraftGeneratorTool.js`) — Generates personalized application email drafts queued for human approval.
8. **Action Dispatch Tool** (`actionDispatchTool.js`) — Sends real emails via `nodemailer` SMTP and dispatches external webhooks (`WEBHOOK_URL`).
9. **Execution Logger** (`executionLoggerTool.js`) — Records real-time steps to MongoDB (`ExecutionRun`) and broadcasts via SSE.

---

## Verified Real-Run Execution Log (Live Backend Output)

Captured from an actual live run against MongoDB Atlas (`CampusFlow`) and Gemini (`gemini-3.5-flash-lite`):

```text
status       : awaiting_approval
currentPhase : Remember
errorMessage : null

title                           toolUsed                                 status
-----                           --------                                 ------
Document received               Text Ingestion                           completed
Placement information extracted Placement Information Extractor (Gemini) completed
Student profile retrieved       Student Profile Retrieval Tool           completed
Eligibility evaluated           Eligibility Evaluation Tool              completed
Tracker updated                 Application Tracker Tool (MongoDB + CSV) completed
Approval requested              Approval Queue                           awaiting_approval
```

---

## Tech Stack
- **Frontend**: React 19, Vite, Tailwind CSS v4, Lucide React, Recharts
- **Backend**: Node.js, Express.js, Mongoose, Multer, `pdf-parse`, `nodemailer`
- **Database**: MongoDB (Atlas or local)
- **AI**: Google Gemini API (`@google/genai`, structured JSON schemas + exponential backoff retry)

---

## Setup Instructions

### 1. Prerequisites
- Node.js v20+
- MongoDB Atlas URI or local MongoDB
- Google Gemini API key

### 2. Configure Environment Variables
```bash
cp .env.example backend/.env
```
Set `MONGODB_URI` and `GEMINI_API_KEY` in `backend/.env` (optionally set `SMTP_*` and `WEBHOOK_URL` for custom email/webhook routing).

### 3. Install & Run
```bash
cd backend && npm install && npm run dev
# in a second terminal:
cd frontend && npm install && npm run dev
```
Open `http://localhost:5173`.
