import { useRef, useEffect, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Brain, Search, Code, TestTube, ClipboardCheck,
  Cpu, Monitor, BookOpen,
  Server, MessageCircle, Microscope,
  Lightbulb, Eye, Keyboard, Users, Clock, AlertTriangle, CheckCircle, FileText
} from 'lucide-react';
import type { Agent, SelectedItem, RoomType } from '@/lib/types';

interface RoomMapProps {
  agents: Agent[];
  selectedItem: SelectedItem | null;
  onSelectRoom: (roomId: string) => void;
  onSelectAgent: (agentId: string) => void;
}

interface StationDef {
  id: RoomType;
  x: number;
  y: number;
  label: string;
  icon: typeof Brain;
  color: string;
  furniture: 'desk' | 'library' | 'terminal' | 'lab' | 'server' | 'screens' | 'review';
}

const STATIONS: StationDef[] = [
  { id: 'planner', x: 130, y: 90, label: 'Planning', icon: Brain, color: '#06b6d4', furniture: 'desk' },
  { id: 'research', x: 430, y: 90, label: 'Research', icon: BookOpen, color: '#8b5cf6', furniture: 'library' },
  { id: 'coding', x: 730, y: 90, label: 'Coding', icon: Monitor, color: '#10b981', furniture: 'terminal' },
  { id: 'communication', x: 130, y: 340, label: 'Comms', icon: MessageCircle, color: '#6366f1', furniture: 'screens' },
  { id: 'memory', x: 430, y: 340, label: 'Memory', icon: Server, color: '#3b82f6', furniture: 'server' },
  { id: 'testing', x: 730, y: 340, label: 'Testing', icon: Microscope, color: '#f59e0b', furniture: 'lab' },
  { id: 'review', x: 430, y: 530, label: 'Review', icon: ClipboardCheck, color: '#f43f5e', furniture: 'review' },
];

const MAP_W = 920;
const MAP_H = 650;

const AGENT_ICONS: Record<string, typeof Brain> = {
  nova: Brain,
  atlas: Search,
  forge: Code,
  sentinel: TestTube,
  oracle: ClipboardCheck,
};

const STATUS_ICONS: Record<string, typeof Brain | null> = {
  idle: null,
  thinking: Lightbulb,
  researching: Eye,
  coding: Keyboard,
  collaborating: Users,
  waiting: Clock,
  error: AlertTriangle,
  success: CheckCircle,
  reporting: FileText,
};

function getStationPos(roomId: RoomType) {
  const station = STATIONS.find(s => s.id === roomId);
  return station ? { x: station.x, y: station.y } : { x: 430, y: 300 };
}

function FurnitureDesk({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g>
      <rect x={x - 50} y={y - 25} width={100} height={50} rx={4} fill={color + '08'} stroke={color + '25'} strokeWidth={1} />
      <rect x={x - 40} y={y - 18} width={30} height={20} rx={2} fill={color + '12'} stroke={color + '30'} strokeWidth={0.5} />
      <rect x={x + 5} y={y - 15} width={20} height={12} rx={1} fill={color + '15'} stroke={color + '20'} strokeWidth={0.5} />
      <line x1={x - 35} y1={y + 8} x2={x - 15} y2={y + 8} stroke={color + '20'} strokeWidth={0.5} />
      <line x1={x - 35} y1={y + 14} x2={x - 25} y2={y + 14} stroke={color + '15'} strokeWidth={0.5} />
    </g>
  );
}

function FurnitureLibrary({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g>
      <rect x={x - 50} y={y - 30} width={100} height={55} rx={3} fill={color + '06'} stroke={color + '20'} strokeWidth={1} />
      {[-30, -18, -6, 6, 18, 30].map((ox, i) => (
        <rect key={i} x={x + ox - 4} y={y - 22} width={8} height={28} rx={1} fill={color + (10 + i * 3).toString(16)} stroke={color + '18'} strokeWidth={0.3} />
      ))}
      <rect x={x - 45} y={y + 12} width={90} height={8} rx={2} fill={color + '0a'} stroke={color + '15'} strokeWidth={0.5} />
    </g>
  );
}

