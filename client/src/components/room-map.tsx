import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import {
  Map, Brain, Search, Code, TestTube, ClipboardCheck,
  Database, MessageSquare, Cpu
} from 'lucide-react';
import type { Agent, Room, SelectedItem, RoomType } from '@/lib/types';
import { ROOMS } from '@/lib/types';

interface RoomMapProps {
  agents: Agent[];
  selectedItem: SelectedItem | null;
  onSelectRoom: (roomId: string) => void;
  onSelectAgent: (agentId: string) => void;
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

const ROOM_FEATURES: Record<RoomType, string[]> = {
  planner: ['Task Tree', 'Flow Chart', 'Goal Map'],
  research: ['Doc Wall', 'Search Index', 'Knowledge Graph'],
  coding: ['Terminal', 'IDE Console', 'API Logs'],
  testing: ['Sandbox', 'Test Suite', 'Waveform'],
  review: ['Score Panel', 'Audit Log', 'Approve Gate'],
  memory: ['Vector DB', 'Context Store', 'Crystal Archive'],
  communication: ['Chat Panel', 'Status Feed', 'Result View'],
};

const AGENT_ICONS: Record<string, typeof Brain> = {
  nova: Brain,
  atlas: Search,
  forge: Code,
  sentinel: TestTube,
  oracle: ClipboardCheck,
};

function AgentAvatar({ agent, onClick }: { agent: Agent; onClick: () => void }) {
  const isActive = agent.status !== 'idle';
  const Icon = AGENT_ICONS[agent.id] || Cpu;

  return (
    <motion.div
      layoutId={`agent-avatar-${agent.id}`}
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      className="relative group cursor-pointer"
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      data-testid={`avatar-agent-${agent.id}`}
    >
      <div
        className={`w-7 h-7 rounded-full flex items-center justify-center border transition-all duration-300 ${
          isActive ? 'shadow-lg' : ''
        }`}
        style={{
          backgroundColor: agent.color + '20',
          borderColor: isActive ? agent.color + '80' : agent.color + '30',
          boxShadow: isActive ? `0 0 12px ${agent.color}40` : 'none',
        }}
      >
        <Icon className="w-3 h-3" style={{ color: agent.color }} />
      </div>

      {agent.status === 'thinking' && (
        <motion.div
          className="absolute -top-1 -right-1"
          animate={{ rotate: 360 }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
        >
          <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: agent.color }} />
        </motion.div>
      )}

      {agent.status === 'error' && (
        <motion.div
          className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-red-500"
          animate={{ scale: [1, 1.3, 1] }}
          transition={{ duration: 0.5, repeat: Infinity }}
        />
      )}

      {agent.status === 'collaborating' && (
        <motion.div
          className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-3 h-0.5 rounded-full"
          style={{ backgroundColor: agent.color }}
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1, repeat: Infinity }}
        />
      )}

      <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
        <div className="bg-popover px-1.5 py-0.5 rounded text-[9px] whitespace-nowrap border border-border/50">
          {agent.name}
        </div>
      </div>
    </motion.div>
  );
}

function RoomCard({
  room,
  agents,
  isSelected,
  onSelect,
  onSelectAgent,
}: {
  room: Room;
  agents: Agent[];
  isSelected: boolean;
  onSelect: () => void;
  onSelectAgent: (id: string) => void;
}) {
  const Icon = ROOM_ICONS[room.id];
  const features = ROOM_FEATURES[room.id];
  const hasActiveAgents = agents.some(a => a.status !== 'idle');

  return (
    <motion.div
      onClick={onSelect}
      className={`relative text-left p-3 rounded-lg border transition-all duration-300 cursor-pointer ${
        isSelected
          ? `${room.borderColor} bg-card/80`
          : 'border-border/30 bg-card/40 hover:bg-card/60'
      }`}
      style={{
        boxShadow: hasActiveAgents
          ? `0 0 25px ${room.color}15, inset 0 0 20px ${room.color}05`
          : 'none',
      }}
      whileHover={{ y: -1 }}
      data-testid={`button-room-${room.id}`}
    >
      {hasActiveAgents && (
        <div className="absolute inset-0 rounded-lg overflow-hidden pointer-events-none">
          <motion.div
            className="absolute inset-x-0 h-px top-0"
            style={{ background: `linear-gradient(90deg, transparent, ${room.color}60, transparent)` }}
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        </div>
      )}

      <div className="flex items-center gap-2 mb-2">
        <div
          className="w-6 h-6 rounded flex items-center justify-center"
          style={{ backgroundColor: room.color + '15' }}
        >
          <Icon className="w-3.5 h-3.5" style={{ color: room.color }} />
        </div>
        <div className="flex-1 min-w-0">
          <span className="text-[11px] font-semibold text-foreground block truncate" data-testid={`text-room-name-${room.id}`}>
            {room.name}
          </span>
        </div>
        {hasActiveAgents && (
          <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: room.color }} />
        )}
      </div>

      <div className="flex flex-wrap gap-1 mb-2 min-h-[28px]">
        {features.map((f, i) => (
          <span
            key={i}
            className="text-[8px] px-1.5 py-0.5 rounded bg-muted/40 text-muted-foreground/70"
          >
            {f}
          </span>
        ))}
      </div>

      <div className="flex items-center gap-1 min-h-[28px]">
        <AnimatePresence>
          {agents.map(agent => (
            <AgentAvatar
              key={agent.id}
              agent={agent}
              onClick={() => onSelectAgent(agent.id)}
            />
          ))}
        </AnimatePresence>
        {agents.length === 0 && (
          <span className="text-[9px] text-muted-foreground/40 italic">No agents</span>
        )}
      </div>
    </motion.div>
  );
}

