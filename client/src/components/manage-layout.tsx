import { Link, useLocation } from 'wouter';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Bot, Network, DollarSign, History,
  Monitor, ChevronLeft, Zap, Settings
} from 'lucide-react';

const NAV_ITEMS = [
  { path: '/manage', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/manage/agents', label: 'Agents', icon: Bot },
  { path: '/manage/org', label: 'Org Chart', icon: Network },
  { path: '/manage/costs', label: 'Costs', icon: DollarSign },
  { path: '/manage/activity', label: 'Activity', icon: History },
];

export default function ManageLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="flex h-screen bg-background" data-testid="manage-layout">
      <aside className="w-56 h-full border-r border-border/50 bg-card/30 flex flex-col shrink-0">
        <div className="flex items-center gap-2 px-4 h-12 border-b border-border/50 shrink-0">
          <Zap className="w-4 h-4 text-cyan-400" />
          <span className="text-sm font-bold text-foreground">Paperclip</span>
        </div>

        <nav className="flex-1 overflow-y-auto scrollbar-thin px-2 py-3 space-y-0.5">
          <Link href="/" data-testid="link-workspace">
            <div className="flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium text-muted-foreground hover:bg-accent/50 hover:text-foreground transition-colors rounded-md cursor-pointer mb-3">
              <Monitor className="w-4 h-4 shrink-0" />
              <span>Live Workspace</span>
            </div>
          </Link>

          <div className="h-px bg-border/30 mx-2 mb-3" />

          {NAV_ITEMS.map(item => {
            const isActive = location === item.path ||
              (item.path !== '/manage' && location.startsWith(item.path));
            const isExactDashboard = item.path === '/manage' && location === '/manage';

            return (
              <Link key={item.path} href={item.path} data-testid={`link-${item.label.toLowerCase().replace(/\s/g, '-')}`}>
                <div
                  className={`flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium rounded-md transition-colors cursor-pointer ${
                    isActive || isExactDashboard
                      ? 'bg-cyan-500/10 text-cyan-400'
                      : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground'
                  }`}
                >
                  <item.icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="px-4 py-3 border-t border-border/50">
          <div className="flex items-center gap-2 text-[11px] text-muted-foreground/60">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>5 agents online</span>
          </div>
        </div>
      </aside>

      <main className="flex-1 min-h-0 overflow-y-auto scrollbar-thin">
        {children}
      </main>
    </div>
  );
}
