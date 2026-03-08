import { useRef, useEffect, useState, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Monitor, Pencil, X, RotateCcw, Armchair, Flower2, BookOpen, Server, PresentationIcon, MonitorSmartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Agent, SelectedItem, RoomType } from '@/lib/types';

interface CustomFurniture {
  id: string;
  type: string;
  x: number;
  y: number;
  color: string;
}

const FURNITURE_TYPES = [
  { type: 'desk', label: 'Desk', icon: MonitorSmartphone },
  { type: 'chair', label: 'Chair', icon: Armchair },
  { type: 'plant', label: 'Plant', icon: Flower2 },
  { type: 'bookshelf', label: 'Bookshelf', icon: BookOpen },
  { type: 'server', label: 'Server Rack', icon: Server },
  { type: 'whiteboard', label: 'Whiteboard', icon: PresentationIcon },
  { type: 'monitor', label: 'Monitor', icon: Monitor },
];

const STORAGE_KEY = 'room-map-custom-furniture';

function loadCustomFurniture(): CustomFurniture[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch {}
  return [];
}

function saveCustomFurniture(items: CustomFurniture[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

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
  color: string;
}

const STATIONS: StationDef[] = [
  { id: 'planner', x: 140, y: 120, label: 'Planning Room', color: '#06b6d4' },
  { id: 'research', x: 460, y: 120, label: 'Research Lab', color: '#8b5cf6' },
  { id: 'coding', x: 780, y: 120, label: 'Dev Station', color: '#10b981' },
  { id: 'communication', x: 140, y: 370, label: 'Comms Center', color: '#6366f1' },
  { id: 'memory', x: 460, y: 370, label: 'Data Vault', color: '#3b82f6' },
  { id: 'testing', x: 780, y: 370, label: 'Test Bay', color: '#f59e0b' },
  { id: 'review', x: 460, y: 570, label: 'Review Deck', color: '#f43f5e' },
];

const MAP_W = 960;
const MAP_H = 700;

function getStationPos(roomId: RoomType) {
  const s = STATIONS.find(st => st.id === roomId);
  return s ? { x: s.x, y: s.y } : { x: 460, y: 370 };
}

function OfficeFloor() {
  const tiles = [];
  const TILE = 32;
  for (let r = 0; r < MAP_H / TILE; r++) {
    for (let c = 0; c < MAP_W / TILE; c++) {
      const shade = (r + c) % 2 === 0 ? '0.012' : '0.018';
      tiles.push(
        <rect
          key={`${r}-${c}`}
          x={c * TILE} y={r * TILE}
          width={TILE} height={TILE}
          fill={`rgba(148,163,184,${shade})`}
          stroke="rgba(148,163,184,0.03)"
          strokeWidth={0.5}
        />
      );
    }
  }
  return <g>{tiles}</g>;
}

function Desk({ x, y, w, h, color, facing }: { x: number; y: number; w: number; h: number; color: string; facing: 'up' | 'down' }) {
  const legH = 3;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={2} fill="#1e293b" stroke={color + '30'} strokeWidth={0.8} />
      <rect x={x + 2} y={y + 2} width={w - 4} height={h - 4} rx={1} fill="#0f172a" opacity={0.5} />
      <rect x={x + 1} y={facing === 'up' ? y + h : y - legH} width={3} height={legH} fill="#334155" />
      <rect x={x + w - 4} y={facing === 'up' ? y + h : y - legH} width={3} height={legH} fill="#334155" />
    </g>
  );
}

function ScreenMonitor({ x, y, w, h, color, on }: { x: number; y: number; w: number; h: number; color: string; on: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={1.5} fill="#0f172a" stroke={on ? color + '50' : '#334155'} strokeWidth={0.8} />
      {on && (
        <>
          <rect x={x + 2} y={y + 2} width={w - 4} height={h - 4} rx={1} fill={color + '15'} />
          {[0, 1, 2, 3].map(i => (
            <rect key={i} x={x + 4} y={y + 4 + i * 3} width={w * 0.3 + i * 3} height={1.5} rx={0.5} fill={color + '30'} />
          ))}
        </>
      )}
      <rect x={x + w / 2 - 2} y={y + h} width={4} height={3} fill="#334155" />
      <rect x={x + w / 2 - 4} y={y + h + 3} width={8} height={1.5} rx={0.5} fill="#334155" />
    </g>
  );
}

