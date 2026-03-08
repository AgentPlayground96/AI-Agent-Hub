import { useState, useCallback, useRef, useEffect } from 'react';
import {
  type Agent,
  type Task,
  type SubTask,
  type TimelineEvent,
  type SystemStatus,
  type SelectedItem,
  type RoomType,
  type AgentStatus,
  INITIAL_AGENTS,
} from './types';

interface SimulationStep {
  delay: number;
  agentUpdates?: Partial<Agent> & { id: string }[];
  subtaskUpdate?: { id: string; status: SubTask['status'] };
  event: Omit<TimelineEvent, 'id' | 'timestamp'>;
}

function generateSteps(taskName: string): { subtasks: SubTask[]; steps: SimulationStep[] } {
  const subtasks: SubTask[] = [
    { id: 'st1', name: 'Analyze requirements', status: 'pending', assignedAgent: 'nova', room: 'planner' },
    { id: 'st2', name: 'Research information', status: 'pending', assignedAgent: 'atlas', room: 'research' },
    { id: 'st3', name: 'Store context data', status: 'pending', assignedAgent: 'atlas', room: 'memory' },
    { id: 'st4', name: 'Generate solution', status: 'pending', assignedAgent: 'forge', room: 'coding' },
    { id: 'st5', name: 'Run validation tests', status: 'pending', assignedAgent: 'sentinel', room: 'testing' },
    { id: 'st6', name: 'Quality review', status: 'pending', assignedAgent: 'oracle', room: 'review' },
    { id: 'st7', name: 'Deliver results', status: 'pending', assignedAgent: 'oracle', room: 'communication' },
  ];

  const steps: SimulationStep[] = [
    {
      delay: 800,
      agentUpdates: [
        { id: 'nova', status: 'thinking' as AgentStatus, currentRoom: 'planner' as RoomType, currentTask: 'Analyzing: ' + taskName, progress: 0, messages: ['Received new task', 'Beginning analysis...'] },
      ],
      subtaskUpdate: { id: 'st1', status: 'in-progress' },
      event: { type: 'task', message: 'Task received: ' + taskName, agentId: null, roomId: 'planner' },
    },
    {
      delay: 2200,
      agentUpdates: [
        { id: 'nova', status: 'thinking' as AgentStatus, progress: 30, messages: ['Decomposing task into subtasks', 'Identifying dependencies...'] },
      ],
      event: { type: 'info', message: 'Nova is analyzing task structure', agentId: 'nova', roomId: 'planner' },
    },
    {
      delay: 1800,
      agentUpdates: [
        { id: 'nova', status: 'success' as AgentStatus, progress: 100, messages: ['Plan created with 7 subtasks', 'Dispatching to agents'] },
      ],
      subtaskUpdate: { id: 'st1', status: 'completed' },
      event: { type: 'success', message: 'Execution plan created', agentId: 'nova', roomId: 'planner' },
    },
    {
      delay: 1000,
      agentUpdates: [
        { id: 'nova', status: 'idle' as AgentStatus, progress: 0, currentTask: null, messages: [] },
        { id: 'atlas', status: 'researching' as AgentStatus, currentRoom: 'research' as RoomType, currentTask: 'Searching for relevant information', progress: 0, messages: ['Initiating search queries', 'Scanning knowledge base...'] },
      ],
      subtaskUpdate: { id: 'st2', status: 'in-progress' },
      event: { type: 'info', message: 'Atlas begins research phase', agentId: 'atlas', roomId: 'research' },
    },
    {
      delay: 2500,
      agentUpdates: [
        { id: 'atlas', progress: 50, messages: ['Found 12 relevant sources', 'Extracting key information...'] },
      ],
      event: { type: 'info', message: 'Atlas found relevant data sources', agentId: 'atlas', roomId: 'research' },
    },
    {
      delay: 2000,
      agentUpdates: [
        { id: 'atlas', status: 'success' as AgentStatus, progress: 100, messages: ['Research complete', 'Compiled findings report'] },
      ],
      subtaskUpdate: { id: 'st2', status: 'completed' },
      event: { type: 'success', message: 'Research phase completed', agentId: 'atlas', roomId: 'research' },
    },
    {
      delay: 1200,
      agentUpdates: [
        { id: 'atlas', status: 'coding' as AgentStatus, currentRoom: 'memory' as RoomType, currentTask: 'Storing context and findings', progress: 0, messages: ['Writing to knowledge store', 'Indexing vectors...'] },
      ],
      subtaskUpdate: { id: 'st3', status: 'in-progress' },
      event: { type: 'info', message: 'Atlas storing data in Memory Room', agentId: 'atlas', roomId: 'memory' },
    },
    {
      delay: 1800,
      agentUpdates: [
        { id: 'atlas', status: 'success' as AgentStatus, progress: 100, messages: ['Context stored successfully'] },
      ],
      subtaskUpdate: { id: 'st3', status: 'completed' },
      event: { type: 'success', message: 'Context data stored', agentId: 'atlas', roomId: 'memory' },
    },
    {
      delay: 800,
      agentUpdates: [
        { id: 'atlas', status: 'idle' as AgentStatus, currentRoom: 'research' as RoomType, currentTask: null, progress: 0, messages: [] },
        { id: 'forge', status: 'coding' as AgentStatus, currentRoom: 'coding' as RoomType, currentTask: 'Generating solution code', progress: 0, messages: ['Reading research findings', 'Setting up execution environment'] },
      ],
      subtaskUpdate: { id: 'st4', status: 'in-progress' },
      event: { type: 'info', message: 'Forge begins code generation', agentId: 'forge', roomId: 'coding' },
    },
    {
      delay: 2000,
      agentUpdates: [
        { id: 'forge', progress: 35, messages: ['Writing core logic', 'Implementing data processing pipeline'] },
      ],
      event: { type: 'info', message: 'Forge writing core implementation', agentId: 'forge', roomId: 'coding' },
    },
    {
      delay: 2200,
      agentUpdates: [
        { id: 'forge', progress: 70, messages: ['Core logic complete', 'Integrating API endpoints'] },
        { id: 'nova', status: 'collaborating' as AgentStatus, currentRoom: 'coding' as RoomType, currentTask: 'Assisting Forge', messages: ['Providing architectural guidance'] },
      ],
      event: { type: 'info', message: 'Nova joins to assist Forge', agentId: 'nova', roomId: 'coding' },
    },
    {
      delay: 2000,
      agentUpdates: [
        { id: 'forge', status: 'success' as AgentStatus, progress: 100, messages: ['Solution generated successfully', 'All modules compiled'] },
        { id: 'nova', status: 'idle' as AgentStatus, currentRoom: 'planner' as RoomType, currentTask: null, messages: [] },
      ],
      subtaskUpdate: { id: 'st4', status: 'completed' },
      event: { type: 'success', message: 'Code generation completed', agentId: 'forge', roomId: 'coding' },
    },
    {
      delay: 1000,
      agentUpdates: [
        { id: 'forge', status: 'idle' as AgentStatus, progress: 0, currentTask: null, messages: [] },
        { id: 'sentinel', status: 'thinking' as AgentStatus, currentRoom: 'testing' as RoomType, currentTask: 'Setting up test environment', progress: 0, messages: ['Loading test suites', 'Preparing sandbox...'] },
      ],
      subtaskUpdate: { id: 'st5', status: 'in-progress' },
      event: { type: 'info', message: 'Sentinel initializing test suite', agentId: 'sentinel', roomId: 'testing' },
    },
    {
      delay: 1500,
      agentUpdates: [
        { id: 'sentinel', status: 'error' as AgentStatus, progress: 40, messages: ['Test case 3/8 failed', 'Edge case detected in input validation'] },
      ],
      event: { type: 'error', message: 'Test failure detected - edge case found', agentId: 'sentinel', roomId: 'testing' },
    },
    {
      delay: 1200,
      agentUpdates: [
        { id: 'forge', status: 'coding' as AgentStatus, currentRoom: 'coding' as RoomType, currentTask: 'Fixing edge case', progress: 0, messages: ['Patching validation logic'] },
        { id: 'sentinel', status: 'waiting' as AgentStatus, messages: ['Waiting for fix from Forge...'] },
      ],
      event: { type: 'warning', message: 'Forge patching the detected issue', agentId: 'forge', roomId: 'coding' },
    },
    {
      delay: 2000,
      agentUpdates: [
        { id: 'forge', status: 'success' as AgentStatus, progress: 100, messages: ['Fix applied', 'Sending back to testing'] },
        { id: 'sentinel', status: 'thinking' as AgentStatus, progress: 50, messages: ['Re-running test suite...'] },
      ],
      event: { type: 'info', message: 'Fix applied, re-testing', agentId: 'sentinel', roomId: 'testing' },
    },
    {
      delay: 2000,
      agentUpdates: [
        { id: 'sentinel', status: 'success' as AgentStatus, progress: 100, messages: ['All 8/8 tests passed', 'Validation complete'] },
        { id: 'forge', status: 'idle' as AgentStatus, currentRoom: 'coding' as RoomType, currentTask: null, progress: 0, messages: [] },
      ],
      subtaskUpdate: { id: 'st5', status: 'completed' },
      event: { type: 'success', message: 'All tests passed', agentId: 'sentinel', roomId: 'testing' },
    },
    {
      delay: 1000,
      agentUpdates: [
        { id: 'sentinel', status: 'idle' as AgentStatus, progress: 0, currentTask: null, messages: [] },
        { id: 'oracle', status: 'thinking' as AgentStatus, currentRoom: 'review' as RoomType, currentTask: 'Reviewing solution quality', progress: 0, messages: ['Analyzing code quality', 'Checking completeness'] },
      ],
      subtaskUpdate: { id: 'st6', status: 'in-progress' },
      event: { type: 'info', message: 'Oracle begins quality review', agentId: 'oracle', roomId: 'review' },
    },
    {
      delay: 2500,
      agentUpdates: [
        { id: 'oracle', progress: 60, messages: ['Code quality: A+', 'Coverage: 95%', 'Performance: optimal'] },
      ],
      event: { type: 'info', message: 'Oracle analyzing performance metrics', agentId: 'oracle', roomId: 'review' },
    },
    {
      delay: 1800,
      agentUpdates: [
        { id: 'oracle', status: 'success' as AgentStatus, progress: 100, messages: ['Review passed', 'Approved for delivery'] },
      ],
      subtaskUpdate: { id: 'st6', status: 'completed' },
      event: { type: 'success', message: 'Quality review passed', agentId: 'oracle', roomId: 'review' },
    },
    {
      delay: 800,
      agentUpdates: [
        { id: 'oracle', status: 'reporting' as AgentStatus, currentRoom: 'communication' as RoomType, currentTask: 'Preparing final report', progress: 0, messages: ['Compiling results', 'Generating summary...'] },
      ],
      subtaskUpdate: { id: 'st7', status: 'in-progress' },
      event: { type: 'info', message: 'Oracle preparing deliverables', agentId: 'oracle', roomId: 'communication' },
    },
    {
      delay: 2000,
      agentUpdates: [
        { id: 'oracle', status: 'success' as AgentStatus, progress: 100, messages: ['Report delivered to user', 'Task completed successfully'] },
      ],
      subtaskUpdate: { id: 'st7', status: 'completed' },
      event: { type: 'success', message: 'Task completed! Results delivered.', agentId: 'oracle', roomId: 'communication' },
    },
    {
      delay: 1500,
      agentUpdates: INITIAL_AGENTS.map(a => ({
        id: a.id,
        status: 'idle' as AgentStatus,
        currentRoom: a.currentRoom,
        currentTask: null,
        progress: 0,
        messages: [],
      })),
      event: { type: 'success', message: 'All agents returned to standby', agentId: null, roomId: null },
    },
  ];

  return { subtasks, steps };
}

