import { Reminder } from '../models/Reminder.js';

function formatICSDate(date) {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function escapeICS(text) {
  return String(text || '')
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

export function buildICSContent({ uid, title, description, dueDate, location }) {
  const start = new Date(dueDate.getTime() - 60 * 60 * 1000);
  const end = dueDate;
  const now = new Date();

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CampusFlow AI//Placement Agent//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}@campusflow.ai`,
    `DTSTAMP:${formatICSDate(now)}`,
    `DTSTART:${formatICSDate(start)}`,
    `DTEND:${formatICSDate(end)}`,
    `SUMMARY:${escapeICS(title)}`,
    `DESCRIPTION:${escapeICS(description)}`,
    `LOCATION:${escapeICS(location || 'Online Placement Portal')}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT24H',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeICS('Reminder: ' + title)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export async function reminderGeneratorTool({ opportunity }) {
  let dueDate;
  if (opportunity.applicationDeadline) {
    dueDate = new Date(opportunity.applicationDeadline);
  } else {
    // Fallback: 5 days from now if no explicit date was parsed
    dueDate = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);
  }

  if (Number.isNaN(dueDate.getTime())) {
    dueDate = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);
  }

  const remindAt = new Date(dueDate.getTime() - 24 * 60 * 60 * 1000);
  const title = `Apply: ${opportunity.companyName} — ${opportunity.jobRole}`;
  const description = `Placement deadline for ${opportunity.companyName} (${opportunity.jobRole}). Portal: ${
    opportunity.applicationLink || 'Check Placement Cell'
  }`;

  const uid = `cf-${opportunity._id}-${Date.now()}`;
  const icsContent = buildICSContent({
    uid,
    title,
    description,
    dueDate,
    location: opportunity.applicationLink || opportunity.location,
  });

  const start = new Date(dueDate.getTime() - 60 * 60 * 1000);
  const gcalDates = `${formatICSDate(start)}/${formatICSDate(dueDate)}`;
  const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
    title
  )}&dates=${encodeURIComponent(gcalDates)}&details=${encodeURIComponent(
    description
  )}&location=${encodeURIComponent(opportunity.applicationLink || opportunity.location || '')}`;

  const reminder = await Reminder.create({
    opportunityId: opportunity._id,
    companyName: opportunity.companyName,
    jobRole: opportunity.jobRole,
    title,
    description,
    dueDate,
    remindAt,
    priority: 'High',
    status: 'Active',
    icsContent,
    googleCalendarUrl,
  });

  return reminder;
}
