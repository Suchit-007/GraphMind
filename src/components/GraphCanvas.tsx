"use client";

import { useEffect, useMemo } from "react";
import {
  Background,
  Controls,
  MiniMap,
  ReactFlow,
  useEdgesState,
  useNodesState,
  type Edge,
  type Node,
  type NodeTypes,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import type { GraphData, ImpactResult, RoleLens } from "@/domain/types";
import { layoutGraph } from "@/lib/layout";
import { GraphMindNode, type GraphNodeData } from "./GraphNode";

const nodeTypes: NodeTypes = {
  gm: GraphMindNode,
};

type Props = {
  graph: GraphData;
  spotlightIds: string[];
  impact: ImpactResult | null;
  lens: RoleLens;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
};

export function GraphCanvas({
  graph,
  spotlightIds,
  impact,
  lens,
  selectedId,
  onSelect,
}: Props) {
  const built = useMemo(() => {
    const laid = layoutGraph(graph);
    const spotlight = new Set(spotlightIds);
    const upstream = new Set(impact?.upstream ?? []);
    const downstream = new Set(impact?.downstream ?? []);
    const hasSpotlight = spotlight.size > 0;
    const hasBlast = Boolean(impact);

    const nodes: Node[] = laid.map((n) => {
      let blast: GraphNodeData["blast"] = null;
      if (impact?.focusId === n.id) blast = "focus";
      else if (upstream.has(n.id)) blast = "upstream";
      else if (downstream.has(n.id)) blast = "downstream";

      const highlighted = spotlight.has(n.id) || blast === "focus";
      const dimmed =
        (hasSpotlight && !spotlight.has(n.id) && !blast) ||
        (hasBlast && !blast && impact?.focusId !== n.id && !spotlight.has(n.id));

      return {
        id: n.id,
        type: "gm",
        position: { x: n.x, y: n.y },
        selected: selectedId === n.id,
        data: {
          label: n.name,
          kind: n.kind,
          description: n.description,
          businessLabel: n.businessLabel,
          lens,
          highlighted,
          dimmed,
          blast,
        } satisfies GraphNodeData,
      };
    });

    const edges: Edge[] = graph.edges.map((e) => {
      const hot =
        spotlight.has(e.from) && spotlight.has(e.to)
          ? true
          : impact &&
            ((impact.focusId === e.from && downstream.has(e.to)) ||
              (impact.focusId === e.to && upstream.has(e.from)) ||
              (upstream.has(e.from) && upstream.has(e.to)) ||
              (downstream.has(e.from) && downstream.has(e.to)));

      return {
        id: e.id,
        source: e.from,
        target: e.to,
        label: e.kind,
        animated: Boolean(hot),
        className: hot ? "gm-edge is-hot" : "gm-edge",
      };
    });

    return { nodes, edges };
  }, [graph, spotlightIds, impact, lens, selectedId]);

  const [nodes, setNodes, onNodesChange] = useNodesState(built.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(built.edges);

  useEffect(() => {
    setNodes(built.nodes);
    setEdges(built.edges);
  }, [built, setNodes, setEdges]);

  return (
    <div className="canvas-shell">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.18 }}
        minZoom={0.35}
        maxZoom={1.6}
        onNodeClick={(_, node) => onSelect(node.id)}
        onPaneClick={() => onSelect(null)}
      >
        <Background gap={22} size={1} color="rgba(125, 160, 190, 0.14)" />
        <Controls showInteractive={false} />
        <MiniMap
          pannable
          zoomable
          maskColor="rgba(7, 12, 22, 0.72)"
          nodeColor={() => "#3ddc97"}
        />
      </ReactFlow>
    </div>
  );
}
