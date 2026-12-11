import { ExecutionRun } from '../models/ExecutionRun.js';

// In-memory SSE subscriber registry keyed by runId
const subscribers = new Map();

export function subscribeToRun(runId, res) {
  const key = String(runId);
  if (!subscribers.has(key)) {
    subscribers.set(key, new Set());
  }
  subscribers.get(key).add(res);

  return () => {
    const set = subscribers.get(key);
    if (set) {
      set.delete(res);
      if (set.size === 0) {
        subscribers.delete(key);
      }
    }
  };
}

function broadcastRunUpdate(run) {
  const key = String(run._id);
  const set = subscribers.get(key);
  if (!set || set.size === 0) return;

  const payload = `data: ${JSON.stringify(run)}\n\n`;
  for (const res of set) {
    try {
      res.write(payload);
    } catch {
      // Ignore closed streams
    }
  }
}

export async function createExecutionRun({ triggerType, sourceLabel }) {
  const run = await ExecutionRun.create({
    triggerType,
    sourceLabel,
    status: 'running',
    currentPhase: 'Observe',
    currentTool: 'Ingestion',
    startedAt: new Date(),
  });
  return run;
}

export async function logExecutionStep(
  runId,
  { stepKey, title, phase, agentModule, toolUsed, status = 'completed', message = '', details = null, error = null, durationMs = 0 }
) {
  const step = {
    stepKey,
    title,
    phase,
    agentModule,
    toolUsed,
    status,
    message,
    details,
    error,
    durationMs,
    timestamp: new Date(),
  };

  const run = await ExecutionRun.findByIdAndUpdate(
    runId,
    {
      $push: { steps: step },
      $set: {
        currentPhase: phase,
        currentTool: toolUsed,
      },
    },
    { new: true }
  );

  if (run) broadcastRunUpdate(run);
  return run;
}

export async function finalizeExecutionRun(runId, updates) {
  const run = await ExecutionRun.findByIdAndUpdate(
    runId,
    {
      $set: {
        ...updates,
        completedAt: new Date(),
      },
    },
    { new: true }
  );
  if (run) broadcastRunUpdate(run);
  return run;
}
