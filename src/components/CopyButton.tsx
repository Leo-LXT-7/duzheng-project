import { useEffect, useState } from "react";
import { copyText } from "../lib/citation";
import { CheckIcon, CopyIcon } from "./Icons";

interface CopyButtonProps {
  text: string | (() => string);
  label?: string;
  copiedLabel?: string;
  className?: string;
  variant?: "ghost" | "inline" | "solid";
}

export default function CopyButton({
  text,
  label = "复制",
  copiedLabel = "已复制",
  className = "",
  variant = "ghost",
}: CopyButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");

  useEffect(() => {
    if (status === "idle") return;
    const timer = window.setTimeout(() => setStatus("idle"), 2200);
    return () => window.clearTimeout(timer);
  }, [status]);

  async function handleCopy() {
    const value = typeof text === "function" ? text() : text;
    const ok = await copyText(value);
    setStatus(ok ? "copied" : "error");
  }

  return (
    <button
      type="button"
      className={`copy-button copy-button-${variant} ${className}`.trim()}
      onClick={handleCopy}
      aria-live="polite"
    >
      {status === "copied" ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
      <span>
        {status === "copied"
          ? copiedLabel
          : status === "error"
            ? "复制失败"
            : label}
      </span>
    </button>
  );
}
