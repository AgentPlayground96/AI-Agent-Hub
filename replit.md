# AI Agents Live Workspace

## Overview
A real-time AI agents visualization web application that displays multiple AI agents working in a virtual command center. Agents are represented as animated characters that move between specialized rooms, with task flows visualized through animations. Includes a Paperclip-inspired agent management section with dashboard, org chart, cost tracking, and activity feed.

## Architecture
- **Frontend-only simulation** - No backend API needed; the simulation engine runs entirely in the browser
- **React + Framer Motion** for smooth animations and agent movement
- **Dark futuristic theme** with cyan/violet/emerald accents
- **Two main sections**: Live Workspace (visualization) and Management (Paperclip-style agent management)

## Key Files

### Live Workspace
- `client/src/lib/types.ts` - All TypeScript types, agent definitions, room definitions
- `client/src/lib/simulation.ts` - Simulation engine hook (useSimulation) managing agent states, task flow, and timeline events
- `client/src/pages/home.tsx` - Main page layout composing all panels
- `client/src/components/top-bar.tsx` - Header with task input, status, speed controls, link to management
- `client/src/components/agent-panel.tsx` - Left sidebar with agent list and statuses
- `client/src/components/room-map.tsx` - Central command center with room grid and agent avatars
- `client/src/components/detail-panel.tsx` - Right panel showing selected agent/room details
- `client/src/components/timeline-bar.tsx` - Bottom timeline showing task progression events

### Agent Management (Paperclip-inspired)
- `client/src/lib/management-data.ts` - Mock data for managed agents, heartbeat runs, activity events, issues
- `client/src/components/manage-layout.tsx` - Management section layout with sidebar navigation
- `client/src/pages/manage-dashboard.tsx` - Dashboard with metrics, agent overview, recent runs, activity feed
- `client/src/pages/manage-agents.tsx` - Agent list with org tree view, status filters, search
- `client/src/pages/manage-agent-detail.tsx` - Agent detail with config, runs, issues, budget, org hierarchy
- `client/src/pages/manage-org.tsx` - SVG org chart with tree layout algorithm (Paperclip-style)
- `client/src/pages/manage-costs.tsx` - Cost tracking with date presets, budget bars, run cost table
- `client/src/pages/manage-activity.tsx` - Activity timeline with event icons and agent attribution

## Navigation
- `/` - Live Workspace (visualization with animated agents)
- `/manage` - Management Dashboard
- `/manage/agents` - Agent List (org tree + list views)
- `/manage/agents/:id` - Agent Detail
- `/manage/org` - Org Chart (SVG)
- `/manage/costs` - Cost Tracking
- `/manage/activity` - Activity Log

## Rooms
Planner, Research, Coding, Testing, Review, Memory, Communication

## Agents
Nova (CEO/Planner), Atlas (Researcher), Forge (Engineer), Sentinel (QA), Oracle (PM/Reviewer)

## Theme
- Font: Space Grotesk (sans), JetBrains Mono (mono)
- Colors: Dark navy background, cyan primary, violet secondary
- Custom glow effects, grid background pattern, pulse animations

## Tech Stack
- React, TypeScript, Tailwind CSS, Framer Motion, Wouter (routing)
- Express backend (serves frontend only, no API routes used)
- Shadcn/ui components (Button, Badge, Card)
