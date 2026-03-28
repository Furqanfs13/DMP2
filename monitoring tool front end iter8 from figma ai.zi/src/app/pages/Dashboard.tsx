import React, { useState } from 'react';
import { MOCK_JOBS, Job } from '../data';
import { JobCard } from '../components/JobCard';
import { motion, AnimatePresence } from 'motion/react';
import { Activity, Plus, X, Trash2, CheckSquare } from 'lucide-react';

// ── Add Pipeline Modal ─────────────────────────────────────────────────────

function AddPipelineModal({ onClose, onAdd }: { onClose: () => void; onAdd: (name: string) => void }) {
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd(name.trim());
    onClose();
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
        className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0f141e] p-6"
      >
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">Add New Pipeline</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Register a new data pipeline for monitoring.
          </p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-900 dark:text-slate-300">Pipeline Name</label>
            <input
              type="text" autoFocus
              placeholder="e.g. Customer sync pipeline"
              value={name}
              onChange={e => setName(e.target.value)}
              className="flex h-10 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#151b28] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-slate-50 placeholder:text-slate-400"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={!name.trim()}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg transition-colors shadow-sm shadow-blue-500/20">
              <Plus className="w-4 h-4" /> Add Pipeline
            </button>
          </div>
        </form>
        <button onClick={onClose}
          className="absolute right-4 top-4 rounded-md opacity-70 transition-opacity hover:opacity-100 hover:bg-slate-100 dark:hover:bg-slate-800 p-1 text-slate-500 dark:text-slate-400">
          <X className="h-4 w-4" /><span className="sr-only">Close</span>
        </button>
      </motion.div>
    </div>
  );
}

// ── Delete confirm modal ───────────────────────────────────────────────────

function DeleteConfirmModal({
  count,
  onConfirm,
  onClose,
}: {
  count: number;
  onConfirm: () => void;
  onClose: () => void;
}) {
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
        <div className="flex items-start gap-4 mb-6">
          <div className="w-10 h-10 rounded-full bg-rose-100 dark:bg-rose-500/20 flex items-center justify-center flex-shrink-0">
            <Trash2 className="w-5 h-5 text-rose-600 dark:text-rose-400" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              Remove {count} pipeline{count !== 1 ? 's' : ''}?
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              These pipelines will be removed from this view. No backend data will be affected.
            </p>
          </div>
        </div>
        <div className="flex justify-end gap-3">
          <button onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
            Cancel
          </button>
          <button onClick={onConfirm}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors shadow-sm shadow-rose-500/20">
            <Trash2 className="w-4 h-4" /> Remove
          </button>
        </div>
        <button onClick={onClose}
          className="absolute right-4 top-4 rounded-md opacity-70 transition-opacity hover:opacity-100 hover:bg-slate-100 dark:hover:bg-slate-800 p-1 text-slate-500 dark:text-slate-400">
          <X className="h-4 w-4" /><span className="sr-only">Close</span>
        </button>
      </motion.div>
    </div>
  );
}

// ── Selectable JobCard wrapper ─────────────────────────────────────────────

function SelectableJobCard({
  job,
  isSelectMode,
  isSelected,
  onToggle,
}: {
  job: Job;
  isSelectMode: boolean;
  isSelected: boolean;
  onToggle: (id: string) => void;
}) {
  return (
    <div className="relative flex items-start gap-3">
      {/* Checkbox — slides in when select mode is active */}
      <AnimatePresence>
        {isSelectMode && (
          <motion.div
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: 'auto' }}
            exit={{ opacity: 0, width: 0 }}
            className="flex items-center self-stretch overflow-hidden"
          >
            <button
              onClick={() => onToggle(job.id)}
              className={`w-6 h-6 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                isSelected
                  ? 'bg-rose-500 border-rose-500 text-white'
                  : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 hover:border-rose-400'
              }`}
            >
              {isSelected && (
                <motion.svg
                  initial={{ scale: 0 }} animate={{ scale: 1 }}
                  className="w-3.5 h-3.5" viewBox="0 0 14 14" fill="none"
                >
                  <path d="M2.5 7L5.5 10L11.5 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </motion.svg>
              )}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Card — dims slightly when selected */}
      <div
        className={`flex-1 transition-opacity ${isSelected ? 'opacity-60' : 'opacity-100'}`}
        onClick={isSelectMode ? () => onToggle(job.id) : undefined}
        style={{ cursor: isSelectMode ? 'pointer' : 'default' }}
      >
        <JobCard job={job} disableNavigate={isSelectMode} />
      </div>
    </div>
  );
}

// ── Counter ────────────────────────────────────────────────────────────────

let pipelineCounter = 5;

// ── Main Dashboard ─────────────────────────────────────────────────────────

