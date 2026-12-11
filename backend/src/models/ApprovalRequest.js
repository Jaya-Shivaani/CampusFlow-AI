import mongoose from 'mongoose';

const approvalRequestSchema = new mongoose.Schema(
  {
    opportunityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PlacementOpportunity',
      required: true,
    },
    runId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ExecutionRun',
      required: true,
    },
    actionType: {
      type: String,
      enum: ['send_email_draft', 'manual_eligibility_review', 'submit_application'],
      required: true,
    },
    title: { type: String, required: true },
    description: { type: String, required: true },
    proposedPayload: { type: mongoose.Schema.Types.Mixed, default: {} },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    decisionNote: { type: String, default: '' },
    decidedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const ApprovalRequest = mongoose.model('ApprovalRequest', approvalRequestSchema);
