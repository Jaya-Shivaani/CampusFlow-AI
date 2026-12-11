import express from 'express';
import multer from 'multer';
import mongoose from 'mongoose';
import { PlacementOpportunity } from '../models/PlacementOpportunity.js';
import { Reminder } from '../models/Reminder.js';
import { ExecutionRun } from '../models/ExecutionRun.js';
import { ApprovalRequest } from '../models/ApprovalRequest.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { DEMO_SCENARIOS } from '../data/demoScenarios.js';
import {
  executePlacementAgentWorkflow,
  completeApprovedManualReview,
} from '../agents/orchestrator.js';
import { profileRetrievalTool } from '../tools/profileRetrievalTool.js';
import { exportTrackerCsv, TRACKER_CSV_PATH } from '../tools/applicationTrackerTool.js';
import { subscribeToRun, logExecutionStep, finalizeExecutionRun } from '../tools/executionLoggerTool.js';
import { recordFeedbackInMemory } from '../agents/profileMemoryManager.js';
import { sendRealEmailTool, dispatchWebhookTool } from '../tools/actionDispatchTool.js';

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf' || file.originalname.toLowerCase().endsWith('.pdf')) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are supported for file upload.'));
    }
  },
});

router.get('/health', (req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  const geminiConfigured =
    Boolean(process.env.GEMINI_API_KEY) &&
    process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here';

  res.json({
    ok: dbReady,
    database: dbReady ? 'connected' : 'disconnected',
    geminiConfigured,
    model: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
    timestamp: new Date().toISOString(),
  });
});

router.get('/dashboard', async (req, res, next) => {
  try {
    const [opportunities, reminders, runs, approvals, profile] = await Promise.all([
      PlacementOpportunity.find().sort({ createdAt: -1 }).lean(),
      Reminder.find({ status: 'Active' }).sort({ dueDate: 1 }).lean(),
      ExecutionRun.find().sort({ createdAt: -1 }).limit(10).lean(),
      ApprovalRequest.find({ status: 'pending' }).sort({ createdAt: -1 }).lean(),
      profileRetrievalTool(),
    ]);

    const eligibleCount = opportunities.filter((o) => o.eligibilityStatus === 'Eligible').length;
    const ineligibleCount = opportunities.filter((o) => o.eligibilityStatus === 'Not Eligible').length;
    const reviewCount = opportunities.filter((o) => o.eligibilityStatus === 'Needs Manual Review').length;

    const totalTimeSavedMinutes = runs.reduce((acc, r) => acc + (r.timeSavedMinutes || 0), 0);

    const trackerCounts = opportunities.reduce((acc, o) => {
      acc[o.trackerStatus] = (acc[o.trackerStatus] || 0) + 1;
      return acc;
    }, {});

    res.json({
      kpis: {
        totalOpportunities: opportunities.length,
        eligibleCount,
        ineligibleCount,
        reviewCount,
        pendingApprovals: approvals.length,
        activeReminders: reminders.length,
        totalTimeSavedMinutes,
      },
      eligibilityBreakdown: [
        { name: 'Eligible', value: eligibleCount, color: '#2563EB' },
        { name: 'Not Eligible', value: ineligibleCount, color: '#EF4444' },
        { name: 'Needs Review', value: reviewCount, color: '#7C3AED' },
      ],
      trackerBreakdown: Object.entries(trackerCounts).map(([name, count]) => ({
        name,
        count,
      })),
      recentRuns: runs.slice(0, 5),
      upcomingReminders: reminders.slice(0, 4),
      pendingApprovals: approvals.slice(0, 4),
      profileSummary: {
        name: profile.name,
        cgpa: profile.cgpa,
        graduationYear: profile.graduationYear,
        skillsCount: profile.skills?.length || 0,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/agent/ingest', upload.single('pdf'), async (req, res, next) => {
  try {
    if (req.file) {
      const run = await executePlacementAgentWorkflow({
        pdfBuffer: req.file.buffer,
        fileName: req.file.originalname,
        sourceType: 'pdf',
        sourceLabel: req.file.originalname,
      });
      return res.status(202).json({ runId: run._id, run });
    }

    const { text, sourceLabel } = req.body || {};
    if (!text || typeof text !== 'string' || text.trim().length < 25) {
      return res.status(400).json({
        error: 'Please upload a PDF file or paste placement notification text (at least 25 characters).',
      });
    }

    const run = await executePlacementAgentWorkflow({
      rawText: text.trim(),
      sourceType: 'text',
      sourceLabel: sourceLabel || 'Pasted Placement Notification',
    });

    res.status(202).json({ runId: run._id, run });
  } catch (err) {
    next(err);
  }
});

router.get('/demo/scenarios', (req, res) => {
  res.json(DEMO_SCENARIOS);
});

router.post('/demo/run/:scenarioId', async (req, res, next) => {
  try {
    const scenario = DEMO_SCENARIOS.find((s) => s.id === req.params.scenarioId);
    if (!scenario) {
      return res.status(404).json({ error: 'Demo scenario not found.' });
    }

    const run = await executePlacementAgentWorkflow({
      rawText: scenario.text,
      sourceType: 'demo',
      sourceLabel: scenario.sourceLabel,
    });

    res.status(202).json({ runId: run._id, scenario, run });
  } catch (err) {
    next(err);
  }
});

router.get('/runs', async (req, res, next) => {
  try {
    const runs = await ExecutionRun.find().sort({ createdAt: -1 }).limit(50).lean();
    res.json(runs);
  } catch (err) {
    next(err);
  }
});

router.get('/runs/:id', async (req, res, next) => {
  try {
    const run = await ExecutionRun.findById(req.params.id).lean();
    if (!run) return res.status(404).json({ error: 'Execution run not found.' });
    res.json(run);
  } catch (err) {
    next(err);
  }
});

router.get('/runs/:id/stream', async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  const initialRun = await ExecutionRun.findById(req.params.id).lean();
  if (initialRun) {
    res.write(`data: ${JSON.stringify(initialRun)}\n\n`);
  }

  const unsubscribe = subscribeToRun(req.params.id, res);
  req.on('close', () => {
    unsubscribe();
  });
});

router.get('/opportunities', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.eligibilityStatus && req.query.eligibilityStatus !== 'All') {
      filter.eligibilityStatus = req.query.eligibilityStatus;
    }
    const opportunities = await PlacementOpportunity.find(filter)
      .sort({ createdAt: -1 })
      .lean();
    res.json(opportunities);
  } catch (err) {
    next(err);
  }
});

