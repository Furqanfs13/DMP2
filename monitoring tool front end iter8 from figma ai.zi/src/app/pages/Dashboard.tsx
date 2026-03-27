import React, { useState } from 'react';
import { MOCK_JOBS, Job } from '../data';
import { JobCard } from '../components/JobCard';
import { motion, AnimatePresence } from 'motion/react';
import { Activity, Plus, X } from 'lucide-react';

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
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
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
            <label className="text-sm font-medium text-slate-900 dark:text-slate-300">
              Pipeline Name
            </label>
            <input
              type="text"
              autoFocus
              placeholder="e.g. Customer sync pipeline"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="flex h-10 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#151b28] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-slate-50 placeholder:text-slate-400"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg transition-colors shadow-sm shadow-blue-500/20"
            >
              <Plus className="w-4 h-4" />
              Add Pipeline
            </button>
          </div>
        </form>

        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-md opacity-70 transition-opacity hover:opacity-100 hover:bg-slate-100 dark:hover:bg-slate-800 p-1 text-slate-500 dark:text-slate-400"
        >
          <X className="h-4 w-4" />
          <span className="sr-only">Close</span>
        </button>
      </motion.div>
    </div>
  );
}

let pipelineCounter = 5;

export default function Dashboard() {
  const [jobs, setJobs] = useState<Job[]>(MOCK_JOBS);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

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
    setJobs((prev) => [newJob, ...prev]);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Top-Level Heading */}
      <div className="mb-8 border-b border-slate-200 dark:border-slate-800 pb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Data pipelines
        </h1>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors shadow-sm shadow-blue-500/20"
        >
          <Plus className="w-4 h-4" />
          Add Pipeline
        </button>
      </div>

      {/* Job List */}
      <div className="space-y-4">
        <AnimatePresence mode="popLayout">
          {jobs.length > 0 ? (
            jobs.map((job) => (
              <motion.div
                key={job.id}
                layout
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.2 } }}
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              >
                <JobCard job={job} />
              </motion.div>
            ))
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-16 text-center text-slate-500 dark:text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-white/50 dark:bg-slate-900/10"
            >
              <Activity className="w-12 h-12 mx-auto mb-4 text-slate-300 dark:text-slate-700" />
              <p className="text-lg font-medium">No pipelines found</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {isAddModalOpen && (
          <AddPipelineModal
            onClose={() => setIsAddModalOpen(false)}
            onAdd={handleAddPipeline}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