function ConnectionLine({ from, to, color, active }: { from: string; to: string; color: string; active: boolean }) {
  if (!active) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute pointer-events-none z-0"
    >
      <motion.div
        className="w-1 h-1 rounded-full"
        style={{ backgroundColor: color }}
        animate={{
          x: [0, 20, 40],
          opacity: [0, 1, 0],
        }}
        transition={{ duration: 1.5, repeat: Infinity }}
      />
    </motion.div>
  );
}

export default function RoomMap({ agents, selectedItem, onSelectRoom, onSelectAgent }: RoomMapProps) {
  const getAgentsInRoom = (roomId: RoomType) =>
    agents.filter(a => a.currentRoom === roomId);

  const topRow: RoomType[] = ['planner', 'research', 'coding'];
  const bottomRow: RoomType[] = ['communication', 'memory', 'testing'];

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden" data-testid="room-map">
      <div className="px-3 py-2 border-b border-border/50 flex items-center gap-1.5">
        <Map className="w-3.5 h-3.5 text-cyan-400" />
        <span className="text-xs font-semibold tracking-wider uppercase text-muted-foreground">
          Command Center
        </span>
      </div>

      <div className="flex-1 p-4 overflow-auto grid-bg relative">
        <LayoutGroup>
          <div className="h-full flex flex-col gap-3 max-w-5xl mx-auto">
            <div className="grid grid-cols-3 gap-3 flex-1">
              {topRow.map(roomId => {
                const room = ROOMS.find(r => r.id === roomId)!;
                return (
                  <RoomCard
                    key={room.id}
                    room={room}
                    agents={getAgentsInRoom(room.id)}
                    isSelected={selectedItem?.type === 'room' && selectedItem.id === room.id}
                    onSelect={() => onSelectRoom(room.id)}
                    onSelectAgent={onSelectAgent}
                  />
                );
              })}
            </div>

            <div className="flex items-center justify-center gap-4 py-1">
              <div className="flex-1 h-px bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent" />
              <div className="flex items-center gap-1.5">
                <motion.div
                  className="w-1 h-1 rounded-full bg-cyan-400"
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: 0 }}
                />
                <motion.div
                  className="w-1 h-1 rounded-full bg-violet-400"
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
                />
                <motion.div
                  className="w-1 h-1 rounded-full bg-emerald-400"
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: 0.6 }}
                />
                <span className="text-[9px] text-muted-foreground/50 tracking-widest uppercase mx-2">Data Flow</span>
                <motion.div
                  className="w-1 h-1 rounded-full bg-amber-400"
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: 0.9 }}
                />
                <motion.div
                  className="w-1 h-1 rounded-full bg-rose-400"
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: 1.2 }}
                />
              </div>
              <div className="flex-1 h-px bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent" />
            </div>

            <div className="grid grid-cols-3 gap-3 flex-1">
              {bottomRow.map(roomId => {
                const room = ROOMS.find(r => r.id === roomId)!;
                return (
                  <RoomCard
                    key={room.id}
                    room={room}
                    agents={getAgentsInRoom(room.id)}
                    isSelected={selectedItem?.type === 'room' && selectedItem.id === room.id}
                    onSelect={() => onSelectRoom(room.id)}
                    onSelectAgent={onSelectAgent}
                  />
                );
              })}
            </div>

            <div className="flex justify-center">
              {(() => {
                const reviewRoom = ROOMS.find(r => r.id === 'review')!;
                return (
                  <div className="w-1/3">
                    <RoomCard
                      room={reviewRoom}
                      agents={getAgentsInRoom('review')}
                      isSelected={selectedItem?.type === 'room' && selectedItem.id === 'review'}
                      onSelect={() => onSelectRoom('review')}
                      onSelectAgent={onSelectAgent}
                    />
                  </div>
                );
              })()}
            </div>
          </div>
        </LayoutGroup>
      </div>
    </div>
  );
}
