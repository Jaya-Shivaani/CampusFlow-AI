import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { PlacementOpportunity } from '../models/PlacementOpportunity.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const EXPORTS_DIR = path.resolve(__dirname, '../../exports');
export const TRACKER_CSV_PATH = path.join(EXPORTS_DIR, 'placement-tracker.csv');

function csvEscape(val) {
  const str = val === null || val === undefined ? '' : String(val);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function exportTrackerCsv() {
  await fs.mkdir(EXPORTS_DIR, { recursive: true });
  const opportunities = await PlacementOpportunity.find().sort({ createdAt: -1 }).lean();

  const headers = [
    'ID',
    'Company',
    'Role',
    'Eligibility Status',
    'Tracker Status',
    'CGPA Req',
    'Batch',
    'Deadline',
    'Location',
    'Compensation',
    'Application Link',
    'Updated At',
  ];

  const rows = opportunities.map((opp) => [
    opp._id.toString(),
    opp.companyName,
    opp.jobRole,
    opp.eligibilityStatus,
    opp.trackerStatus,
    opp.cgpaRequirement ?? 'Not Specified',
    opp.graduationYear ?? 'Not Specified',
    opp.deadlineText || (opp.applicationDeadline ? new Date(opp.applicationDeadline).toISOString().split('T')[0] : 'Not Specified'),
    opp.location,
    opp.compensation,
    opp.applicationLink,
    opp.updatedAt ? new Date(opp.updatedAt).toISOString() : '',
  ]);

  const csvContent = [
    headers.map(csvEscape).join(','),
    ...rows.map((r) => r.map(csvEscape).join(',')),
  ].join('\n');

  await fs.writeFile(TRACKER_CSV_PATH, csvContent, 'utf-8');
  return {
    csvPath: TRACKER_CSV_PATH,
    totalRecords: opportunities.length,
  };
}

export async function applicationTrackerTool({ opportunityData, existingOpportunityId = null }) {
  let opportunity;
  if (existingOpportunityId) {
    opportunity = await PlacementOpportunity.findByIdAndUpdate(
      existingOpportunityId,
      opportunityData,
      { new: true }
    );
  } else {
    opportunity = await PlacementOpportunity.create(opportunityData);
  }

  const csvResult = await exportTrackerCsv();
  return {
    opportunity,
    csvPath: csvResult.csvPath,
    totalTrackedRecords: csvResult.totalRecords,
  };
}