function OfficeChair({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g>
      <ellipse cx={x} cy={y + 2} rx={7} ry={3} fill="rgba(0,0,0,0.15)" />
      <circle cx={x} cy={y} r={6} fill={color + '18'} stroke={color + '25'} strokeWidth={0.6} />
      <circle cx={x} cy={y} r={3} fill={color + '10'} />
    </g>
  );
}

function Bookshelf({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g>
      <rect x={x} y={y} width={50} height={60} rx={2} fill="#1e293b" stroke={color + '20'} strokeWidth={0.8} />
      {[0, 1, 2].map(row => (
        <g key={row}>
          <rect x={x + 2} y={y + 4 + row * 19} width={46} height={15} rx={1} fill="#0f172a" />
          {[0, 1, 2, 3, 4].map(b => (
            <rect
              key={b}
              x={x + 4 + b * 9}
              y={y + 5 + row * 19}
              width={7}
              height={13}
              rx={0.5}
              fill={`hsl(${260 + b * 20 + row * 40}, 40%, ${18 + b * 2}%)`}
              stroke={color + '12'}
              strokeWidth={0.3}
            />
          ))}
        </g>
      ))}
    </g>
  );
}

function ServerRack({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g>
      <rect x={x} y={y} width={36} height={65} rx={2} fill="#1e293b" stroke={color + '25'} strokeWidth={0.8} />
      {[0, 1, 2, 3, 4].map(i => (
        <g key={i}>
          <rect x={x + 3} y={y + 4 + i * 12} width={30} height={9} rx={1} fill="#0f172a" stroke={color + '15'} strokeWidth={0.3} />
          <motion.circle
            cx={x + 28} cy={y + 8 + i * 12}
            r={1.5}
            fill={color}
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.3 }}
          />
          <rect x={x + 6} y={y + 7 + i * 12} width={12} height={2} rx={0.5} fill={color + '15'} />
        </g>
      ))}
    </g>
  );
}

function Plant({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x - 5} y={y + 8} width={10} height={12} rx={2} fill="#292524" stroke="#44403c" strokeWidth={0.5} />
      <ellipse cx={x} cy={y + 8} rx={6} ry={4} fill="#166534" />
      <ellipse cx={x - 3} cy={y + 4} rx={4} ry={5} fill="#15803d" />
      <ellipse cx={x + 3} cy={y + 3} rx={4} ry={5} fill="#166534" />
      <ellipse cx={x} cy={y} rx={3} ry={4} fill="#22c55e" opacity={0.4} />
    </g>
  );
}

function Whiteboard({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g>
      <rect x={x} y={y} width={60} height={40} rx={2} fill="#f8fafc" opacity={0.06} stroke={color + '20'} strokeWidth={0.8} />
      <rect x={x + 4} y={y + 4} width={52} height={32} rx={1} fill="rgba(255,255,255,0.03)" />
      {[0, 1, 2].map(i => (
        <rect key={i} x={x + 8} y={y + 8 + i * 8} width={30 - i * 6} height={2} rx={1} fill={color + '20'} />
      ))}
      <rect x={x + 8} y={y + 28} width={20} height={5} rx={1} fill={color + '10'} stroke={color + '15'} strokeWidth={0.3} />
    </g>
  );
}

