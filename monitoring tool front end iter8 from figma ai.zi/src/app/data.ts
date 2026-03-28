export type JobStatus = 'Running' | 'Completed' | 'Failed' | 'Pending';

export interface Log {
  id: string;
  timestamp: string;
  message: string;
  severity: 'info' | 'warning' | 'error';
}

export interface Stage {
  id: string;
  name: string;
  status: JobStatus;
  progress: number;
  logs: Log[];
}

export interface Job {
  id: string;
  name: string;
  type: 'Adhoc' | 'Scheduled';
  status: JobStatus;
  progress: number;
  timestamp: string;
  stages: Stage[];
  observations?: string;
  resolution?: string;
}

export const MOCK_JOBS: Job[] = [
  {
    id: "PIPE-SOR-001",
    name: "SOR → DP pipeline",
    type: "Scheduled",
    status: "Completed",
    progress: 100,
    timestamp: "2026-03-18 08:30:00 UTC",
    observations: "No issues detected.",
    stages: [
      { id: "s1", name: "SOR → DP", status: "Completed", progress: 100, logs: [] },
      { id: "s2", name: "RDS → RDS", status: "Completed", progress: 100, logs: [] }
    ]
  },
  {
    id: "PIPE-DER-002",
    name: "Derived fields pipeline",
    type: "Scheduled",
    status: "Running",
    progress: 45,
    timestamp: "2026-03-18 08:45:00 UTC",
    observations: "Processing large data chunk for jurisdiction X.",
    stages: [
      { id: "s1", name: "Extraction", status: "Completed", progress: 100, logs: [] },
      { id: "s2", name: "Transformation", status: "Running", progress: 45, logs: [] },
      { id: "s3", name: "Load", status: "Pending", progress: 0, logs: [] }
    ]
  },
  {
    id: "PIPE-L1-003",
    name: "L1 refresh pipeline",
    type: "Scheduled",
    status: "Pending",
    progress: 0,
    timestamp: "2026-03-18 09:00:00 UTC",
    stages: [
      { id: "s1", name: "DP → L1", status: "Pending", progress: 0, logs: [] }
    ]
  },
  {
    id: "PIPE-ZETL-004",
    name: "ZETL Data replication pipeline",
    type: "Scheduled",
    status: "Failed",
    progress: 80,
    timestamp: "2026-03-18 07:15:00 UTC",
    observations: "Data mismatch identified at RDS → RDS replication phase. Row counts diverge by 4,320 records.",
    resolution: "Investigate source table schema changes. Retry job from checkpoint after schema update is applied.",
    stages: [
      { id: "s1", name: "SOR → DP", status: "Completed", progress: 100, logs: [] },
      { id: "s2", name: "RDS → RDS", status: "Failed", progress: 80, logs: [{ id: "l1", timestamp: "07:16:00", message: "Mismatch", severity: "error" }] }
    ]
  }
];

export interface SchemaHealth {
  name: string;
  inSyncPct: number;
}

export interface TableHealth {
  name: string;
  schema: string;
  status: 'In Sync' | 'Out of Sync';
  lastChecked: string;
  reason?: string;
  remarks?: string;
}

export interface SchemaIssue {
  table: string;
  issue: string;
  severity: 'error' | 'warning';
  detail: string;
  lastDetected: string;
}

export interface ActivityDay {
  date: string;
  count: number;
}

export interface DerivedField {
  schema_name: string;
  table_name: string;
  derived_field: string;
  jurisdiction: string;
  expected_count: number;
  actual_count: number;
  error_pct: number;
  status: 'In Sync' | 'Out of Sync';
}

export const MOCK_DERIVED_FIELDS: DerivedField[] = [
  { schema_name: 'public', table_name: 'users', derived_field: 'is_active_user', jurisdiction: 'US', expected_count: 10500, actual_count: 10500, error_pct: 0.0, status: 'In Sync' },
  { schema_name: 'analytics', table_name: 'daily_sales', derived_field: 'net_revenue_usd', jurisdiction: 'EU', expected_count: 50000, actual_count: 49800, error_pct: 0.4, status: 'Out of Sync' },
  { schema_name: 'legacy', table_name: 'orders', derived_field: 'discount_applied', jurisdiction: 'APAC', expected_count: 1200, actual_count: 1200, error_pct: 0.0, status: 'In Sync' },
];

