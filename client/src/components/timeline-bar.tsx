import { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Clock, Info, CheckCircle2, AlertTriangle, XCircle, Zap
} from 'lucide-react';
import type { TimelineEvent, Task } from '@/lib/types';
import { INITIAL_AGENTS } from '@/lib/types';

interface TimelineBarProps {
  events: TimelineEvent[];
  currentTask: Task | null;
}

const EVENT_CONFIG: Record<string, { Icon: typeof Info; color: string; dotColor: string }> = {
  info: { Icon: Info, color: 'text-blue-400', dotColor: 'bg-blue-400' },
  success: { Icon: CheckCircle2, color: 'text-emerald-400', dotColor: 'bg-emerald-400' },
  warning: { Icon: AlertTriangle, color: 'text-amber-400', dotColor: 'bg-amber-400' },
  error: { Icon: XCircle, color: 'text-red-400', dotColor: 'bg-red-400' },
  task: { Icon: Zap, color: 'text-cyan-400', dotColor: 'bg-cyan-400' },
};

export default function TimelineBar({ events, currentTask }: TimelineBarProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
    }
  }, [events.length]);

  const completedSubtasks = currentTask?.subtasks.filter(st => st.status === 'completed').length ?? 0;
  const totalSubtasks = currentTask?.subtasks.length ?? 0;
  const progress = totalSubtasks > 0 ? (completedSubtasks / totalSubtasks) * 100 : 0;

  return (
    <div className="border-t border-border/50 bg-card/30" data-testid="timeline-bar">
      {currentTask && (
        <div className="h-0.5 bg-muted/30">
          <motion.div
            className="h-full bg-gradient-to-r from-cyan-500 to-violet-500"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      )}

      <div className="flex items-center gap-2 px-3 py-1.5">
        <div className="flex items-center gap-1.5 shrink-0">
          <Clock className="w-3 h-3 text-muted-foreground/60" />
          <span className="text-[10px] font-semibold tracking-wider uppercase text-muted-foreground/60">
            Timeline
          </span>
          {currentTask && (
            <span className="text-[10px] text-muted-foreground/40">
              {completedSubtasks}/{totalSubtasks}
            </span>
          )}
        </div>

        <div className="h-4 w-px bg-border/30" />

        <div
          ref={scrollRef}
          className="flex-1 overflow-x-auto scrollbar-thin flex items-center gap-1"
        >
          <AnimatePresence initial={false}>
            {events.length === 0 ? (
              <span className="text-[10px] text-muted-foreground/30 italic">
                Waiting for task input...
              </span>
            ) : (
              events.map((event, i) => {
                const config = EVENT_CONFIG[event.type];
                const EventIcon = config.Icon;
                const agent = event.agentId
                  ? INITIAL_AGENTS.find(a => a.id === event.agentId)
                  : null;

                return (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, scale: 0.8, x: 10 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    className="flex items-center gap-1 shrink-0 group relative"
                  >
                    {i > 0 && (
                      <div className="w-4 h-px bg-border/30" />
                    )}
                    <div
                      className={`flex items-center gap-1 px-1.5 py-0.5 rounded transition-colors cursor-default ${
                        event.type === 'error'
                          ? 'bg-red-500/10'
                          : event.type === 'success'
                          ? 'bg-emerald-500/5'
                          : 'bg-muted/20 hover:bg-muted/30'
                      }`}
                      data-testid={`timeline-event-${i}`}
                    >
                      <EventIcon className={`w-2.5 h-2.5 ${config.color} shrink-0`} />
                      {agent && (
                        <span
                          className="text-[9px] font-semibold"
                          style={{ color: agent.color }}
                        >
                          {agent.name}
                        </span>
                      )}
                      <span className="text-[9px] text-muted-foreground/70 max-w-[140px] truncate">
                        {event.message}
                      </span>
                    </div>

                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                      <div className="bg-popover border border-border/50 rounded px-2 py-1 text-[9px] text-foreground whitespace-nowrap shadow-lg">
                        {event.message}
                        <div className="text-muted-foreground/50 mt-0.5">
                          {new Date(event.timestamp).toLocaleTimeString()}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
