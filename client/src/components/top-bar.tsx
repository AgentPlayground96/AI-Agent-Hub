import { useState } from 'react';
import { Link } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, Zap, Activity, Send, Gauge, LayoutDashboard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { SystemStatus } from '@/lib/types';

interface TopBarProps {
  systemStatus: SystemStatus;
  currentTaskName: string | null;
  speed: number;
  onSubmitTask: (task: string) => void;
  onPause: () => void;
  onResume: () => void;
  onReset: () => void;
  onSetSpeed: (speed: number) => void;
}

const STATUS_CONFIG: Record<SystemStatus, { label: string; dotColor: string; bgColor: string }> = {
  idle: { label: 'Standby', dotColor: 'bg-blue-400', bgColor: 'bg-blue-500/10' },
  running: { label: 'Running', dotColor: 'bg-emerald-400', bgColor: 'bg-emerald-500/10' },
  paused: { label: 'Paused', dotColor: 'bg-amber-400', bgColor: 'bg-amber-500/10' },
  completed: { label: 'Completed', dotColor: 'bg-cyan-400', bgColor: 'bg-cyan-500/10' },
  error: { label: 'Error', dotColor: 'bg-red-400', bgColor: 'bg-red-500/10' },
};

const SPEED_OPTIONS = [0.5, 1, 1.5, 2];

export default function TopBar({
  systemStatus,
  currentTaskName,
  speed,
  onSubmitTask,
  onPause,
  onResume,
  onReset,
  onSetSpeed,
}: TopBarProps) {
  const [input, setInput] = useState('');
  const statusCfg = STATUS_CONFIG[systemStatus];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    onSubmitTask(input.trim());
    setInput('');
  };

  return (
    <div className="flex items-center gap-3 px-4 py-2.5 border-b border-border/50 bg-card/50 backdrop-blur-sm" data-testid="top-bar">
      <div className="flex items-center gap-2.5 shrink-0">
        <div className="relative">
          <Zap className="w-5 h-5 text-cyan-400" />
          <div className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-cyan-400 animate-pulse-glow" />
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-semibold tracking-wide text-foreground" data-testid="text-app-title">
            AI Agents HQ
          </span>
          <span className="text-[10px] text-muted-foreground tracking-widest uppercase">
            Live Workspace
          </span>
        </div>
      </div>

      <div className="h-6 w-px bg-border/50 mx-1" />

      <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md ${statusCfg.bgColor}`} data-testid="status-indicator">
        <div className={`w-1.5 h-1.5 rounded-full ${statusCfg.dotColor} ${systemStatus === 'running' ? 'animate-pulse' : ''}`} />
        <span className="text-xs font-medium tracking-wide" data-testid="text-system-status">{statusCfg.label}</span>
      </div>

      <AnimatePresence>
        {currentTaskName && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            className="hidden md:flex items-center gap-1.5 px-2 py-1 rounded-md bg-muted/50 max-w-[260px]"
          >
            <Activity className="w-3 h-3 text-cyan-400 shrink-0" />
            <span className="text-xs text-muted-foreground truncate" data-testid="text-current-task">{currentTaskName}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleSubmit} className="flex-1 flex items-center gap-2 max-w-md ml-auto">
        <div className="relative flex-1">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Enter a task for the agents..."
            disabled={systemStatus === 'running' || systemStatus === 'paused'}
            className="w-full h-8 px-3 pr-8 text-xs rounded-md bg-muted/50 border border-border/50 text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-colors disabled:opacity-40"
            data-testid="input-task"
          />
          <button
            type="submit"
            disabled={!input.trim() || systemStatus === 'running' || systemStatus === 'paused'}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 text-muted-foreground/60 hover:text-cyan-400 transition-colors disabled:opacity-30"
            data-testid="button-submit-task"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>

      <div className="flex items-center gap-1 shrink-0">
        <div className="flex items-center gap-0.5 mr-1">
          <Gauge className="w-3 h-3 text-muted-foreground" />
          {SPEED_OPTIONS.map(s => (
            <button
              key={s}
              onClick={() => onSetSpeed(s)}
              className={`px-1.5 py-0.5 text-[10px] rounded transition-colors ${
                speed === s
                  ? 'bg-cyan-500/20 text-cyan-400'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              data-testid={`button-speed-${s}x`}
            >
              {s}x
            </button>
          ))}
        </div>

        {systemStatus === 'running' ? (
          <Button size="icon" variant="ghost" onClick={onPause} data-testid="button-pause" className="h-7 w-7">
            <Pause className="w-3.5 h-3.5" />
          </Button>
        ) : systemStatus === 'paused' ? (
          <Button size="icon" variant="ghost" onClick={onResume} data-testid="button-resume" className="h-7 w-7">
            <Play className="w-3.5 h-3.5" />
          </Button>
        ) : null}

        <Button size="icon" variant="ghost" onClick={onReset} data-testid="button-reset" className="h-7 w-7">
          <RotateCcw className="w-3.5 h-3.5" />
        </Button>

        <div className="h-6 w-px bg-border/50 mx-1" />

        <Link href="/manage" data-testid="link-manage">
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs text-muted-foreground hover:text-cyan-400 hover:bg-cyan-500/10 transition-colors cursor-pointer">
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Manage</span>
          </div>
        </Link>
      </div>
    </div>
  );
}