export const SCHEMA_ISSUES: Record<string, SchemaIssue[]> = {
  public: [
    {
      table: 'users',
      issue: 'Schema version drift',
      severity: 'warning',
      detail: 'Source schema has 3 new columns not yet mirrored in the destination (added_at, verified_flag, preferred_locale).',
      lastDetected: '10 mins ago',
    },
  ],
  analytics: [
    {
      table: 'daily_revenue',
      issue: 'Row count mismatch',
      severity: 'error',
      detail: 'Source has 50,000 rows; destination has 49,800 rows. Delta of −200 records unaccounted for.',
      lastDetected: '2 mins ago',
    },
    {
      table: 'session_events',
      issue: 'Null values in non-nullable column',
      severity: 'warning',
      detail: 'Column `event_type` contains 14 NULL entries that violate the destination NOT NULL constraint.',
      lastDetected: '8 mins ago',
    },
  ],
  legacy: [
    {
      table: 'product_catalog',
      issue: 'Column type mismatch',
      severity: 'error',
      detail: '`unit_price` is NUMERIC(12,4) in source but VARCHAR(50) in destination. Cast failures on insert.',
      lastDetected: '1 hour ago',
    },
    {
      table: 'order_history',
      issue: 'Duplicate primary keys',
      severity: 'error',
      detail: '347 duplicate order_id values detected in the replicated table. Source deduplication step missing.',
      lastDetected: '55 mins ago',
    },
    {
      table: 'inventory',
      issue: 'Stale data — sync halted',
      severity: 'warning',
      detail: 'Last successful sync was 4 hours ago. Auto-retry exhausted (3/3 attempts). Manual restart required.',
      lastDetected: '4 hours ago',
    },
  ],
  presentation: [
    {
      table: 'dim_customers',
      issue: 'Staleness threshold exceeded',
      severity: 'warning',
      detail: 'Destination table last refreshed 22 minutes ago; SLA requires < 15 minutes. L1 job queue is backed up.',
      lastDetected: '5 mins ago',
    },
  ],
};

export const MOCK_METRICS = {
  summary: {
    totalTables: 245,
    tablesInSyncPct: 94.2,
    tablesOutOfSync: 14,
    activeJobs: 3,
    failedJobs: 1,
  },
  schemas: [
    { name: 'public', inSyncPct: 98 },
    { name: 'analytics', inSyncPct: 85 },
    { name: 'staging', inSyncPct: 100 },
    { name: 'legacy', inSyncPct: 72 },
    { name: 'presentation', inSyncPct: 95 },
  ] as SchemaHealth[],
  tables: [
    {
      name: 'users', schema: 'public', status: 'In Sync', lastChecked: '10 mins ago',
      reason: undefined, remarks: undefined,
    },
    {
      name: 'orders', schema: 'public', status: 'In Sync', lastChecked: '12 mins ago',
      reason: undefined, remarks: undefined,
    },
    {
      name: 'daily_revenue', schema: 'analytics', status: 'Out of Sync', lastChecked: '2 mins ago',
      reason: 'Row count mismatch — source has 200 more rows than destination.',
      remarks: 'Re-run the analytics ingestion job from the last checkpoint. Verify ETL transformation logic for net_revenue_usd.',
    },
    {
      name: 'product_catalog', schema: 'legacy', status: 'Out of Sync', lastChecked: '1 hour ago',
      reason: 'Column type mismatch on unit_price: NUMERIC(12,4) in source vs VARCHAR(50) in destination causing cast failures.',
      remarks: 'Alter destination column to NUMERIC(12,4). Re-run full table sync. Add type-check validation to pipeline schema guard.',
    },
    {
      name: 'stg_events', schema: 'staging', status: 'In Sync', lastChecked: 'Just now',
      reason: undefined, remarks: undefined,
    },
    {
      name: 'dim_customers', schema: 'presentation', status: 'In Sync', lastChecked: '5 mins ago',
      reason: undefined, remarks: undefined,
    },
  ] as TableHealth[],
};

export const generateHeatmapData = (): ActivityDay[] => {
  const data: ActivityDay[] = [];
  const today = new Date('2026-03-18');
  for (let i = 89; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const count = Math.random() > 0.3 ? Math.floor(Math.random() * 10) + 1 : 0;
    data.push({
      date: d.toISOString().split('T')[0],
      count,
    });
  }
  return data;
};

export const MOCK_HEATMAP = generateHeatmapData();

// ── Historical schema breakdown snapshots ─────────────────────────────────

export interface HistoricalSnapshot {
  date: string;           // e.g. "2026-03-11"
  inSyncPct: number;
  issues: SchemaIssue[];
}

