import { Link } from "react-router-dom";

const miniNodes = [
  { id: "emancipate", label: "解放思想", x: 68, y: 64 },
  { id: "truth", label: "实事求是", x: 196, y: 126 },
  { id: "reform", label: "改革开放", x: 330, y: 78 },
  { id: "goal", label: "发展目标", x: 334, y: 214 },
  { id: "test", label: "实践检验", x: 196, y: 250 },
];

const miniEdges = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 1],
  [1, 3],
];

export default function MiniGraph() {
  return (
    <Link
      to="/thought/map"
      className="thought-mini-graph"
      aria-label="打开思想全景图谱"
    >
      <svg viewBox="0 0 400 300" role="img" aria-hidden="true">
        <g className="mini-edges">
          {miniEdges.map(([a, b], index) => {
            const from = miniNodes[a];
            const to = miniNodes[b];
            return (
              <path
                key={index}
                d={`M ${from.x} ${from.y} C ${(from.x + to.x) / 2} ${from.y}, ${(from.x + to.x) / 2} ${to.y}, ${to.x} ${to.y}`}
              />
            );
          })}
        </g>
        <g className="mini-nodes">
          {miniNodes.map((node) => (
            <g key={node.id}>
              <circle cx={node.x} cy={node.y} r="5" />
              <text x={node.x} y={node.y - 12} textAnchor="middle">
                {node.label}
              </text>
            </g>
          ))}
        </g>
      </svg>
      <span className="thought-mini-graph-caption">
        思想逻辑图谱
        <em>点击进入</em>
      </span>
    </Link>
  );
}
