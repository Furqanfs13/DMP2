import React, { useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { MOCK_JOBS, MOCK_HEATMAP, Job, JobStatus } from '../data';
import {
  ArrowLeft, CheckCircle2, RefreshCw, XCircle, Clock,
  AlertCircle, Calendar, User, Zap, ChevronDown, ChevronUp, Play, X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../utils';

// ── Types ──────────────────────────────────────────────────────────────────

interface HistoryRun {
  runNumber: number;
  runId: string;
  status: JobStatus;
  startedAt: string;
  finishedAt: string;
  duration: string;
  trigger: 'Scheduled' | 'Manual';
  executedBy?: string;   // only set when trigger === 'Manual'
  observations?: string;
}

// ── Helpers ────────────────────────────────────────────────────────────────

function generateExecutionHistory(job: Job): HistoryRun[] {
  const statusSequence: JobStatus[] = [
    'Completed', 'Completed', 'Failed', 'Completed', 'Completed',
    'Completed', 'Failed', 'Completed', 'Completed', 'Completed',
    'Completed', 'Completed',
  ];

  // Observations keyed by sequence index (not run number)
  const observationsBySeqIdx: Record<number, string> = {
    2: 'Timeout exceeded during data load phase. Retried automatically.',
    6: 'Schema mismatch detected. Manual intervention required.',
  };

  const runs: HistoryRun[] = [];
  const baseTime = new Date(job.timestamp.replace(' UTC', 'Z'));
  const totalRuns = 13;

  for (let i = 0; i < totalRuns; i++) {
    const runDate = new Date(baseTime);
    runDate.setDate(runDate.getDate() - i);
    const isCurrentRun = i === 0;
    const seqIdx = i % statusSequence.length;
    const status: JobStatus = isCurrentRun ? job.status : statusSequence[seqIdx];
    const durationMinutes = 28 + Math.floor((i * 7 + 13) % 35);
    const durationSeconds = (i * 11 + 17) % 60;
    const isInProgress = status === 'Running' || status === 'Pending';
    const finishDate = new Date(runDate.getTime() + durationMinutes * 60000 + durationSeconds * 1000);
    const runNumber = totalRuns - i;

    // Only attach observations when status is Failed
    const obs = status === 'Failed' ? (observationsBySeqIdx[seqIdx] ?? 'An unexpected error occurred during execution.') : undefined;

    const isManual  = i % 4 === 2;
    const manualUsers = ['alice.chen', 'dev-ops-bot', 'raj.patel', 'priya.k', 'system-admin'];

    runs.push({
      runNumber,
      runId: `RUN-${String(runNumber).padStart(3, '0')}`,
      status,
      startedAt: runDate.toISOString().replace('T', ' ').substring(0, 19) + ' UTC',
      finishedAt: isInProgress ? '—' : finishDate.toISOString().replace('T', ' ').substring(0, 19) + ' UTC',
      duration: isInProgress ? 'In Progress' : `${durationMinutes}m ${durationSeconds}s`,
      trigger: isManual ? 'Manual' : 'Scheduled',
      executedBy: isManual ? manualUsers[Math.floor(i / 4) % manualUsers.length] : undefined,
      observations: obs,
    });
  }
  return runs;
}

// ── Sub-components ─────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: JobStatus }) {
  const config: Record<JobStatus, { cls: string; icon: React.ReactNode }> = {
    Completed: {
      cls: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20',
      icon: <CheckCircle2 className="w-3.5 h-3.5" />,
    },
    Running: {
      cls: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20',
      icon: <RefreshCw className="w-3.5 h-3.5 animate-spin" />,
    },
    Failed: {
      cls: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20',
      icon: <XCircle className="w-3.5 h-3.5" />,
    },
    Pending: {
      cls: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
      icon: <Clock className="w-3.5 h-3.5" />,
    },
  };
  const { cls, icon } = config[status];
  return (
    <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border tracking-wide', cls)}>
      {icon}{status}
    </span>
  );
}

function ExpandedRunDetails({ run }: { run: HistoryRun }) {
  return (
    <motion.tr
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
    >
      <td colSpan={7} className="px-0 py-0">
        <div className="mx-6 mb-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700/60">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Started At</p>
              <p className="text-sm font-mono text-slate-700 dark:text-slate-300">{run.startedAt}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Finished At</p>
              <p className="text-sm font-mono text-slate-700 dark:text-slate-300">{run.finishedAt}</p>
            </div>
            {/* Only render observations block if there actually are observations */}
            {run.observations && (
              <div className="sm:col-span-2">
                <div className="flex gap-3 p-3 bg-rose-50 dark:bg-rose-500/10 rounded-lg border border-rose-100 dark:border-rose-500/20">
                  <AlertCircle className="w-4 h-4 text-rose-500 dark:text-rose-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-rose-800 dark:text-rose-300 mb-0.5">Observations</p>
                    <p className="text-xs text-rose-700 dark:text-rose-400">{run.observations}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </td>
    </motion.tr>
  );
}

// ── New Run Modal — simplified, no pipeline selector ──────────────────────

function NewRunModal({ jobName, onClose }: { jobName: string; onClose: () => void }) {
  const [submitted, setSubmitted] = useState(false);

  const handleConfirm = () => {
    setSubmitted(true);
    setTimeout(() => onClose(), 1400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="relative w-full max-w-sm rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0f141e] p-6"
      >
        <AnimatePresence mode="wait">
          {submitted ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center gap-3 py-4 text-center"
            >
              <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-500/20 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Run queued successfully</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                <span className="font-medium text-slate-700 dark:text-slate-300">{jobName}</span> will start shortly.
              </p>
            </motion.div>
          ) : (
            <motion.div key="confirm" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="mb-5">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">Trigger New Run</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  This will immediately trigger a manual run for:
                </p>
              </div>

              <div className="flex items-center gap-3 px-4 py-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 mb-6">
                <Play className="w-4 h-4 text-blue-500 flex-shrink-0" />
                <span className="text-sm font-medium text-slate-900 dark:text-slate-100">{jobName}</span>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirm}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-sm shadow-blue-500/20"
                >
                  <Play className="w-3.5 h-3.5" />
                  Start Run
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-md opacity-70 transition-opacity hover:opacity-100 hover:bg-slate-100 dark:hover:bg-slate-800 p-1 text-slate-500 dark:text-slate-400"
        >
          <X className="h-4 w-4" /><span className="sr-only">Close</span>
        </button>
      </motion.div>
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────

export default function PipelineDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [dateFilter, setDateFilter] = useState('Last 90 Days');
  const [expandedRun, setExpandedRun] = useState<string | null>(null);
  const [isNewRunOpen, setIsNewRunOpen] = useState(false);

  const job = useMemo(() => MOCK_JOBS.find(j => j.id === id), [id]);

  if (!job) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-center">
        <p className="text-slate-500">Pipeline not found.</p>
        <button onClick={() => navigate('/')} className="mt-4 text-blue-500 hover:underline">Go back</button>
      </div>
    );
  }

  const executionHistory = useMemo(() => generateExecutionHistory(job), [job]);
  const completedRuns = executionHistory.filter(r => r.status === 'Completed').length;
  const failedRuns    = executionHistory.filter(r => r.status === 'Failed').length;
  const successRate   = Math.round((completedRuns / executionHistory.length) * 100);

  const finishTime = job.status === 'Completed' || job.status === 'Failed'
    ? new Date(new Date(job.timestamp.replace(' UTC', '')).getTime() + 45 * 60000)
        .toISOString().replace('T', ' ').substring(0, 19) + ' UTC'
    : 'N/A';

  // The most recent run — used for the header observations block
  const latestRun = executionHistory[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <button
        onClick={() => navigate('/')}
        className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Pipelines
      </button>

      {/* Pipeline Header Card */}
      <div className="bg-white dark:bg-[#151b28] border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row justify-between items-start gap-4 border-b border-slate-200 dark:border-slate-800 pb-6 mb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white mb-2">{job.name}</h1>
            <div className="flex items-center gap-4 text-sm text-slate-500 dark:text-slate-400 font-mono">
              <span>{job.id}</span>
            </div>
          </div>
          <div className={cn(
            'px-4 py-1.5 rounded-full text-xs tracking-wide uppercase font-bold border flex items-center gap-2',
            job.status === 'Completed' ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20' :
            job.status === 'Running'   ? 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20' :
            job.status === 'Failed'    ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20' :
            'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-500/10 dark:text-slate-400 dark:border-slate-500/20'
          )}>
            {job.status === 'Running' && <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />}
            {job.status}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">Latest Run Timing</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-lg border border-slate-100 dark:border-slate-800">
                <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Started At</span>
                <span className="text-sm font-medium text-slate-900 dark:text-slate-100">{job.timestamp}</span>
              </div>
              <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-lg border border-slate-100 dark:border-slate-800">
                <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Finished At</span>
                <span className="text-sm font-medium text-slate-900 dark:text-slate-100">{finishTime}</span>
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">Run Summary</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-lg border border-slate-100 dark:border-slate-800 text-center">
                <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Total</span>
                <span className="text-xl font-bold text-slate-900 dark:text-white">{executionHistory.length}</span>
              </div>
              <div className="bg-emerald-50 dark:bg-emerald-500/10 p-4 rounded-lg border border-emerald-100 dark:border-emerald-500/20 text-center">
                <span className="block text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-1">Success</span>
                <span className="text-xl font-bold text-emerald-700 dark:text-emerald-400">{successRate}%</span>
              </div>
              <div className="bg-rose-50 dark:bg-rose-500/10 p-4 rounded-lg border border-rose-100 dark:border-rose-500/20 text-center">
                <span className="block text-xs font-semibold text-rose-500 dark:text-rose-400 uppercase tracking-wider mb-1">Failed</span>
                <span className="text-xl font-bold text-rose-600 dark:text-rose-400">{failedRuns}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Only render observations block when the latest run actually has observations */}
        {latestRun?.observations && (
          <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800">
            <div className="bg-rose-50 dark:bg-rose-500/10 p-4 rounded-lg border border-rose-100 dark:border-rose-500/20 flex gap-3">
              <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 flex-shrink-0" />
              <div>
                <span className="text-sm font-semibold text-rose-900 dark:text-rose-300 block">
                  Latest Run Observations
                </span>
                <span className="text-sm text-rose-700 dark:text-rose-400 mt-1 block">
                  {latestRun.observations}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Execution History */}
      <div className="bg-white dark:bg-[#151b28] border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Execution History</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">All runs in descending order. Click a row to expand details.</p>
          </div>
          <button
            onClick={() => setIsNewRunOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors shadow-sm shadow-blue-500/20 flex-shrink-0"
          >
            <Play className="w-3.5 h-3.5" />
            New Run
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/50 uppercase border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-6 py-3 font-semibold tracking-wider">Run</th>
                <th className="px-6 py-3 font-semibold tracking-wider">Status</th>
                <th className="px-6 py-3 font-semibold tracking-wider whitespace-nowrap">Started At</th>
                <th className="px-6 py-3 font-semibold tracking-wider">Duration</th>
                <th className="px-6 py-3 font-semibold tracking-wider">Mode</th>
                <th className="px-6 py-3 font-semibold tracking-wider">Executed By</th>
                <th className="px-6 py-3 font-semibold tracking-wider w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {executionHistory.map((run, idx) => {
                const isExpanded = expandedRun === run.runId;
                const isLatest = idx === 0;
                return (
                  <React.Fragment key={run.runId}>
                    <tr
                      className={cn(
                        'cursor-pointer transition-colors',
                        isExpanded ? 'bg-slate-50 dark:bg-slate-900/60' : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40'
                      )}
                      onClick={() => setExpandedRun(isExpanded ? null : run.runId)}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">#{run.runNumber}</span>
                          {isLatest && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-500/30 uppercase tracking-wide">
                              Latest
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4"><StatusBadge status={run.status} /></td>
                      <td className="px-6 py-4 font-mono text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">{run.startedAt}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span className={cn('text-xs font-medium', run.duration === 'In Progress' ? 'text-blue-500 dark:text-blue-400' : 'text-slate-600 dark:text-slate-400')}>
                            {run.duration}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5">
                          {run.trigger === 'Scheduled'
                            ? <Zap className="w-3.5 h-3.5 text-slate-400" />
                            : <User className="w-3.5 h-3.5 text-blue-400" />}
                          <span className={cn(
                            'text-xs font-medium',
                            run.trigger === 'Manual' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-600 dark:text-slate-400'
                          )}>
                            {run.trigger}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {run.executedBy ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-md">
                            <User className="w-3 h-3 text-slate-400" />
                            {run.executedBy}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-300 dark:text-slate-600">—</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-slate-400">
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </td>
                    </tr>
                    {isExpanded && <ExpandedRunDetails run={run} />}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Execution Map */}
      <div className="bg-white dark:bg-[#151b28] border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Execution Map</h2>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400" />
            <select
              value={dateFilter}
              onChange={e => setDateFilter(e.target.value)}
              className="h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-slate-300 shadow-sm cursor-pointer"
            >
              <option>Last 30 Days</option>
              <option>Last 90 Days</option>
              <option>This Year</option>
            </select>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 text-xs text-slate-500 dark:text-slate-400 mb-4">
          <span>Less</span>
          <div className="flex gap-1">
            <div className="w-3 h-3 rounded-sm bg-slate-100 dark:bg-slate-800" />
            <div className="w-3 h-3 rounded-sm bg-emerald-200 dark:bg-emerald-900" />
            <div className="w-3 h-3 rounded-sm bg-emerald-400 dark:bg-emerald-600" />
            <div className="w-3 h-3 rounded-sm bg-emerald-500 dark:bg-emerald-500" />
            <div className="w-3 h-3 rounded-sm bg-emerald-600 dark:bg-emerald-400" />
          </div>
          <span>More</span>
        </div>
        <div className="overflow-x-auto pb-4">
          <div className="min-w-max flex gap-1">
            {Array.from({ length: dateFilter === 'Last 30 Days' ? 4 : 13 }).map((_, colIdx) => (
              <div key={colIdx} className="flex flex-col gap-1">
                {Array.from({ length: 7 }).map((_, rowIdx) => {
                  const idx = colIdx * 7 + rowIdx;
                  if (idx >= MOCK_HEATMAP.length) return null;
                  const data = MOCK_HEATMAP[idx];
                  let bg = 'bg-slate-100 dark:bg-slate-800';
                  if (data.count > 0 && data.count <= 2) bg = 'bg-emerald-200 dark:bg-emerald-900';
                  else if (data.count > 2 && data.count <= 5) bg = 'bg-emerald-400 dark:bg-emerald-600';
                  else if (data.count > 5 && data.count <= 8) bg = 'bg-emerald-500 dark:bg-emerald-500';
                  else if (data.count > 8) bg = 'bg-emerald-600 dark:bg-emerald-400';
                  return (
                    <div
                      key={data.date}
                      className={cn('w-4 h-4 rounded-sm transition-colors hover:ring-2 hover:ring-slate-300 dark:hover:ring-slate-500 cursor-help', bg)}
                      title={`${data.count} jobs on ${data.date}`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isNewRunOpen && (
          <NewRunModal jobName={job.name} onClose={() => setIsNewRunOpen(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}