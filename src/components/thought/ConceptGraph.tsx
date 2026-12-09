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

function edgePath(from: ConceptNode, to: ConceptNode) {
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
  return `M ${startX} ${startY} C ${c1x} ${startY}, ${c2x} ${endY}, ${endX} ${endY}`;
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
          {relations.map((relation) => {
            const from = byId.get(relation.from);
            const to = byId.get(relation.to);
            if (!from || !to) return null;
            const dimmed = filter !== "all" && relation.type !== filter;
            const active = relation.id === activeRelationId;
            const color = relationColors[relation.type];
            return (
              <g
                key={relation.id}
                className={`thought-edge${active ? " is-active" : ""}${dimmed ? " is-dimmed" : ""}`}
              >
                <path
                  d={edgePath(from, to)}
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
                  aria-label={`${relation.title}（${relation.type}）`}
                />
                <path
                  d={edgePath(from, to)}
                  className="thought-edge-line"
                  style={{ stroke: color }}
                  markerEnd={`url(#${markerId(relation.type)})`}
                />
                {active && (
                  <circle
                    cx={(from.x + to.x) / 2}
                    cy={(from.y + to.y) / 2}
                    r="4"
                    fill={color}
                  />
                )}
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
