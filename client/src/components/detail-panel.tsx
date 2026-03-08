import { motion, AnimatePresence } from 'framer-motion';
import {
  Info, Brain, Search, Code, TestTube, ClipboardCheck,
  Database, MessageSquare, User, Clock, CheckCircle2,
  XCircle, AlertTriangle, Loader2
} from 'lucide-react';
import type { Agent, Task, SelectedItem, RoomType } from '@/lib/types';
import { ROOMS } from '@/lib/types';
import { Badge } from '@/components/ui/badge';

interface DetailPanelProps {
  selectedItem: SelectedItem | null;
  agents: Agent[];
  currentTask: Task | null;
}

const ROOM_ICONS: Record<RoomType, typeof Brain> = {
  planner: Brain,
  research: Search,
  coding: Code,
  testing: TestTube,
  review: ClipboardCheck,
  memory: Database,
  communication: MessageSquare,
};

const STATUS_CONFIG: Record<string, { label: string; color: string; Icon: typeof CheckCircle2 }> = {
  idle: { label: 'Standby', color: 'text-blue-400', Icon: Clock },
  thinking: { label: 'Thinking', color: 'text-cyan-400', Icon: Loader2 },
  researching: { label: 'Searching', color: 'text-violet-400', Icon: Search },
  coding: { label: 'Executing', color: 'text-emerald-400', Icon: Code },
  collaborating: { label: 'Collaborating', color: 'text-indigo-400', Icon: User },
  waiting: { label: 'Waiting', color: 'text-amber-400', Icon: Clock },
  error: { label: 'Error', color: 'text-red-400', Icon: XCircle },
  success: { label: 'Complete', color: 'text-emerald-400', Icon: CheckCircle2 },
  reporting: { label: 'Reporting', color: 'text-indigo-400', Icon: MessageSquare },
};

