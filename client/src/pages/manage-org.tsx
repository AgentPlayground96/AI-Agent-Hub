import { useRef, useState, useEffect, useMemo, useCallback } from 'react';
import ManageLayout from '@/components/manage-layout';
import { MANAGED_AGENTS, ADAPTER_LABELS, type ManagedAgent } from '@/lib/management-data';
import { Link } from 'wouter';

const CARD_W = 200;
const CARD_H = 90;
const GAP_X = 40;
const GAP_Y = 80;
const PADDING = 60;

interface LayoutNode {
  id: string;
  agent: ManagedAgent;
  x: number;
  y: number;
  children: LayoutNode[];
}

interface OrgNode {
  agent: ManagedAgent;
  reports: OrgNode[];
}

function buildTree(): OrgNode[] {
  const roots = MANAGED_AGENTS.filter(a => !a.reportsTo);
  function expand(agent: ManagedAgent): OrgNode {
    const reports = MANAGED_AGENTS.filter(a => a.reportsTo === agent.id);
    return { agent, reports: reports.map(expand) };
  }
  return roots.map(expand);
}

function subtreeWidth(node: OrgNode): number {
  if (node.reports.length === 0) return CARD_W;
  const childrenW = node.reports.reduce((sum, c) => sum + subtreeWidth(c), 0);
  const gaps = (node.reports.length - 1) * GAP_X;
  return Math.max(CARD_W, childrenW + gaps);
}

function layoutTree(node: OrgNode, x: number, y: number): LayoutNode {
  const totalW = subtreeWidth(node);
  const layoutChildren: LayoutNode[] = [];

  if (node.reports.length > 0) {
    const childrenW = node.reports.reduce((sum, c) => sum + subtreeWidth(c), 0);
    const gaps = (node.reports.length - 1) * GAP_X;
    let cx = x + (totalW - childrenW - gaps) / 2;

    for (const child of node.reports) {
      const cw = subtreeWidth(child);
      layoutChildren.push(layoutTree(child, cx, y + CARD_H + GAP_Y));
      cx += cw + GAP_X;
    }
  }

  return {
    id: node.agent.id,
    agent: node.agent,
    x: x + (totalW - CARD_W) / 2,
    y,
    children: layoutChildren,
  };
}

function flattenLayout(nodes: LayoutNode[]): LayoutNode[] {
  const result: LayoutNode[] = [];
  function walk(n: LayoutNode) {
    result.push(n);
    n.children.forEach(walk);
  }
  nodes.forEach(walk);
  return result;
}

function collectEdges(nodes: LayoutNode[]): Array<{ parent: LayoutNode; child: LayoutNode }> {
  const edges: Array<{ parent: LayoutNode; child: LayoutNode }> = [];
  function walk(n: LayoutNode) {
    for (const c of n.children) {
      edges.push({ parent: n, child: c });
      walk(c);
    }
  }
  nodes.forEach(walk);
  return edges;
}

const statusDotColor: Record<string, string> = {
  running: '#22d3ee',
  active: '#4ade80',
  paused: '#facc15',
  idle: '#facc15',
  error: '#f87171',
  terminated: '#a3a3a3',
};

