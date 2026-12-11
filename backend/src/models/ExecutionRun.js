import mongoose from 'mongoose';

const executionStepSchema = new mongoose.Schema(
  {
    stepKey: { type: String, required: true },
    title: { type: String, required: true },
    phase: {
      type: String,
      enum: ['Observe', 'Understand', 'Plan', 'Select Tool', 'Execute', 'Verify', 'Remember'],
      required: true,
    },
    agentModule: { type: String, required: true },
    toolUsed: { type: String, default: 'Orchestrator' },
    status: {
      type: String,
      enum: ['pending', 'running', 'completed', 'skipped', 'awaiting_approval', 'failed'],
      default: 'completed',
    },
    message: { type: String, default: '' },
    details: { type: mongoose.Schema.Types.Mixed, default: null },
    error: { type: String, default: null },
    durationMs: { type: Number, default: 0 },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: true }
);

const executionRunSchema = new mongoose.Schema(
  {
    opportunityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PlacementOpportunity',
      default: null,
    },
    triggerType: { type: String, enum: ['pdf', 'text', 'demo'], default: 'text' },
    sourceLabel: { type: String, default: 'Placement Notification' },
    status: {
      type: String,
      enum: ['running', 'completed', 'awaiting_approval', 'halted_ineligible', 'failed'],
      default: 'running',
    },
    currentPhase: { type: String, default: 'Observe' },
    currentTool: { type: String, default: '' },
    extractedSummary: { type: mongoose.Schema.Types.Mixed, default: null },
    agentDecision: { type: String, default: '' },
    steps: { type: [executionStepSchema], default: [] },
    timeSavedMinutes: { type: Number, default: 25 },
    errorMessage: { type: String, default: null },
    startedAt: { type: Date, default: Date.now },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const ExecutionRun = mongoose.model('ExecutionRun', executionRunSchema);
