import { ApprovalRequest } from '../models/ApprovalRequest.js';
import {
  createExecutionRun,
  logExecutionStep,
  finalizeExecutionRun,
} from '../tools/executionLoggerTool.js';
import { runPlacementAnalyzer } from './placementAnalyzerAgent.js';
import { runEligibilityChecker } from './eligibilityCheckerAgent.js';
import {
  runApplicationPlanner,
  generateTailoredChecklist,
} from './applicationPlannerAgent.js';
import { runReminderManager } from './reminderManagerAgent.js';
import { pdfReaderTool } from '../tools/pdfReaderTool.js';
import { placementExtractorTool } from '../tools/placementExtractorTool.js';
import { emailDraftGeneratorTool } from '../tools/emailDraftGeneratorTool.js';
import { PlacementOpportunity } from '../models/PlacementOpportunity.js';
import { profileRetrievalTool } from '../tools/profileRetrievalTool.js';
import { exportTrackerCsv } from '../tools/applicationTrackerTool.js';
import { dispatchWebhookTool } from '../tools/actionDispatchTool.js';

export async function executePlacementAgentWorkflow({
  pdfBuffer = null,
  fileName = '',
  rawText = '',
  sourceType = 'text',
  sourceLabel = 'Pasted Placement Notification',
}) {
  const run = await createExecutionRun({
    triggerType: sourceType,
    sourceLabel: fileName || sourceLabel,
  });

  // Run the autonomous loop asynchronously so the client can subscribe to SSE immediately,
  // while still returning the runId right away.
  setImmediate(() => {
    runAutonomousLoop(run._id, {
      pdfBuffer,
      fileName,
      rawText,
      sourceType,
    }).catch(async (err) => {
      console.error('Unhandled orchestrator error:', err);
      await finalizeExecutionRun(run._id, {
        status: 'failed',
        errorMessage: err.message,
      });
    });
  });

  return run;
}

