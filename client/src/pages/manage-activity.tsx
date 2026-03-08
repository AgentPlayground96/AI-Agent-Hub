import ManageLayout from '@/components/manage-layout';
import {
  ACTIVITY_EVENTS, MANAGED_AGENTS, relativeTime
} from '@/lib/management-data';
import {
  Play, CheckCircle2, XCircle, AlertTriangle,
  Settings, Heart, CircleDot, Target
} from 'lucide-react';

const EVENT_ICONS: Record<string, { icon: typeof Play; color: string }> = {
  agent_started: { icon: Play, color: 'text-cyan-400' },
  agent_completed: { icon: CheckCircle2, color: 'text-emerald-400' },
  agent_failed: { icon: XCircle, color: 'text-red-400' },
  issue_created: { icon: CircleDot, color: 'text-violet-400' },
  issue_resolved: { icon: Target, color: 'text-emerald-400' },
  budget_warning: { icon: AlertTriangle, color: 'text-amber-400' },
  config_changed: { icon: Settings, color: 'text-blue-400' },
  heartbeat: { icon: Heart, color: 'text-pink-400' },
};

export default function ManageActivity() {
  return (
    <ManageLayout>
      <div className="p-6 max-w-4xl mx-auto space-y-4" data-testid="manage-activity">
        <div>
          <h1 className="text-lg font-bold text-foreground" data-testid="text-page-title">Activity</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Recent events across all agents</p>
        </div>

        <div className="rounded-lg border border-border/30 bg-card/40">
          <div className="relative">
            <div className="absolute left-[27px] top-0 bottom-0 w-px bg-border/20" />

            {ACTIVITY_EVENTS.map((event, idx) => {
              const cfg = EVENT_ICONS[event.type] || EVENT_ICONS.heartbeat;
              const Icon = cfg.icon;
              const agent = event.agentId ? MANAGED_AGENTS.find(a => a.id === event.agentId) : null;

              return (
                <div key={event.id} className="relative flex items-start gap-3 px-4 py-3 hover:bg-muted/10 transition-colors" data-testid={`row-activity-${event.id}`}>
                  <div className="w-[22px] h-[22px] rounded-full bg-card/80 border border-border/30 flex items-center justify-center shrink-0 z-10 mt-0.5">
                    <Icon className={`w-3 h-3 ${cfg.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-foreground/80">{event.message}</div>
                    <div className="flex items-center gap-2 mt-0.5">
                      {agent && (
                        <span className="text-[10px] font-medium" style={{ color: agent.color }}>{agent.name}</span>
                      )}
                      <span className="text-[10px] text-muted-foreground">{relativeTime(event.timestamp)}</span>
                      <span className="text-[10px] text-muted-foreground/50 capitalize">{event.type.replace(/_/g, ' ')}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </ManageLayout>
  );
}
