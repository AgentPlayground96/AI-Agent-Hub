export type AgentStatus = 'idle' | 'thinking' | 'researching' | 'coding' | 'collaborating' | 'waiting' | 'error' | 'success' | 'reporting';

export type RoomType = 'planner' | 'research' | 'coding' | 'testing' | 'review' | 'memory' | 'communication';

export type SystemStatus = 'idle' | 'running' | 'paused' | 'completed' | 'error';

export interface Agent {
  id: string;
  name: string;
  role: string;
  description: string;
  status: AgentStatus;
  currentRoom: RoomType;
  color: string;
  glowClass: string;
  currentTask: string | null;
  progress: number;
  messages: string[];
}

export interface Room {
  id: RoomType;
  name: string;
  description: string;
  color: string;
  glowClass: string;
  borderColor: string;
}

export interface SubTask {
  id: string;
  name: string;
  status: 'pending' | 'in-progress' | 'completed' | 'failed';
  assignedAgent: string | null;
  room: RoomType;
}

export interface Task {
  id: string;
  name: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed' | 'failed';
  subtasks: SubTask[];
  startTime: number;
  endTime: number | null;
}

export interface TimelineEvent {
  id: string;
  timestamp: number;
  type: 'info' | 'success' | 'warning' | 'error' | 'task';
  message: string;
  agentId: string | null;
  roomId: RoomType | null;
}

export interface SelectedItem {
  type: 'agent' | 'room';
  id: string;
}

export const INITIAL_AGENTS: Agent[] = [
  {
    id: 'nova',
    name: 'Nova',
    role: 'Planner',
    description: 'Strategic task decomposition and execution planning',
    status: 'idle',
    currentRoom: 'planner',
    color: '#06b6d4',
    glowClass: 'glow-cyan-sm',
    currentTask: null,
    progress: 0,
    messages: [],
  },
  {
    id: 'atlas',
    name: 'Atlas',
    role: 'Researcher',
    description: 'Information retrieval, analysis, and knowledge synthesis',
    status: 'idle',
    currentRoom: 'research',
    color: '#8b5cf6',
    glowClass: 'glow-violet-sm',
    currentTask: null,
    progress: 0,
    messages: [],
  },
  {
    id: 'forge',
    name: 'Forge',
    role: 'Engineer',
    description: 'Code generation, API integration, and script execution',
    status: 'idle',
    currentRoom: 'coding',
    color: '#10b981',
    glowClass: 'glow-emerald-sm',
    currentTask: null,
    progress: 0,
    messages: [],
  },
  {
    id: 'sentinel',
    name: 'Sentinel',
    role: 'QA Analyst',
    description: 'Testing, validation, and anomaly detection',
    status: 'idle',
    currentRoom: 'testing',
    color: '#f59e0b',
    glowClass: 'glow-amber-sm',
    currentTask: null,
    progress: 0,
    messages: [],
  },
  {
    id: 'oracle',
    name: 'Oracle',
    role: 'Reviewer',
    description: 'Quality review, summarization, and decision-making',
    status: 'idle',
    currentRoom: 'review',
    color: '#f43f5e',
    glowClass: 'glow-rose-sm',
    currentTask: null,
    progress: 0,
    messages: [],
  },
];

export const ROOMS: Room[] = [
  {
    id: 'planner',
    name: 'Planner Room',
    description: 'Task decomposition and execution planning',
    color: '#06b6d4',
    glowClass: 'glow-cyan',
    borderColor: 'border-cyan-500/30',
  },
  {
    id: 'research',
    name: 'Research Room',
    description: 'Information search and knowledge extraction',
    color: '#8b5cf6',
    glowClass: 'glow-violet',
    borderColor: 'border-violet-500/30',
  },
  {
    id: 'coding',
    name: 'Coding Room',
    description: 'Code generation and script execution',
    color: '#10b981',
    glowClass: 'glow-emerald',
    borderColor: 'border-emerald-500/30',
  },
  {
    id: 'testing',
    name: 'Testing Room',
    description: 'Validation, testing, and anomaly detection',
    color: '#f59e0b',
    glowClass: 'glow-amber',
    borderColor: 'border-amber-500/30',
  },
  {
    id: 'review',
    name: 'Review Room',
    description: 'Quality assessment and final approval',
    color: '#f43f5e',
    glowClass: 'glow-rose',
    borderColor: 'border-rose-500/30',
  },
  {
    id: 'memory',
    name: 'Memory Room',
    description: 'Context storage and knowledge retrieval',
    color: '#3b82f6',
    glowClass: 'glow-blue',
    borderColor: 'border-blue-500/30',
  },
  {
    id: 'communication',
    name: 'Communication Room',
    description: 'User interaction and progress reporting',
    color: '#6366f1',
    glowClass: 'glow-indigo',
    borderColor: 'border-indigo-500/30',
  },
];