function AgentDetail({ agent, task }: { agent: Agent; task: Task | null }) {
  const status = STATUS_CONFIG[agent.status];
  const StatusIcon = status.Icon;
  const room = ROOMS.find(r => r.id === agent.currentRoom);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2.5">
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center border"
          style={{
            backgroundColor: agent.color + '15',
            borderColor: agent.color + '40',
          }}
        >
          <span className="text-sm font-bold" style={{ color: agent.color }}>
            {agent.name[0]}
          </span>
        </div>
        <div>
          <h3 className="text-sm font-semibold" data-testid="text-detail-name">{agent.name}</h3>
          <p className="text-[10px] text-muted-foreground">{agent.role}</p>
        </div>
      </div>

      <div className="space-y-2">
        <DetailRow label="Status">
          <div className={`flex items-center gap-1 ${status.color}`}>
            <StatusIcon className="w-3 h-3" />
            <span className="text-xs">{status.label}</span>
          </div>
        </DetailRow>

        <DetailRow label="Location">
          <span className="text-xs" style={{ color: room?.color }}>
            {room?.name || 'Unknown'}
          </span>
        </DetailRow>

        <DetailRow label="Description">
          <span className="text-xs text-muted-foreground">{agent.description}</span>
        </DetailRow>

        {agent.currentTask && (
          <DetailRow label="Current Task">
            <span className="text-xs text-foreground">{agent.currentTask}</span>
          </DetailRow>
        )}

        {agent.progress > 0 && (
          <DetailRow label="Progress">
            <div className="flex items-center gap-2 flex-1">
              <div className="flex-1 h-1 rounded-full bg-muted/50 overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: agent.color }}
                  animate={{ width: `${agent.progress}%` }}
                />
              </div>
              <span className="text-[10px] text-muted-foreground">{agent.progress}%</span>
            </div>
          </DetailRow>
        )}
      </div>

      {agent.messages.length > 0 && (
        <div className="space-y-1">
          <span className="text-[10px] font-semibold tracking-wider uppercase text-muted-foreground">Messages</span>
          <div className="space-y-1">
            {agent.messages.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -5 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-start gap-1.5 text-[10px] text-muted-foreground/80"
              >
                <div className="w-0.5 h-0.5 rounded-full bg-muted-foreground/40 mt-1.5 shrink-0" />
                {msg}
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {task && (
        <div className="space-y-1">
          <span className="text-[10px] font-semibold tracking-wider uppercase text-muted-foreground">Subtask Progress</span>
          <div className="space-y-1">
            {task.subtasks
              .filter(st => st.assignedAgent === agent.id)
              .map(st => (
                <div key={st.id} className="flex items-center gap-1.5 text-[10px]">
                  {st.status === 'completed' ? (
                    <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                  ) : st.status === 'in-progress' ? (
                    <Loader2 className="w-3 h-3 text-cyan-400 shrink-0 animate-spin" />
                  ) : st.status === 'failed' ? (
                    <XCircle className="w-3 h-3 text-red-400 shrink-0" />
                  ) : (
                    <Clock className="w-3 h-3 text-muted-foreground/40 shrink-0" />
                  )}
                  <span className={st.status === 'completed' ? 'text-muted-foreground' : 'text-foreground'}>
                    {st.name}
                  </span>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}

function RoomDetail({ roomId, agents }: { roomId: string; agents: Agent[] }) {
  const room = ROOMS.find(r => r.id === roomId);
  if (!room) return null;

  const Icon = ROOM_ICONS[room.id];
  const roomAgents = agents.filter(a => a.currentRoom === room.id);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2.5">
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: room.color + '15' }}
        >
          <Icon className="w-5 h-5" style={{ color: room.color }} />
        </div>
        <div>
          <h3 className="text-sm font-semibold" data-testid="text-detail-room-name">{room.name}</h3>
          <p className="text-[10px] text-muted-foreground">{room.description}</p>
        </div>
      </div>

      <div className="space-y-2">
        <DetailRow label="Status">
          <Badge variant="secondary" className="text-[10px] h-4">
            {roomAgents.length > 0 ? 'Active' : 'Idle'}
          </Badge>
        </DetailRow>

        <DetailRow label="Agents Present">
          <span className="text-xs">{roomAgents.length}</span>
        </DetailRow>
      </div>

      {roomAgents.length > 0 && (
        <div className="space-y-1">
          <span className="text-[10px] font-semibold tracking-wider uppercase text-muted-foreground">Active Agents</span>
          <div className="space-y-1.5">
            {roomAgents.map(agent => {
              const agentStatus = STATUS_CONFIG[agent.status];
              return (
                <div key={agent.id} className="flex items-center gap-2 p-1.5 rounded bg-muted/20">
                  <div
                    className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold"
                    style={{ backgroundColor: agent.color + '20', color: agent.color }}
                  >
                    {agent.name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-medium text-foreground">{agent.name}</span>
                    <span className={`text-[9px] ml-1 ${agentStatus.color}`}>{agentStatus.label}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2">
      <span className="text-[10px] text-muted-foreground/60 w-16 shrink-0 pt-0.5">{label}</span>
      <div className="flex-1">{children}</div>
    </div>
  );
}

export default function DetailPanel({ selectedItem, agents, currentTask }: DetailPanelProps) {
  const selectedAgent = selectedItem?.type === 'agent'
    ? agents.find(a => a.id === selectedItem.id)
    : null;

  return (
    <div className="flex flex-col h-full border-l border-border/50 bg-card/30 w-[250px] shrink-0" data-testid="detail-panel">
      <div className="px-3 py-2.5 border-b border-border/50">
        <div className="flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-cyan-400" />
          <span className="text-xs font-semibold tracking-wider uppercase text-muted-foreground">Details</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin p-3">
        <AnimatePresence mode="wait">
          {selectedItem ? (
            <motion.div
              key={selectedItem.type + selectedItem.id}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.15 }}
            >
              {selectedItem.type === 'agent' && selectedAgent ? (
                <AgentDetail agent={selectedAgent} task={currentTask} />
              ) : selectedItem.type === 'room' ? (
                <RoomDetail roomId={selectedItem.id} agents={agents} />
              ) : null}
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center h-full text-center"
            >
              <div className="w-12 h-12 rounded-full bg-muted/30 flex items-center justify-center mb-3">
                <Info className="w-5 h-5 text-muted-foreground/30" />
              </div>
              <p className="text-xs text-muted-foreground/50">
                Select an agent or room to view details
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