function WallSegment({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  return (
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(148,163,184,0.08)" strokeWidth={2} />
  );
}

function RoomArea({ x, y, w, h, color, active }: { x: number; y: number; w: number; h: number; color: string; active: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={6} fill={active ? color + '04' : 'rgba(15,23,42,0.3)'} stroke={active ? color + '18' : 'rgba(148,163,184,0.06)'} strokeWidth={active ? 1 : 0.5} strokeDasharray={active ? '' : '4 4'} />
      {active && (
        <motion.rect
          x={x} y={y} width={w} height={h} rx={6}
          fill="none"
          stroke={color + '10'}
          strokeWidth={1}
          animate={{ opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      )}
    </g>
  );
}

function OfficeEnvironment({ activeRooms }: { activeRooms: Set<string> }) {
  return (
    <g>
      <RoomArea x={50} y={50} w={220} h={170} color="#06b6d4" active={activeRooms.has('planner')} />
      <RoomArea x={330} y={50} w={260} h={170} color="#8b5cf6" active={activeRooms.has('research')} />
      <RoomArea x={650} y={50} w={260} h={170} color="#10b981" active={activeRooms.has('coding')} />
      <RoomArea x={50} y={280} w={220} h={180} color="#6366f1" active={activeRooms.has('communication')} />
      <RoomArea x={330} y={280} w={260} h={180} color="#3b82f6" active={activeRooms.has('memory')} />
      <RoomArea x={650} y={280} w={260} h={180} color="#f59e0b" active={activeRooms.has('testing')} />
      <RoomArea x={330} y={500} w={260} h={150} color="#f43f5e" active={activeRooms.has('review')} />

      <WallSegment x1={50} y1={240} x2={270} y2={240} />
      <WallSegment x1={330} y1={240} x2={590} y2={240} />
      <WallSegment x1={650} y1={240} x2={910} y2={240} />
      <WallSegment x1={300} y1={50} x2={300} y2={460} />
      <WallSegment x1={620} y1={50} x2={620} y2={460} />

      <Desk x={90} y={90} w={80} h={30} color="#06b6d4" facing="down" />
      <ScreenMonitor x={105} y={78} w={20} h={14} color="#06b6d4" on={activeRooms.has('planner')} />
      <ScreenMonitor x={135} y={78} w={20} h={14} color="#06b6d4" on={activeRooms.has('planner')} />
      <OfficeChair x={115} y={140} color="#06b6d4" />
      <OfficeChair x={155} y={140} color="#06b6d4" />
      <Whiteboard x={190} y={60} color="#06b6d4" />

      <Bookshelf x={360} y={65} color="#8b5cf6" />
      <Bookshelf x={420} y={65} color="#8b5cf6" />
      <Desk x={370} y={140} w={90} h={28} color="#8b5cf6" facing="down" />
      <ScreenMonitor x={390} y={128} w={18} h={13} color="#8b5cf6" on={activeRooms.has('research')} />
      <ScreenMonitor x={420} y={128} w={18} h={13} color="#8b5cf6" on={activeRooms.has('research')} />
      <OfficeChair x={400} y={185} color="#8b5cf6" />
      <OfficeChair x={440} y={185} color="#8b5cf6" />
      <Plant x={550} y={80} />

      <Desk x={680} y={85} w={70} h={28} color="#10b981" facing="down" />
      <Desk x={760} y={85} w={70} h={28} color="#10b981" facing="down" />
      <ScreenMonitor x={690} y={72} w={20} h={14} color="#10b981" on={activeRooms.has('coding')} />
      <ScreenMonitor x={715} y={72} w={20} h={14} color="#10b981" on={activeRooms.has('coding')} />
      <ScreenMonitor x={770} y={72} w={20} h={14} color="#10b981" on={activeRooms.has('coding')} />
      <ScreenMonitor x={795} y={72} w={20} h={14} color="#10b981" on={activeRooms.has('coding')} />
      <OfficeChair x={715} y={130} color="#10b981" />
      <OfficeChair x={795} y={130} color="#10b981" />
      <OfficeChair x={755} y={170} color="#10b981" />
      <Plant x={870} y={60} />

      <Desk x={80} y={320} w={70} h={28} color="#6366f1" facing="down" />
      <ScreenMonitor x={90} y={308} w={22} h={14} color="#6366f1" on={activeRooms.has('communication')} />
      <ScreenMonitor x={120} y={308} w={22} h={14} color="#6366f1" on={activeRooms.has('communication')} />
      <Desk x={170} y={320} w={70} h={28} color="#6366f1" facing="down" />
      <ScreenMonitor x={180} y={308} w={22} h={14} color="#6366f1" on={activeRooms.has('communication')} />
      <OfficeChair x={115} y={370} color="#6366f1" />
      <OfficeChair x={205} y={370} color="#6366f1" />
      <Plant x={250} y={420} />

      <ServerRack x={370} y={300} color="#3b82f6" />
      <ServerRack x={420} y={300} color="#3b82f6" />
      <ServerRack x={470} y={300} color="#3b82f6" />
      <Desk x={380} y={390} w={90} h={28} color="#3b82f6" facing="down" />
      <ScreenMonitor x={400} y={378} w={18} h={13} color="#3b82f6" on={activeRooms.has('memory')} />
      <ScreenMonitor x={430} y={378} w={18} h={13} color="#3b82f6" on={activeRooms.has('memory')} />
      <OfficeChair x={425} y={435} color="#3b82f6" />

      <Desk x={680} y={310} w={90} h={28} color="#f59e0b" facing="down" />
      <ScreenMonitor x={690} y={298} w={18} h={13} color="#f59e0b" on={activeRooms.has('testing')} />
      <ScreenMonitor x={720} y={298} w={18} h={13} color="#f59e0b" on={activeRooms.has('testing')} />
      <Desk x={790} y={310} w={60} h={28} color="#f59e0b" facing="down" />
      <ScreenMonitor x={800} y={298} w={18} h={13} color="#f59e0b" on={activeRooms.has('testing')} />
      <OfficeChair x={725} y={355} color="#f59e0b" />
      <OfficeChair x={820} y={355} color="#f59e0b" />
      <Whiteboard x={700} y={400} color="#f59e0b" />
      <Plant x={870} y={290} />

      <Desk x={370} y={530} w={90} h={28} color="#f43f5e" facing="down" />
      <ScreenMonitor x={390} y={518} w={20} h={14} color="#f43f5e" on={activeRooms.has('review')} />
      <ScreenMonitor x={420} y={518} w={20} h={14} color="#f43f5e" on={activeRooms.has('review')} />
      <OfficeChair x={400} y={575} color="#f43f5e" />
      <OfficeChair x={450} y={575} color="#f43f5e" />
      <Whiteboard x={490} y={520} color="#f43f5e" />
      <Plant x={560} y={600} />
      <Plant x={350} y={610} />

      {STATIONS.map(s => (
        <text
          key={s.id}
          x={s.id === 'planner' ? 160 : s.id === 'communication' ? 160 : s.x}
          y={s.id === 'review' ? 510 : s.y < 300 ? 58 : 290}
          textAnchor="middle"
          fontSize={9}
          fontWeight="500"
          letterSpacing="0.1em"
          fill={s.color + '60'}
          className="select-none uppercase"
          data-testid={`text-room-name-${s.id}`}
        >
          {s.label}
        </text>
      ))}
    </g>
  );
}

function HumanCharacter({
  agent,
  targetPos,
  isSelected,
  isMoving,
  onClick,
}: {
  agent: Agent;
  targetPos: { x: number; y: number };
  isSelected: boolean;
  isMoving: boolean;
  onClick: () => void;
}) {
  const isActive = agent.status !== 'idle';

  const agentOffset = useMemo(() => {
    const offsets: Record<string, { dx: number; dy: number }> = {
      nova: { dx: -15, dy: 45 },
      atlas: { dx: 25, dy: 45 },
      forge: { dx: 5, dy: 55 },
      sentinel: { dx: -25, dy: 50 },
      oracle: { dx: 15, dy: 50 },
    };
    return offsets[agent.id] || { dx: 0, dy: 45 };
  }, [agent.id]);

  const fx = targetPos.x + agentOffset.dx;
  const fy = targetPos.y + agentOffset.dy;

  const skinTone = '#d4a574';
  const hairColor = agent.id === 'nova' ? '#1e1b4b' : agent.id === 'atlas' ? '#92400e' : agent.id === 'forge' ? '#1c1917' : agent.id === 'sentinel' ? '#581c87' : '#1e3a5f';

  return (
    <motion.g
      animate={{ x: fx, y: fy }}
      transition={{ type: 'tween', duration: 3.5, ease: [0.25, 0.1, 0.25, 1] }}
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      className="cursor-pointer"
      data-testid={`avatar-agent-${agent.id}`}
    >
      {isSelected && (
        <motion.ellipse
          cx={0} cy={22}
          rx={16} ry={5}
          fill="none"
          stroke={agent.color + '50'}
          strokeWidth={1.5}
          strokeDasharray="3 3"
          animate={{ opacity: [0.4, 0.8, 0.4] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
      )}

      <ellipse cx={0} cy={22} rx={10} ry={4} fill="rgba(0,0,0,0.2)" />

      <motion.g
        animate={isMoving ? { y: [0, -1.5, 0, -1.5, 0] } : { y: 0 }}
        transition={isMoving ? { duration: 0.7, repeat: Infinity, ease: 'easeInOut' } : {}}
      >
        <motion.g
          animate={isMoving ? { x: [-0.5, 0.5, -0.5] } : { x: 0 }}
          transition={isMoving ? { duration: 0.7, repeat: Infinity, ease: 'easeInOut' } : {}}
        >
          <motion.g animate={isMoving ? { rotate: [-20, 20, -20] } : { rotate: 0 }} transition={isMoving ? { duration: 0.7, repeat: Infinity, ease: 'easeInOut' } : {}} style={{ originX: '-8px', originY: '13px' }}>
            <rect x={-10} y={13} width={4} height={9} rx={1.5} fill={agent.color + 'cc'} />
            <circle cx={-8} cy={22} r={2} fill={agent.color + '90'} />
          </motion.g>
          <motion.g animate={isMoving ? { rotate: [20, -20, 20] } : { rotate: 0 }} transition={isMoving ? { duration: 0.7, repeat: Infinity, ease: 'easeInOut' } : {}} style={{ originX: '8px', originY: '13px' }}>
            <rect x={6} y={13} width={4} height={9} rx={1.5} fill={agent.color + 'cc'} />
            <circle cx={8} cy={22} r={2} fill={agent.color + '90'} />
          </motion.g>

          <motion.g animate={isMoving ? { rotate: [15, -15, 15] } : { rotate: 0 }} transition={isMoving ? { duration: 0.7, repeat: Infinity, ease: 'easeInOut' } : {}} style={{ originX: '-2px', originY: '14px' }}>
            <rect x={-4} y={14} width={3.5} height={10} rx={1.5} fill={agent.color} />
            <circle cx={-2.5} cy={24} r={2.2} fill={agent.color + 'aa'} />
          </motion.g>
          <motion.g animate={isMoving ? { rotate: [-15, 15, -15] } : { rotate: 0 }} transition={isMoving ? { duration: 0.7, repeat: Infinity, ease: 'easeInOut' } : {}} style={{ originX: '2px', originY: '14px' }}>
            <rect x={0.5} y={14} width={3.5} height={10} rx={1.5} fill={agent.color} />
            <circle cx={2.5} cy={24} r={2.2} fill={agent.color + 'aa'} />
          </motion.g>

          <rect x={-5} y={2} width={10} height={14} rx={3} fill={agent.color} />
          <rect x={-4} y={3} width={8} height={5} rx={1} fill={agent.color} opacity={0.7} />

          <circle cx={0} cy={-3} r={6} fill={skinTone} />
          <ellipse cx={0} cy={-7} rx={6.5} ry={4} fill={hairColor} />
          {agent.id === 'nova' && <rect x={-5} y={-9} width={10} height={3} rx={1} fill={hairColor} />}
          {agent.id === 'atlas' && (
            <>
              <rect x={-6} y={-10} width={12} height={4} rx={2} fill={hairColor} />
              <rect x={-6.5} y={-8} width={3} height={6} rx={1} fill={hairColor} />
              <rect x={3.5} y={-8} width={3} height={6} rx={1} fill={hairColor} />
            </>
          )}
          {agent.id === 'sentinel' && <rect x={-7} y={-10} width={14} height={3} rx={1.5} fill={hairColor} />}

          <circle cx={-2} cy={-3} r={0.8} fill="#1e293b" />
          <circle cx={2} cy={-3} r={0.8} fill="#1e293b" />
          {agent.status !== 'error' && <line x1={-1} y1={0} x2={1} y2={0} stroke="#1e293b" strokeWidth={0.6} strokeLinecap="round" />}
          {agent.status === 'error' && <path d="M-1.5 1 L0 0 L1.5 1" stroke="#ef4444" strokeWidth={0.6} fill="none" strokeLinecap="round" />}

          {isActive && (
            <motion.circle
              cx={0} cy={-3}
              fill="none"
              stroke={agent.color + '20'}
              strokeWidth={0.5}
              initial={{ r: 10 }}
              animate={{ r: [10, 16, 10], opacity: [0.3, 0, 0.3] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          )}
        </motion.g>
      </motion.g>

      <text x={0} y={30} textAnchor="middle" fontSize={7} fontWeight="600" fill={agent.color} className="select-none">
        {agent.name}
      </text>

      {agent.status === 'thinking' && (
        <motion.g animate={{ y: [0, -2, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>
          <ellipse cx={10} cy={-18} rx={14} ry={8} fill="rgba(0,0,0,0.5)" stroke={agent.color + '30'} strokeWidth={0.5} />
          <circle cx={6} cy={-12} r={1.5} fill="rgba(0,0,0,0.3)" />
          <circle cx={4} cy={-8} r={1} fill="rgba(0,0,0,0.2)" />
          {[0, 1, 2].map(i => (
            <motion.circle key={i} cx={5 + i * 4} cy={-18} r={1.2} fill={agent.color}
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.2 }}
            />
          ))}
        </motion.g>
      )}

      {agent.status === 'coding' && (
        <motion.g>
          <rect x={8} y={-22} width={24} height={16} rx={2} fill="rgba(0,0,0,0.6)" stroke={agent.color + '30'} strokeWidth={0.5} />
          {[0, 1, 2, 3].map(i => (
            <motion.rect key={i} x={10} y={-20 + i * 3.5} width={[14, 18, 10, 16][i]} height={1.5} rx={0.5} fill={agent.color + '50'}
              animate={{ opacity: [0.2, 0.8, 0.2] }}
              transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
            />
          ))}
        </motion.g>
      )}

      {agent.status === 'researching' && (
        <motion.g animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 2, repeat: Infinity }} style={{ originX: '14px', originY: '-14px' }}>
          <circle cx={14} cy={-14} r={6} fill="none" stroke={agent.color + '60'} strokeWidth={1} />
          <line x1={18} y1={-10} x2={22} y2={-6} stroke={agent.color + '60'} strokeWidth={1.5} strokeLinecap="round" />
        </motion.g>
      )}

      {agent.status === 'error' && (
        <motion.g animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 0.5, repeat: Infinity }}>
          <circle cx={12} cy={-16} r={6} fill="#ef4444" opacity={0.8} />
          <text x={12} y={-13} textAnchor="middle" fontSize={8} fontWeight="bold" fill="white">!</text>
        </motion.g>
      )}

      {agent.status === 'success' && (
        <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}>
          <circle cx={12} cy={-16} r={6} fill="#22c55e" opacity={0.8} />
          <path d="M9 -16 L11 -14 L15 -18" stroke="white" strokeWidth={1.5} fill="none" strokeLinecap="round" />
        </motion.g>
      )}

      {agent.status === 'collaborating' && (
        <motion.g animate={{ y: [0, -2, 0] }} transition={{ duration: 1, repeat: Infinity }}>
          <rect x={6} y={-22} width={18} height={10} rx={3} fill="rgba(0,0,0,0.5)" stroke={agent.color + '30'} strokeWidth={0.5} />
          <circle cx={4} cy={-14} r={1} fill="rgba(0,0,0,0.2)" />
          {[0, 1, 2].map(i => (
            <rect key={i} x={9} y={-20 + i * 3} width={10 - i * 2} height={1} rx={0.5} fill={agent.color + '50'} />
          ))}
        </motion.g>
      )}

      {isActive && agent.currentTask && (
        <g>
          <rect x={-45} y={-34} width={90} height={13} rx={6} fill="rgba(0,0,0,0.7)" stroke={agent.color + '25'} strokeWidth={0.5} />
          <foreignObject x={-42} y={-34} width={84} height={13}>
            <div className="text-[6.5px] text-center leading-[13px] truncate px-0.5" style={{ color: agent.color + 'bb' }}>
              {agent.currentTask}
            </div>
          </foreignObject>
        </g>
      )}

      {isActive && agent.progress > 0 && (
        <g>
          <rect x={-12} y={34} width={24} height={2.5} rx={1.25} fill="rgba(255,255,255,0.05)" />
          <motion.rect x={-12} y={34} height={2.5} rx={1.25} fill={agent.color}
            animate={{ width: (agent.progress / 100) * 24 }}
            transition={{ duration: 0.3 }}
          />
        </g>
      )}
    </motion.g>
  );
}

function PlacedFurniture({ item, editMode, onDelete }: { item: CustomFurniture; editMode: boolean; onDelete: () => void }) {
  const [hovered, setHovered] = useState(false);

  const renderFurniture = () => {
    const { type, x, y, color } = item;
    switch (type) {
      case 'desk':
        return <Desk x={x - 40} y={y - 15} w={80} h={30} color={color} facing="down" />;
      case 'chair':
        return <OfficeChair x={x} y={y} color={color} />;
      case 'plant':
        return <Plant x={x} y={y} />;
      case 'bookshelf':
        return <Bookshelf x={x - 25} y={y - 30} color={color} />;
      case 'server':
        return <ServerRack x={x - 18} y={y - 32} color={color} />;
      case 'whiteboard':
        return <Whiteboard x={x - 30} y={y - 20} color={color} />;
      case 'monitor':
        return <ScreenMonitor x={x - 10} y={y - 7} w={20} h={14} color={color} on={true} />;
      default:
        return null;
    }
  };

  return (
    <g
      data-testid={`placed-furniture-${item.type}-${item.id}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {renderFurniture()}
      {editMode && hovered && (
        <g
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          className="cursor-pointer"
        >
          <circle cx={item.x + 15} cy={item.y - 15} r={8} fill="#ef4444" opacity={0.9} />
          <line x1={item.x + 12} y1={item.y - 18} x2={item.x + 18} y2={item.y - 12} stroke="white" strokeWidth={1.5} strokeLinecap="round" />
          <line x1={item.x + 18} y1={item.y - 18} x2={item.x + 12} y2={item.y - 12} stroke="white" strokeWidth={1.5} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
}

export default function RoomMap({ agents, selectedItem, onSelectRoom, onSelectAgent }: RoomMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const prevRooms = useRef<Record<string, RoomType>>({});
  const [movingAgents, setMovingAgents] = useState<Set<string>>(new Set());
  const [editMode, setEditMode] = useState(false);
  const [selectedFurnitureType, setSelectedFurnitureType] = useState<string | null>(null);
  const [customFurniture, setCustomFurniture] = useState<CustomFurniture[]>(loadCustomFurniture);

  useEffect(() => {
    saveCustomFurniture(customFurniture);
  }, [customFurniture]);

  useEffect(() => {
    const updateScale = () => {
      if (!containerRef.current) return;
      const { width, height } = containerRef.current.getBoundingClientRect();
      setScale(Math.min(width / MAP_W, height / MAP_H, 1.2));
    };
    updateScale();
    const ro = new ResizeObserver(updateScale);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const newMoving = new Set<string>();
    agents.forEach(a => {
      if (prevRooms.current[a.id] && prevRooms.current[a.id] !== a.currentRoom) {
        newMoving.add(a.id);
      }
      prevRooms.current[a.id] = a.currentRoom;
    });
    if (newMoving.size > 0) {
      setMovingAgents(newMoving);
      const timer = setTimeout(() => setMovingAgents(new Set()), 4000);
      return () => clearTimeout(timer);
    }
  }, [agents]);

  const activeRooms = useMemo(() => {
    const set = new Set<string>();
    agents.forEach(a => { if (a.status !== 'idle') set.add(a.currentRoom); });
    return set;
  }, [agents]);

  const handleSvgClick = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    if (!editMode || !selectedFurnitureType) return;
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const svgX = ((e.clientX - rect.left) / rect.width) * MAP_W;
    const svgY = ((e.clientY - rect.top) / rect.height) * MAP_H;

    const colors = ['#06b6d4', '#8b5cf6', '#10b981', '#3b82f6', '#f59e0b', '#f43f5e', '#6366f1'];
    const color = colors[Math.floor(Math.random() * colors.length)];

    const newItem: CustomFurniture = {
      id: `cf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: selectedFurnitureType,
      x: Math.round(svgX),
      y: Math.round(svgY),
      color,
    };

    setCustomFurniture(prev => [...prev, newItem]);
  }, [editMode, selectedFurnitureType]);

  const handleDeleteFurniture = useCallback((id: string) => {
    setCustomFurniture(prev => prev.filter(f => f.id !== id));
  }, []);

  const handleResetLayout = useCallback(() => {
    setCustomFurniture([]);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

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
        <Button
          size="icon"
          variant={editMode ? 'default' : 'ghost'}
          onClick={() => {
            setEditMode(prev => !prev);
            if (editMode) setSelectedFurnitureType(null);
          }}
          data-testid="button-edit-mode"
        >
          <Pencil className="w-3.5 h-3.5" />
        </Button>
        <motion.div className="flex items-center gap-1" animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 2, repeat: Infinity }}>
          <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
          <span className="text-[9px] text-cyan-400/70 font-mono tracking-wider">LIVE</span>
        </motion.div>
      </div>

      {editMode && (
        <div className="px-3 py-2 border-b border-border/50 bg-card/50 flex items-center gap-2 flex-wrap" data-testid="furniture-toolbar">
          <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold mr-1">Place:</span>
          {FURNITURE_TYPES.map(ft => {
            const Icon = ft.icon;
            const isActive = selectedFurnitureType === ft.type;
            return (
              <Button
                key={ft.type}
                size="sm"
                variant={isActive ? 'default' : 'outline'}
                onClick={() => setSelectedFurnitureType(isActive ? null : ft.type)}
                data-testid={`button-place-${ft.type}`}
                className="gap-1 text-[10px]"
              >
                <Icon className="w-3 h-3" />
                {ft.label}
              </Button>
            );
          })}
          <div className="flex-1" />
          <Button
            size="sm"
            variant="ghost"
            onClick={handleResetLayout}
            data-testid="button-reset-layout"
            className="gap-1 text-[10px] text-destructive"
          >
            <RotateCcw className="w-3 h-3" />
            Reset Layout
          </Button>
        </div>
      )}

      <div
        ref={containerRef}
        className="flex-1 overflow-hidden flex items-center justify-center"
        style={{ background: 'radial-gradient(ellipse at 50% 30%, rgba(6,182,212,0.02) 0%, transparent 60%), radial-gradient(ellipse at 50% 80%, rgba(139,92,246,0.015) 0%, transparent 60%), hsl(var(--background))' }}
      >
        <svg
          width={MAP_W} height={MAP_H}
          viewBox={`0 0 ${MAP_W} ${MAP_H}`}
          style={{ transform: `scale(${scale})`, transformOrigin: 'center center', cursor: editMode && selectedFurnitureType ? 'crosshair' : 'default' }}
          className="select-none"
          onClick={handleSvgClick}
        >
          <OfficeFloor />
          <OfficeEnvironment activeRooms={activeRooms} />

          {customFurniture.map(item => (
            <PlacedFurniture
              key={item.id}
              item={item}
              editMode={editMode}
              onDelete={() => handleDeleteFurniture(item.id)}
            />
          ))}

          {STATIONS.map(s => (
            <rect
              key={s.id}
              x={s.id === 'planner' || s.id === 'communication' ? 50 : s.id === 'coding' || s.id === 'testing' ? 650 : 330}
              y={s.id === 'planner' || s.id === 'research' || s.id === 'coding' ? 50 : s.id === 'review' ? 500 : 280}
              width={s.id === 'planner' || s.id === 'communication' ? 220 : 260}
              height={s.id === 'planner' || s.id === 'research' || s.id === 'coding' ? 170 : s.id === 'review' ? 150 : 180}
              fill="transparent"
              className="cursor-pointer"
              onClick={(e) => { if (!editMode) onSelectRoom(s.id); }}
              data-testid={`button-room-${s.id}`}
            />
          ))}

          {agents.map(agent => {
            const pos = getStationPos(agent.currentRoom);
            return (
              <HumanCharacter
                key={agent.id}
                agent={agent}
                targetPos={pos}
                isSelected={selectedItem?.type === 'agent' && selectedItem.id === agent.id}
                isMoving={movingAgents.has(agent.id)}
                onClick={() => onSelectAgent(agent.id)}
              />
            );
          })}
        </svg>
      </div>
    </div>
  );
}