export default function ManageOrg() {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const trees = useMemo(() => {
    const orgTrees = buildTree();
    let x = PADDING;
    return orgTrees.map(tree => {
      const w = subtreeWidth(tree);
      const layout = layoutTree(tree, x, PADDING);
      x += w + GAP_X;
      return layout;
    });
  }, []);

  const allNodes = useMemo(() => flattenLayout(trees), [trees]);
  const allEdges = useMemo(() => collectEdges(trees), [trees]);

  const svgWidth = allNodes.length > 0
    ? Math.max(...allNodes.map(n => n.x + CARD_W)) + PADDING
    : 600;
  const svgHeight = allNodes.length > 0
    ? Math.max(...allNodes.map(n => n.y + CARD_H)) + PADDING
    : 400;

  return (
    <ManageLayout>
      <div className="p-6 max-w-full mx-auto space-y-4" data-testid="manage-org">
        <div>
          <h1 className="text-lg font-bold text-foreground" data-testid="text-page-title">Org Chart</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Organizational hierarchy &middot; {MANAGED_AGENTS.length} agents</p>
        </div>

        <div
          ref={containerRef}
          className="rounded-lg border border-border/30 bg-card/40 overflow-auto"
          style={{ maxHeight: 'calc(100vh - 160px)' }}
        >
          <svg
            ref={svgRef}
            width={svgWidth}
            height={svgHeight}
            className="min-w-full"
            data-testid="svg-org-chart"
          >
            <defs>
              <filter id="glow">
                <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {allEdges.map(({ parent, child }) => {
              const px = parent.x + CARD_W / 2;
              const py = parent.y + CARD_H;
              const cx = child.x + CARD_W / 2;
              const cy = child.y;
              const midY = py + (cy - py) / 2;

              return (
                <path
                  key={`${parent.id}-${child.id}`}
                  d={`M ${px} ${py} C ${px} ${midY}, ${cx} ${midY}, ${cx} ${cy}`}
                  fill="none"
                  stroke={hoveredId === parent.id || hoveredId === child.id ? '#06b6d4' : '#334155'}
                  strokeWidth={hoveredId === parent.id || hoveredId === child.id ? 2 : 1}
                  opacity={hoveredId === parent.id || hoveredId === child.id ? 0.8 : 0.4}
                  className="transition-all duration-200"
                />
              );
            })}

            {allNodes.map(node => {
              const isHovered = hoveredId === node.id;
              const dotColor = statusDotColor[node.agent.status] || '#a3a3a3';

              return (
                <Link key={node.id} href={`/manage/agents/${node.id}`}>
                  <g
                    onMouseEnter={() => setHoveredId(node.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    className="cursor-pointer"
                    data-testid={`org-card-${node.id}`}
                  >
                    <rect
                      x={node.x}
                      y={node.y}
                      width={CARD_W}
                      height={CARD_H}
                      rx={8}
                      fill={isHovered ? '#1e293b' : '#0f172a'}
                      stroke={isHovered ? '#06b6d4' : '#1e293b'}
                      strokeWidth={isHovered ? 1.5 : 1}
                      className="transition-all duration-200"
                      filter={isHovered ? 'url(#glow)' : undefined}
                    />

                    <circle
                      cx={node.x + 24}
                      cy={node.y + 28}
                      r={14}
                      fill={node.agent.color + '25'}
                    />
                    <text
                      x={node.x + 24}
                      y={node.y + 33}
                      textAnchor="middle"
                      fontSize={12}
                      fontWeight="bold"
                      fill={node.agent.color}
                    >
                      {node.agent.name[0]}
                    </text>

                    <text
                      x={node.x + 48}
                      y={node.y + 28}
                      fontSize={13}
                      fontWeight="600"
                      fill="#e2e8f0"
                    >
                      {node.agent.name}
                    </text>

                    <text
                      x={node.x + 48}
                      y={node.y + 44}
                      fontSize={10}
                      fill="#94a3b8"
                    >
                      {node.agent.title}
                    </text>

                    <circle
                      cx={node.x + CARD_W - 16}
                      cy={node.y + 16}
                      r={4}
                      fill={dotColor}
                    />

                    <text
                      x={node.x + 16}
                      y={node.y + CARD_H - 12}
                      fontSize={9}
                      fill="#64748b"
                    >
                      {ADAPTER_LABELS[node.agent.adapter]}
                    </text>

                    <text
                      x={node.x + CARD_W - 16}
                      y={node.y + CARD_H - 12}
                      textAnchor="end"
                      fontSize={9}
                      fill="#64748b"
                    >
                      {node.agent.successRate}% success
                    </text>
                  </g>
                </Link>
              );
            })}
          </svg>
        </div>
      </div>
    </ManageLayout>
  );
}
