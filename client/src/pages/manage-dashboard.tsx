import { Link } from 'wouter';
import { motion } from 'framer-motion';
import {
  Bot, DollarSign, Activity, CheckCircle2, XCircle,
  Clock, Loader2, TrendingUp, Zap, ArrowRight
} from 'lucide-react';
import ManageLayout from '@/components/manage-layout';
import {
  MANAGED_AGENTS, HEARTBEAT_RUNS, ACTIVITY_EVENTS,
  ADAPTER_LABELS, formatCents, formatTokens, relativeTime
} from '@/lib/management-data';

const STATUS_DOT: Record<string, string> = {
  active: 'bg-emerald-400',
  running: 'bg-cyan-400 animate-pulse',
  idle: 'bg-amber-400',
  paused: 'bg-amber-400',
  error: 'bg-red-400',
  terminated: 'bg-neutral-400',
};

const RUN_ICONS: Record<string, { icon: typeof CheckCircle2; color: string }> = {
  succeeded: { icon: CheckCircle2, color: 'text-emerald-400' },
  failed: { icon: XCircle, color: 'text-red-400' },
  running: { icon: Loader2, color: 'text-cyan-400' },
  queued: { icon: Clock, color: 'text-amber-400' },
  timed_out: { icon: Clock, color: 'text-orange-400' },
  cancelled: { icon: XCircle, color: 'text-neutral-400' },
};

const EVENT_COLORS: Record<string, string> = {
  agent_started: 'text-cyan-400',
  agent_completed: 'text-emerald-400',
  agent_failed: 'text-red-400',
  issue_created: 'text-violet-400',
  issue_resolved: 'text-emerald-400',
  budget_warning: 'text-amber-400',
  config_changed: 'text-blue-400',
  heartbeat: 'text-muted-foreground',
};