function FurnitureTerminal({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g>
      <rect x={x - 55} y={y - 28} width={110} height={52} rx={4} fill={color + '08'} stroke={color + '20'} strokeWidth={1} />
      {[-35, -5, 25].map((ox, i) => (
        <g key={i}>
          <rect x={x + ox - 12} y={y - 22} width={24} height={18} rx={2} fill={color + '18'} stroke={color + '35'} strokeWidth={0.5} />
          <rect x={x + ox - 8} y={y - 19} width={16} height={10} rx={1} fill="#000" opacity={0.3} />
        </g>
      ))}
      <rect x={x - 40} y={y + 4} width={80} height={4} rx={1} fill={color + '10'} />
    </g>
  );
}

function FurnitureLab({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g>
      <rect x={x - 50} y={y - 25} width={100} height={50} rx={4} fill={color + '08'} stroke={color + '20'} strokeWidth={1} />
      <circle cx={x - 25} cy={y - 5} r={8} fill={color + '10'} stroke={color + '25'} strokeWidth={0.5} />
      <circle cx={x + 5} cy={y - 8} r={6} fill={color + '15'} stroke={color + '20'} strokeWidth={0.5} />
      <rect x={x + 20} y={y - 15} width={18} height={22} rx={2} fill={color + '12'} stroke={color + '25'} strokeWidth={0.5} />
      <line x1={x - 20} y1={y + 12} x2={x + 30} y2={y + 12} stroke={color + '18'} strokeWidth={0.5} strokeDasharray="3 3" />
    </g>
  );
}

function FurnitureServer({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g>
      <rect x={x - 30} y={y - 32} width={60} height={58} rx={3} fill={color + '0a'} stroke={color + '25'} strokeWidth={1} />
      {[-22, -10, 2, 14].map((oy, i) => (
        <g key={i}>
          <rect x={x - 22} y={y + oy} width={44} height={8} rx={1} fill={color + '12'} stroke={color + '20'} strokeWidth={0.3} />
          <circle cx={x + 16} cy={y + oy + 4} r={1.5} fill={color + '60'} />
        </g>
      ))}
    </g>
  );
}

function FurnitureScreens({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g>
      <rect x={x - 50} y={y - 25} width={100} height={48} rx={4} fill={color + '08'} stroke={color + '20'} strokeWidth={1} />
      <rect x={x - 38} y={y - 18} width={35} height={24} rx={2} fill={color + '15'} stroke={color + '30'} strokeWidth={0.5} />
      <rect x={x + 5} y={y - 18} width={35} height={24} rx={2} fill={color + '12'} stroke={color + '25'} strokeWidth={0.5} />
      {[0, 6, 12].map((oy, i) => (
        <line key={i} x1={x - 32} y1={y - 12 + oy} x2={x - 12} y2={y - 12 + oy} stroke={color + '25'} strokeWidth={0.5} />
      ))}
    </g>
  );
}

function FurnitureReview({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g>
      <rect x={x - 45} y={y - 22} width={90} height={44} rx={4} fill={color + '08'} stroke={color + '20'} strokeWidth={1} />
      <rect x={x - 35} y={y - 16} width={28} height={20} rx={2} fill={color + '14'} stroke={color + '28'} strokeWidth={0.5} />
      <rect x={x + 5} y={y - 14} width={30} height={14} rx={2} fill={color + '10'} stroke={color + '18'} strokeWidth={0.5} />
      <circle cx={x + 20} cy={y + 8} r={4} fill="none" stroke={color + '30'} strokeWidth={0.5} />
      <path d={`M${x + 22} ${y + 10} l3 3`} stroke={color + '30'} strokeWidth={0.5} />
    </g>
  );
}

const FURNITURE_MAP: Record<string, typeof FurnitureDesk> = {
  desk: FurnitureDesk,
  library: FurnitureLibrary,
  terminal: FurnitureTerminal,
  lab: FurnitureLab,
  server: FurnitureServer,
  screens: FurnitureScreens,
  review: FurnitureReview,
};

