import type { ThoughtModule } from "../../lib/thoughtTypes";

export default function ModuleGlyph({
  moduleId,
  size = 24,
}: {
  moduleId: ThoughtModule["id"];
  size?: number;
}) {
  const shared = {
    width: size,
    height: size,
    viewBox: "0 0 32 32",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.15,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  return (
    <svg {...shared} className={`thought-module-glyph glyph-${moduleId}`}>
      {moduleId === "map" && (
        <>
          <path d="M9 10 16 23 24 11" />
          <path d="m9 10 15 1" />
          <circle cx="9" cy="10" r="2.1" />
          <circle cx="24" cy="11" r="2.1" />
          <circle className="glyph-accent" cx="16" cy="23" r="2.4" />
        </>
      )}
      {moduleId === "classics" && (
        <>
          <path d="M16 8c-3-1.7-7-1.8-10-.6v16c3-1.2 7-1.1 10 .6 3-1.7 7-1.8 10-.6v-16c-3-1.2-7-1.1-10 .6Z" />
          <path d="M16 8v16" />
          <path d="M9 12h4M9 16h4M19 12h4M19 16h4" />
          <path className="glyph-accent" d="M22 6v7l-2-1.2L18 13V6" />
        </>
      )}
      {moduleId === "evolution" && (
        <>
          <path d="M4 23h24" />
          <path d="m7 19 6-4 6 2 6-7" />
          <circle cx="7" cy="23" r="1.6" />
          <circle cx="13" cy="23" r="1.6" />
          <circle cx="19" cy="23" r="1.6" />
          <circle className="glyph-accent" cx="25" cy="23" r="1.9" />
          <circle className="glyph-accent" cx="25" cy="10" r="2.2" />
        </>
      )}
      {moduleId === "cases" && (
        <>
          <path d="M6 8v16" />
          <path d="M6 12h9a4 4 0 0 1 4 4v3" />
          <path d="M6 21h6a4 4 0 0 0 4-4" />
          <circle cx="6" cy="8" r="1.6" />
          <circle className="glyph-accent" cx="19" cy="19" r="2.2" />
          <path d="M23 9h4M25 7v4" />
        </>
      )}
      {moduleId === "problems" && (
        <>
          <path d="M11 7H6v18h5" />
          <path d="M21 7h5v18h-5" />
          <path d="M12 12h8M12 16h5" />
          <circle className="glyph-accent" cx="21" cy="20" r="2.4" />
        </>
      )}
      {moduleId === "cross-era" && (
        <>
          <path d="M9 6v20M23 6v20" />
          <path d="M9 10h5M9 16h5M9 22h5M18 10h5M18 16h5M18 22h5" />
          <path className="glyph-accent" d="M9 16h14" />
          <circle className="glyph-accent" cx="16" cy="16" r="2.1" />
        </>
      )}
    </svg>
  );
}
