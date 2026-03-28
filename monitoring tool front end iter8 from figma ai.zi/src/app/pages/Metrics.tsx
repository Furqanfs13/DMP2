import React, { useState, useMemo } from 'react';
import { MOCK_METRICS, MOCK_DERIVED_FIELDS, MOCK_JOBS, SCHEMA_ISSUES, SCHEMA_HISTORY } from '../data';
import { cn } from '../utils';
import {
  Database, TableProperties, AlertCircle, CheckCircle2, Search,
  RefreshCcw, X, ArrowUpDown, ChevronUp, ChevronDown,
  GitBranch, BarChart3, Clock, AlertTriangle, History, ArrowLeft,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// ── Constants ──────────────────────────────────────────────────────────────

const ALL = 'All Pipelines';
const PIPELINE_NAMES = MOCK_JOBS.map(j => j.name);

// ── Tiny reusables ─────────────────────────────────────────────────────────

function StatCard({ title, value, icon: Icon, trend, accent }: {
  title: string; value: string | number; icon: any;
  trend?: { value: string; isPositive: boolean };
  accent?: 'green' | 'red';
}) {
  return (
    <div className="bg-white dark:bg-slate-950 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</h3>
        <div className="p-2 bg-slate-50 dark:bg-slate-900 rounded-lg">
          <Icon className="w-5 h-5 text-slate-700 dark:text-slate-300" />
        </div>
      </div>
      <div className="flex items-baseline gap-2">
        <span className={cn(
          'text-3xl font-bold',
          accent === 'green' ? 'text-emerald-600 dark:text-emerald-400' :
          accent === 'red'   ? 'text-rose-600 dark:text-rose-400' :
          'text-slate-900 dark:text-white'
        )}>{value}</span>
        {trend && (
          <span className={cn('text-sm font-medium', trend.isPositive ? 'text-emerald-500' : 'text-rose-500')}>
            {trend.value}
          </span>
        )}
      </div>
    </div>
  );
}

function SortableHeader({ label, sortKey, currentSort, onSort }: any) {
  return (
    <th
      className="px-4 py-3 font-medium cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors select-none group whitespace-nowrap"
      onClick={() => onSort(sortKey)}
    >
      <div className="flex items-center gap-1.5">
        {label}
        <div className="text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
          {currentSort?.key === sortKey
            ? currentSort.direction === 'asc' ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />
            : <ArrowUpDown className="w-3 h-3" />}
        </div>
      </div>
    </th>
  );
}

function PipelineStatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20',
    Running:   'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20',
    Failed:    'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20',
    Pending:   'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
  };
  return (
    <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border', map[status] ?? map.Pending)}>
      {status === 'Running' && <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />}
      {status}
    </span>
  );
}

// ── All-Pipelines overview ─────────────────────────────────────────────────

