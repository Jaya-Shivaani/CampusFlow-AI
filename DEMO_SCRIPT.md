# CampusFlow AI — 2-Minute Demo Script (Single Input)

**Before Recording:**
1. Open `http://localhost:5173/` in Chrome (both backend and frontend are already running).
2. Keep the single input below copied to your clipboard.

---

## 0:00 – 0:20 | Hook & Problem
**[SCREEN: `Dashboard` at `http://localhost:5173/`]**

> "Every placement season, college students get flooded with job notices across PDFs, emails, and WhatsApp forwards. Checking eligibility, updating spreadsheets, setting reminders, and drafting emails takes nearly **30 minutes** per notice.
>
> This is **CampusFlow AI** — an autonomous placement application agent built for Track 1: Autopilot. It's not a chatbot. It observes notices, reasons with Gemini, executes real tools, routes actions to the right people, and enforces human approval before sending anything."

---

## 0:20 – 0:35 | Persistent Student Memory
**[SCREEN: Click `Student Profile` → show Shivaani's CGPA `8.2`, Batch `2026`, Skills, and Feedback History]**

> "First, the agent maintains persistent memory in MongoDB Atlas. Here is Shivaani's profile: B.Tech CSE, 2026 batch, **8.2 CGPA**, and 8 core skills like React, Node.js, and MongoDB."

---

## 0:35 – 1:25 | Live Autonomous Execution (Single Input)
**[SCREEN: Click `Placement Inbox` → Paste the input below → Click `Run CampusFlow Agent` → Watch Live Execution Timeline]**

### Copy & Paste This Input:
```text
CAMPUS PLACEMENT DRIVE — ZEPTO TECHNOLOGIES

Company: Zepto Technologies Pvt. Ltd.
Role: Full Stack Developer (2026 Grad)
Location: Bengaluru (Hybrid)
CTC: 16 LPA

Eligibility Criteria:
- Degree: B.Tech / B.E. in CSE or IT
- Batch: 2026 Graduation Year
- Minimum CGPA: 7.5 (No active backlogs)

Required Skills:
- JavaScript, React, Node.js, Express, MongoDB, REST APIs, Git

Job Description:
Build high-scale web dashboards, real-time order tracking APIs, and microservices with our core product engineering team.

Application Deadline: 2026-12-26 23:59 IST
Apply Link: https://careers.zeptotech.example.com/apply/fullstack-2026
HR Contact: campus-hiring@zeptotech.example.com
```

> "Let's paste a real placement notification for **Zepto Technologies — Full Stack Developer**, requiring a 7.5 CGPA and 2026 batch.
>
> Watch the live execution stream powered by Server-Sent Events. The agent runs its autonomous loop: **Observe → Understand → Plan → Select Tool → Execute → Verify → Remember**.
>
> In under 10 seconds, Gemini extracts structured JSON, retrieves Shivaani's 8.2 CGPA profile, verifies eligibility, builds a tailored 5-step checklist, updates MongoDB and exports a CSV tracker, schedules a deadline reminder, and routes a personalized application email to the **Recruiter** — then pauses at the **Human Approval Gate**."

---

## 1:25 – 1:45 | Human Approval & Real SMTP Action
**[SCREEN: Click `Agent Workspace` → Click `Approve` on Zepto Technologies → Point to the green `Email Dispatched` banner + `View Sent Email` link]**

> "CampusFlow AI never sends external emails without permission. In **Agent Workspace**, I review the drafted email and click **Approve**. It immediately dispatches the email via **Nodemailer SMTP** and logs the real Message-ID and delivery receipt.
>
> And if a student isn't eligible or a notice is missing criteria, the agent automatically routes to a **Mentor Digest** or requests clarification from the **Placement Cell (TPO)** instead of guessing."

---

## 1:45 – 2:05 | Real Outputs & Value
**[SCREEN: Click `Application Tracker` (`Export CSV Tracker`) → `Reminders` (`Download .ICS` & `Add to Google Calendar`) → `Dashboard` (`Est. Time Saved`)]**

> "Everything persists in the **Application Tracker** with CSV export, **Reminders** with `.ICS` and one-click **Google Calendar** links, and full auditability in **Activity Logs**.
>
> CampusFlow AI turns a 28-minute manual chore into a 10-second autonomous workflow — saving 99% of the time while keeping the student in control. Thank you."
