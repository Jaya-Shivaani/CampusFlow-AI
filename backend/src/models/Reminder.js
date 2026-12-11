import mongoose from 'mongoose';

const reminderSchema = new mongoose.Schema(
  {
    opportunityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PlacementOpportunity',
      required: true,
    },
    companyName: { type: String, required: true },
    jobRole: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    dueDate: { type: Date, required: true },
    remindAt: { type: Date, required: true },
    priority: { type: String, enum: ['High', 'Medium', 'Low'], default: 'High' },
    status: { type: String, enum: ['Active', 'Completed', 'Dismissed'], default: 'Active' },
    icsContent: { type: String, default: '' },
    googleCalendarUrl: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Reminder = mongoose.model('Reminder', reminderSchema);
