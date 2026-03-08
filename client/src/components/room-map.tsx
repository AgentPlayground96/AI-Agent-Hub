import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import {
  Map, Brain, Search, Code, TestTube, ClipboardCheck,
  Database, MessageSquare, Cpu, Sparkles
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
      initial={false}
      animate={{
        scale: isActive ? 1 : 0.9,
      }}
      whileHover={{ scale: 1.15 }}
      whileTap={{ scale: 0.95 }}
      transition={{
        layout: { type: 'spring', stiffness: 200, damping: 25, mass: 0.8 },
        scale: { duration: 0.3 },
      }}
      data-testid={`avatar-agent-${agent.id}`}
    >
      {isActive && (
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{ backgroundColor: agent.color + '15' }}
          animate={{
            scale: [1, 1.8, 1],
            opacity: [0.6, 0, 0.6],
          }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}

      {isActive && (
        <motion.div
          className="absolute inset-[-4px] rounded-full"
          style={{ border: `1px solid ${agent.color}30` }}
          animate={{
            scale: [1, 1.5],
            opacity: [0.4, 0],
          }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeOut' }}
        />
      )}

      <div
        className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all duration-300 relative z-10 ${
          isActive ? 'shadow-lg' : ''
        }`}
        style={{
          backgroundColor: isActive ? agent.color + '30' : agent.color + '15',
          borderColor: isActive ? agent.color + '90' : agent.color + '30',
          boxShadow: isActive ? `0 0 20px ${agent.color}50, 0 0 40px ${agent.color}20` : 'none',
        }}
      >
        <Icon className="w-4 h-4" style={{ color: agent.color }} />
      </div>

      {agent.status === 'thinking' && (
        <motion.div
          className="absolute -top-1 -right-1 z-20"
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        >
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: agent.color, boxShadow: `0 0 6px ${agent.color}` }} />
        </motion.div>
      )}

      {(agent.status === 'coding' || agent.status === 'researching') && (
        <>
          <motion.div
            className="absolute -top-0.5 -left-0.5 w-1.5 h-1.5 rounded-full z-20"
            style={{ backgroundColor: agent.color }}
            animate={{ opacity: [1, 0, 1], scale: [1, 0.5, 1] }}
            transition={{ duration: 0.8, repeat: Infinity, delay: 0 }}
          />
          <motion.div
            className="absolute -bottom-0.5 -right-0.5 w-1.5 h-1.5 rounded-full z-20"
            style={{ backgroundColor: agent.color }}
            animate={{ opacity: [0, 1, 0], scale: [0.5, 1, 0.5] }}
            transition={{ duration: 0.8, repeat: Infinity, delay: 0.4 }}
          />
        </>
      )}

      {agent.status === 'error' && (
        <motion.div
          className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-red-500 z-20"
          animate={{ scale: [1, 1.4, 1], opacity: [1, 0.6, 1] }}
          transition={{ duration: 0.4, repeat: Infinity }}
          style={{ boxShadow: '0 0 8px rgba(239, 68, 68, 0.6)' }}
        />
      )}

      {agent.status === 'collaborating' && (
        <motion.div
          className="absolute -bottom-1 left-1/2 -translate-x-1/2 z-20"
        >
          <motion.div
            className="w-4 h-1 rounded-full"
            style={{ backgroundColor: agent.color }}
            animate={{ opacity: [0.3, 1, 0.3], scaleX: [0.6, 1, 0.6] }}
            transition={{ duration: 1, repeat: Infinity }}
          />
        </motion.div>
      )}

      {agent.status === 'success' && (
        <motion.div
          className="absolute inset-0 rounded-full z-0"
          style={{ border: `2px solid ${agent.color}` }}
          initial={{ scale: 1, opacity: 0.8 }}
          animate={{ scale: 1.6, opacity: 0 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'easeOut' }}
        />
      )}

      {agent.status === 'waiting' && (
        <motion.div
          className="absolute inset-0 rounded-full z-0"
          animate={{ opacity: [0.2, 0.5, 0.2] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          style={{ backgroundColor: agent.color + '10' }}
        />
      )}

      <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-30">
        <div className="bg-popover px-2 py-1 rounded text-[9px] whitespace-nowrap border border-border/50 shadow-lg" style={{ boxShadow: `0 0 12px ${agent.color}20` }}>
          <span className="font-semibold" style={{ color: agent.color }}>{agent.name}</span>
          {agent.currentTask && (
            <div className="text-muted-foreground/70 text-[8px] max-w-[120px] truncate">{agent.currentTask}</div>
          )}
        </div>
      </div>

      {isActive && agent.progress > 0 && (
        <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 w-8 z-20">
          <div className="h-[2px] rounded-full bg-muted/30 overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ backgroundColor: agent.color }}
              animate={{ width: `${agent.progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>
      )}
    </motion.div>
  );
}