router.patch('/opportunities/:id', async (req, res, next) => {
  try {
    const { trackerStatus, checklistItemId, completed } = req.body || {};
    const opportunity = await PlacementOpportunity.findById(req.params.id);
    if (!opportunity) return res.status(404).json({ error: 'Opportunity not found.' });

    if (trackerStatus) {
      opportunity.trackerStatus = trackerStatus;
    }

    if (checklistItemId !== undefined) {
      const item = opportunity.checklist.id(checklistItemId);
      if (item) {
        item.completed = Boolean(completed);
      }
    }

    await opportunity.save();
    await exportTrackerCsv();
    res.json(opportunity);
  } catch (err) {
    next(err);
  }
});

router.get('/tracker/csv', async (req, res, next) => {
  try {
    await exportTrackerCsv();
    res.download(TRACKER_CSV_PATH, 'campusflow-placement-tracker.csv');
  } catch (err) {
    next(err);
  }
});

router.get('/reminders', async (req, res, next) => {
  try {
    const reminders = await Reminder.find().sort({ dueDate: 1 }).lean();
    res.json(reminders);
  } catch (err) {
    next(err);
  }
});

router.patch('/reminders/:id', async (req, res, next) => {
  try {
    const { status } = req.body || {};
    const reminder = await Reminder.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!reminder) return res.status(404).json({ error: 'Reminder not found.' });
    res.json(reminder);
  } catch (err) {
    next(err);
  }
});

router.get('/reminders/:id/ics', async (req, res, next) => {
  try {
    const reminder = await Reminder.findById(req.params.id).lean();
    if (!reminder) return res.status(404).json({ error: 'Reminder not found.' });

    const safeName = reminder.companyName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${safeName}-deadline.ics"`);
    res.send(reminder.icsContent);
  } catch (err) {
    next(err);
  }
});

router.get('/profile', async (req, res, next) => {
  try {
    const profile = await profileRetrievalTool();
    res.json(profile);
  } catch (err) {
    next(err);
  }
});

