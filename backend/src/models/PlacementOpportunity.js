import mongoose from 'mongoose';

const checklistItemSchema = new mongoose.Schema(
  {
    task: { type: String, required: true },
    category: { type: String, default: 'Preparation' },
    completed: { type: Boolean, default: false },
  },
  { _id: true }
);

const placementOpportunitySchema = new mongoose.Schema(
  {
    companyName: { type: String, required: true },
    jobRole: { type: String, required: true },
    requiredSkills: { type: [String], default: [] },
    matchedSkills: { type: [String], default: [] },
    missingSkills: { type: [String], default: [] },
    eligibilityCriteria: { type: String, default: '' },
    cgpaRequirement: { type: Number, default: null },
    graduationYear: { type: Number, default: null },
    applicationDeadline: { type: Date, default: null },
    deadlineText: { type: String, default: '' },
    applicationLink: { type: String, default: '' },
    location: { type: String, default: '' },
    compensation: { type: String, default: '' },
    jobDescription: { type: String, default: '' },
    rawNotificationText: { type: String, required: true },
    sourceType: { type: String, enum: ['pdf', 'text', 'demo'], default: 'text' },
    sourceFileName: { type: String, default: '' },
    eligibilityStatus: {
      type: String,
      enum: ['Eligible', 'Not Eligible', 'Needs Manual Review'],
      required: true,
    },
    eligibilityReasoning: { type: String, required: true },
    missingInformation: { type: [String], default: [] },
    confidenceScore: { type: Number, default: 0.9 },
    trackerStatus: {
      type: String,
      enum: ['Discovered', 'Ready to Apply', 'Applied', 'Interview', 'Ineligible', 'Needs Review', 'Rejected'],
      default: 'Discovered',
    },
    checklist: { type: [checklistItemSchema], default: [] },
    emailDraft: {
      subject: { type: String, default: '' },
      body: { type: String, default: '' },
      recipientHint: { type: String, default: '' },
      approvalStatus: {
        type: String,
        enum: ['not_generated', 'pending_approval', 'approved', 'rejected'],
        default: 'not_generated',
      },
    },
    latestRunId: { type: mongoose.Schema.Types.ObjectId, ref: 'ExecutionRun', default: null },
  },
  { timestamps: true }
);

export const PlacementOpportunity = mongoose.model('PlacementOpportunity', placementOpportunitySchema);