function FloorGrid() {
  const lines = [];
  for (let x = 0; x <= MAP_W; x += 40) {
    lines.push(<line key={`v${x}`} x1={x} y1={0} x2={x} y2={MAP_H} stroke="rgba(6,182,212,0.04)" strokeWidth={0.5} />);
  }
  for (let y = 0; y <= MAP_H; y += 40) {
    lines.push(<line key={`h${y}`} x1={0} y1={y} x2={MAP_W} y2={y} stroke="rgba(6,182,212,0.04)" strokeWidth={0.5} />);
  }
  return <g>{lines}</g>;
}

function ConnectionPaths() {
  const paths = [
    { from: 'planner', to: 'research' },
    { from: 'research', to: 'coding' },
    { from: 'planner', to: 'communication' },
    { from: 'research', to: 'memory' },
    { from: 'coding', to: 'testing' },
    { from: 'communication', to: 'memory' },
    { from: 'memory', to: 'testing' },
    { from: 'memory', to: 'review' },
    { from: 'testing', to: 'review' },
  ];

  return (
    <g>
      {paths.map(({ from, to }, i) => {
        const a = getStationPos(from as RoomType);
        const b = getStationPos(to as RoomType);
        return (
          <line
            key={i}
            x1={a.x} y1={a.y}
            x2={b.x} y2={b.y}
            stroke="rgba(100,116,139,0.08)"
            strokeWidth={1}
            strokeDasharray="6 6"
          />
        );
      })}
    </g>
  );
}