router.put('/profile', async (req, res, next) => {
  try {
    const profile = await profileRetrievalTool();
    const updatableFields = [
      'name',
      'email',
      'college',
      'degree',
      'branch',
      'graduationYear',
      'cgpa',
      'activeBacklogs',
      'skills',
      'careerInterests',
      'preferredLocations',
      'minPackageLPA',
      'preferences',
      'resumeSummary',
    ];

    for (const field of updatableFields) {
      if (req.body[field] !== undefined) {
        profile[field] = req.body[field];
      }
    }

    await profile.save();
    await recordFeedbackInMemory({
      opportunityTitle: 'Profile Settings',
      decision: 'preference_update',
      note: `Updated profile (CGPA: ${profile.cgpa}, Batch: ${profile.graduationYear}, Skills: ${profile.skills.length})`,
    });

    const updated = await StudentProfile.findById(profile._id).lean();
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.get('/approvals', async (req, res, next) => {
  try {
    const approvals = await ApprovalRequest.find()
      .populate('opportunityId', 'companyName jobRole eligibilityStatus trackerStatus')
      .sort({ createdAt: -1 })
      .lean();
    res.json(approvals);
  } catch (err) {
    next(err);
  }
});

router.post('/approvals/:id/decide', async (req, res, next) => {
  try {
    const { decision, note } = req.body || {};
    if (!['approved', 'rejected'].includes(decision)) {
      return res.status(400).json({ error: 'Decision must be "approved" or "rejected".' });
    }

    const approval = await ApprovalRequest.findById(req.params.id);
    if (!approval) return res.status(404).json({ error: 'Approval request not found.' });

    approval.status = decision;
    approval.decisionNote = note || '';
    approval.decidedAt = new Date();
    await approval.save();

    const opportunity = await PlacementOpportunity.findById(approval.opportunityId);
    let deliveryReceipt = null;

    if (approval.actionType === 'send_email_draft' && opportunity) {
      opportunity.emailDraft.approvalStatus = decision;
      if (decision === 'approved') {
        const to = approval.proposedPayload?.recipientHint || opportunity.emailDraft?.recipientHint;
        const subject = approval.proposedPayload?.subject || opportunity.emailDraft?.subject;
        const body = approval.proposedPayload?.body || opportunity.emailDraft?.body;

        deliveryReceipt = await sendRealEmailTool({ to, subject, body });
        approval.proposedPayload = {
          ...approval.proposedPayload,
          deliveryReceipt,
        };
        await approval.save();

        await dispatchWebhookTool({
          event: 'email_dispatched',
          channel: 'recruiter_outreach',
          payload: deliveryReceipt,
        });

        opportunity.trackerStatus = 'Applied';
      }
      await opportunity.save();
      await exportTrackerCsv();
    } else if (approval.actionType === 'manual_eligibility_review' && opportunity) {
      if (decision === 'approved') {
        if (approval.proposedPayload?.recipientHint && approval.proposedPayload?.subject) {
          deliveryReceipt = await sendRealEmailTool({
            to: approval.proposedPayload.recipientHint,
            subject: approval.proposedPayload.subject,
            body: approval.proposedPayload.body,
          });
          approval.proposedPayload = {
            ...approval.proposedPayload,
            deliveryReceipt,
          };
          await approval.save();
        }
        await completeApprovedManualReview(opportunity._id);
      } else {
        opportunity.eligibilityStatus = 'Not Eligible';
        opportunity.trackerStatus = 'Ineligible';
        opportunity.eligibilityReasoning += ` (Rejected during manual review${note ? ': ' + note : ''})`;
        await opportunity.save();
        await exportTrackerCsv();
      }
    }

    if (approval.runId) {
      await logExecutionStep(approval.runId, {
        stepKey: `human_${decision}`,
        title: deliveryReceipt
          ? `Email sent via ${deliveryReceipt.transportMode} (${deliveryReceipt.to})`
          : `User ${decision} action`,
        phase: 'Remember',
        agentModule: 'Action Dispatcher & Safety Gate',
        toolUsed: deliveryReceipt ? 'Nodemailer SMTP Tool' : 'Human-in-the-Loop',
        status: 'completed',
        message: deliveryReceipt
          ? `Dispatched to ${deliveryReceipt.to} (Message-ID: ${deliveryReceipt.messageId})${
              deliveryReceipt.previewUrl ? ` — Preview: ${deliveryReceipt.previewUrl}` : ''
            }`
          : `${approval.title} was ${decision}${note ? ` (Note: ${note})` : ''}.`,
        details: deliveryReceipt || null,
      });

      await finalizeExecutionRun(approval.runId, {
        status: 'completed',
      });
    }

    await recordFeedbackInMemory({
      opportunityTitle: opportunity ? `${opportunity.companyName} — ${opportunity.jobRole}` : approval.title,
      decision,
      note: note || `User ${decision} ${approval.actionType}`,
    });

    res.json({ approval, opportunity, deliveryReceipt });
  } catch (err) {
    next(err);
  }
});

export default router;
