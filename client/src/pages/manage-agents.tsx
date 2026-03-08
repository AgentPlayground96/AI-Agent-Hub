import { useState } from 'react';
import { Link } from 'wouter';
import { motion } from 'framer-motion';
import {
  Bot, Plus, Search, List, GitBranch, Filter,
  CheckCircle2, XCircle, Clock, Loader2
} from 'lucide-react';
import ManageLayout from '@/components/manage-layout';
import {
  MANAGED_AGENTS, HEARTBEAT_RUNS, ADAPTER_LABELS, ROLE_LABELS,
  formatCents, formatTokens, relativeTime, type ManagedAgent, type AgentMgmtStatus
} from '@/lib/management-data';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const STATUS_DOT: Record<string, string> = {
  active: 'bg-emerald-400',
  running: 'bg-cyan-400 animate-pulse',
  idle: 'bg-amber-400',
  paused: 'bg-amber-400',
  error: 'bg-red-400',
  terminated: 'bg-neutral-400',
};

const STATUS_LABEL: Record<string, { text: string; cls: string }> = {
  active: { text: 'Active', cls: 'text-emerald-400 bg-emerald-400/10' },
  running: { text: 'Running', cls: 'text-cyan-400 bg-cyan-400/10' },
  idle: { text: 'Idle', cls: 'text-amber-400 bg-amber-400/10' },
  paused: { text: 'Paused', cls: 'text-amber-400 bg-amber-400/10' },
  error: { text: 'Error', cls: 'text-red-400 bg-red-400/10' },
  terminated: { text: 'Terminated', cls: 'text-neutral-400 bg-neutral-400/10' },
};

type FilterTab = 'all' | 'active' | 'idle' | 'error';

function OrgTreeNode({ agent, depth = 0 }: { agent: ManagedAgent; depth?: number }) {
  const reports = MANAGED_AGENTS.filter(a => a.reportsTo === agent.id);
  const status = STATUS_LABEL[agent.status];
  const liveRun = HEARTBEAT_RUNS.find(r => r.agentId === agent.id && r.status === 'running');

  return (
    <div style={{ marginLeft: depth * 24 }}>
      <Link href={`/manage/agents/${agent.id}`}>
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: depth * 0.05 }}
          className="flex items-center gap-3 px-3 py-2.5 rounded-md hover:bg-muted/20 transition-colors cursor-pointer group"
          data-testid={`org-node-${agent.id}`}
        >
          {depth > 0 && (
            <div className="flex items-center gap-1 text-muted-foreground/30 shrink-0">
              <div className="w-3 h-px bg-border/40" />
              <GitBranch className="w-3 h-3" />
            </div>
          )}

          <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0" style={{ backgroundColor: agent.color + '20', color: agent.color }}>
            {agent.name[0]}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-foreground">{agent.name}</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded ${status?.cls}`}>{status?.text}</span>
              {liveRun && (
                <span className="flex items-center gap-1 text-[10px] text-cyan-400">
                  <Loader2 className="w-2.5 h-2.5 animate-spin" />
                  Running
                </span>
              )}
            </div>
            <div className="text-[11px] text-muted-foreground">{agent.title} &middot; {ADAPTER_LABELS[agent.adapter]}</div>
          </div>

          <div className="text-right shrink-0 opacity-60 group-hover:opacity-100 transition-opacity">
            <div className="text-[11px] text-foreground">{formatCents(agent.spent)}</div>
            <div className="text-[10px] text-muted-foreground">{agent.successRate}%</div>
          </div>
        </motion.div>
      </Link>

      {reports.map(r => (
        <OrgTreeNode key={r.id} agent={r} depth={depth + 1} />
      ))}
    </div>
  );
}

