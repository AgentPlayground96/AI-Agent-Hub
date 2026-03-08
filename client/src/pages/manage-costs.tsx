import { useState, useMemo } from 'react';
import ManageLayout from '@/components/manage-layout';
import {
  MANAGED_AGENTS, HEARTBEAT_RUNS,
  formatCents, formatTokens
} from '@/lib/management-data';
import { DollarSign, TrendingUp, Zap, Clock } from 'lucide-react';

type DatePreset = 'mtd' | '7d' | '30d' | 'ytd' | 'all';

const PRESET_LABELS: Record<DatePreset, string> = {
  mtd: 'Month to Date',
  '7d': 'Last 7 Days',
  '30d': 'Last 30 Days',
  ytd: 'Year to Date',
  all: 'All Time',
};

export default function ManageCosts() {
  const [preset, setPreset] = useState<DatePreset>('30d');

  const totalSpent = MANAGED_AGENTS.reduce((s, a) => s + a.spent, 0);
  const totalBudget = MANAGED_AGENTS.reduce((s, a) => s + a.budget, 0);
  const totalTokens = MANAGED_AGENTS.reduce((s, a) => s + a.tokensUsed, 0);
  const totalRuns = HEARTBEAT_RUNS.length;
  const avgCostPerRun = totalRuns > 0 ? Math.round(HEARTBEAT_RUNS.reduce((s, r) => s + r.costCents, 0) / totalRuns) : 0;

  const sortedBySpend = useMemo(() => {
    return [...MANAGED_AGENTS].sort((a, b) => b.spent - a.spent);
  }, []);

  return (
    <ManageLayout>
      <div className="p-6 max-w-5xl mx-auto space-y-6" data-testid="manage-costs">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-foreground" data-testid="text-page-title">Costs</h1>
            <p className="text-xs text-muted-foreground mt-0.5">Token usage and budget tracking</p>
          </div>
          <div className="flex items-center gap-0.5 bg-muted/20 rounded-md p-0.5">
            {(Object.keys(PRESET_LABELS) as DatePreset[]).map(key => (
              <button
                key={key}
                onClick={() => setPreset(key)}
                className={`px-2.5 py-1 text-[11px] rounded-md transition-colors ${
                  preset === key
                    ? 'bg-cyan-500/15 text-cyan-400 font-medium'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                data-testid={`button-preset-${key}`}
              >
                {key.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-4 rounded-lg border border-border/30 bg-card/40">
            <div className="flex items-center gap-1.5 mb-2">
              <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Total Spent</span>
            </div>
            <div className="text-xl font-bold text-foreground">{formatCents(totalSpent)}</div>
            <div className="text-[10px] text-muted-foreground">of {formatCents(totalBudget)} budget</div>
          </div>
          <div className="p-4 rounded-lg border border-border/30 bg-card/40">
            <div className="flex items-center gap-1.5 mb-2">
              <Zap className="w-3.5 h-3.5 text-violet-400" />
              <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Tokens Used</span>
            </div>
            <div className="text-xl font-bold text-foreground">{formatTokens(totalTokens)}</div>
            <div className="text-[10px] text-muted-foreground">Across all agents</div>
          </div>
          <div className="p-4 rounded-lg border border-border/30 bg-card/40">
            <div className="flex items-center gap-1.5 mb-2">
              <TrendingUp className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Avg Cost/Run</span>
            </div>
            <div className="text-xl font-bold text-foreground">{formatCents(avgCostPerRun)}</div>
            <div className="text-[10px] text-muted-foreground">{totalRuns} total runs</div>
          </div>
          <div className="p-4 rounded-lg border border-border/30 bg-card/40">
            <div className="flex items-center gap-1.5 mb-2">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Budget Used</span>
            </div>
            <div className="text-xl font-bold text-foreground">{Math.round((totalSpent / totalBudget) * 100)}%</div>
            <div className="w-full h-1 rounded-full bg-muted/30 mt-1.5 overflow-hidden">
              <div className="h-full rounded-full bg-emerald-400" style={{ width: `${Math.min((totalSpent / totalBudget) * 100, 100)}%` }} />
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-border/30 bg-card/40">
          <div className="px-4 py-3 border-b border-border/30">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Cost by Agent</h3>
          </div>
          <div className="divide-y divide-border/20">
            {sortedBySpend.map(agent => {
              const pct = Math.round((agent.spent / agent.budget) * 100);
              return (
                <div key={agent.id} className="flex items-center gap-3 px-4 py-3" data-testid={`row-cost-${agent.id}`}>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0" style={{ backgroundColor: agent.color + '20', color: agent.color }}>
                    {agent.name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-foreground">{agent.name}</span>
                      <span className="text-[10px] text-muted-foreground">{agent.title}</span>
                    </div>
                    <div className="flex items-center gap-3 mt-1.5">
                      <div className="flex-1 h-1 rounded-full bg-muted/30 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${pct > 80 ? 'bg-red-400' : pct > 50 ? 'bg-amber-400' : 'bg-emerald-400'}`}
                          style={{ width: `${Math.min(pct, 100)}%` }}
                        />
                      </div>
                      <span className={`text-[10px] font-medium shrink-0 ${pct > 80 ? 'text-red-400' : pct > 50 ? 'text-amber-400' : 'text-emerald-400'}`}>
                        {pct}%
                      </span>
                    </div>
                  </div>
                  <div className="text-right shrink-0 ml-4">
                    <div className="text-sm font-medium text-foreground">{formatCents(agent.spent)}</div>
                    <div className="text-[10px] text-muted-foreground">of {formatCents(agent.budget)}</div>
                  </div>
                  <div className="text-right shrink-0 ml-2">
                    <div className="text-[11px] text-muted-foreground">{formatTokens(agent.tokensUsed)}</div>
                    <div className="text-[10px] text-muted-foreground/60">tokens</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-lg border border-border/30 bg-card/40">
          <div className="px-4 py-3 border-b border-border/30">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Recent Run Costs</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border/20">
                  <th className="text-left px-4 py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Agent</th>
                  <th className="text-left px-4 py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Summary</th>
                  <th className="text-right px-4 py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Tokens</th>
                  <th className="text-right px-4 py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Cost</th>
                  <th className="text-right px-4 py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/10">
                {HEARTBEAT_RUNS.map(run => {
                  const agent = MANAGED_AGENTS.find(a => a.id === run.agentId);
                  return (
                    <tr key={run.id} className="hover:bg-muted/10" data-testid={`row-run-cost-${run.id}`}>
                      <td className="px-4 py-2.5">
                        <span className="font-medium" style={{ color: agent?.color }}>{agent?.name}</span>
                      </td>
                      <td className="px-4 py-2.5 text-foreground/80 max-w-xs truncate">{run.summary}</td>
                      <td className="px-4 py-2.5 text-right text-muted-foreground">{formatTokens(run.tokenCount)}</td>
                      <td className="px-4 py-2.5 text-right text-foreground font-medium">{formatCents(run.costCents)}</td>
                      <td className="px-4 py-2.5 text-right">
                        <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                          run.status === 'succeeded' ? 'text-emerald-400 bg-emerald-400/10' :
                          run.status === 'failed' ? 'text-red-400 bg-red-400/10' :
                          run.status === 'running' ? 'text-cyan-400 bg-cyan-400/10' :
                          'text-neutral-400 bg-neutral-400/10'
                        }`}>{run.status}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </ManageLayout>
  );
}
