import { FONT_SCALE_STEPS } from "../lib/storage";

interface FontSizeControlProps {
  value: number;
  onChange: (next: number) => void;
}

export default function FontSizeControl({
  value,
  onChange,
}: FontSizeControlProps) {
  return (
    <div className="font-control" role="group" aria-label="正文字体大小">
      <span className="font-control-label">字号</span>
      <button
        type="button"
        onClick={() => onChange(Math.max(0, value - 1))}
        disabled={value === 0}
        aria-label="缩小字号"
      >
        A−
      </button>
      <span className="font-control-value" aria-live="polite">
        {FONT_SCALE_STEPS[value].label}
      </span>
      <button
        type="button"
        onClick={() =>
          onChange(Math.min(FONT_SCALE_STEPS.length - 1, value + 1))
        }
        disabled={value === FONT_SCALE_STEPS.length - 1}
        aria-label="放大字号"
      >
        A+
      </button>
    </div>
  );
}
