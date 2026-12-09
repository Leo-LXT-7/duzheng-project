import type {
  ConceptNode,
  ConceptRelation,
  ConceptRelationType,
} from "../../lib/thoughtTypes";

const relationColors: Record<ConceptRelationType, string> = {
  理论基础: "#5f6f63",
  思想关联: "#922b21",
  历史演化: "#a99272",
  实践应用: "#7d5a4a",
  实践反馈: "#4f6b5f",
};

const relationKeys: ConceptRelationType[] = [
  "理论基础",
  "思想关联",
  "历史演化",
  "实践应用",
  "实践反馈",
];

function markerId(type: ConceptRelationType) {
  return `thought-arrow-${relationKeys.indexOf(type)}`;
}

interface EdgeGeometry {
  path: string;
  p0: { x: number; y: number };
  p1: { x: number; y: number };
  p2: { x: number; y: number };
  p3: { x: number; y: number };
}

function edgeGeometry(from: ConceptNode, to: ConceptNode): EdgeGeometry {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.max(1, Math.hypot(dx, dy));
  const ux = dx / length;
  const uy = dy / length;
  const startX = from.x + ux * 80;
  const startY = from.y + uy * 30;
  const endX = to.x - ux * 82;
  const endY = to.y - uy * 32;
  const curve = Math.abs(dx) * 0.28;
  const c1x = startX + (dx >= 0 ? curve : -curve);
  const c2x = endX - (dx >= 0 ? curve : -curve);
  return {
    path: `M ${startX} ${startY} C ${c1x} ${startY}, ${c2x} ${endY}, ${endX} ${endY}`,
    p0: { x: startX, y: startY },
    p1: { x: c1x, y: startY },
    p2: { x: c2x, y: endY },
    p3: { x: endX, y: endY },
  };
}

function pointOnEdge(geometry: EdgeGeometry, t: number) {
  const mt = 1 - t;
  const a = mt * mt * mt;
  const b = 3 * mt * mt * t;
  const c = 3 * mt * t * t;
  const d = t * t * t;
  return {
    x: a * geometry.p0.x + b * geometry.p1.x + c * geometry.p2.x + d * geometry.p3.x,
    y: a * geometry.p0.y + b * geometry.p1.y + c * geometry.p2.y + d * geometry.p3.y,
  };
}

function labelPosition(
  geometry: EdgeGeometry,
  nodes: ConceptNode[],
  occupied: Array<{ x: number; y: number }>,
) {
  const candidates = [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74, 0.18, 0.82];
  let fallback = pointOnEdge(geometry, 0.5);
  for (const t of candidates) {
    const point = pointOnEdge(geometry, t);
    fallback = point;
    const hitsNode = nodes.some(
      (node) =>
        Math.abs(point.x - node.x) < 92 && Math.abs(point.y - node.y) < 42,
    );
    if (hitsNode) continue;
    const hitsLabel = occupied.some(
      (item) => Math.hypot(point.x - item.x, point.y - item.y) < 30,
    );
    if (hitsLabel) continue;
    return point;
  }
  return fallback;
}

interface ConceptGraphProps {
  nodes: ConceptNode[];
  relations: ConceptRelation[];
  activeNodeId: string | null;
  activeRelationId: string | null;
  filter: ConceptRelationType | "all";
  onSelectNode: (nodeId: string) => void;
  onSelectRelation: (relationId: string) => void;
}

export default function ConceptGraph({
  nodes,
  relations,
  activeNodeId,
  activeRelationId,
  filter,
  onSelectNode,
  onSelectRelation,
}: ConceptGraphProps) {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const labelPoints: Array<{ x: number; y: number }> = [];

  return (
    <div className="thought-graph-scroll">
      <svg
        className="thought-graph"
        viewBox="0 0 1100 650"
        role="img"
        aria-label="邓小平理论思想全景图谱。节点与关系均可点击，移动端可使用下方列表。"
      >
        <defs>
          {relationKeys.map((type) => (
            <marker
              key={type}
              id={markerId(type)}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill={relationColors[type]} />
            </marker>
          ))}
        </defs>

        <g className="thought-graph-edges">
          {relations.map((relation, index) => {
            const from = byId.get(relation.from);
            const to = byId.get(relation.to);
            if (!from || !to) return null;
            const dimmed = filter !== "all" && relation.type !== filter;
            const active = relation.id === activeRelationId;
            const color = relationColors[relation.type];
            const geometry = edgeGeometry(from, to);
            const label = labelPosition(geometry, nodes, labelPoints);
            labelPoints.push(label);
            return (
              <g
                key={relation.id}
                className={`thought-edge${active ? " is-active" : ""}${dimmed ? " is-dimmed" : ""}`}
              >
                <path
                  d={geometry.path}
                  className="thought-edge-hit"
                  onClick={() => onSelectRelation(relation.id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onSelectRelation(relation.id);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`${String(index + 1).padStart(2, "0")} ${relation.title}（${relation.type}）`}
                />
                <path
                  d={geometry.path}
                  className="thought-edge-line"
                  style={{ stroke: color }}
                  markerEnd={`url(#${markerId(relation.type)})`}
                />
                <g
                  className="thought-edge-label"
                  aria-hidden="true"
                  style={{ color }}
                >
                  <circle cx={label.x} cy={label.y} r="8.5" />
                  <text x={label.x} y={label.y + 3.2} textAnchor="middle">
                    {String(index + 1).padStart(2, "0")}
                  </text>
                </g>
              </g>
            );
          })}
        </g>

        <g className="thought-graph-nodes">
          {nodes.map((node) => {
            const active = node.id === activeNodeId;
            return (
              <g
                key={node.id}
                className={`concept-node group-${node.group.replace(/\s/g, "-")}${active ? " is-active" : ""}`}
                role="button"
                tabIndex={0}
                aria-label={`${node.label}：${node.definition}`}
                onClick={() => onSelectNode(node.id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onSelectNode(node.id);
                  }
                }}
              >
                <rect
                  x={node.x - 76}
                  y={node.y - 27}
                  width="152"
                  height="54"
                  rx="2"
                  className="concept-node-box"
                />
                <text
                  x={node.x}
                  y={node.y - 2}
                  textAnchor="middle"
                  className="concept-node-label"
                >
                  {node.label}
                </text>
                <text
                  x={node.x}
                  y={node.y + 17}
                  textAnchor="middle"
                  className="concept-node-group"
                >
                  {node.group}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}

export { relationColors, relationKeys };