export default function Dashboard() {
  const [jobs, setJobs]                   = useState<Job[]>(MOCK_JOBS);
  const [isAddModalOpen, setIsAddModalOpen]       = useState(false);
  const [isSelectMode, setIsSelectMode]           = useState(false);
  const [selectedIds, setSelectedIds]             = useState<Set<string>>(new Set());
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleAddPipeline = (name: string) => {
    const newJob: Job = {
      id: `PIPE-NEW-00${pipelineCounter++}`,
      name,
      type: 'Adhoc',
      status: 'Pending',
      progress: 0,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC',
      stages: [{ id: 's1', name: 'Initialising', status: 'Pending', progress: 0, logs: [] }],
    };
    setJobs(prev => [newJob, ...prev]);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleSelectAll = () => {
    if (selectedIds.size === jobs.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(jobs.map(j => j.id)));
    }
  };

  const handleDeleteConfirmed = () => {
    setJobs(prev => prev.filter(j => !selectedIds.has(j.id)));
    setSelectedIds(new Set());
    setShowDeleteConfirm(false);
    setIsSelectMode(false);
  };

  const handleCancelSelect = () => {
    setIsSelectMode(false);
    setSelectedIds(new Set());
  };

  const allSelected = jobs.length > 0 && selectedIds.size === jobs.length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

      {/* Header */}
      <div className="mb-8 border-b border-slate-200 dark:border-slate-800 pb-6 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Data Pipelines
        </h1>

        <div className="flex items-center gap-2">
          {isSelectMode ? (
            /* Select-mode toolbar */
            <AnimatePresence mode="wait">
              <motion.div
                key="select-toolbar"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 16 }}
                className="flex items-center gap-2"
              >
                {/* Select-all toggle */}
                <button
                  onClick={handleSelectAll}
                  className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors border border-slate-200 dark:border-slate-700"
                >
                  <CheckSquare className="w-4 h-4" />
                  {allSelected ? 'Deselect All' : 'Select All'}
                </button>

                {/* Delete selected */}
                <button
                  onClick={() => selectedIds.size > 0 && setShowDeleteConfirm(true)}
                  disabled={selectedIds.size === 0}
                  className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg transition-colors shadow-sm shadow-rose-500/20"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete{selectedIds.size > 0 ? ` (${selectedIds.size})` : ''}
                </button>

                {/* Cancel */}
                <button
                  onClick={handleCancelSelect}
                  className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors border border-slate-200 dark:border-slate-700"
                >
                  <X className="w-4 h-4" /> Cancel
                </button>
              </motion.div>
            </AnimatePresence>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key="default-toolbar"
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                className="flex items-center gap-2"
              >
                <button
                  onClick={() => setIsSelectMode(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-medium rounded-lg transition-colors border border-slate-200 dark:border-slate-700 shadow-sm"
                >
                  <Trash2 className="w-4 h-4 text-rose-500" />
                  Delete Pipelines
                </button>
                <button
                  onClick={() => setIsAddModalOpen(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors shadow-sm shadow-blue-500/20"
                >
                  <Plus className="w-4 h-4" /> Add Pipeline
                </button>
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </div>

      {/* Selection-mode info bar */}
      <AnimatePresence>
        {isSelectMode && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mb-4"
          >
            <div className="flex items-center gap-2 px-4 py-2.5 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/25 rounded-xl text-sm text-rose-700 dark:text-rose-300">
              <Trash2 className="w-4 h-4 flex-shrink-0" />
              <span>
                {selectedIds.size === 0
                  ? 'Click pipelines to select them for removal.'
                  : `${selectedIds.size} pipeline${selectedIds.size !== 1 ? 's' : ''} selected — click Delete to remove from view.`}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Job List */}
      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {jobs.length > 0 ? (
            jobs.map(job => (
              <motion.div
                key={job.id}
                layout
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.18 } }}
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              >
                <SelectableJobCard
                  job={job}
                  isSelectMode={isSelectMode}
                  isSelected={selectedIds.has(job.id)}
                  onToggle={toggleSelect}
                />
              </motion.div>
            ))
          ) : (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="py-16 text-center text-slate-500 dark:text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-white/50 dark:bg-slate-900/10"
            >
              <Activity className="w-12 h-12 mx-auto mb-4 text-slate-300 dark:text-slate-700" />
              <p className="text-lg font-medium">No pipelines found</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {isAddModalOpen && (
          <AddPipelineModal onClose={() => setIsAddModalOpen(false)} onAdd={handleAddPipeline} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showDeleteConfirm && (
          <DeleteConfirmModal
            count={selectedIds.size}
            onConfirm={handleDeleteConfirmed}
            onClose={() => setShowDeleteConfirm(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}