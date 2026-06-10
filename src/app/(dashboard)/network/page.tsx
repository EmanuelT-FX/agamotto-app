"use client";

import { useMemo, useCallback, useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { getSites, getCameras, getRuns, type SitePoint, type CameraPoint, type Run } from "@/lib/api";
import { Header } from "@/components/Header";
import { format, subDays } from "date-fns";
import { MapPin, Video, Film, Download, Image, LayoutGrid } from "lucide-react";
import dagre from "dagre";
import Graph from "graphology";
import louvain from "graphology-communities-louvain";
import { forceRadial } from "d3-force";

const ForceGraph2D = dynamic(() => import("react-force-graph-2d"), { ssr: false });

type GraphNode = {
  id: string;
  name: string;
  type: "site" | "camera" | "run";
  val: number;
  runsCount?: number;
  degree?: number;
  community?: number;
  metadata?: Record<string, unknown>;
};

type GraphLink = {
  source: string;
  target: string;
  type: "site_camera" | "run_camera";
};

type GraphData = {
  nodes: GraphNode[];
  links: GraphLink[];
};

type LayoutMode = "force" | "circular" | "radial" | "hierarchical";

const COMMUNITY_COLORS = [
  "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6",
  "#ec4899", "#06b6d4", "#84cc16",
];

function buildGraphData(
  sites: SitePoint[],
  cameras: CameraPoint[],
  runs: Run[],
  includeRuns: boolean,
  runsCutoff: Date | null
): GraphData {
  const nodes: GraphNode[] = [];
  const links: GraphLink[] = [];
  const nodeIds = new Set<string>();

  const runsFiltered = runsCutoff
    ? runs.filter((r) => r.created_at && new Date(r.created_at) <= runsCutoff)
    : runs;

  const runsByCamera = new Map<string, number>();
  const runsBySite = new Map<string, number>();
  for (const r of runsFiltered) {
    if (r.camera_id) runsByCamera.set(r.camera_id, (runsByCamera.get(r.camera_id) ?? 0) + 1);
    if (r.site_id) runsBySite.set(r.site_id, (runsBySite.get(r.site_id) ?? 0) + 1);
  }

  for (const s of sites) {
    const runsCount = runsBySite.get(s.id) ?? 0;
    nodes.push({
      id: `site:${s.id}`,
      name: s.name,
      type: "site",
      val: Math.max(8, 4 + Math.sqrt(runsCount + 1)),
      runsCount,
      metadata: { site_id: s.id, lat: s.lat, lng: s.lng },
    });
    nodeIds.add(`site:${s.id}`);
  }

  for (const c of cameras) {
    const runsCount = runsByCamera.get(c.id) ?? 0;
    nodes.push({
      id: `camera:${c.id}`,
      name: c.name,
      type: "camera",
      val: Math.max(6, 3 + Math.sqrt(runsCount + 1)),
      runsCount,
      metadata: { camera_id: c.id, site_id: c.site_id },
    });
    nodeIds.add(`camera:${c.id}`);
    if (c.site_id && nodeIds.has(`site:${c.site_id}`)) {
      links.push({ source: `site:${c.site_id}`, target: `camera:${c.id}`, type: "site_camera" });
    }
  }

  if (includeRuns && runsFiltered.length > 0) {
    const runLimit = Math.min(runsFiltered.length, 80);
    for (let i = 0; i < runLimit; i++) {
      const r = runsFiltered[i]!;
      const nid = `run:${r.id}`;
      nodes.push({
        id: nid,
        name: r.id.slice(0, 8),
        type: "run",
        val: 3,
        metadata: { run_id: r.id, camera_id: r.camera_id, created_at: r.created_at },
      });
      nodeIds.add(nid);
      if (r.camera_id && nodeIds.has(`camera:${r.camera_id}`)) {
        links.push({ source: nid, target: `camera:${r.camera_id}`, type: "run_camera" });
      }
    }
  }

  const degreeMap = new Map<string, number>();
  for (const l of links) {
    const src = typeof l.source === "string" ? l.source : (l.source as { id: string }).id;
    const tgt = typeof l.target === "string" ? l.target : (l.target as { id: string }).id;
    degreeMap.set(src, (degreeMap.get(src) ?? 0) + 1);
    degreeMap.set(tgt, (degreeMap.get(tgt) ?? 0) + 1);
  }
  nodes.forEach((n) => {
    n.degree = degreeMap.get(n.id) ?? 0;
  });

  if (nodes.length > 0 && links.length > 0) {
    const g = new Graph({ type: "undirected" });
    nodes.forEach((n) => g.addNode(n.id));
    links.forEach((l) => {
      const src = typeof l.source === "string" ? l.source : (l.source as { id: string }).id;
      const tgt = typeof l.target === "string" ? l.target : (l.target as { id: string }).id;
      if (!g.hasEdge(src, tgt)) g.addEdge(src, tgt);
    });
    try {
      const commun = louvain(g);
      nodes.forEach((n) => {
        n.community = commun[n.id] ?? 0;
      });
    } catch {
      // ignore if Louvain fails (e.g. empty or single node)
    }
  }

  return { nodes, links };
}

function applyDagreLayout(data: GraphData, width: number, height: number): GraphData {
  const g = new dagre.graphlib.Graph();
  g.setGraph({ rankDir: "TB", nodesep: 40, ranksep: 60 });
  g.setDefaultEdgeLabel(() => ({}));

  const nodeSize = 24;
  data.nodes.forEach((n) => {
    g.setNode(n.id, { width: nodeSize, height: nodeSize });
  });
  data.links.forEach((l) => {
    const src = typeof l.source === "string" ? l.source : (l.source as GraphNode).id;
    const tgt = typeof l.target === "string" ? l.target : (l.target as GraphNode).id;
    g.setEdge(src, tgt);
  });

  dagre.layout(g);

  const positions = g.nodes().map((id) => {
    const node = g.node(id);
    return { x: node?.x ?? 0, y: node?.y ?? 0 };
  });
  const minX = Math.min(...positions.map((p) => p.x));
  const maxX = Math.max(...positions.map((p) => p.x));
  const minY = Math.min(...positions.map((p) => p.y));
  const maxY = Math.max(...positions.map((p) => p.y));
  const layoutW = maxX - minX || 1;
  const layoutH = maxY - minY || 1;
  const scale = Math.min((width * 0.8) / layoutW, (height * 0.8) / layoutH);
  const cx = width / 2;
  const cy = height / 2;
  const layoutCx = (minX + maxX) / 2;
  const layoutCy = (minY + maxY) / 2;

  const nodes = data.nodes.map((n) => {
    const node = g.node(n.id);
    const rawX = (node?.x ?? 0);
    const rawY = (node?.y ?? 0);
    const x = cx + (rawX - layoutCx) * scale;
    const y = cy + (rawY - layoutCy) * scale;
    return { ...n, fx: x, fy: y, x, y };
  });

  return { nodes, links: data.links };
}

function applyCircularLayout(data: GraphData, width: number, height: number): GraphData {
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = Math.min(width, height) * 0.35;
  const n = data.nodes.length;
  return {
    nodes: data.nodes.map((node, i) => {
      const angle = (2 * Math.PI * i) / n;
      const x = centerX + radius * Math.cos(angle);
      const y = centerY + radius * Math.sin(angle);
      return { ...node, fx: x, fy: y, x, y };
    }),
    links: data.links,
  };
}

const NODE_COLORS: Record<string, string> = {
  site: "var(--accent-primary)",
  camera: "var(--accent-violet)",
  run: "var(--accent-cyan)",
};

export default function NetworkPage() {
  const [includeRuns, setIncludeRuns] = useState(false);
  const [layout, setLayout] = useState<LayoutMode>("force");
  const [showCommunities, setShowCommunities] = useState(false);
  const [highlightNode, setHighlightNode] = useState<GraphNode | null>(null);
  const [temporalDate, setTemporalDate] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const graphRef = useRef<{ d3Force: (name: string, fn: unknown) => void; d3ReheatSimulation: () => void } | null>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const { width, height } = entries[0]?.contentRect ?? { width: 800, height: 600 };
      setDimensions({ width: Math.max(200, width), height: Math.max(200, height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const dateTo = format(new Date(), "yyyy-MM-dd");
  const dateFrom = format(subDays(new Date(), 90), "yyyy-MM-dd");

  const { data: sites = [] } = useQuery({ queryKey: ["sites"], queryFn: getSites });
  const { data: cameras = [] } = useQuery({ queryKey: ["cameras"], queryFn: () => getCameras() });
  const { data: runsRes } = useQuery({
    queryKey: ["runs", "network", dateFrom, dateTo],
    queryFn: () => getRuns({ limit: 200, date_from: dateFrom, date_to: dateTo }),
  });
  const runs = runsRes?.runs ?? [];

  const runsCutoff = temporalDate ? new Date(temporalDate) : null;

  const graphDataRaw = useMemo(
    () => buildGraphData(sites, cameras, runs, includeRuns, runsCutoff),
    [sites, cameras, runs, includeRuns, runsCutoff]
  );

  const graphData = useMemo(() => {
    if (layout === "hierarchical") {
      return applyDagreLayout({ ...graphDataRaw }, dimensions.width, dimensions.height);
    }
    if (layout === "circular") {
      return applyCircularLayout({ ...graphDataRaw }, dimensions.width, dimensions.height);
    }
    return graphDataRaw;
  }, [graphDataRaw, layout, dimensions.width, dimensions.height]);

  const timeBuckets = useMemo(() => {
    const dates = new Set<string>();
    runs.forEach((r) => {
      if (r.created_at) dates.add(r.created_at.slice(0, 10));
    });
    return Array.from(dates).sort();
  }, [runs]);

  useEffect(() => {
    const g = graphRef.current;
    if (!g) return;
    const cx = dimensions.width / 2;
    const cy = dimensions.height / 2;
    const radius = Math.min(dimensions.width, dimensions.height) * 0.35;
    if (layout === "radial" && graphData.nodes.length > 0) {
      g.d3Force("radial", forceRadial(radius, cx, cy));
      g.d3ReheatSimulation();
    } else if (layout === "force") {
      g.d3Force("radial", null);
      g.d3ReheatSimulation();
    }
  }, [layout, graphData.nodes.length, dimensions.width, dimensions.height]);

  const nodePaint = useCallback(
    (node: Record<string, unknown>, ctx: CanvasRenderingContext2D, globalScale: number) => {
      const n = node as GraphNode & { x?: number; y?: number };
      const label = n.name ?? "";
      const fontSize = 12 / globalScale;
      let color = NODE_COLORS[n.type] ?? "var(--text-muted)";
      if (showCommunities && n.community != null) {
        color = COMMUNITY_COLORS[n.community % COMMUNITY_COLORS.length] ?? color;
      }
      const isHighlight = highlightNode?.id === n.id;
      const size = (n.val ?? 4) * (isHighlight ? 1.3 : 1);
      const x = n.x ?? 0;
      const y = n.y ?? 0;

      ctx.beginPath();
      ctx.arc(x, y, size, 0, 2 * Math.PI);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = isHighlight ? "#fff" : "rgba(255,255,255,0.5)";
      ctx.lineWidth = isHighlight ? 2 : 1;
      ctx.stroke();

      if (globalScale > 4) {
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "var(--text-primary)";
        ctx.fillText(label, x, y + size + fontSize);
      }
    },
    [highlightNode, showCommunities]
  );

  const handleNodeClick = useCallback((node: GraphNode) => {
    setHighlightNode(node);
  }, []);

  const handleBackgroundClick = useCallback(() => {
    setHighlightNode(null);
  }, []);

  const handleExportPng = useCallback(() => {
    const canvas = containerRef.current?.querySelector("canvas");
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `grafo-red-${format(new Date(), "yyyyMMdd-HHmm")}.png`;
    a.click();
  }, []);

  const handleExportSvg = useCallback(() => {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", String(dimensions.width));
    svg.setAttribute("height", String(dimensions.height));
    svg.setAttribute("viewBox", `0 0 ${dimensions.width} ${dimensions.height}`);
    const bg = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    bg.setAttribute("width", "100%");
    bg.setAttribute("height", "100%");
    bg.setAttribute("fill", "#0f1117");
    svg.appendChild(bg);

    const nodeMap = new Map(graphData.nodes.map((n) => [n.id, n]));
    graphData.links.forEach((l) => {
      const srcId = typeof l.source === "string" ? l.source : (l.source as GraphNode).id;
      const tgtId = typeof l.target === "string" ? l.target : (l.target as GraphNode).id;
      const src = nodeMap.get(srcId) ?? (typeof l.source === "object" && l.source ? (l.source as GraphNode) : null);
      const tgt = nodeMap.get(tgtId) ?? (typeof l.target === "object" && l.target ? (l.target as GraphNode) : null);
      if (!src || !tgt) return;
      const x1 = (src as { x?: number }).x ?? 0;
      const y1 = (src as { y?: number }).y ?? 0;
      const x2 = (tgt as { x?: number }).x ?? 0;
      const y2 = (tgt as { y?: number }).y ?? 0;
      const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute("x1", String(x1));
      line.setAttribute("y1", String(y1));
      line.setAttribute("x2", String(x2));
      line.setAttribute("y2", String(y2));
      line.setAttribute("stroke", "rgba(255,255,255,0.2)");
      line.setAttribute("stroke-width", "1");
      svg.appendChild(line);
    });

    graphData.nodes.forEach((n) => {
      const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      const x = (n as { x?: number }).x ?? 0;
      const y = (n as { y?: number }).y ?? 0;
      circle.setAttribute("cx", String(x));
      circle.setAttribute("cy", String(y));
      circle.setAttribute("r", String(n.val ?? 4));
      let color = NODE_COLORS[n.type] ?? "#64748b";
      if (showCommunities && n.community != null) {
        color = COMMUNITY_COLORS[n.community % COMMUNITY_COLORS.length] ?? color;
      }
      circle.setAttribute("fill", color);
      svg.appendChild(circle);
    });

    const blob = new Blob([new XMLSerializer().serializeToString(svg)], {
      type: "image/svg+xml",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `grafo-red-${format(new Date(), "yyyyMMdd-HHmm")}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  }, [graphData, dimensions, showCommunities]);

  return (
    <div className="min-h-screen">
      <Header
        title="Gráfico de redes"
        subtitle="Sitios, cámaras y runs · estilo Gephi"
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Gráfico de redes", href: "/network" },
        ]}
      />
      <main className="p-6 space-y-4">
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={includeRuns}
              onChange={(e) => setIncludeRuns(e.target.checked)}
              className="rounded border-[var(--border-default)] bg-[var(--bg-elevated)]"
            />
            <span className="text-sm text-[var(--text-secondary)]">Incluir runs (hasta 80)</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showCommunities}
              onChange={(e) => setShowCommunities(e.target.checked)}
              className="rounded border-[var(--border-default)] bg-[var(--bg-elevated)]"
            />
            <span className="text-sm text-[var(--text-secondary)]">Colorear por comunidad (Louvain)</span>
          </label>
          <div className="flex items-center gap-2">
            <LayoutGrid className="h-4 w-4 text-[var(--text-muted)]" />
            <select
              value={layout}
              onChange={(e) => setLayout(e.target.value as LayoutMode)}
              className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-2 py-1.5 text-sm text-[var(--text-primary)]"
            >
              <option value="force">Force-directed</option>
              <option value="circular">Circular</option>
              <option value="radial">Radial</option>
              <option value="hierarchical">Jerárquico (Dagre)</option>
            </select>
          </div>
          {timeBuckets.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-[var(--text-muted)]">Hasta:</span>
              <select
                value={temporalDate ?? ""}
                onChange={(e) => setTemporalDate(e.target.value || null)}
                className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-2 py-1.5 text-sm"
              >
                <option value="">Todo</option>
                {timeBuckets.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          )}
          <div className="flex gap-2">
            <button
              onClick={handleExportPng}
              className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg border border-[var(--border-default)] text-sm hover:bg-[var(--bg-hover)]"
            >
              <Image className="h-4 w-4" />
              PNG
            </button>
            <button
              onClick={handleExportSvg}
              className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg border border-[var(--border-default)] text-sm hover:bg-[var(--bg-hover)]"
            >
              <Download className="h-4 w-4" />
              SVG
            </button>
          </div>
          <div className="flex flex-wrap gap-4 text-sm text-[var(--text-muted)]">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[var(--accent-primary)]" />
              Sitios
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[var(--accent-violet)]" />
              Cámaras
            </span>
            {includeRuns && (
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[var(--accent-cyan)]" />
                Runs
              </span>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] overflow-hidden relative">
          <div className="absolute top-3 left-3 z-10 text-xs text-[var(--text-muted)]">
            Arrastra nodos · Zoom con rueda · Click en nodo para detalles
          </div>
          <div ref={containerRef} className="h-[600px] w-full">
            {graphData.nodes.length > 0 ? (
              <ForceGraph2D
                ref={graphRef}
                graphData={graphData}
                nodeId="id"
                nodeLabel={(n) => {
                  const node = n as GraphNode;
                  const parts = [node.name, node.type];
                  if (node.runsCount != null) parts.push(`${node.runsCount} runs`);
                  if (node.degree != null) parts.push(`grado: ${node.degree}`);
                  if (node.community != null && showCommunities) parts.push(`comunidad ${node.community}`);
                  return parts.join(" · ");
                }}
                nodeVal="val"
                nodeCanvasObject={nodePaint}
                nodeCanvasObjectMode={() => "after"}
                onNodeClick={(n) => handleNodeClick(n as GraphNode)}
                onBackgroundClick={handleBackgroundClick}
                linkColor={() => "rgba(255,255,255,0.2)"}
                linkWidth={1}
                backgroundColor="var(--bg-elevated)"
                width={dimensions.width}
                height={dimensions.height}
                d3AlphaDecay={layout === "force" || layout === "radial" ? 0.02 : 0}
                d3VelocityDecay={0.3}
                cooldownTicks={layout === "hierarchical" || layout === "circular" ? 0 : undefined}
                dagMode={undefined}
              />
            ) : (
              <div className="h-full flex items-center justify-center text-[var(--text-muted)]">
                No hay datos para mostrar. Añade sitios y cámaras.
              </div>
            )}
          </div>
        </div>

        {highlightNode && (
          <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] p-5">
            <h3 className="text-sm font-medium text-[var(--text-muted)] mb-2">Nodo seleccionado</h3>
            <div className="flex items-center gap-3 flex-wrap">
              {highlightNode.type === "site" && (
                <MapPin className="h-5 w-5 text-[var(--accent-primary)]" />
              )}
              {highlightNode.type === "camera" && (
                <Video className="h-5 w-5 text-[var(--accent-violet)]" />
              )}
              {highlightNode.type === "run" && (
                <Film className="h-5 w-5 text-[var(--accent-cyan)]" />
              )}
              <div>
                <p className="font-medium text-[var(--text-primary)]">{highlightNode.name}</p>
                <p className="text-sm text-[var(--text-tertiary)]">
                  {highlightNode.type === "site" && "Sitio"}
                  {highlightNode.type === "camera" && "Cámara"}
                  {highlightNode.type === "run" && "Run"}
                  {highlightNode.runsCount != null && ` · ${highlightNode.runsCount} runs`}
                  {highlightNode.degree != null && ` · grado: ${highlightNode.degree}`}
                  {highlightNode.community != null && ` · comunidad ${highlightNode.community}`}
                </p>
              </div>
              {highlightNode.type === "run" && typeof highlightNode.metadata?.run_id === "string" && (
                <Link
                  href={`/runs/${highlightNode.metadata.run_id}`}
                  className="ml-auto text-sm text-[var(--accent-primary)] hover:underline"
                >
                  Ver run →
                </Link>
              )}
              {highlightNode.type === "site" && typeof highlightNode.metadata?.site_id === "string" && (
                <Link
                  href={`/map?site_id=${highlightNode.metadata.site_id}`}
                  className="ml-auto text-sm text-[var(--accent-primary)] hover:underline"
                >
                  Ver en mapa →
                </Link>
              )}
              {highlightNode.type === "camera" && typeof highlightNode.metadata?.camera_id === "string" && (
                <Link
                  href={`/map?camera_id=${highlightNode.metadata.camera_id}`}
                  className="ml-auto text-sm text-[var(--accent-primary)] hover:underline"
                >
                  Ver en mapa →
                </Link>
              )}
            </div>
            {typeof highlightNode.metadata?.created_at === "string" && (
              <p className="text-xs text-[var(--text-tertiary)] mt-2">
                {format(new Date(highlightNode.metadata.created_at), "dd/MM/yyyy HH:mm")}
              </p>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
