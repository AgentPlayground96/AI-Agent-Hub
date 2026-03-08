import { motion } from 'framer-motion';
import { User, Brain, Search, Code, Shield, Eye } from 'lucide-react';
import type { Agent, SelectedItem } from '@/lib/types';

interface AgentPanelProps {
  agents: Agent[];
  selectedItem: SelectedItem | null;
  onSelectAgent: (agentId: string) => void;
}

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  idle: { label: 'Standby', color: 'text-blue-400' },
  thinking: { label: 'Thinking', color: 'text-cyan-400' },
  researching: { label: 'Searching', color: 'text-violet-400' },
  coding: { label: 'Executing', color: 'text-emerald-400' },
  collaborating: { label: 'Collaborating', color: 'text-indigo-400' },
  waiting: { label: 'Waiting', color: 'text-amber-400' },
  error: { label: 'Error', color: 'text-red-400' },
  success: { label: 'Complete', color: 'text-emerald-400' },
  reporting: { label: 'Reporting', color: 'text-indigo-400' },
};

const AGENT_ICONS: Record<string, typeof Brain> = {
  nova: Brain,
  atlas: Search,
  forge: Code,
  sentinel: Shield,
  oracle: Eye,
};

export default function AgentPanel({ agents, selectedItem, onSelectAgent }: AgentPanelProps) {
  return (
    <div className="flex flex-col h-full border-r border-border/50 bg-card/30 w-[220px] shrink-0" data-testid="agent-panel">
      <div className="px-3 py-2.5 border-b border-border/50">
        <div className="flex items-center gap-1.5">
          <User className="w-3.5 h-3.5 text-cyan-400" />
          <span className="text-xs font-semibold tracking-wider uppercase text-muted-foreground">Agents</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin p-2 space-y-1.5">
        {agents.map(agent => {
          const isSelected = selectedItem?.type === 'agent' && selectedItem.id === agent.id;
          const statusCfg = STATUS_LABELS[agent.status];
          const Icon = AGENT_ICONS[agent.id] || User;
          const isActive = agent.status !== 'idle';

          return (
            <motion.button
              key={agent.id}
              onClick={() => onSelectAgent(agent.id)}
              className={`w-full text-left p-2.5 rounded-md transition-colors relative ${
                isSelected
                  ? 'bg-cyan-500/10 border border-cyan-500/30'
                  : 'border border-transparent hover:bg-muted/30'
              }`}
              whileTap={{ scale: 0.98 }}
              data-testid={`button-agent-${agent.id}`}
            >
              <div className="flex items-start gap-2.5">
                <div className="relative shrink-0">
                  {isActive && (
                    <motion.div
                      className="absolute inset-0 rounded-full"
                      style={{ backgroundColor: agent.color + '10' }}
                      animate={{ scale: [1, 1.6, 1], opacity: [0.5, 0, 0.5] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                  )}
                  <motion.div
                    className={`w-8 h-8 rounded-full flex items-center justify-center border transition-all duration-500 ${
                      isActive ? agent.glowClass : ''
                    }`}
                    style={{
                      backgroundColor: isActive ? agent.color + '25' : agent.color + '10',
                      borderColor: isActive ? agent.color + '70' : agent.color + '20',
                      boxShadow: isActive ? `0 0 16px ${agent.color}40` : 'none',
                    }}
                    animate={!isActive ? { scale: [1, 1.03, 1] } : {}}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <Icon className="w-3.5 h-3.5" style={{ color: agent.color }} />
                  </motion.div>
                  {isActive && (
                    <motion.div
                      className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-card"
                      style={{ backgroundColor: agent.color, boxShadow: `0 0 6px ${agent.color}` }}
                      animate={{ scale: [1, 1.4, 1] }}
                      transition={{ duration: 1, repeat: Infinity }}
                    />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-semibold text-foreground" data-testid={`text-agent-name-${agent.id}`}>
                      {agent.name}
                    </span>
                    <span className="text-[10px] text-muted-foreground">{agent.role}</span>
                  </div>
                  <div className="flex items-center gap-1 mt-0.5">
                    <div
                      className="w-1 h-1 rounded-full"
                      style={{ backgroundColor: isActive ? agent.color : 'hsl(var(--muted-foreground))' }}
                    />
                    <span className={`text-[10px] ${statusCfg.color}`} data-testid={`text-agent-status-${agent.id}`}>
                      {statusCfg.label}
                    </span>
                  </div>

                  {agent.currentTask && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="mt-1"
                    >
                      <span className="text-[10px] text-muted-foreground/70 line-clamp-1">
                        {agent.currentTask}
                      </span>
                    </motion.div>
                  )}

                  {isActive && agent.progress > 0 && (
                    <div className="mt-1.5 h-0.5 rounded-full bg-muted/50 overflow-hidden">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ backgroundColor: agent.color }}
                        initial={{ width: 0 }}
                        animate={{ width: `${agent.progress}%` }}
                        transition={{ duration: 0.5 }}
                      />
                    </div>
                  )}
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>

      <div className="px-3 py-2 border-t border-border/50">
        <div className="flex items-center justify-between text-[10px] text-muted-foreground">
          <span>Active: {agents.filter(a => a.status !== 'idle').length}/{agents.length}</span>
          <span className="flex items-center gap-1">
            <div className="w-1 h-1 rounded-full bg-cyan-400 animate-pulse" />
            Online
          </span>
        </div>
      </div>
    </div>
  );
}