function ScanLine({ color, active }: { color: string; active: boolean }) {
  if (!active) return null;
  return (
    <div className="absolute inset-0 rounded-lg overflow-hidden pointer-events-none">
      <motion.div
        className="absolute inset-x-0 h-8 opacity-30"
        style={{
          background: `linear-gradient(180deg, transparent, ${color}20, transparent)`,
        }}
        animate={{ top: ['-32px', 'calc(100% + 32px)'] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
      />
    </div>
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
      className={`relative text-left p-3 rounded-lg border transition-all duration-300 cursor-pointer overflow-hidden ${
        isSelected
          ? `${room.borderColor} bg-card/80`
          : 'border-border/30 bg-card/40 hover:bg-card/60'
      }`}
      style={{
        boxShadow: hasActiveAgents
          ? `0 0 30px ${room.color}20, inset 0 0 30px ${room.color}08`
          : isSelected
          ? `0 0 15px ${room.color}10`
          : 'none',
      }}
      whileHover={{ y: -2, scale: 1.01 }}
      transition={{ duration: 0.2 }}
      data-testid={`button-room-${room.id}`}
    >
      <ScanLine color={room.color} active={hasActiveAgents} />

      {hasActiveAgents && (
        <>
          <div className="absolute inset-0 rounded-lg overflow-hidden pointer-events-none">
            <motion.div
              className="absolute inset-x-0 h-px top-0"
              style={{ background: `linear-gradient(90deg, transparent, ${room.color}80, transparent)` }}
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            <motion.div
              className="absolute inset-y-0 w-px left-0"
              style={{ background: `linear-gradient(180deg, transparent, ${room.color}40, transparent)` }}
              animate={{ opacity: [0.2, 0.6, 0.2] }}
              transition={{ duration: 2.5, repeat: Infinity, delay: 0.5 }}
            />
            <motion.div
              className="absolute inset-x-0 h-px bottom-0"
              style={{ background: `linear-gradient(90deg, transparent, ${room.color}40, transparent)` }}
              animate={{ opacity: [0.2, 0.5, 0.2] }}
              transition={{ duration: 2, repeat: Infinity, delay: 1 }}
            />
          </div>

          <motion.div
            className="absolute top-2 right-2"
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            <Sparkles className="w-3 h-3" style={{ color: room.color }} />
          </motion.div>
        </>
      )}

      <div className="flex items-center gap-2 mb-2 relative z-10">
        <div
          className="w-7 h-7 rounded flex items-center justify-center"
          style={{ backgroundColor: room.color + '15' }}
        >
          <Icon className="w-4 h-4" style={{ color: room.color }} />
        </div>
        <div className="flex-1 min-w-0">
          <span className="text-xs font-semibold text-foreground block truncate" data-testid={`text-room-name-${room.id}`}>
            {room.name}
          </span>
        </div>
        {hasActiveAgents && (
          <motion.div
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: room.color, boxShadow: `0 0 8px ${room.color}` }}
            animate={{ scale: [1, 1.3, 1] }}
            transition={{ duration: 1, repeat: Infinity }}
          />
        )}
      </div>

      <div className="flex flex-wrap gap-1 mb-3 min-h-[24px] relative z-10">
        {features.map((f, i) => (
          <span
            key={i}
            className="text-[8px] px-1.5 py-0.5 rounded bg-muted/40 text-muted-foreground/70"
          >
            {f}
          </span>
        ))}
      </div>

      <div className="flex items-center gap-2 min-h-[36px] relative z-10">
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
          <span className="text-[9px] text-muted-foreground/30 italic">Empty</span>
        )}
      </div>
    </motion.div>
  );
}

function DataFlowConnector() {
  return (
    <div className="flex items-center justify-center gap-4 py-2">
      <div className="flex-1 h-px bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent relative overflow-hidden">
        <motion.div
          className="absolute top-0 w-8 h-full bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent"
          animate={{ left: ['-32px', 'calc(100% + 32px)'] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
        />
      </div>
      <div className="flex items-center gap-2">
        {[
          { color: 'bg-cyan-400', delay: 0 },
          { color: 'bg-violet-400', delay: 0.2 },
          { color: 'bg-emerald-400', delay: 0.4 },
        ].map((dot, i) => (
          <motion.div
            key={i}
            className={`w-1.5 h-1.5 rounded-full ${dot.color}`}
            animate={{
              opacity: [0.3, 1, 0.3],
              scale: [0.8, 1.2, 0.8],
            }}
            transition={{ duration: 1.2, repeat: Infinity, delay: dot.delay }}
          />
        ))}
        <span className="text-[9px] text-muted-foreground/40 tracking-widest uppercase mx-1">Data Flow</span>
        {[
          { color: 'bg-amber-400', delay: 0.6 },
          { color: 'bg-rose-400', delay: 0.8 },
          { color: 'bg-blue-400', delay: 1.0 },
        ].map((dot, i) => (
          <motion.div
            key={i}
            className={`w-1.5 h-1.5 rounded-full ${dot.color}`}
            animate={{
              opacity: [0.3, 1, 0.3],
              scale: [0.8, 1.2, 0.8],
            }}
            transition={{ duration: 1.2, repeat: Infinity, delay: dot.delay }}
          />
        ))}
      </div>
      <div className="flex-1 h-px bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent relative overflow-hidden">
        <motion.div
          className="absolute top-0 w-8 h-full bg-gradient-to-r from-transparent via-violet-400/60 to-transparent"
          animate={{ left: ['calc(100% + 32px)', '-32px'] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear', delay: 1.5 }}
        />
      </div>
    </div>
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
        <div className="flex-1" />
        <motion.div
          className="flex items-center gap-1"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <div className="w-1 h-1 rounded-full bg-cyan-400" />
          <span className="text-[9px] text-cyan-400/60 font-mono">LIVE</span>
        </motion.div>
      </div>

      <div className="flex-1 p-4 overflow-auto grid-bg relative">
        <LayoutGroup>
          <div className="h-full flex flex-col gap-2 max-w-5xl mx-auto">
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

            <DataFlowConnector />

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

            <DataFlowConnector />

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
