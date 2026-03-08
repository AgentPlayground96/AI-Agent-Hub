export type AgentMgmtStatus = 'active' | 'running' | 'paused' | 'idle' | 'error' | 'terminated';

export type AdapterType = 'claude_local' | 'codex_local' | 'opencode_local' | 'cursor' | 'openclaw' | 'http';

export type AgentRole = 'ceo' | 'cto' | 'engineer' | 'researcher' | 'qa' | 'pm' | 'designer';

export interface ManagedAgent {
  id: string;
  name: string;
  role: AgentRole;
  title: string;
  adapter: AdapterType;
  status: AgentMgmtStatus;
  color: string;
  reportsTo: string | null;
  budget: number;
  spent: number;
  tokensUsed: number;
  heartbeatInterval: number;
  lastHeartbeat: string;
  description: string;
  skills: string[];
  totalRuns: number;
  successRate: number;
  avgRunTime: number;
  createdAt: string;
}

export interface HeartbeatRun {
  id: string;
  agentId: string;
  status: 'succeeded' | 'failed' | 'running' | 'queued' | 'timed_out' | 'cancelled';
  source: 'timer' | 'assignment' | 'on_demand';
  startedAt: string;
  finishedAt: string | null;
  durationMs: number | null;
  tokenCount: number;
  costCents: number;
  summary: string;
}

export interface ActivityEvent {
  id: string;
  type: 'agent_started' | 'agent_completed' | 'agent_failed' | 'issue_created' | 'issue_resolved' | 'budget_warning' | 'config_changed' | 'heartbeat';
  agentId: string | null;
  message: string;
  timestamp: string;
  metadata?: Record<string, string>;
}

export interface Issue {
  id: string;
  title: string;
  status: 'open' | 'in_progress' | 'done' | 'backlog';
  priority: 'urgent' | 'high' | 'medium' | 'low';
  assigneeId: string | null;
  createdAt: string;
  updatedAt: string;
}

export const ADAPTER_LABELS: Record<AdapterType, string> = {
  claude_local: 'Claude Code',
  codex_local: 'Codex',
  opencode_local: 'OpenCode',
  cursor: 'Cursor',
  openclaw: 'OpenClaw',
  http: 'HTTP',
};

export const ROLE_LABELS: Record<AgentRole, string> = {
  ceo: 'CEO',
  cto: 'CTO',
  engineer: 'Engineer',
  researcher: 'Researcher',
  qa: 'QA',
  pm: 'PM',
  designer: 'Designer',
};

const now = new Date();
function hoursAgo(h: number) {
  return new Date(now.getTime() - h * 3600000).toISOString();
}
function daysAgo(d: number) {
  return new Date(now.getTime() - d * 86400000).toISOString();
}