const ALL_ROOMS: RoomType[] = ['planner', 'research', 'coding', 'testing', 'review', 'memory', 'communication'];

function pickRandomRoom(currentRoom: RoomType): RoomType {
  const others = ALL_ROOMS.filter(r => r !== currentRoom);
  return others[Math.floor(Math.random() * others.length)];
}

export function useSimulation() {
  const [agents, setAgents] = useState<Agent[]>(INITIAL_AGENTS);
  const [currentTask, setCurrentTask] = useState<Task | null>(null);
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [systemStatus, setSystemStatus] = useState<SystemStatus>('idle');
  const [speed, setSpeed] = useState(1);
  const [selectedItem, setSelectedItem] = useState<SelectedItem | null>(null);

  const isPausedRef = useRef(false);
  const speedRef = useRef(1);
  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const stepIndexRef = useRef(0);
  const stepsRef = useRef<SimulationStep[]>([]);
  const resolveWaitRef = useRef<(() => void) | null>(null);
  const wanderIntervalsRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const isWanderingRef = useRef(false);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  const clearTimeouts = useCallback(() => {
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];
  }, []);

  const addEvent = useCallback((evt: Omit<TimelineEvent, 'id' | 'timestamp'>) => {
    const event: TimelineEvent = {
      ...evt,
      id: 'evt-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      timestamp: Date.now(),
    };
    setEvents(prev => [...prev, event]);
  }, []);

  const executeStep = useCallback((step: SimulationStep) => {
    if (step.agentUpdates) {
      setAgents(prev =>
        prev.map(agent => {
          const update = step.agentUpdates!.find(u => u.id === agent.id);
          if (!update) return agent;
          const { id, ...changes } = update;
          return { ...agent, ...changes } as Agent;
        })
      );
    }

    if (step.subtaskUpdate) {
      setCurrentTask(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          subtasks: prev.subtasks.map(st =>
            st.id === step.subtaskUpdate!.id ? { ...st, status: step.subtaskUpdate!.status } : st
          ),
        };
      });
    }

    addEvent(step.event);
  }, [addEvent]);

  const runSteps = useCallback(() => {
    const steps = stepsRef.current;

    const runNext = () => {
      if (stepIndexRef.current >= steps.length) {
        setSystemStatus('completed');
        setCurrentTask(prev => prev ? { ...prev, status: 'completed', endTime: Date.now() } : prev);
        return;
      }

      if (isPausedRef.current) {
        resolveWaitRef.current = runNext;
        return;
      }

      const step = steps[stepIndexRef.current];
      const hasRoomChange = step.agentUpdates?.some(u => u.currentRoom !== undefined);
      const baseDelay = hasRoomChange ? Math.max(step.delay, 3800) : step.delay;
      const delay = baseDelay / speedRef.current;

      const timeout = setTimeout(() => {
        executeStep(step);
        stepIndexRef.current++;
        runNext();
      }, delay);

      timeoutsRef.current.push(timeout);
    };

    runNext();
  }, [executeStep]);

  const submitTask = useCallback((taskDescription: string) => {
    isWanderingRef.current = false;
    wanderIntervalsRef.current.forEach(clearTimeout);
    wanderIntervalsRef.current = [];
    clearTimeouts();
    setEvents([]);
    setAgents(INITIAL_AGENTS);
    stepIndexRef.current = 0;
    isPausedRef.current = false;

    const { subtasks, steps } = generateSteps(taskDescription);
    stepsRef.current = steps;

    const task: Task = {
      id: 'task-' + Date.now(),
      name: taskDescription,
      description: taskDescription,
      status: 'in-progress',
      subtasks,
      startTime: Date.now(),
      endTime: null,
    };

    setCurrentTask(task);
    setSystemStatus('running');
    runSteps();
  }, [clearTimeouts, runSteps]);

  const pause = useCallback(() => {
    isPausedRef.current = true;
    setSystemStatus('paused');
    clearTimeouts();
  }, [clearTimeouts]);

  const resume = useCallback(() => {
    isPausedRef.current = false;
    setSystemStatus('running');
    if (resolveWaitRef.current) {
      const fn = resolveWaitRef.current;
      resolveWaitRef.current = null;
      fn();
    }
  }, []);

  const reset = useCallback(() => {
    clearTimeouts();
    isPausedRef.current = false;
    stepIndexRef.current = 0;
    stepsRef.current = [];
    resolveWaitRef.current = null;
    setAgents(INITIAL_AGENTS);
    setCurrentTask(null);
    setEvents([]);
    setSystemStatus('idle');
    setSelectedItem(null);
  }, [clearTimeouts]);

  const selectItem = useCallback((item: SelectedItem | null) => {
    setSelectedItem(item);
  }, []);

  const stopIdleWander = useCallback(() => {
    isWanderingRef.current = false;
    wanderIntervalsRef.current.forEach(clearTimeout);
    wanderIntervalsRef.current = [];
  }, []);

  const startIdleWander = useCallback(() => {
    stopIdleWander();
    isWanderingRef.current = true;

    const wanderAgent = (agentId: string, agentIndex: number) => {
      const initialDelay = agentIndex * 1500 + Math.random() * 2000;

      const scheduleNext = () => {
        if (!isWanderingRef.current) return;

        const moveDelay = 3000 + Math.random() * 2000;
        const pauseDelay = 2000 + Math.random() * 2000;

        const moveTimeout = setTimeout(() => {
          if (!isWanderingRef.current) return;

          setAgents(prev =>
            prev.map(a => {
              if (a.id !== agentId) return a;
              if (a.status !== 'idle') return a;
              return { ...a, currentRoom: pickRandomRoom(a.currentRoom) };
            })
          );

          const pauseTimeout = setTimeout(() => {
            if (!isWanderingRef.current) return;
            scheduleNext();
          }, pauseDelay);
          wanderIntervalsRef.current.push(pauseTimeout);
        }, moveDelay);

        wanderIntervalsRef.current.push(moveTimeout);
      };

      const startTimeout = setTimeout(() => {
        if (!isWanderingRef.current) return;
        scheduleNext();
      }, initialDelay);
      wanderIntervalsRef.current.push(startTimeout);
    };

    INITIAL_AGENTS.forEach((agent, index) => {
      wanderAgent(agent.id, index);
    });
  }, [stopIdleWander]);

  return {
    agents,
    currentTask,
    events,
    systemStatus,
    speed,
    selectedItem,
    submitTask,
    pause,
    resume,
    reset,
    setSpeed,
    selectItem,
    startIdleWander,
    stopIdleWander,
  };
}