function AllPipelinesView({ onSelectPipeline }: { onSelectPipeline: (name: string) => void }) {
  const { tables } = MOCK_METRICS;
  const derivedFields = MOCK_DERIVED_FIELDS;
  const totalPipelines    = MOCK_JOBS.length;
  const pipelinesInSync   = MOCK_JOBS.filter(j => j.status !== 'Failed').length;
  const pipelinesOutSync  = MOCK_JOBS.filter(j => j.status === 'Failed').length;
  const totalObjects   = tables.length + derivedFields.length;
  const objectsInSync  = tables.filter(t => t.status === 'In Sync').length + derivedFields.filter(d => d.status === 'In Sync').length;
  const objectsOutSync = tables.filter(t => t.status === 'Out of Sync').length + derivedFields.filter(d => d.status === 'Out of Sync').length;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
          <GitBranch className="w-4 h-4" /> Pipeline Overview
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard title="Total Pipelines"       value={totalPipelines}  icon={GitBranch} />
          <StatCard title="Pipelines In Sync"     value={pipelinesInSync} icon={CheckCircle2} accent="green" />
          <StatCard title="Pipelines Out of Sync" value={pipelinesOutSync} icon={AlertCircle} accent={pipelinesOutSync > 0 ? 'red' : undefined} />
        </div>
      </div>
      <div>
        <h2 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
          <Database className="w-4 h-4" /> Objects Monitored (Tables + Derived Fields)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard title="Total Objects Monitored" value={totalObjects}   icon={Database} />
          <StatCard title="Objects In Sync"          value={objectsInSync}  icon={CheckCircle2} accent="green" />
          <StatCard title="Objects Out of Sync"      value={objectsOutSync} icon={AlertCircle}  accent={objectsOutSync > 0 ? 'red' : undefined} />
        </div>
      </div>
      <div>
        <h2 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
          <BarChart3 className="w-4 h-4" /> Pipelines
        </h2>
        <div className="bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {MOCK_JOBS.map(job => (
              <div key={job.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-6 py-4 hover:bg-slate-50 dark:hover:bg-slate-900/40 transition-colors">
                <div className="flex flex-col gap-1">
                  <span className="font-medium text-slate-900 dark:text-slate-100">{job.name}</span>
                  <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono">{job.id}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{job.timestamp}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <PipelineStatusBadge status={job.status} />
                  <button
                    onClick={() => onSelectPipeline(job.name)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-sm font-medium rounded-lg transition-colors text-slate-700 dark:text-slate-200"
                  >
                    <BarChart3 className="w-3.5 h-3.5" />
                    View Metrics
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Schema Sync Status (left panel) ───────────────────────────────────────

function SchemaSyncStatus({
  schemas,
  selectedSchema,
  onSelect,
}: {
  schemas: typeof MOCK_METRICS.schemas;
  selectedSchema: string;
  onSelect: (name: string) => void;
}) {
  return (
    <div className="bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 flex flex-col h-full">
      <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-5">Schema Sync Status</h3>
      <div className="flex flex-col gap-3 flex-1">
        {schemas.map(schema => {
          const isSelected = selectedSchema === schema.name;
          const isHealthy  = schema.inSyncPct === 100;
          return (
            <button
              key={schema.name}
              onClick={() => onSelect(schema.name)}
              className={cn(
                'w-full text-left flex flex-col gap-2 p-3 rounded-lg transition-all border cursor-pointer',
                isSelected
                  ? isHealthy
                    ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-300 dark:border-emerald-500/40 ring-1 ring-emerald-400/40'
                    : 'bg-blue-50 dark:bg-blue-500/10 border-blue-200 dark:border-blue-500/30 ring-1 ring-blue-400/50'
                  : isHealthy
                  ? 'bg-emerald-50/40 dark:bg-emerald-500/5 border-emerald-100 dark:border-emerald-500/10 hover:bg-emerald-50 dark:hover:bg-emerald-500/10'
                  : 'bg-slate-50/50 dark:bg-slate-900/30 border-slate-200 dark:border-slate-700/50 hover:bg-slate-100/60 dark:hover:bg-slate-800/50'
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={cn(
                  'text-sm font-medium capitalize',
                  isSelected
                    ? isHealthy ? 'text-emerald-700 dark:text-emerald-300' : 'text-blue-700 dark:text-blue-300'
                    : 'text-slate-700 dark:text-slate-300'
                )}>
                  {schema.name}
                </span>
                <span className={cn(
                  'text-sm font-bold',
                  schema.inSyncPct === 100 ? 'text-emerald-600 dark:text-emerald-400' :
                  schema.inSyncPct >= 90   ? 'text-amber-500' :
                  schema.inSyncPct >= 75   ? 'text-orange-500' : 'text-rose-500'
                )}>
                  {schema.inSyncPct}%
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${schema.inSyncPct}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  className={cn(
                    'h-full rounded-full',
                    schema.inSyncPct === 100 ? 'bg-emerald-500' :
                    schema.inSyncPct >= 90   ? 'bg-amber-400' :
                    schema.inSyncPct >= 75   ? 'bg-orange-400' : 'bg-rose-500'
                  )}
                />
              </div>
              <p className="text-[11px] text-slate-400 dark:text-slate-500">
                {isSelected ? '▲ Showing breakdown' : 'Click to view breakdown'}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ── Historical Breakdown Panel (slide-over) ────────────────────────────────

function HistoricalBreakdownPanel({
  schemaName,
  onClose,
}: {
  schemaName: string;
  onClose: () => void;
}) {
  const snapshots = SCHEMA_HISTORY[schemaName] ?? [];

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 40 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="fixed inset-y-0 right-0 z-50 w-full max-w-lg shadow-2xl flex flex-col bg-white dark:bg-[#0f141e] border-l border-slate-200 dark:border-slate-800"
    >
      {/* Header */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex-shrink-0">
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white capitalize">
            {schemaName} — Historical Breakdown
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Past sync health snapshots for this schema
          </p>
        </div>
        <button
          onClick={onClose}
          className="ml-auto p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
        {snapshots.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
            <span className="text-4xl">📭</span>
            <p className="text-sm text-slate-500 dark:text-slate-400">No historical snapshots found for this schema.</p>
          </div>
        ) : (
          snapshots.map((snap, si) => (
            <motion.div
              key={snap.date}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: si * 0.06 }}
              className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden"
            >
              {/* Snapshot header */}
              <div className="flex items-center gap-3 px-4 py-3 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800">
                <History className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{snap.date}</span>
                <span className={cn(
                  'ml-auto text-xs font-bold px-2 py-0.5 rounded-full border',
                  snap.inSyncPct === 100
                    ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20'
                    : snap.inSyncPct >= 90
                    ? 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-500/20'
                    : 'bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-500/20'
                )}>
                  {snap.inSyncPct}% in sync
                </span>
              </div>

              {/* Progress bar */}
              <div className="px-4 pt-3 pb-1">
                <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all',
                      snap.inSyncPct === 100 ? 'bg-emerald-500' :
                      snap.inSyncPct >= 90   ? 'bg-amber-400' :
                      snap.inSyncPct >= 75   ? 'bg-orange-400' : 'bg-rose-500'
                    )}
                    style={{ width: `${snap.inSyncPct}%` }}
                  />
                </div>
              </div>

              {/* Issues or all-clear */}
              <div className="px-4 pb-4 pt-2">
                {snap.issues.length === 0 ? (
                  <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 py-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    All tables in sync — no issues recorded.
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    {snap.issues.map((issue, ii) => (
                      <div
                        key={ii}
                        className={cn(
                          'rounded-lg border p-3 flex gap-2.5 text-xs',
                          issue.severity === 'error'
                            ? 'bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/25'
                            : 'bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/25'
                        )}
                      >
                        <div className="flex-shrink-0 mt-0.5">
                          {issue.severity === 'error'
                            ? <AlertCircle className="w-3.5 h-3.5 text-rose-500 dark:text-rose-400" />
                            : <AlertTriangle className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />}
                        </div>
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-mono text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-[11px]">
                              {issue.table}
                            </span>
                            <span className={cn(
                              'font-bold uppercase tracking-wider text-[10px]',
                              issue.severity === 'error' ? 'text-rose-600 dark:text-rose-400' : 'text-amber-600 dark:text-amber-400'
                            )}>
                              {issue.severity}
                            </span>
                          </div>
                          <p className="font-semibold text-slate-800 dark:text-slate-200">{issue.issue}</p>
                          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{issue.detail}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          ))
        )}
      </div>
    </motion.div>
  );
}

// ── Schema Sync Breakdown (right panel) ───────────────────────────────────

// Witty per-schema healthy messages so each 100% schema gets its own flavour
const HEALTHY_QUIPS: Record<string, { emoji: string; headline: string; body: string }> = {
  public:       { emoji: '🏆', headline: 'Public schema is flawless!',        body: 'Every table is mirrored perfectly. The public schema is living its best life. 💅' },
  analytics:    { emoji: '📊', headline: 'Analytics is cooking!',              body: 'All rows accounted for. Your data team can sleep tonight. 😴' },
  staging:      { emoji: '🚀', headline: 'Staging is squeaky clean!',          body: '100% in sync. Staging is somehow more reliable than production. Don\'t tell anyone.' },
  legacy:       { emoji: '🎉', headline: 'Legacy schema is behaving!',         body: 'Against all odds, legacy is fully synced. Frame this moment.' },
  presentation: { emoji: '✨', headline: 'Presentation layer is spotless!',    body: 'All good here. Go present your perfectly synced data with confidence. 🎤' },
};
const DEFAULT_QUIP = { emoji: '🥳', headline: 'This schema is perfectly in sync!', body: 'Nothing to see here — go touch some grass. 🌿' };

function SchemaSyncBreakdown({ schemas, selectedSchema }: {
  schemas: typeof MOCK_METRICS.schemas;
  selectedSchema: string;
}) {
  const [showHistory, setShowHistory] = useState(false);
  const issues = SCHEMA_ISSUES[selectedSchema] ?? [];
  const schemaData = schemas.find(s => s.name === selectedSchema);
  const isSelectedHealthy = schemaData?.inSyncPct === 100;
  const quip = HEALTHY_QUIPS[selectedSchema] ?? DEFAULT_QUIP;
  const hasHistory = (SCHEMA_HISTORY[selectedSchema] ?? []).length > 0;

  return (
    <div className="bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 flex flex-col h-full">
      {/* Panel header with Historical Breakdown link */}
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">Schema Sync Breakdown</h3>
        {hasHistory && (
          <button
            onClick={() => setShowHistory(true)}
            className="flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors group"
          >
            <History className="w-3.5 h-3.5 group-hover:rotate-12 transition-transform" />
            Historical Breakdown
          </button>
        )}
      </div>

      {isSelectedHealthy ? (
        /* Selected schema is 100% — per-schema happy state */
        <AnimatePresence mode="wait">
          <motion.div
            key={`healthy-${selectedSchema}`}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="flex-1 flex flex-col items-center justify-center gap-3 text-center py-8"
          >
            <div className="text-5xl select-none">{quip.emoji}</div>
            <p className="text-base font-semibold text-emerald-700 dark:text-emerald-400">{quip.headline}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs leading-relaxed">{quip.body}</p>
            <span className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" /> 100% in sync
            </span>
          </motion.div>
        </AnimatePresence>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedSchema}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col gap-3 flex-1"
          >
            {/* Schema header */}
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className={cn(
                'w-2 h-2 rounded-full flex-shrink-0',
                schemaData && schemaData.inSyncPct >= 90 ? 'bg-amber-400' :
                schemaData && schemaData.inSyncPct >= 75 ? 'bg-orange-400' : 'bg-rose-500'
              )} />
              <span className="font-semibold text-slate-800 dark:text-slate-200 capitalize">{selectedSchema}</span>
              <span className={cn(
                'text-xs font-bold px-2 py-0.5 rounded-full border',
                schemaData && schemaData.inSyncPct >= 90
                  ? 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-500/20'
                  : 'bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-500/20'
              )}>
                {schemaData?.inSyncPct}% in sync
              </span>
              <span className="text-xs text-slate-400 ml-auto">{issues.length} issue{issues.length !== 1 ? 's' : ''}</span>
            </div>

            {issues.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-2 py-6 text-center">
                <span className="text-3xl">🤔</span>
                <p className="text-sm text-slate-500 dark:text-slate-400">No detailed issues on record for this schema.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5 overflow-y-auto">
                {issues.map((issue, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className={cn(
                      'rounded-xl border p-3.5 flex gap-3',
                      issue.severity === 'error'
                        ? 'bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/25'
                        : 'bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/25'
                    )}
                  >
                    <div className="flex-shrink-0 mt-0.5">
                      {issue.severity === 'error'
                        ? <AlertCircle className="w-4 h-4 text-rose-500 dark:text-rose-400" />
                        : <AlertTriangle className="w-4 h-4 text-amber-500 dark:text-amber-400" />}
                    </div>
                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={cn(
                          'text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full border',
                          issue.severity === 'error'
                            ? 'bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-500/30'
                            : 'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30'
                        )}>
                          {issue.severity}
                        </span>
                        <span className="text-xs font-mono text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                          {issue.table}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{issue.issue}</p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{issue.detail}</p>
                      <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">Detected {issue.lastDetected}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      )}

      {/* Historical Breakdown slide-over */}
      <AnimatePresence>
        {showHistory && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm"
              onClick={() => setShowHistory(false)}
            />
            <HistoricalBreakdownPanel
              schemaName={selectedSchema}
              onClose={() => setShowHistory(false)}
            />
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Table Sync Status (full-width, with Reason + Remarks) ─────────────────

function TableSyncStatus({
  tables,
  derivedFields,
  isDerived,
  searchQuery,
  setSearchQuery,
  sortConfig,
  handleSort,
}: any) {
  const entityName = isDerived ? 'Derived fields' : 'Tables';

  const sortedData = useMemo(() => {
    if (isDerived) {
      let data = [...derivedFields];
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        data = data.filter((d: any) =>
          d.schema_name.toLowerCase().includes(q) ||
          d.table_name.toLowerCase().includes(q) ||
          d.derived_field.toLowerCase().includes(q)
        );
      }
      if (sortConfig) {
        data.sort((a: any, b: any) =>
          a[sortConfig.key] < b[sortConfig.key] ? (sortConfig.direction === 'asc' ? -1 : 1)
          : a[sortConfig.key] > b[sortConfig.key] ? (sortConfig.direction === 'asc' ? 1 : -1) : 0
        );
      }
      return data;
    } else {
      let data = [...tables];
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        data = data.filter((t: any) => t.name.toLowerCase().includes(q) || t.schema.toLowerCase().includes(q));
      }
      if (sortConfig) {
        data.sort((a: any, b: any) =>
          a[sortConfig.key] < b[sortConfig.key] ? (sortConfig.direction === 'asc' ? -1 : 1)
          : a[sortConfig.key] > b[sortConfig.key] ? (sortConfig.direction === 'asc' ? 1 : -1) : 0
        );
      }
      return data;
    }
  }, [tables, derivedFields, searchQuery, sortConfig, isDerived]);

  return (
    <div className="bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
      <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">Table Sync Status</h3>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder={`Search ${entityName.toLowerCase()}…`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white placeholder:text-slate-400"
          />
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/50 uppercase border-b border-slate-200 dark:border-slate-800">
            {isDerived ? (
              <tr>
                <SortableHeader label="Schema"      sortKey="schema_name"   currentSort={sortConfig} onSort={handleSort} />
                <SortableHeader label="Table"       sortKey="table_name"    currentSort={sortConfig} onSort={handleSort} />
                <SortableHeader label="Derived Field" sortKey="derived_field" currentSort={sortConfig} onSort={handleSort} />
                <SortableHeader label="Jurisdiction" sortKey="jurisdiction"  currentSort={sortConfig} onSort={handleSort} />
                <SortableHeader label="Expected"    sortKey="expected_count" currentSort={sortConfig} onSort={handleSort} />
                <SortableHeader label="Actual"      sortKey="actual_count"   currentSort={sortConfig} onSort={handleSort} />
                <SortableHeader label="Error %"     sortKey="error_pct"      currentSort={sortConfig} onSort={handleSort} />
                <SortableHeader label="Status"      sortKey="status"         currentSort={sortConfig} onSort={handleSort} />
              </tr>
            ) : (
              <tr>
                <SortableHeader label="Table Name"   sortKey="name"        currentSort={sortConfig} onSort={handleSort} />
                <SortableHeader label="Schema"       sortKey="schema"      currentSort={sortConfig} onSort={handleSort} />
                <SortableHeader label="Status"       sortKey="status"      currentSort={sortConfig} onSort={handleSort} />
                <SortableHeader label="Last Checked" sortKey="lastChecked" currentSort={sortConfig} onSort={handleSort} />
                <SortableHeader label="Reason"       sortKey="reason"      currentSort={sortConfig} onSort={handleSort} />
                <SortableHeader label="Remarks"      sortKey="remarks"     currentSort={sortConfig} onSort={handleSort} />
              </tr>
            )}
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {sortedData.length > 0 ? sortedData.map((item: any, idx: number) => (
              <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors align-top">
                {isDerived ? (
                  <>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-500 dark:text-slate-400">{item.schema_name}</td>
                    <td className="px-4 py-3.5 font-medium text-slate-900 dark:text-slate-100">{item.table_name}</td>
                    <td className="px-4 py-3.5 text-blue-600 dark:text-blue-400 font-medium">{item.derived_field}</td>
                    <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">{item.jurisdiction}</td>
                    <td className="px-4 py-3.5 font-mono text-slate-600 dark:text-slate-300">{item.expected_count.toLocaleString()}</td>
                    <td className="px-4 py-3.5 font-mono text-slate-600 dark:text-slate-300">{item.actual_count.toLocaleString()}</td>
                    <td className={cn('px-4 py-3.5 font-medium', item.error_pct > 0 ? 'text-rose-500' : 'text-emerald-500')}>{item.error_pct}%</td>
                    <td className="px-4 py-3.5">
                      <span className={cn(
                        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium',
                        item.status === 'In Sync'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                          : 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400'
                      )}>
                        {item.status === 'In Sync' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                        {item.status}
                      </span>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="px-4 py-3.5 font-medium text-slate-900 dark:text-slate-100">
                      <div className="flex items-center gap-2">
                        <TableProperties className="w-4 h-4 text-slate-400 flex-shrink-0" />
                        {item.name}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-xs font-mono text-slate-600 dark:text-slate-300">
                        {item.schema}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={cn(
                        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap',
                        item.status === 'In Sync'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                          : 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400'
                      )}>
                        {item.status === 'In Sync' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                        {item.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-slate-500 dark:text-slate-400 whitespace-nowrap text-xs">{item.lastChecked}</td>
                    <td className="px-4 py-3.5 max-w-[220px]">
                      {item.reason ? (
                        <p className="text-xs text-rose-600 dark:text-rose-400 leading-relaxed">{item.reason}</p>
                      ) : (
                        <span className="text-xs text-slate-300 dark:text-slate-600">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 max-w-[240px]">
                      {item.remarks ? (
                        <p className="text-xs text-blue-600 dark:text-blue-400 leading-relaxed">{item.remarks}</p>
                      ) : (
                        <span className="text-xs text-slate-300 dark:text-slate-600">—</span>
                      )}
                    </td>
                  </>
                )}
              </tr>
            )) : (
              <tr>
                <td colSpan={isDerived ? 8 : 6} className="px-6 py-8 text-center text-slate-500 dark:text-slate-400">
                  No {entityName.toLowerCase()} found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Single-pipeline detail ─────────────────────────────────────────────────

function PipelineDetailView({
  pipelineName,
  searchQuery,
  setSearchQuery,
  sortConfig,
  handleSort,
}: {
  pipelineName: string;
  searchQuery: string;
  setSearchQuery: (v: string) => void;
  sortConfig: { key: string; direction: 'asc' | 'desc' } | null;
  handleSort: (key: string) => void;
}) {
  const { summary, schemas, tables } = MOCK_METRICS;
  const derivedFields = MOCK_DERIVED_FIELDS;
  const isDerived = pipelineName === 'Derived fields pipeline';

  // Find first out-of-sync schema as default
  const firstOutOfSync = schemas.find(s => s.inSyncPct < 100)?.name ?? schemas[0].name;
  const [selectedSchema, setSelectedSchema] = useState(firstOutOfSync);

  const entityName = isDerived ? 'Derived fields' : 'Tables';
  const inSyncVal  = isDerived ? '66.6%' : `${summary.tablesInSyncPct}%`;
  const totalVal   = isDerived ? derivedFields.length : summary.totalTables;
  const outSyncVal = isDerived
    ? derivedFields.filter(f => f.status === 'Out of Sync').length
    : summary.tablesOutOfSync;

  return (
    <div className="space-y-8">
      {/* Stat cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard title={`Total ${entityName} Monitored`} value={totalVal}   icon={Database} />
        <StatCard title={`${entityName} In Sync`}         value={inSyncVal}  icon={CheckCircle2} trend={{ value: '↑ 2%', isPositive: true }} />
        <StatCard title={`${entityName} Out of Sync`}     value={outSyncVal} icon={AlertCircle}  trend={{ value: '↓ 4', isPositive: true }} />
      </div>

      {/* Section heading */}
      <h2 className="text-xl font-bold text-slate-900 dark:text-white">Schema &amp; Table Sync Status</h2>

      {/* Two-column: Schema Sync Status + Schema Sync Breakdown */}
      {!isDerived && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SchemaSyncStatus
            schemas={schemas}
            selectedSchema={selectedSchema}
            onSelect={setSelectedSchema}
          />
          <SchemaSyncBreakdown
            schemas={schemas}
            selectedSchema={selectedSchema}
          />
        </div>
      )}

      {/* Full-width Table Sync Status */}
      <TableSyncStatus
        tables={tables}
        derivedFields={derivedFields}
        isDerived={isDerived}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        sortConfig={sortConfig}
        handleSort={handleSort}
      />
    </div>
  );
}

// ── Root Metrics page ──────────────────────────────────────────────────────

export default function Metrics() {
  const [pipelineFilter, setPipelineFilter]     = useState(ALL);
  const [searchQuery, setSearchQuery]           = useState('');
  const [sortConfig, setSortConfig]             = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  const [isRefreshModalOpen, setIsRefreshModalOpen] = useState(false);

  const isAll = pipelineFilter === ALL;

  const handleSort = (key: string) => {
    setSortConfig(prev =>
      prev?.key === key && prev.direction === 'asc'
        ? { key, direction: 'desc' }
        : { key, direction: 'asc' }
    );
  };

  const selectPipeline = (name: string) => {
    setPipelineFilter(name);
    setSortConfig(null);
    setSearchQuery('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

      {/* Page header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Data Products Health Dashboard
        </h1>
        <div className="flex items-center gap-3">
          <select
            value={pipelineFilter}
            onChange={e => selectPipeline(e.target.value)}
            className="h-10 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151b28] px-4 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-slate-300 shadow-sm cursor-pointer"
          >
            <option value={ALL}>{ALL}</option>
            {PIPELINE_NAMES.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          <button
            onClick={() => setIsRefreshModalOpen(true)}
            className="flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-medium rounded-lg transition-colors border border-slate-200 dark:border-slate-700 shadow-sm whitespace-nowrap"
          >
            <RefreshCcw className="w-4 h-4" />
            Refresh Metrics
          </button>
        </div>
      </div>

      {/* Body */}
      <AnimatePresence mode="wait">
        {isAll ? (
          <motion.div key="all" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
            <AllPipelinesView onSelectPipeline={selectPipeline} />
          </motion.div>
        ) : (
          <motion.div key={pipelineFilter} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
            <PipelineDetailView
              pipelineName={pipelineFilter}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              sortConfig={sortConfig}
              handleSort={handleSort}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Refresh modal */}
      <AnimatePresence>
        {isRefreshModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setIsRefreshModalOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0f141e] p-6"
            >
              <div className="mb-6">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">Refresh Metrics</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Trigger an on-demand metrics refresh.</p>
              </div>
              <form onSubmit={e => { e.preventDefault(); setIsRefreshModalOpen(false); }} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-900 dark:text-slate-300">Pipeline</label>
                  <select className="flex h-10 w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#151b28] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-slate-50">
                    <option value={ALL}>{ALL}</option>
                    {PIPELINE_NAMES.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <button type="button" onClick={() => setIsRefreshModalOpen(false)}
                    className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
                    Cancel
                  </button>
                  <button type="submit"
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-sm shadow-blue-500/20">
                    <RefreshCcw className="w-4 h-4" />
                    Start Refresh
                  </button>
                </div>
              </form>
              <button onClick={() => setIsRefreshModalOpen(false)}
                className="absolute right-4 top-4 rounded-md opacity-70 transition-opacity hover:opacity-100 hover:bg-slate-100 dark:hover:bg-slate-800 p-1 text-slate-500 dark:text-slate-400">
                <X className="h-4 w-4" /><span className="sr-only">Close</span>
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}