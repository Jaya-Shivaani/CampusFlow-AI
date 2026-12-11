export const DEMO_SCENARIOS = [
  {
    id: 'scenario-a',
    label: 'Scenario A: Eligible Full Stack Role',
    expectedOutcome: 'Eligible',
    description:
      'Student (CGPA 8.2, 2026 batch) matches all criteria for NovaTech Full Stack Developer. Agent extracts details, verifies eligibility, builds checklist, updates CSV tracker, schedules .ICS reminder, and drafts an approval-gated email.',
    sourceLabel: 'Campus Placement Cell — NovaTech Cloud Systems.txt',
    text: `PLACEMENT DRIVE NOTIFICATION — NOVATECH CLOUD SYSTEMS

Company: NovaTech Cloud Systems Pvt. Ltd.
Role: Full Stack Developer (University Graduate)
Location: Bengaluru (Hybrid)
Compensation: 14.5 LPA CTC

Eligibility Criteria:
- Degree: B.Tech / B.E. in CSE, IT, or ECE
- Graduation Year: 2026 Batch
- Minimum CGPA: 7.0 and above (No active backlogs)

Required Skills:
- JavaScript / TypeScript
- React.js and Tailwind CSS
- Node.js, Express.js, and REST APIs
- MongoDB or PostgreSQL
- Git & GitHub workflow

Job Description:
Join NovaTech's Core Product Engineering team to build scalable SaaS dashboards, microservices, and real-time analytics pipelines. You will collaborate with senior engineers on frontend architecture and backend APIs.

Important Dates & Application:
- Application Deadline: 2026-12-25 23:59 IST
- Online Assessment: 2026-12-28
- Application Portal: https://careers.novatechcloud.example.com/apply/fullstack-2026
- Contact HR: campus-hiring@novatechcloud.example.com`,
  },
  {
    id: 'scenario-b',
    label: 'Scenario B: Ineligible (CGPA Cutoff)',
    expectedOutcome: 'Not Eligible',
    description:
      'QuantEdge Analytics requires a minimum 9.0 CGPA. Student has 8.2 CGPA. Agent detects the mismatch, explains why, logs the opportunity as Ineligible, and prevents an invalid application workflow.',
    sourceLabel: 'WhatsApp Forward — QuantEdge Campus Drive.txt',
    text: `URGENT PLACEMENT UPDATE — QUANTEDGE ANALYTICS

Company Name: QuantEdge Analytics
Job Role: Quantitative Software Engineer
Location: Mumbai / Hyderabad
CTC: 24 LPA

Strict Eligibility Criteria:
- Batch: 2026 graduating B.Tech (CSE / Math & Computing)
- Minimum CGPA Required: 9.0 / 10.0 (Strict cutoff, no exceptions)
- Zero history of backlogs

Required Skills:
- C++, Python, Data Structures & Algorithms
- Low-latency systems and SQL

Job Description:
Build high-throughput financial data pipelines and algorithmic execution engines.

Deadline to Apply: 2026-12-20
Apply Link: https://quantedge.example.com/campus-2026
Note: Applications below 9.0 CGPA will be automatically disqualified by the placement cell.`,
  },
  {
    id: 'scenario-c',
    label: 'Scenario C: Incomplete Info (Manual Review)',
    expectedOutcome: 'Needs Manual Review',
    description:
      'Aetheris AI Labs notification omits CGPA cutoff, exact graduation year, and application link. Agent flags missing information and requests manual verification instead of guessing.',
    sourceLabel: 'Email Snippet — Aetheris AI Labs.txt',
    text: `Subject: Exciting Opportunity at Aetheris AI Labs!

Hi Students,
Aetheris AI Labs is hiring for a Junior AI & Backend Engineering Intern role in Bengaluru (Remote-friendly).

What we look for:
- Strong Python, Node.js, or FastAPI skills
- Interest in LLM agents and backend systems
- Good problem-solving ability

Eligibility:
Open to engineering students with strong project portfolios. Exact CGPA cutoff and eligible graduation batches will be confirmed by the Training & Placement Officer next week.

Please prepare your updated resume and wait for the official portal link from the placement coordinator. Tentative deadline is end of this month.`,
  },
];