function WalkingAgent({
  agent,
  targetPos,
  isSelected,
  onClick,
}: {
  agent: Agent;
  targetPos: { x: number; y: number };
  isSelected: boolean;
  onClick: () => void;
}) {
  const Icon = AGENT_ICONS[agent.id] || Cpu;
  const isActive = agent.status !== 'idle';
  const StatusIcon = STATUS_ICONS[agent.status] || null;
  const codingWidths = useMemo(() => [12, 18, 8, 22], []);
  const agentOffset = useMemo(() => {
    const offsets: Record<string, { dx: number; dy: number }> = {
      nova: { dx: -30, dy: 40 },
      atlas: { dx: 30, dy: 40 },
      forge: { dx: 0, dy: 50 },
      sentinel: { dx: -25, dy: 45 },
      oracle: { dx: 25, dy: 45 },
    };
    return offsets[agent.id] || { dx: 0, dy: 40 };
  }, [agent.id]);

  const finalX = targetPos.x + agentOffset.dx;
  const finalY = targetPos.y + agentOffset.dy;

  return (
    <motion.g
      animate={{ x: finalX, y: finalY }}
      transition={{
        type: 'spring',
        stiffness: 40,
        damping: 12,
        mass: 1.2,
      }}
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      className="cursor-pointer"
      data-testid={`avatar-agent-${agent.id}`}
    >
      {isActive && (
        <motion.circle
          cx={0} cy={0} r={22}
          fill="none"
          stroke={agent.color + '30'}
          strokeWidth={1}
          animate={{
            r: [20, 28, 20],
            opacity: [0.4, 0, 0.4],
          }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      )}

      {isSelected && (
        <motion.circle
          cx={0} cy={0} r={24}
          fill="none"
          stroke={agent.color + '50'}
          strokeWidth={1.5}
          strokeDasharray="4 4"
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
        />
      )}

      <circle
        cx={0} cy={8}
        r={4}
        fill={agent.color + '15'}
        className="agent-shadow"
      />

      <motion.circle
        cx={0} cy={0}
        r={16}
        fill={isActive ? agent.color + '25' : agent.color + '12'}
        stroke={isActive ? agent.color + '70' : agent.color + '30'}
        strokeWidth={isActive ? 2 : 1}
        animate={isActive ? {
          filter: [`drop-shadow(0 0 4px ${agent.color}40)`, `drop-shadow(0 0 12px ${agent.color}60)`, `drop-shadow(0 0 4px ${agent.color}40)`],
        } : {}}
        transition={{ duration: 2, repeat: Infinity }}
      />

      <foreignObject x={-8} y={-8} width={16} height={16}>
        <div className="flex items-center justify-center w-full h-full">
          <Icon className="w-4 h-4" style={{ color: agent.color }} />
        </div>
      </foreignObject>

      {StatusIcon && (
        <motion.g
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <circle cx={14} cy={-12} r={7} fill="rgba(0,0,0,0.6)" stroke={agent.color + '40'} strokeWidth={0.5} />
          <foreignObject x={10 - 4} y={-12 - 4} width={8} height={8}>
            <div className="flex items-center justify-center w-full h-full">
              <StatusIcon className="w-[7px] h-[7px]" style={{ color: agent.color }} />
            </div>
          </foreignObject>
        </motion.g>
      )}

      <text
        x={0}
        y={28}
        textAnchor="middle"
        fontSize={9}
        fontWeight="600"
        fill={agent.color}
        className="select-none"
      >
        {agent.name}
      </text>

      {isActive && agent.currentTask && (
        <motion.g
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <rect
            x={-55}
            y={-38}
            width={110}
            height={18}
            rx={9}
            fill="rgba(0,0,0,0.7)"
            stroke={agent.color + '30'}
            strokeWidth={0.5}
          />
          <foreignObject x={-50} y={-37} width={100} height={16}>
            <div className="text-[8px] text-center leading-[16px] truncate px-1" style={{ color: agent.color + 'cc' }}>
              {agent.currentTask}
            </div>
          </foreignObject>
        </motion.g>
      )}

      {isActive && agent.progress > 0 && (
        <g>
          <rect x={-16} y={34} width={32} height={3} rx={1.5} fill="rgba(255,255,255,0.05)" />
          <motion.rect
            x={-16} y={34}
            height={3} rx={1.5}
            fill={agent.color}
            animate={{ width: (agent.progress / 100) * 32 }}
            transition={{ duration: 0.3 }}
          />
        </g>
      )}

      {agent.status === 'thinking' && (
        <motion.g
          animate={{ y: [0, -3, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        >
          {[0, 1, 2].map(i => (
            <motion.circle
              key={i}
              cx={20 + i * 5}
              cy={-5}
              r={1.5}
              fill={agent.color}
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.2 }}
            />
          ))}
        </motion.g>
      )}

      {agent.status === 'coding' && (
        <motion.g>
          {codingWidths.map((w, i) => (
            <motion.rect
              key={i}
              x={20}
              y={-8 + i * 4}
              width={w}
              height={2}
              rx={1}
              fill={agent.color + '40'}
              animate={{ opacity: [0, 0.6, 0], width: [5, w, 5] }}
              transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.3 }}
            />
          ))}
        </motion.g>
      )}

      {agent.status === 'error' && (
        <motion.circle
          cx={12}
          cy={-12}
          r={5}
          fill="#ef4444"
          animate={{ scale: [1, 1.3, 1], opacity: [1, 0.6, 1] }}
          transition={{ duration: 0.5, repeat: Infinity }}
        />
      )}
    </motion.g>
  );
}

