export const FONT_SCALE_STEPS = [
  { label: "小", value: 16 },
  { label: "标准", value: 18 },
  { label: "大", value: 20 },
  { label: "特大", value: 22 },
  { label: "超大", value: 24 },
];

const FONT_KEY = "duzheng:font-scale";
const POSITION_KEY = "duzheng:reading-position";

export interface ReadingPosition {
  chapterId: string;
  sectionId?: string;
  paragraphId?: string;
  updatedAt: string;
}

type PositionMap = Record<string, ReadingPosition>;

export function getFontScale(): number {
  try {
    const raw = localStorage.getItem(FONT_KEY);
    const parsed = raw ? Number(raw) : 1;
    if (Number.isNaN(parsed)) return 1;
    return Math.min(Math.max(parsed, 0), FONT_SCALE_STEPS.length - 1);
  } catch {
    return 1;
  }
}

export function setFontScale(index: number): void {
  try {
    localStorage.setItem(
      FONT_KEY,
      String(Math.min(Math.max(index, 0), FONT_SCALE_STEPS.length - 1)),
    );
  } catch {
    // localStorage may be unavailable in private mode.
  }
}

export function getReadingPosition(topicId: string): ReadingPosition | null {
  try {
    const raw = localStorage.getItem(POSITION_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as PositionMap;
    return map[topicId] ?? null;
  } catch {
    return null;
  }
}

export function saveReadingPosition(
  topicId: string,
  position: Omit<ReadingPosition, "updatedAt">,
): void {
  try {
    const raw = localStorage.getItem(POSITION_KEY);
    const map = raw ? (JSON.parse(raw) as PositionMap) : {};
    map[topicId] = { ...position, updatedAt: new Date().toISOString() };
    localStorage.setItem(POSITION_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage failures.
  }
}
