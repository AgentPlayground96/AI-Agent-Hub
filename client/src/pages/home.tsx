import TopBar from '@/components/top-bar';
import AgentPanel from '@/components/agent-panel';
import RoomMap from '@/components/room-map';
import DetailPanel from '@/components/detail-panel';
import TimelineBar from '@/components/timeline-bar';
import { useSimulation } from '@/lib/simulation';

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
  } = useSimulation();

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