function StationNode({
  station,
  hasActiveAgents,
  isSelected,
  onClick,
}: {
  station: StationDef;
  hasActiveAgents: boolean;
  isSelected: boolean;
  onClick: () => void;
}) {
  const Furniture = FURNITURE_MAP[station.furniture];
  const Icon = station.icon;

  return (
    <g
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      className="cursor-pointer"
      data-testid={`button-room-${station.id}`}
    >
      {hasActiveAgents && (
        <motion.circle
          cx={station.x}
          cy={station.y}
          r={65}
          fill="none"
          stroke={station.color + '12'}
          strokeWidth={1}
          animate={{
            r: [60, 70, 60],
            opacity: [0.3, 0.1, 0.3],
          }}
          transition={{ duration: 3, repeat: Infinity }}
        />
      )}

      {isSelected && (
        <motion.rect
          x={station.x - 62}
          y={station.y - 42}
          width={124}
          height={84}
          rx={8}
          fill="none"
          stroke={station.color + '40'}
          strokeWidth={1.5}
          strokeDasharray="6 4"
          animate={{ opacity: [0.4, 0.8, 0.4] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      )}

      <Furniture x={station.x} y={station.y} color={station.color} />

      <text
        x={station.x}
        y={station.y - 38}
        textAnchor="middle"
        fontSize={10}
        fontWeight="600"
        fill={station.color + 'bb'}
        className="select-none"
        data-testid={`text-room-name-${station.id}`}
      >
        {station.label}
      </text>

      {hasActiveAgents && (
        <motion.circle
          cx={station.x + 48}
          cy={station.y - 35}
          r={3}
          fill={station.color}
          animate={{
            opacity: [0.5, 1, 0.5],
            r: [2.5, 3.5, 2.5],
          }}
          transition={{ duration: 1.2, repeat: Infinity }}
          style={{ filter: `drop-shadow(0 0 4px ${station.color})` }}
        />
      )}
    </g>
  );
}

export default function RoomMap({ agents, selectedItem, onSelectRoom, onSelectAgent }: RoomMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const updateScale = () => {
      if (!containerRef.current) return;
      const { width, height } = containerRef.current.getBoundingClientRect();
      const sx = width / MAP_W;
      const sy = height / MAP_H;
      setScale(Math.min(sx, sy, 1.2));
    };
    updateScale();
    const resizeObserver = new ResizeObserver(updateScale);
    if (containerRef.current) resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  const getAgentsInRoom = (roomId: RoomType) =>
    agents.filter(a => a.currentRoom === roomId);

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden" data-testid="room-map">
      <div className="px-3 py-2 border-b border-border/50 flex items-center gap-1.5 bg-card/30">
        <div className="w-5 h-5 rounded flex items-center justify-center bg-cyan-500/10">
          <Monitor className="w-3 h-3 text-cyan-400" />
        </div>
        <span className="text-xs font-semibold tracking-wider uppercase text-muted-foreground">
          Command Center
        </span>
        <div className="flex-1" />
        <motion.div
          className="flex items-center gap-1"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
          <span className="text-[9px] text-cyan-400/70 font-mono tracking-wider">LIVE</span>
        </motion.div>
      </div>

      <div
        ref={containerRef}
        className="flex-1 overflow-hidden flex items-center justify-center"
        style={{
          background: 'radial-gradient(ellipse at 50% 30%, rgba(6,182,212,0.03) 0%, transparent 60%), radial-gradient(ellipse at 50% 80%, rgba(139,92,246,0.02) 0%, transparent 60%), hsl(var(--background))',
        }}
      >
        <svg
          width={MAP_W}
          height={MAP_H}
          viewBox={`0 0 ${MAP_W} ${MAP_H}`}
          style={{
            transform: `scale(${scale})`,
            transformOrigin: 'center center',
          }}
          className="select-none"
        >
          <defs>
            <radialGradient id="ambientGlow" cx="50%" cy="40%" r="50%">
              <stop offset="0%" stopColor="rgba(6,182,212,0.03)" />
              <stop offset="100%" stopColor="transparent" />
            </radialGradient>
            <filter id="softGlow">
              <feGaussianBlur stdDeviation="2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <rect width={MAP_W} height={MAP_H} fill="url(#ambientGlow)" />

          <FloorGrid />
          <ConnectionPaths />

          {STATIONS.map(station => (
            <StationNode
              key={station.id}
              station={station}
              hasActiveAgents={getAgentsInRoom(station.id).some(a => a.status !== 'idle')}
              isSelected={selectedItem?.type === 'room' && selectedItem.id === station.id}
              onClick={() => onSelectRoom(station.id)}
            />
          ))}

          {agents.map(agent => {
            const pos = getStationPos(agent.currentRoom);
            return (
              <WalkingAgent
                key={agent.id}
                agent={agent}
                targetPos={pos}
                isSelected={selectedItem?.type === 'agent' && selectedItem.id === agent.id}
                onClick={() => onSelectAgent(agent.id)}
              />
            );
          })}
        </svg>
      </div>
    </div>
  );
}