function MetricCard({ label, value, sub, icon: Icon, color }: {
  label: string; value: string; sub?: string; icon: typeof Bot; color: string;
}) {
  return (
    <div className="p-4 rounded-lg border border-border/30 bg-card/40" data-testid={`metric-${label.toLowerCase().replace(/\s/g, '-')}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">{label}</span>
        <div className={`w-7 h-7 rounded flex items-center justify-center bg-opacity-10`} style={{ backgroundColor: color + '15' }}>
          <Icon className="w-3.5 h-3.5" style={{ color }} />
        </div>
      </div>
      <div className="text-xl font-bold text-foreground">{value}</div>
      {sub && <div className="text-[11px] text-muted-foreground mt-0.5">{sub}</div>}
    </div>
  );
}

export default function ManageDashboard() {
  const totalSpent = MANAGED_AGENTS.reduce((s, a) => s + a.spent, 0);
  const totalBudget = MANAGED_AGENTS.reduce((s, a) => s + a.budget, 0);
  const activeCount = MANAGED_AGENTS.filter(a => a.status === 'active' || a.status === 'running').length;
  const totalRuns = MANAGED_AGENTS.reduce((s, a) => s + a.totalRuns, 0);
  const avgSuccess = (MANAGED_AGENTS.reduce((s, a) => s + a.successRate, 0) / MANAGED_AGENTS.length).toFixed(1);
  const liveRuns = HEARTBEAT_RUNS.filter(r => r.status === 'running');

  return (
    <ManageLayout>
      <div className="p-6 max-w-6xl mx-auto space-y-6" data-testid="manage-dashboard">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-foreground" data-testid="text-page-title">Dashboard</h1>
            <p className="text-xs text-muted-foreground mt-0.5">AI Agent Command Center overview</p>
          </div>
          {liveRuns.length > 0 && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-cyan-500/10">
              <Loader2 className="w-3 h-3 text-cyan-400 animate-spin" />
              <span className="text-xs text-cyan-400 font-medium">{liveRuns.length} live run{liveRuns.length > 1 ? 's' : ''}</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <MetricCard label="Active Agents" value={`${activeCount}/${MANAGED_AGENTS.length}`} sub="All systems operational" icon={Bot} color="#06b6d4" />
          <MetricCard label="Total Spent" value={formatCents(totalSpent)} sub={`of ${formatCents(totalBudget)} budget`} icon={DollarSign} color="#10b981" />
          <MetricCard label="Total Runs" value={totalRuns.toLocaleString()} sub="Last 30 days" icon={Activity} color="#8b5cf6" />
          <MetricCard label="Success Rate" value={`${avgSuccess}%`} sub="Across all agents" icon={TrendingUp} color="#f59e0b" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 space-y-4">
            <div className="rounded-lg border border-border/30 bg-card/40">
              <div className="flex items-center justify-between px-4 py-3 border-b border-border/30">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Agents</span>
                <Link href="/manage/agents">
                  <span className="text-[11px] text-cyan-400 hover:text-cyan-300 cursor-pointer flex items-center gap-1" data-testid="link-view-all-agents">
                    View all <ArrowRight className="w-3 h-3" />
                  </span>
                </Link>
              </div>
              <div className="divide-y divide-border/20">
                {MANAGED_AGENTS.map(agent => (
                  <Link key={agent.id} href={`/manage/agents/${agent.id}`}>
                    <div className="flex items-center gap-3 px-4 py-3 hover:bg-muted/20 transition-colors cursor-pointer" data-testid={`row-agent-${agent.id}`}>
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold" style={{ backgroundColor: agent.color + '20', color: agent.color }}>
                        {agent.name[0]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-foreground">{agent.name}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted/40 text-muted-foreground">{agent.title}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] text-muted-foreground">{ADAPTER_LABELS[agent.adapter]}</span>
                          <span className="text-[10px] text-muted-foreground/50">|</span>
                          <span className="text-[10px] text-muted-foreground">{agent.totalRuns} runs</span>
                          <span className="text-[10px] text-muted-foreground/50">|</span>
                          <span className="text-[10px] text-muted-foreground">{agent.successRate}% success</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <div className="text-right">
                          <div className="text-xs font-medium text-foreground">{formatCents(agent.spent)}</div>
                          <div className="text-[10px] text-muted-foreground">of {formatCents(agent.budget)}</div>
                        </div>
                        <div className={`w-2 h-2 rounded-full ${STATUS_DOT[agent.status] || 'bg-neutral-400'}`} />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-border/30 bg-card/40">
              <div className="px-4 py-3 border-b border-border/30">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Recent Runs</span>
              </div>
              <div className="divide-y divide-border/20">
                {HEARTBEAT_RUNS.slice(0, 6).map(run => {
                  const runCfg = RUN_ICONS[run.status] || RUN_ICONS.succeeded;
                  const RunIcon = runCfg.icon;
                  const agent = MANAGED_AGENTS.find(a => a.id === run.agentId);
                  return (
                    <div key={run.id} className="flex items-center gap-3 px-4 py-2.5" data-testid={`row-run-${run.id}`}>
                      <RunIcon className={`w-4 h-4 ${runCfg.color} shrink-0 ${run.status === 'running' ? 'animate-spin' : ''}`} />
                      <div className="flex-1 min-w-0">
                        <div className="text-xs text-foreground truncate">{run.summary}</div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] font-medium" style={{ color: agent?.color }}>{agent?.name}</span>
                          <span className="text-[10px] text-muted-foreground">{relativeTime(run.startedAt)}</span>
                          {run.durationMs && (
                            <span className="text-[10px] text-muted-foreground">{(run.durationMs / 1000).toFixed(0)}s</span>
                          )}
                        </div>
                      </div>
                      <span className="text-[10px] text-muted-foreground shrink-0">{formatCents(run.costCents)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-lg border border-border/30 bg-card/40">
              <div className="flex items-center justify-between px-4 py-3 border-b border-border/30">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Activity</span>
                <Link href="/manage/activity">
                  <span className="text-[11px] text-cyan-400 hover:text-cyan-300 cursor-pointer" data-testid="link-view-all-activity">View all</span>
                </Link>
              </div>
              <div className="divide-y divide-border/20 max-h-[500px] overflow-y-auto scrollbar-thin">
                {ACTIVITY_EVENTS.map(event => {
                  const agent = event.agentId ? MANAGED_AGENTS.find(a => a.id === event.agentId) : null;
                  return (
                    <div key={event.id} className="px-4 py-2.5" data-testid={`row-activity-${event.id}`}>
                      <div className={`text-[11px] ${EVENT_COLORS[event.type] || 'text-muted-foreground'}`}>
                        {event.message}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        {agent && (
                          <span className="text-[10px] font-medium" style={{ color: agent.color }}>{agent.name}</span>
                        )}
                        <span className="text-[10px] text-muted-foreground">{relativeTime(event.timestamp)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </ManageLayout>
  );
}
