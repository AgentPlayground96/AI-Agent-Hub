import { useParams, useLocation } from 'wouter';
import { motion } from 'framer-motion';
import {
  ArrowLeft, Play, Pause, RotateCcw, Settings, Clock,
  CheckCircle2, XCircle, Loader2, Timer, Slash, Zap,
  DollarSign, Activity, Bot, Shield
} from 'lucide-react';
import ManageLayout from '@/components/manage-layout';
import {
  MANAGED_AGENTS, HEARTBEAT_RUNS, ACTIVITY_EVENTS, ISSUES,
  ADAPTER_LABELS, ROLE_LABELS, formatCents, formatTokens, relativeTime
} from '@/lib/management-data';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Link } from 'wouter';

const STATUS_LABEL: Record<string, { text: string; cls: string }> = {
  active: { text: 'Active', cls: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20' },
  running: { text: 'Running', cls: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20' },
  idle: { text: 'Idle', cls: 'text-amber-400 bg-amber-400/10 border-amber-400/20' },
  paused: { text: 'Paused', cls: 'text-amber-400 bg-amber-400/10 border-amber-400/20' },
  error: { text: 'Error', cls: 'text-red-400 bg-red-400/10 border-red-400/20' },
  terminated: { text: 'Terminated', cls: 'text-neutral-400 bg-neutral-400/10 border-neutral-400/20' },
};

const RUN_STATUS: Record<string, { icon: typeof CheckCircle2; color: string; label: string }> = {
  succeeded: { icon: CheckCircle2, color: 'text-emerald-400', label: 'Succeeded' },
  failed: { icon: XCircle, color: 'text-red-400', label: 'Failed' },
  running: { icon: Loader2, color: 'text-cyan-400', label: 'Running' },
  queued: { icon: Clock, color: 'text-amber-400', label: 'Queued' },
  timed_out: { icon: Timer, color: 'text-orange-400', label: 'Timed Out' },
  cancelled: { icon: Slash, color: 'text-neutral-400', label: 'Cancelled' },
};

const SOURCE_LABELS: Record<string, string> = {
  timer: 'Timer',
  assignment: 'Assignment',
  on_demand: 'On-demand',
};

const PRIORITY_COLORS: Record<string, string> = {
  urgent: 'text-red-400 bg-red-400/10',
  high: 'text-orange-400 bg-orange-400/10',
  medium: 'text-amber-400 bg-amber-400/10',
  low: 'text-blue-400 bg-blue-400/10',
};

const ISSUE_STATUS_COLORS: Record<string, string> = {
  open: 'text-cyan-400 bg-cyan-400/10',
  in_progress: 'text-violet-400 bg-violet-400/10',
  done: 'text-emerald-400 bg-emerald-400/10',
  backlog: 'text-neutral-400 bg-neutral-400/10',
};

function StatBox({ label, value, sub, icon: Icon }: { label: string; value: string; sub?: string; icon: typeof Bot }) {
  return (
    <div className="p-3 rounded-lg bg-muted/20 border border-border/20">
      <div className="flex items-center gap-1.5 mb-1">
        <Icon className="w-3 h-3 text-muted-foreground/60" />
        <span className="text-[10px] text-muted-foreground uppercase tracking-wider">{label}</span>
      </div>
      <div className="text-base font-bold text-foreground">{value}</div>
      {sub && <div className="text-[10px] text-muted-foreground">{sub}</div>}
    </div>
  );
}

export default function ManageAgentDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const agent = MANAGED_AGENTS.find(a => a.id === id);

  if (!agent) {
    return (
      <ManageLayout>
        <div className="flex items-center justify-center h-full text-muted-foreground">Agent not found</div>
      </ManageLayout>
    );
  }

  const status = STATUS_LABEL[agent.status];
  const runs = HEARTBEAT_RUNS.filter(r => r.agentId === agent.id);
  const events = ACTIVITY_EVENTS.filter(e => e.agentId === agent.id);
  const issues = ISSUES.filter(i => i.assigneeId === agent.id);
  const reportsTo = agent.reportsTo ? MANAGED_AGENTS.find(a => a.id === agent.reportsTo) : null;
  const directReports = MANAGED_AGENTS.filter(a => a.reportsTo === agent.id);
  const budgetPct = Math.round((agent.spent / agent.budget) * 100);

  return (
    <ManageLayout>
      <div className="p-6 max-w-5xl mx-auto space-y-6" data-testid="manage-agent-detail">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/manage/agents')} className="p-1.5 rounded-md hover:bg-muted/30 text-muted-foreground transition-colors" data-testid="button-back">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold" style={{ backgroundColor: agent.color + '20', color: agent.color }}>
            {agent.name[0]}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-foreground" data-testid="text-agent-name">{agent.name}</h1>
              <span className={`text-[11px] px-2 py-0.5 rounded border ${status?.cls}`}>{status?.text}</span>
            </div>
            <div className="text-xs text-muted-foreground">{agent.title} &middot; {ADAPTER_LABELS[agent.adapter]} &middot; {ROLE_LABELS[agent.role]}</div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" data-testid="button-pause">
              <Pause className="w-3.5 h-3.5 mr-1" />
              Pause
            </Button>
            <Button variant="outline" size="sm" data-testid="button-restart">
              <RotateCcw className="w-3.5 h-3.5 mr-1" />
              Restart
            </Button>
            <Button size="sm" data-testid="button-run-now">
              <Play className="w-3.5 h-3.5 mr-1" />
              Run Now
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatBox label="Total Runs" value={agent.totalRuns.toString()} sub="Last 30 days" icon={Activity} />
          <StatBox label="Success Rate" value={`${agent.successRate}%`} icon={Shield} />
          <StatBox label="Tokens Used" value={formatTokens(agent.tokensUsed)} icon={Zap} />
          <StatBox label="Avg Run Time" value={`${(agent.avgRunTime / 1000).toFixed(0)}s`} icon={Clock} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 space-y-4">
            <div className="rounded-lg border border-border/30 bg-card/40 p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">About</h3>
              <p className="text-sm text-foreground/80 leading-relaxed">{agent.description}</p>
              <div className="flex flex-wrap gap-1.5 mt-3">
                {agent.skills.map(skill => (
                  <span key={skill} className="text-[10px] px-2 py-0.5 rounded-full bg-muted/30 text-muted-foreground border border-border/20">{skill}</span>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-border/30 bg-card/40">
              <div className="px-4 py-3 border-b border-border/30">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Heartbeat Runs</h3>
              </div>
              <div className="divide-y divide-border/20">
                {runs.map(run => {
                  const rs = RUN_STATUS[run.status] || RUN_STATUS.succeeded;
                  const RunIcon = rs.icon;
                  return (
                    <div key={run.id} className="flex items-center gap-3 px-4 py-3" data-testid={`row-run-${run.id}`}>
                      <RunIcon className={`w-4 h-4 ${rs.color} shrink-0 ${run.status === 'running' ? 'animate-spin' : ''}`} />
                      <div className="flex-1 min-w-0">
                        <div className="text-xs text-foreground">{run.summary}</div>
                        <div className="flex items-center gap-2 mt-0.5 text-[10px] text-muted-foreground">
                          <span>{rs.label}</span>
                          <span>&middot;</span>
                          <span>{SOURCE_LABELS[run.source]}</span>
                          <span>&middot;</span>
                          <span>{relativeTime(run.startedAt)}</span>
                          {run.durationMs && <><span>&middot;</span><span>{(run.durationMs / 1000).toFixed(0)}s</span></>}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-[11px] text-foreground">{formatCents(run.costCents)}</div>
                        <div className="text-[10px] text-muted-foreground">{formatTokens(run.tokenCount)} tokens</div>
                      </div>
                    </div>
                  );
                })}
                {runs.length === 0 && (
                  <div className="py-8 text-center text-xs text-muted-foreground">No runs recorded</div>
                )}
              </div>
            </div>

            <div className="rounded-lg border border-border/30 bg-card/40">
              <div className="px-4 py-3 border-b border-border/30">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Assigned Issues</h3>
              </div>
              <div className="divide-y divide-border/20">
                {issues.map(issue => (
                  <div key={issue.id} className="flex items-center gap-3 px-4 py-2.5" data-testid={`row-issue-${issue.id}`}>
                    <span className="text-[11px] text-muted-foreground font-mono shrink-0">{issue.id}</span>
                    <span className="text-xs text-foreground flex-1 truncate">{issue.title}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded ${ISSUE_STATUS_COLORS[issue.status]}`}>{issue.status.replace('_', ' ')}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded ${PRIORITY_COLORS[issue.priority]}`}>{issue.priority}</span>
                  </div>
                ))}
                {issues.length === 0 && (
                  <div className="py-6 text-center text-xs text-muted-foreground">No issues assigned</div>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-lg border border-border/30 bg-card/40 p-4 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Budget</h3>
              <div className="flex items-end justify-between">
                <div>
                  <div className="text-xl font-bold text-foreground">{formatCents(agent.spent)}</div>
                  <div className="text-[10px] text-muted-foreground">of {formatCents(agent.budget)} monthly</div>
                </div>
                <div className={`text-sm font-bold ${budgetPct > 80 ? 'text-red-400' : budgetPct > 50 ? 'text-amber-400' : 'text-emerald-400'}`}>
                  {budgetPct}%
                </div>
              </div>
              <div className="w-full h-1.5 rounded-full bg-muted/30 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${budgetPct > 80 ? 'bg-red-400' : budgetPct > 50 ? 'bg-amber-400' : 'bg-emerald-400'}`}
                  style={{ width: `${Math.min(budgetPct, 100)}%` }}
                />
              </div>
            </div>

            <div className="rounded-lg border border-border/30 bg-card/40 p-4 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Configuration</h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Adapter</span>
                  <span className="text-foreground">{ADAPTER_LABELS[agent.adapter]}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Heartbeat</span>
                  <span className="text-foreground">Every {agent.heartbeatInterval / 60}min</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Last Heartbeat</span>
                  <span className="text-foreground">{relativeTime(agent.lastHeartbeat)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Created</span>
                  <span className="text-foreground">{new Date(agent.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-border/30 bg-card/40 p-4 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Org</h3>
              {reportsTo && (
                <div>
                  <span className="text-[10px] text-muted-foreground">Reports to</span>
                  <Link href={`/manage/agents/${reportsTo.id}`}>
                    <div className="flex items-center gap-2 mt-1 p-2 rounded-md hover:bg-muted/20 transition-colors cursor-pointer" data-testid="link-reports-to">
                      <div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold" style={{ backgroundColor: reportsTo.color + '20', color: reportsTo.color }}>
                        {reportsTo.name[0]}
                      </div>
                      <span className="text-xs text-foreground">{reportsTo.name}</span>
                    </div>
                  </Link>
                </div>
              )}
              {directReports.length > 0 && (
                <div>
                  <span className="text-[10px] text-muted-foreground">Direct reports ({directReports.length})</span>
                  <div className="space-y-0.5 mt-1">
                    {directReports.map(dr => (
                      <Link key={dr.id} href={`/manage/agents/${dr.id}`}>
                        <div className="flex items-center gap-2 p-2 rounded-md hover:bg-muted/20 transition-colors cursor-pointer">
                          <div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold" style={{ backgroundColor: dr.color + '20', color: dr.color }}>
                            {dr.name[0]}
                          </div>
                          <span className="text-xs text-foreground">{dr.name}</span>
                          <span className="text-[10px] text-muted-foreground ml-auto">{dr.title}</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-lg border border-border/30 bg-card/40">
              <div className="px-4 py-3 border-b border-border/30">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Activity</h3>
              </div>
              <div className="divide-y divide-border/20">
                {events.slice(0, 5).map(event => (
                  <div key={event.id} className="px-4 py-2.5">
                    <div className="text-[11px] text-foreground/80">{event.message}</div>
                    <div className="text-[10px] text-muted-foreground mt-0.5">{relativeTime(event.timestamp)}</div>
                  </div>
                ))}
                {events.length === 0 && (
                  <div className="py-6 text-center text-xs text-muted-foreground">No activity</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </ManageLayout>
  );
}
