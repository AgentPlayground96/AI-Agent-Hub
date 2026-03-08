import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Info, Brain, Search, Code, TestTube, ClipboardCheck,
  Database, MessageSquare, User, Clock, CheckCircle2,
  XCircle, AlertTriangle, Loader2, Send
} from 'lucide-react';
import type { Agent, Task, SelectedItem, RoomType } from '@/lib/types';
import { ROOMS } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface DetailPanelProps {
  selectedItem: SelectedItem | null;
  agents: Agent[];
  currentTask: Task | null;
}

interface ChatMessage {
  role: 'user' | 'agent';
  text: string;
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

const AGENT_RESPONSES: Record<string, string[]> = {
  nova: [
    "I've broken the task into smaller subtasks and assigned them to the team. Each step builds on the last.",
    "My current strategy prioritizes the critical path first. We should see results soon.",
    "I'm evaluating alternative approaches to optimize our execution plan.",
    "The task decomposition is complete. All agents have been briefed on their responsibilities.",
    "I've identified potential bottlenecks and adjusted the plan accordingly.",
    "Let me re-prioritize based on the latest progress updates from the team.",
  ],
  atlas: [
    "I've found several relevant data sources that should help with this task.",
    "My research indicates multiple approaches we could take. I'm compiling a summary.",
    "The information gathering phase is progressing well. I've cross-referenced multiple sources.",
    "Based on my analysis, the most promising direction involves leveraging existing patterns.",
    "I've synthesized the key findings into actionable insights for the team.",
    "Let me dig deeper into this area - there's some interesting data I want to verify.",
  ],
  forge: [
    "The implementation is coming along. I'm following best practices for this architecture.",
    "I've written the core logic and I'm now working on edge case handling.",
    "The code is structured for maintainability. I've added proper error handling throughout.",
    "I'm integrating the components now. The API layer is nearly complete.",
    "Just finished refactoring for better performance. The code is clean and well-tested.",
    "I've set up the infrastructure and the main modules are functional.",
  ],
  sentinel: [
    "I've set up the test suite and I'm running validation checks across all components.",
    "Found a few edge cases that need attention. I'm documenting them for the team.",
    "All critical paths are passing. I'm now running stress tests for reliability.",
    "The quality metrics look good. Test coverage is comprehensive across the board.",
    "I'm validating the integration points between components to ensure consistency.",
    "Anomaly detection is active. Everything looks stable so far.",
  ],
  oracle: [
    "I've reviewed the latest output and it meets our quality standards.",
    "There are a few areas where we can improve. I'm preparing detailed feedback.",
    "The overall quality is strong. I'm checking for consistency across all deliverables.",
    "My assessment shows the work aligns with best practices. Minor refinements needed.",
    "I'm compiling the final review summary. The team has done excellent work.",
    "Let me cross-check these results against our quality benchmarks one more time.",
  ],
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

function AgentChat({ agent }: { agent: Agent }) {
  const [chatHistories, setChatHistories] = useState<Record<string, ChatMessage[]>>({});
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const prevAgentRef = useRef<string>(agent.id);

  const messages = chatHistories[agent.id] || [];

  useEffect(() => {
    if (prevAgentRef.current !== agent.id) {
      setInputValue('');
      setIsTyping(false);
      prevAgentRef.current = agent.id;
    }
  }, [agent.id]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const getAgentResponse = useCallback((agentId: string): string => {
    const responses = AGENT_RESPONSES[agentId] || AGENT_RESPONSES['nova'];
    return responses[Math.floor(Math.random() * responses.length)];
  }, []);

  const handleSend = useCallback(() => {
    const trimmed = inputValue.trim();
    if (!trimmed || isTyping) return;

    const agentId = agent.id;
    setChatHistories(prev => ({
      ...prev,
      [agentId]: [...(prev[agentId] || []), { role: 'user', text: trimmed }],
    }));
    setInputValue('');
    setIsTyping(true);

    const delay = 500 + Math.random() * 500;
    setTimeout(() => {
      const response = getAgentResponse(agentId);
      setChatHistories(prev => ({
        ...prev,
        [agentId]: [...(prev[agentId] || []), { role: 'agent', text: response }],
      }));
      setIsTyping(false);
    }, delay);
  }, [inputValue, isTyping, agent.id, getAgentResponse]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }, [handleSend]);

  return (
    <div className="flex flex-col border-t border-border/50 mt-2">
      <div className="px-1 py-1.5">
        <span className="text-[10px] font-semibold tracking-wider uppercase text-muted-foreground">Chat with {agent.name}</span>
      </div>

      <div ref={scrollRef} className="flex-1 min-h-[120px] max-h-[200px] overflow-y-auto scrollbar-thin px-1 space-y-1.5">
        {messages.length === 0 && !isTyping && (
          <div className="flex items-center justify-center h-[100px]">
            <p className="text-[10px] text-muted-foreground/40">Send a message to start chatting</p>
          </div>
        )}
        {messages.map((msg, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.15 }}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            data-testid={`chat-message-${i}`}
          >
            <div
              className={`max-w-[85%] px-2 py-1.5 rounded-md text-[10px] leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-primary/20 text-foreground'
                  : 'bg-muted/40 text-foreground'
              }`}
            >
              {msg.role === 'agent' && (
                <span className="text-[9px] font-semibold block mb-0.5" style={{ color: agent.color }}>
                  {agent.name}
                </span>
              )}
              {msg.text}
            </div>
          </motion.div>
        ))}
        {isTyping && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-start"
          >
            <div className="bg-muted/40 px-2 py-1.5 rounded-md text-[10px]">
              <span className="text-[9px] font-semibold block mb-0.5" style={{ color: agent.color }}>
                {agent.name}
              </span>
              <span className="flex items-center gap-1 text-muted-foreground">
                <Loader2 className="w-2.5 h-2.5 animate-spin" />
                typing...
              </span>
            </div>
          </motion.div>
        )}
      </div>

      <div className="flex items-center gap-1 px-1 py-1.5">
        <Input
          data-testid="input-chat"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={`Ask ${agent.name}...`}
          className="h-7 text-[11px] flex-1"
          disabled={isTyping}
        />
        <Button
          data-testid="button-send-chat"
          size="icon"
          variant="ghost"
          onClick={handleSend}
          disabled={!inputValue.trim() || isTyping}
          className="shrink-0"
        >
          <Send className="w-3.5 h-3.5" />
        </Button>
      </div>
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

      <div className="flex-1 flex flex-col min-h-0">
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

        {selectedAgent && (
          <AgentChat agent={selectedAgent} />
        )}
      </div>
    </div>
  );
}
