import { useEffect, useRef } from 'react';
import TopBar from '@/components/top-bar';
import AgentPanel from '@/components/agent-panel';
import RoomMap from '@/components/room-map';
import DetailPanel from '@/components/detail-panel';
import TimelineBar from '@/components/timeline-bar';
import { useSimulation } from '@/lib/simulation';

const DEMO_TASKS = [
  'Build a real-time dashboard with WebSocket updates',
  'Analyze competitor pricing and generate a strategy report',
  'Implement OAuth2 authentication with Google SSO',
  'Create an AI-powered content recommendation engine',
  'Design and implement a microservices API gateway',
  'Optimize database queries and add Redis caching layer',
];

export default function Home() {
  const {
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
  } = useSimulation();

  const hasAutoStarted = useRef(false);

  useEffect(() => {
    startIdleWander();
    return () => stopIdleWander();
  }, [startIdleWander, stopIdleWander]);

  useEffect(() => {
    if (!hasAutoStarted.current && systemStatus === 'idle') {
      hasAutoStarted.current = true;
      const randomTask = DEMO_TASKS[Math.floor(Math.random() * DEMO_TASKS.length)];
      const timer = setTimeout(() => {
        submitTask(randomTask);
      }, 800);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    if (systemStatus === 'completed') {
      startIdleWander();
      const timer = setTimeout(() => {
        stopIdleWander();
        const randomTask = DEMO_TASKS[Math.floor(Math.random() * DEMO_TASKS.length)];
        submitTask(randomTask);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [systemStatus, submitTask, startIdleWander, stopIdleWander]);

  return (
    <div className="flex flex-col h-screen bg-background" data-testid="home-page">
      <TopBar
        systemStatus={systemStatus}
        currentTaskName={currentTask?.name ?? null}
        speed={speed}
        onSubmitTask={submitTask}
        onPause={pause}
        onResume={resume}
        onReset={reset}
        onSetSpeed={setSpeed}
      />

      <div className="flex flex-1 min-h-0">
        <AgentPanel
          agents={agents}
          selectedItem={selectedItem}
          onSelectAgent={(id) => selectItem({ type: 'agent', id })}
        />

        <RoomMap
          agents={agents}
          selectedItem={selectedItem}
          onSelectRoom={(id) => selectItem({ type: 'room', id })}
          onSelectAgent={(id) => selectItem({ type: 'agent', id })}
        />

        <DetailPanel
          selectedItem={selectedItem}
          agents={agents}
          currentTask={currentTask}
        />
      </div>

      <TimelineBar
        events={events}
        currentTask={currentTask}
      />
    </div>
  );
}