export const MANAGED_AGENTS: ManagedAgent[] = [
  {
    id: 'nova',
    name: 'Nova',
    role: 'ceo',
    title: 'Chief Strategy Officer',
    adapter: 'claude_local',
    status: 'active',
    color: '#06b6d4',
    reportsTo: null,
    budget: 5000,
    spent: 1247,
    tokensUsed: 2840000,
    heartbeatInterval: 300,
    lastHeartbeat: hoursAgo(0.1),
    description: 'Strategic task decomposition and execution planning. Coordinates all other agents and ensures alignment with business goals.',
    skills: ['Task Planning', 'Goal Alignment', 'Resource Allocation', 'Strategy'],
    totalRuns: 342,
    successRate: 98.5,
    avgRunTime: 45000,
    createdAt: daysAgo(30),
  },
  {
    id: 'atlas',
    name: 'Atlas',
    role: 'researcher',
    title: 'Lead Researcher',
    adapter: 'opencode_local',
    status: 'active',
    color: '#8b5cf6',
    reportsTo: 'nova',
    budget: 3000,
    spent: 892,
    tokensUsed: 1920000,
    heartbeatInterval: 600,
    lastHeartbeat: hoursAgo(0.3),
    description: 'Information retrieval, analysis, and knowledge synthesis. Searches documents and builds knowledge graphs.',
    skills: ['Web Search', 'Document Analysis', 'Knowledge Graphs', 'Data Extraction'],
    totalRuns: 256,
    successRate: 96.1,
    avgRunTime: 62000,
    createdAt: daysAgo(28),
  },
  {
    id: 'forge',
    name: 'Forge',
    role: 'engineer',
    title: 'Senior Engineer',
    adapter: 'cursor',
    status: 'running',
    color: '#10b981',
    reportsTo: 'nova',
    budget: 4000,
    spent: 2130,
    tokensUsed: 4100000,
    heartbeatInterval: 300,
    lastHeartbeat: hoursAgo(0.05),
    description: 'Code generation, API integration, and script execution. Handles all implementation tasks.',
    skills: ['Code Generation', 'API Integration', 'Debugging', 'Refactoring'],
    totalRuns: 489,
    successRate: 94.3,
    avgRunTime: 78000,
    createdAt: daysAgo(28),
  },
  {
    id: 'sentinel',
    name: 'Sentinel',
    role: 'qa',
    title: 'QA Lead',
    adapter: 'codex_local',
    status: 'idle',
    color: '#f59e0b',
    reportsTo: 'nova',
    budget: 2000,
    spent: 445,
    tokensUsed: 980000,
    heartbeatInterval: 900,
    lastHeartbeat: hoursAgo(0.8),
    description: 'Testing, validation, and anomaly detection. Runs test suites and checks for edge cases.',
    skills: ['Test Automation', 'Bug Detection', 'Performance Testing', 'Code Review'],
    totalRuns: 178,
    successRate: 99.4,
    avgRunTime: 35000,
    createdAt: daysAgo(25),
  },
  {
    id: 'oracle',
    name: 'Oracle',
    role: 'pm',
    title: 'Project Manager',
    adapter: 'claude_local',
    status: 'active',
    color: '#f43f5e',
    reportsTo: 'nova',
    budget: 2500,
    spent: 678,
    tokensUsed: 1540000,
    heartbeatInterval: 600,
    lastHeartbeat: hoursAgo(0.2),
    description: 'Quality review, summarization, and decision-making. Oversees deliverables and reports to stakeholders.',
    skills: ['Code Review', 'Quality Assurance', 'Report Generation', 'Decision Making'],
    totalRuns: 215,
    successRate: 97.7,
    avgRunTime: 52000,
    createdAt: daysAgo(26),
  },
];

export const HEARTBEAT_RUNS: HeartbeatRun[] = [
  { id: 'run-1', agentId: 'forge', status: 'running', source: 'assignment', startedAt: hoursAgo(0.1), finishedAt: null, durationMs: null, tokenCount: 12400, costCents: 186, summary: 'Implementing API endpoint for user profiles' },
  { id: 'run-2', agentId: 'nova', status: 'succeeded', source: 'timer', startedAt: hoursAgo(0.5), finishedAt: hoursAgo(0.4), durationMs: 42000, tokenCount: 8200, costCents: 123, summary: 'Reviewed sprint backlog and prioritized tasks' },
  { id: 'run-3', agentId: 'atlas', status: 'succeeded', source: 'assignment', startedAt: hoursAgo(1), finishedAt: hoursAgo(0.7), durationMs: 68000, tokenCount: 15600, costCents: 234, summary: 'Researched competitor pricing models' },
  { id: 'run-4', agentId: 'sentinel', status: 'succeeded', source: 'timer', startedAt: hoursAgo(1.5), finishedAt: hoursAgo(1.3), durationMs: 31000, tokenCount: 6800, costCents: 102, summary: 'Ran integration test suite - all 47 tests passed' },
  { id: 'run-5', agentId: 'oracle', status: 'succeeded', source: 'assignment', startedAt: hoursAgo(2), finishedAt: hoursAgo(1.8), durationMs: 54000, tokenCount: 11200, costCents: 168, summary: 'Reviewed PR #142 and approved with minor suggestions' },
  { id: 'run-6', agentId: 'forge', status: 'failed', source: 'assignment', startedAt: hoursAgo(3), finishedAt: hoursAgo(2.8), durationMs: 45000, tokenCount: 9800, costCents: 147, summary: 'Build failed: TypeScript error in auth module' },
  { id: 'run-7', agentId: 'nova', status: 'succeeded', source: 'timer', startedAt: hoursAgo(4), finishedAt: hoursAgo(3.8), durationMs: 38000, tokenCount: 7400, costCents: 111, summary: 'Daily standup summary generated' },
  { id: 'run-8', agentId: 'atlas', status: 'succeeded', source: 'on_demand', startedAt: hoursAgo(5), finishedAt: hoursAgo(4.6), durationMs: 72000, tokenCount: 18200, costCents: 273, summary: 'Deep dive analysis on user engagement metrics' },
  { id: 'run-9', agentId: 'forge', status: 'succeeded', source: 'assignment', startedAt: hoursAgo(6), finishedAt: hoursAgo(5.5), durationMs: 84000, tokenCount: 22400, costCents: 336, summary: 'Implemented WebSocket real-time notifications' },
  { id: 'run-10', agentId: 'sentinel', status: 'succeeded', source: 'timer', startedAt: hoursAgo(8), finishedAt: hoursAgo(7.7), durationMs: 28000, tokenCount: 5200, costCents: 78, summary: 'Security audit scan completed - no vulnerabilities found' },
];

