import type { ReactNode } from "react";

interface SectionHeadingProps {
  kicker?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  id?: string;
}

export default function SectionHeading({
  kicker,
  title,
  description,
  action,
  id,
}: SectionHeadingProps) {
  return (
    <header className="section-heading" id={id}>
      <div className="section-heading-main">
        {kicker && <span className="kicker">{kicker}</span>}
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {action && <div className="section-heading-action">{action}</div>}
    </header>
  );
}