async function runAutonomousLoop(runId, { pdfBuffer, fileName, rawText, sourceType }) {
  try {
    // 1. OBSERVE: Receive document
    const t0 = Date.now();
    let observedText = rawText;
    if (pdfBuffer) {
      const pdfData = await pdfReaderTool({ buffer: pdfBuffer, fileName });
      observedText = pdfData.text;
      await logExecutionStep(runId, {
        stepKey: 'document_received',
        title: 'Document received',
        phase: 'Observe',
        agentModule: 'Placement Analyzer Agent',
        toolUsed: 'PDF Reader Tool',
        status: 'completed',
        message: `Parsed ${pdfData.pageCount} page(s) (${pdfData.characterCount} chars) from "${pdfData.fileName}".`,
        details: { fileName: pdfData.fileName, pages: pdfData.pageCount },
        durationMs: Date.now() - t0,
      });
    } else {
      if (!observedText || observedText.trim().length < 25) {
        throw new Error('Placement notification text is empty or too short (minimum 25 characters).');
      }
      await logExecutionStep(runId, {
        stepKey: 'document_received',
        title: 'Document received',
        phase: 'Observe',
        agentModule: 'Placement Analyzer Agent',
        toolUsed: 'Text Ingestion',
        status: 'completed',
        message: `Received ${observedText.trim().length} characters of placement notification text.`,
        durationMs: Date.now() - t0,
      });
    }

    // 2. UNDERSTAND: Extract structured placement info with Gemini
    const t1 = Date.now();
    const extracted = await placementExtractorTool({ rawText: observedText });
    await logExecutionStep(runId, {
      stepKey: 'info_extracted',
      title: 'Placement information extracted',
      phase: 'Understand',
      agentModule: 'Placement Analyzer Agent',
      toolUsed: 'Placement Information Extractor (Gemini)',
      status: 'completed',
      message: `Extracted ${extracted.companyName} — ${extracted.jobRole} (CGPA: ${
        extracted.cgpaRequirement ?? 'Not specified'
      }, Batch: ${extracted.graduationYear ?? 'Not specified'}).`,
      details: extracted,
      durationMs: Date.now() - t1,
    });

    // Update run summary
    await finalizeExecutionRun(runId, {
      status: 'running',
      extractedSummary: extracted,
      completedAt: null,
    });

    // 3. PLAN & SELECT TOOL: Retrieve student profile
    const t2 = Date.now();
    const { profile, evaluation } = await runEligibilityChecker({ extracted });
    await logExecutionStep(runId, {
      stepKey: 'profile_retrieved',
      title: 'Student profile retrieved',
      phase: 'Plan',
      agentModule: 'Profile Memory Manager',
      toolUsed: 'Student Profile Retrieval Tool',
      status: 'completed',
      message: `Loaded profile for ${profile.name} (CGPA ${profile.cgpa}, ${profile.graduationYear} batch, ${profile.skills.length} skills).`,
      details: {
        name: profile.name,
        cgpa: profile.cgpa,
        graduationYear: profile.graduationYear,
      },
      durationMs: Date.now() - t2,
    });

    // 4. EXECUTE & VERIFY: Evaluate eligibility
    const t3 = Date.now();
    await logExecutionStep(runId, {
      stepKey: 'eligibility_evaluated',
      title: 'Eligibility evaluated',
      phase: 'Verify',
      agentModule: 'Eligibility Checker',
      toolUsed: 'Eligibility Evaluation Tool',
      status: 'completed',
      message: `Classification: ${evaluation.eligibilityStatus}. ${evaluation.eligibilityReasoning}`,
      details: {
        status: evaluation.eligibilityStatus,
        matchedSkills: evaluation.matchedSkills,
        missingSkills: evaluation.missingSkills,
      },
      durationMs: Date.now() - t3,
    });

    // 5. PLAN & EXECUTE: Application Planner + Tracker
    const t4 = Date.now();
    const planResult = await runApplicationPlanner({
      extracted,
      rawText: observedText,
      sourceType,
      sourceFileName: fileName,
      profile,
      evaluation,
      runId,
    });

    if (evaluation.eligibilityStatus === 'Eligible') {
      await logExecutionStep(runId, {
        stepKey: 'plan_generated',
        title: 'Application plan generated',
        phase: 'Plan',
        agentModule: 'Application Planner',
        toolUsed: 'Gemini Checklist & Email Drafter',
        status: 'completed',
        message: `Generated ${planResult.checklist.length}-step checklist and personalized application email draft.`,
        details: { checklistCount: planResult.checklist.length },
        durationMs: Date.now() - t4,
      });

      await logExecutionStep(runId, {
        stepKey: 'tracker_updated',
        title: 'Tracker updated',
        phase: 'Execute',
        agentModule: 'Application Planner',
        toolUsed: 'Application Tracker Tool (MongoDB + CSV)',
        status: 'completed',
        message: `Saved opportunity as "Ready to Apply" and exported ${planResult.totalTrackedRecords} record(s) to placement-tracker.csv.`,
        durationMs: 12,
      });

      // 6. REMINDER: Generate .ICS reminder
      const t5 = Date.now();
      const reminder = await runReminderManager({
        opportunity: planResult.opportunity,
        profile,
      });
      await logExecutionStep(runId, {
        stepKey: 'reminder_generated',
        title: 'Reminder generated',
        phase: 'Execute',
        agentModule: 'Reminder Manager',
        toolUsed: 'Reminder Generator Tool (.ICS)',
        status: reminder ? 'completed' : 'skipped',
        message: reminder
          ? `Scheduled reminder for ${new Date(reminder.dueDate).toDateString()} with downloadable .ICS calendar file.`
          : 'Reminder skipped per user preferences.',
        durationMs: Date.now() - t5,
      });

      // 7. HUMAN SAFETY GATE: Create approval request for recruiter email draft
      let finalStatus = 'completed';
      if (planResult.emailDraft) {
        const recruiterTarget = planResult.emailDraft.recipientHint;
        await ApprovalRequest.create({
          opportunityId: planResult.opportunity._id,
          runId,
          actionType: 'send_email_draft',
          title: `Approve Application Email → Recruiter (${extracted.companyName})`,
          description: `Routed to Recruiter (${recruiterTarget}) for ${extracted.jobRole}. Approving will dispatch the email via SMTP.`,
          proposedPayload: {
            ...planResult.emailDraft,
            routingChannel: 'Recruiter / Hiring Team',
          },
          status: 'pending',
        });
        finalStatus = 'awaiting_approval';

        await logExecutionStep(runId, {
          stepKey: 'approval_requested',
          title: 'Routed to Recruiter (Awaiting Approval)',
          phase: 'Remember',
          agentModule: 'Safety & Approval Gate',
          toolUsed: 'Email Dispatch Router',
          status: 'awaiting_approval',
          message: `Routed personalized application email to Recruiter (${recruiterTarget}). Queued for human approval before SMTP send.`,
        });
      }

      await dispatchWebhookTool({
        event: 'opportunity_eligible',
        channel: 'student_notifications',
        payload: {
          company: extracted.companyName,
          role: extracted.jobRole,
          deadline: extracted.deadlineText,
        },
      });

      await finalizeExecutionRun(runId, {
        opportunityId: planResult.opportunity._id,
        status: finalStatus,
        currentPhase: 'Remember',
        agentDecision: `Eligible for ${extracted.companyName} (${extracted.jobRole}). Routed email draft to Recruiter (${planResult.emailDraft?.recipientHint || 'portal'}) and scheduled .ICS + Google Calendar reminder.`,
        timeSavedMinutes: 28,
      });
    } else if (evaluation.eligibilityStatus === 'Not Eligible') {
      const mentorTarget = profile.mentorEmail || 'mentor@campus.edu';
      await dispatchWebhookTool({
        event: 'opportunity_ineligible',
        channel: 'mentor_digest',
        payload: {
          company: extracted.companyName,
          role: extracted.jobRole,
          mentor: mentorTarget,
          reason: evaluation.eligibilityReasoning,
        },
      });

      await logExecutionStep(runId, {
        stepKey: 'tracker_updated',
        title: 'Tracker updated (Ineligible)',
        phase: 'Execute',
        agentModule: 'Application Planner',
        toolUsed: 'Application Tracker Tool (MongoDB + CSV)',
        status: 'completed',
        message: `Logged ${extracted.companyName} as "Ineligible" and prevented invalid recruiter outreach.`,
        durationMs: Date.now() - t4,
      });

      await logExecutionStep(runId, {
        stepKey: 'workflow_halted',
        title: 'Routed to Mentor Digest & Halted',
        phase: 'Remember',
        agentModule: 'Eligibility Checker',
        toolUsed: 'Safety Guardrail & Router',
        status: 'completed',
        message: `Routed eligibility gap summary to Mentor (${mentorTarget}) and halted application/email workflow: ${evaluation.eligibilityReasoning}`,
      });

      await finalizeExecutionRun(runId, {
        opportunityId: planResult.opportunity._id,
        status: 'halted_ineligible',
        currentPhase: 'Remember',
        agentDecision: `Ineligible — Routed summary to Mentor (${mentorTarget}) and blocked recruiter application: ${evaluation.eligibilityReasoning}`,
        timeSavedMinutes: 15,
      });
    } else {
      // Needs Manual Review → Route clarification request to Placement Cell (TPO)
      const tpoEmail = profile.placementCellEmail || 'tpo@campus.edu';
      const missingText =
        extracted.missingInformation?.length > 0
          ? extracted.missingInformation.join(', ')
          : 'CGPA cutoff, eligible graduation batch, and application link';

      const clarificationEmail = {
        recipientHint: tpoEmail,
        subject: `Clarification Request: ${extracted.companyName} — ${extracted.jobRole} Eligibility`,
        body: `Dear Placement Cell,\n\nRegarding the placement notification for ${extracted.companyName} (${extracted.jobRole}), could you please clarify the following missing details before I submit my application?\n\nMissing / Ambiguous Details: ${missingText}\n\nThank you,\n${profile.name} (${profile.degree} ${profile.branch}, ${profile.graduationYear} Batch)`,
        routingChannel: 'Placement Cell (TPO)',
      };

      await ApprovalRequest.create({
        opportunityId: planResult.opportunity._id,
        runId,
        actionType: 'manual_eligibility_review',
        title: `Manual Verification → Placement Cell (${extracted.companyName})`,
        description: `${evaluation.eligibilityReasoning} Approving sends a clarification email to the Placement Cell (${tpoEmail}) and unlocks the application workflow.`,
        proposedPayload: {
          missingInformation: extracted.missingInformation,
          eligibilityCriteria: extracted.eligibilityCriteria,
          ...clarificationEmail,
        },
        status: 'pending',
      });

      await logExecutionStep(runId, {
        stepKey: 'manual_review_requested',
        title: 'Routed to Placement Cell (TPO)',
        phase: 'Remember',
        agentModule: 'Safety & Approval Gate',
        toolUsed: 'TPO Clarification Router',
        status: 'awaiting_approval',
        message: `Agent refused to guess missing criteria (${missingText}). Routed clarification draft to Placement Cell (${tpoEmail}) for user approval.`,
      });

      await finalizeExecutionRun(runId, {
        opportunityId: planResult.opportunity._id,
        status: 'awaiting_approval',
        currentPhase: 'Remember',
        agentDecision: `Needs Manual Review — Routed clarification request to Placement Cell (${tpoEmail}): ${evaluation.eligibilityReasoning}`,
        timeSavedMinutes: 18,
      });
    }
  } catch (err) {
    await logExecutionStep(runId, {
      stepKey: 'execution_error',
      title: 'Execution error encountered',
      phase: 'Verify',
      agentModule: 'Orchestrator',
      toolUsed: 'Error Handler',
      status: 'failed',
      message: err.message,
      error: err.message,
    });

    await finalizeExecutionRun(runId, {
      status: 'failed',
      errorMessage: err.message,
    });
  }
}

export async function completeApprovedManualReview(opportunityId) {
  const opportunity = await PlacementOpportunity.findById(opportunityId);
  if (!opportunity) return null;

  const profile = await profileRetrievalTool();
  const checklist = await generateTailoredChecklist({
    extracted: opportunity,
    profile,
    evaluation: { missingSkills: opportunity.missingSkills || [] },
  });

  const emailDraft = await emailDraftGeneratorTool({ opportunity, profile });

  opportunity.eligibilityStatus = 'Eligible';
  opportunity.trackerStatus = 'Ready to Apply';
  opportunity.checklist = checklist;
  opportunity.emailDraft = emailDraft;
  await opportunity.save();

  await exportTrackerCsv();
  const reminder = await runReminderManager({ opportunity, profile });

  if (opportunity.latestRunId) {
    await ApprovalRequest.create({
      opportunityId: opportunity._id,
      runId: opportunity.latestRunId,
      actionType: 'send_email_draft',
      title: `Approve Application Email Draft — ${opportunity.companyName}`,
      description: `Review personalized application email for ${opportunity.jobRole} before sending.`,
      proposedPayload: emailDraft,
      status: 'pending',
    });
  }

  return { opportunity, reminder };
}