export default function ManageAgents() {
  const [view, setView] = useState<'list' | 'org'>('org');
  const [filter, setFilter] = useState<FilterTab>('all');
  const [search, setSearch] = useState('');

  const rootAgents = MANAGED_AGENTS.filter(a => a.reportsTo === null);

  const filteredAgents = MANAGED_AGENTS.filter(agent => {
    if (search && !agent.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (filter === 'all') return true;
    if (filter === 'active') return agent.status === 'active' || agent.status === 'running';
    if (filter === 'idle') return agent.status === 'idle' || agent.status === 'paused';
    if (filter === 'error') return agent.status === 'error';
    return true;
  });

  const FILTER_TABS: { key: FilterTab; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'active', label: 'Active' },
    { key: 'idle', label: 'Idle' },
    { key: 'error', label: 'Error' },
  ];

  return (
    <ManageLayout>
      <div className="p-6 max-w-5xl mx-auto space-y-4" data-testid="manage-agents">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-foreground" data-testid="text-page-title">Agents</h1>
            <p className="text-xs text-muted-foreground mt-0.5">{MANAGED_AGENTS.length} agents in your organization</p>
          </div>
          <Button size="sm" data-testid="button-add-agent">
            <Plus className="w-3.5 h-3.5 mr-1" />
            Add Agent
          </Button>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground/50" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search agents..."
              className="w-full h-8 pl-8 pr-3 text-xs rounded-md bg-muted/30 border border-border/30 text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-cyan-500/50 transition-colors"
              data-testid="input-search-agents"
            />
          </div>

          <div className="flex items-center gap-0.5 bg-muted/20 rounded-md p-0.5">
            {FILTER_TABS.map(tab => (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key)}
                className={`px-2.5 py-1 text-[11px] rounded-md transition-colors ${
                  filter === tab.key
                    ? 'bg-cyan-500/15 text-cyan-400 font-medium'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                data-testid={`button-filter-${tab.key}`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-0.5 bg-muted/20 rounded-md p-0.5">
            <button
              onClick={() => setView('org')}
              className={`px-2 py-1 rounded-md transition-colors ${view === 'org' ? 'bg-cyan-500/15 text-cyan-400' : 'text-muted-foreground'}`}
              data-testid="button-view-org"
            >
              <GitBranch className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setView('list')}
              className={`px-2 py-1 rounded-md transition-colors ${view === 'list' ? 'bg-cyan-500/15 text-cyan-400' : 'text-muted-foreground'}`}
              data-testid="button-view-list"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="rounded-lg border border-border/30 bg-card/40">
          {view === 'org' ? (
            <div className="p-3">
              {rootAgents.map(agent => (
                <OrgTreeNode key={agent.id} agent={agent} />
              ))}
            </div>
          ) : (
            <div className="divide-y divide-border/20">
              {filteredAgents.map(agent => {
                const status = STATUS_LABEL[agent.status];
                return (
                  <Link key={agent.id} href={`/manage/agents/${agent.id}`}>
                    <div className="flex items-center gap-3 px-4 py-3 hover:bg-muted/20 transition-colors cursor-pointer" data-testid={`list-agent-${agent.id}`}>
                      <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold" style={{ backgroundColor: agent.color + '20', color: agent.color }}>
                        {agent.name[0]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-medium text-foreground">{agent.name}</span>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded ${status?.cls}`}>{status?.text}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted/40 text-muted-foreground">{ROLE_LABELS[agent.role]}</span>
                        </div>
                        <div className="text-[11px] text-muted-foreground mt-0.5">
                          {agent.title} &middot; {ADAPTER_LABELS[agent.adapter]} &middot; Last heartbeat {relativeTime(agent.lastHeartbeat)}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-xs font-medium text-foreground">{formatCents(agent.spent)}</div>
                        <div className="text-[10px] text-muted-foreground">{agent.totalRuns} runs &middot; {agent.successRate}%</div>
                      </div>
                    </div>
                  </Link>
                );
              })}
              {filteredAgents.length === 0 && (
                <div className="flex items-center justify-center py-12 text-sm text-muted-foreground">
                  No agents match your filters
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </ManageLayout>
  );
}
