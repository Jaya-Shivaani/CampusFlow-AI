import mongoose from 'mongoose';

const feedbackSchema = new mongoose.Schema(
  {
    opportunityTitle: String,
    decision: { type: String, enum: ['approved', 'rejected', 'preference_update'] },
    note: String,
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const studentProfileSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, default: 'Shivaani' },
    email: { type: String, required: true, default: 'shivaani@campus.edu' },
    placementCellEmail: { type: String, default: 'tpo@campus.edu' },
    mentorEmail: { type: String, default: 'mentor@campus.edu' },
    college: { type: String, default: 'National Institute of Technology' },
    degree: { type: String, default: 'B.Tech' },
    branch: { type: String, default: 'Computer Science and Engineering' },
    graduationYear: { type: Number, required: true, default: 2026 },
    cgpa: { type: Number, required: true, min: 0, max: 10, default: 8.2 },
    activeBacklogs: { type: Number, default: 0 },
    skills: {
      type: [String],
      default: ['JavaScript', 'React', 'Node.js', 'Express', 'MongoDB', 'Python', 'Git', 'REST APIs'],
    },
    careerInterests: {
      type: [String],
      default: ['Full Stack Development', 'Backend Engineering', 'AI Engineering'],
    },
    preferredLocations: {
      type: [String],
      default: ['Bengaluru', 'Hyderabad', 'Remote'],
    },
    minPackageLPA: { type: Number, default: 6 },
    preferences: {
      autoGenerateReminders: { type: Boolean, default: true },
      autoDraftEmails: { type: Boolean, default: true },
      requireApprovalForExternalActions: { type: Boolean, default: true },
    },
    resumeSummary: {
      type: String,
      default:
        'Final-year CSE student with 2 internships in MERN stack development, built production REST APIs, and led a 4-member hackathon team.',
    },
    feedbackHistory: { type: [feedbackSchema], default: [] },
  },
  { timestamps: true }
);

export const StudentProfile = mongoose.model('StudentProfile', studentProfileSchema);
