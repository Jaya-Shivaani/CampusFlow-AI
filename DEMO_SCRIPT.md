# CampusFlow AI — 3-Minute Demo Script (2:50)

**Before Recording:**
1. Ensure backend (`http://localhost:5000`) and frontend (`http://localhost:5173/`) are running (`Agent Engine: Online`, `Gemini AI: Ready`).
2. Open `http://localhost:5173/` in Chrome.
3. Keep the 3 inputs below ready to copy-paste into **Placement Inbox → Paste Placement Notification**.

---

## 0:00 – 0:25 | Hook & Problem
**[SCREEN: `Dashboard` at `http://localhost:5173/`]**

> "Every placement season, college students get flooded with job notices across PDFs, emails, and WhatsApp forwards. For every single notice, a student spends nearly 30 minutes reading eligibility rules, checking their CGPA, updating spreadsheets, setting calendar reminders, and drafting emails.
>
> This is **CampusFlow AI** — an autonomous placement application agent built for Track 1: Autopilot. It's not a chatbot. It observes notices, reasons with Gemini, executes real tools, routes actions to the right people, and enforces human approval before sending anything."

---

## 0:25 – 0:45 | Persistent Student Memory
**[SCREEN: Click `Student Profile` in the sidebar → scroll briefly over Shivaani's CGPA `8.2`, Batch `2026`, Skills tags, and Feedback History]**

> "First, the agent maintains persistent memory in MongoDB Atlas. Here is Shivaani's profile: B.Tech CSE, 2026 batch, **8.2 CGPA**, and 8 core skills like React, Node.js, and MongoDB. CampusFlow AI uses this memory for every decision it makes."

---

## 0:45 – 1:35 | Task 1: Eligible Role + Real SMTP Dispatch
**[SCREEN: Click `Placement Inbox` → Paste Input 1 below → Click `Run CampusFlow Agent` → Watch Live Execution Timeline]**

### Input 1 (Copy & Paste):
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

> "Here I paste a real campus placement email for **Zepto Technologies** requiring a 7.5 CGPA and 2026 batch.
>
> Watch the live execution stream powered by Server-Sent Events. The agent moves through **Observe → Understand → Plan → Select Tool → Execute → Verify → Remember**.
>
> In under 10 seconds, Gemini extracts the JSON, retrieves Shivaani's 8.2 CGPA profile, marks it **Eligible**, generates a 5-step checklist, updates MongoDB and exports a CSV tracker, schedules a deadline reminder, and routes a personalized application email to the **Recruiter** — then pauses at the **Human Approval Gate**."

**[SCREEN: Click `Agent Workspace` → Click `Approve` on the Zepto Technologies card → Point to the green `Email Dispatched` banner + `View Sent Email` link]**

> "Notice it never sends external emails without permission. In **Agent Workspace**, I review the drafted email and click **Approve**. CampusFlow AI dispatches the email via **Nodemailer SMTP** and logs the real Message-ID and delivery receipt."

---

## 1:35 – 2:05 | Task 2: Ineligible Role (CGPA Guardrail & Mentor Routing)
**[SCREEN: Click `Placement Inbox` → Paste Input 2 below → Click `Run CampusFlow Agent` → Show timeline stopping at `halted_ineligible`]**

### Input 2 (Copy & Paste):
```text
URGENT WHATSAPP FORWARD — APEX QUANT LABS

Company Name: Apex Quant Labs
Job Role: Quantitative Software Engineer
Location: Mumbai
CTC: 26 LPA

Strict Eligibility:
- Batch: 2026 B.Tech CSE
- Minimum CGPA Required: 9.0 / 10.0 (Strict cutoff, no exceptions)
- Zero active backlogs

Required Skills:
- C++, Python, Data Structures, SQL

Deadline: 2026-12-22
Apply Link: https://apexquant.example.com/campus
```

> "Next, I paste a WhatsApp forward from **Apex Quant Labs** requiring a strict **9.0 CGPA**. The agent compares 9.0 against Shivaani's 8.2, classifies it as **Not Eligible**, routes an eligibility-gap summary to her **Mentor Digest**, and **halts** checklist creation, reminders, and recruiter outreach — preventing an invalid application."

---

## 2:05 – 2:30 | Task 3: Incomplete Info (Placement Cell / TPO Routing)
**[SCREEN: Click `Placement Inbox` → Paste Input 3 below → Click `Run CampusFlow Agent` → Click `Agent Workspace` to show `Manual Verification → Placement Cell`]**

### Input 3 (Copy & Paste):
```text
Subject: Hiring Alert — Vertex AI Systems

Hi Students,
Vertex AI Systems is looking for a Backend & AI Engineering Intern (Remote).
Skills needed: Python, Node.js, REST APIs, and LLM workflows.
Strong project portfolio required. Exact CGPA cutoff, eligible graduation batch, and official application portal link will be shared by the Placement Cell soon. Tentative deadline is end of this month.
```

> "Finally, this **Vertex AI Systems** notice is missing the CGPA cutoff, graduation year, and apply link. Instead of guessing, CampusFlow flags the missing fields, classifies it as **Needs Manual Review**, and drafts a clarification email routed directly to the **Placement Cell (TPO)** for my approval."

---

## 2:30 – 2:50 | Real Outputs & Measurable Value
**[SCREEN: Click `Application Tracker` (`Export CSV Tracker`) → `Reminders` (`Download .ICS` & `Add to Google Calendar`) → `Dashboard` (`Est. Time Saved` KPI)]**

> "Everything persists across the **Application Tracker** with one-click CSV export, **Reminders** with downloadable `.ICS` files and one-click **Google Calendar** links, and full auditability in **Activity Logs**.
>
> CampusFlow AI turns a 28-minute manual chore across six apps into a 10-second autonomous workflow — saving 99% of the time while keeping the student safely in control. Thank you."