export const SCHEMA_HISTORY: Record<string, HistoricalSnapshot[]> = {
  public: [
    {
      date: '2026-03-17',
      inSyncPct: 96,
      issues: [
        { table: 'users', issue: 'Schema version drift', severity: 'warning', detail: '2 new columns not yet mirrored (added_at, verified_flag).', lastDetected: '1 day ago' },
        { table: 'sessions', issue: 'Index missing on destination', severity: 'warning', detail: 'idx_sessions_user_id present in source but absent in destination causing slow join queries.', lastDetected: '1 day ago' },
      ],
    },
    {
      date: '2026-03-10',
      inSyncPct: 100,
      issues: [],
    },
    {
      date: '2026-03-03',
      inSyncPct: 91,
      issues: [
        { table: 'users', issue: 'Constraint mismatch', severity: 'error', detail: 'NOT NULL constraint on `email` is missing in destination replica.', lastDetected: '8 days ago' },
      ],
    },
  ],
  analytics: [
    {
      date: '2026-03-17',
      inSyncPct: 78,
      issues: [
        { table: 'daily_revenue', issue: 'Row count mismatch', severity: 'error', detail: 'Source had 51 200 rows; destination had 50 900 — delta of 300.', lastDetected: '1 day ago' },
        { table: 'weekly_cohorts', issue: 'Transformation failure', severity: 'error', detail: 'dbt model cohort_retention failed on 2026-03-17 run — division by zero in retention_rate calculation.', lastDetected: '1 day ago' },
      ],
    },
    {
      date: '2026-03-10',
      inSyncPct: 92,
      issues: [
        { table: 'funnel_events', issue: 'Late-arriving data', severity: 'warning', detail: 'Events from EU cluster arriving ~40 min late, causing incorrect daily aggregates.', lastDetected: '8 days ago' },
      ],
    },
    {
      date: '2026-03-03',
      inSyncPct: 100,
      issues: [],
    },
    {
      date: '2026-02-24',
      inSyncPct: 88,
      issues: [
        { table: 'ad_impressions', issue: 'Duplicates in destination', severity: 'error', detail: 'Idempotency key missing — pipeline re-run on 2026-02-24 inserted 14 000 duplicate rows.', lastDetected: '15 days ago' },
      ],
    },
  ],
  legacy: [
    {
      date: '2026-03-17',
      inSyncPct: 65,
      issues: [
        { table: 'product_catalog', issue: 'Column type mismatch', severity: 'error', detail: 'unit_price NUMERIC(12,4) vs VARCHAR(50) — cast failures blocking inserts.', lastDetected: '1 day ago' },
        { table: 'order_history', issue: 'Duplicate PKs', severity: 'error', detail: '512 duplicate order_id values after partial retry on 2026-03-16.', lastDetected: '1 day ago' },
      ],
    },
    {
      date: '2026-03-10',
      inSyncPct: 72,
      issues: [
        { table: 'product_catalog', issue: 'Column type mismatch', severity: 'error', detail: 'Same type mismatch on unit_price, unresolved from previous sprint.', lastDetected: '8 days ago' },
      ],
    },
    {
      date: '2026-03-03',
      inSyncPct: 80,
      issues: [
        { table: 'inventory', issue: 'Stale data', severity: 'warning', detail: 'Sync halted for 6 hours on 2026-03-02 due to source DB maintenance window overrun.', lastDetected: '15 days ago' },
      ],
    },
  ],
  staging: [
    {
      date: '2026-03-17', inSyncPct: 100, issues: [],
    },
    {
      date: '2026-03-10', inSyncPct: 100, issues: [],
    },
    {
      date: '2026-03-03',
      inSyncPct: 97,
      issues: [
        { table: 'stg_events', issue: 'Schema drift', severity: 'warning', detail: 'Source added `user_agent` column on 2026-03-02; destination not yet updated.', lastDetected: '15 days ago' },
      ],
    },
  ],
  presentation: [
    {
      date: '2026-03-17',
      inSyncPct: 93,
      issues: [
        { table: 'dim_customers', issue: 'Staleness threshold exceeded', severity: 'warning', detail: 'Destination refreshed 28 min ago; SLA is 15 min.', lastDetected: '1 day ago' },
      ],
    },
    {
      date: '2026-03-10', inSyncPct: 95,
      issues: [
        { table: 'fact_orders', issue: 'Partial load', severity: 'warning', detail: 'Load job completed with 2 skipped batches due to memory pressure on destination cluster.', lastDetected: '8 days ago' },
      ],
    },
    {
      date: '2026-03-03', inSyncPct: 100, issues: [],
    },
  ],
};