export const ACTIVITY_EVENTS: ActivityEvent[] = [
  { id: 'act-1', type: 'agent_started', agentId: 'forge', message: 'Forge started working on "Implement user profiles API"', timestamp: hoursAgo(0.1) },
  { id: 'act-2', type: 'agent_completed', agentId: 'nova', message: 'Nova completed sprint backlog review', timestamp: hoursAgo(0.4) },
  { id: 'act-3', type: 'issue_resolved', agentId: 'forge', message: 'Issue #89 "Add pagination to list endpoints" resolved', timestamp: hoursAgo(0.6) },
  { id: 'act-4', type: 'agent_completed', agentId: 'atlas', message: 'Atlas completed competitor analysis research', timestamp: hoursAgo(0.7) },
  { id: 'act-5', type: 'heartbeat', agentId: 'sentinel', message: 'Sentinel heartbeat: all systems nominal', timestamp: hoursAgo(0.8) },
  { id: 'act-6', type: 'agent_completed', agentId: 'oracle', message: 'Oracle approved PR #142 with suggestions', timestamp: hoursAgo(1.8) },
  { id: 'act-7', type: 'agent_failed', agentId: 'forge', message: 'Forge run failed: TypeScript compilation error', timestamp: hoursAgo(2.8) },
  { id: 'act-8', type: 'budget_warning', agentId: 'forge', message: 'Forge has used 53% of monthly budget', timestamp: hoursAgo(3) },
  { id: 'act-9', type: 'issue_created', agentId: 'nova', message: 'Nova created issue #91 "Optimize database queries"', timestamp: hoursAgo(3.5) },
  { id: 'act-10', type: 'config_changed', agentId: 'sentinel', message: 'Sentinel heartbeat interval changed from 15min to 10min', timestamp: hoursAgo(5) },
  { id: 'act-11', type: 'agent_completed', agentId: 'forge', message: 'Forge completed WebSocket notifications implementation', timestamp: hoursAgo(5.5) },
  { id: 'act-12', type: 'agent_completed', agentId: 'atlas', message: 'Atlas completed user engagement analysis', timestamp: hoursAgo(4.6) },
];

export const ISSUES: Issue[] = [
  { id: 'ISS-91', title: 'Optimize database queries', status: 'open', priority: 'high', assigneeId: 'forge', createdAt: hoursAgo(3.5), updatedAt: hoursAgo(3.5) },
  { id: 'ISS-90', title: 'Add rate limiting to API', status: 'in_progress', priority: 'urgent', assigneeId: 'forge', createdAt: daysAgo(1), updatedAt: hoursAgo(2) },
  { id: 'ISS-89', title: 'Add pagination to list endpoints', status: 'done', priority: 'medium', assigneeId: 'forge', createdAt: daysAgo(2), updatedAt: hoursAgo(0.6) },
  { id: 'ISS-88', title: 'Research competitor pricing', status: 'done', priority: 'medium', assigneeId: 'atlas', createdAt: daysAgo(2), updatedAt: hoursAgo(0.7) },
  { id: 'ISS-87', title: 'Review Q1 performance metrics', status: 'in_progress', priority: 'low', assigneeId: 'oracle', createdAt: daysAgo(3), updatedAt: daysAgo(1) },
  { id: 'ISS-86', title: 'Set up CI/CD pipeline', status: 'done', priority: 'high', assigneeId: 'forge', createdAt: daysAgo(5), updatedAt: daysAgo(3) },
  { id: 'ISS-85', title: 'Security vulnerability audit', status: 'done', priority: 'urgent', assigneeId: 'sentinel', createdAt: daysAgo(4), updatedAt: hoursAgo(7.7) },
];

export function formatCents(cents: number): string {
  return '$' + (cents / 100).toFixed(2);
}

export function formatTokens(tokens: number): string {
  if (tokens >= 1000000) return (tokens / 1000000).toFixed(1) + 'M';
  if (tokens >= 1000) return (tokens / 1000).toFixed(0) + 'K';
  return tokens.toString();
}

export function relativeTime(isoString: string): string {
  const diff = Date.now() - new Date(isoString).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
