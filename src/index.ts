import { BODY_HEIGHT, BODY_WIDTH, BODY_VIEWS, MUSCLE_LABELS, THEMES, type BodyHalf, type BodyPartData, type BodySide, type BodyTheme, type BodyView, type MuscleSlug, type ThemeName, type TooltipInfo } from "./core.js";
import { BODY_PARTS } from "./shapes.js";

export * from "./core.js";
export { BODY_BACK, BODY_FRONT, BODY_OUTLINE, BODY_PARTS } from "./shapes.js";

/** 0–100 → a 1-based step of an `levels`-step scale; 0 or less is not worked. */
export function levelFromValue(value: number, levels: number): number {
  if (!(value > 0) || levels < 1) return 0;
  return Math.min(levels, Math.ceil((Math.min(value, 100) / 100) * levels));
}

/** Everything a component needs to draw and describe one half of one muscle. */
export function describePart(
  data: readonly BodyPartData[],
  slug: MuscleSlug,
  half: BodyHalf,
  colors: readonly string[],
  fill: string,
  labels: Partial<Record<MuscleSlug, string>> = {},
): TooltipInfo {
  const part = data.find((p) => p.slug === slug && (!p.side || p.side === half));
  const levels = colors.length;
  const intensity = part?.intensity ?? (part?.value != null ? levelFromValue(part.value, levels) : undefined);
  const step = intensity ? colors[Math.min(Math.max(intensity, 1), levels) - 1] : undefined;
  const color = part?.color ?? step ?? fill;
  return {
    slug,
    label: labels[slug] ?? MUSCLE_LABELS[slug],
    half,
    worked: color !== fill,
    value: part?.value,
    intensity: intensity || undefined,
    levels,
    color,
  };
}

/** The tooltip's second line: "85%", "Level 3 of 4", "Worked" or "Not worked". */
export function tooltipDetail(info: TooltipInfo): string {
  if (!info.worked) return "Not worked";
  if (info.value != null) return `${Math.round(info.value)}%`;
  if (info.intensity) return `Level ${Math.min(info.intensity, info.levels)} of ${info.levels}`;
  return "Worked";
}

const bounds = new Map<string, { minX: number; maxX: number; minY: number; maxY: number }>();

function boundsOf(side: BodySide, slug: MuscleSlug, half?: BodyHalf) {
  const key = `${side}:${slug}:${half ?? "both"}`;
  const cached = bounds.get(key);
  if (cached) return cached;
  const path = BODY_PARTS[side].find((p) => p.slug === slug)?.path ?? {};
  const paths = half ? (path[half] ?? []) : [...(path.left ?? []), ...(path.right ?? [])];
  const nums = paths.join(" ").match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
  const box = { minX: BODY_WIDTH, maxX: 0, minY: BODY_HEIGHT, maxY: 0 };
  for (let i = 0; i + 1 < nums.length; i += 2) {
    box.minX = Math.min(box.minX, nums[i]!);
    box.maxX = Math.max(box.maxX, nums[i]!);
    box.minY = Math.min(box.minY, nums[i + 1]!);
    box.maxY = Math.max(box.maxY, nums[i + 1]!);
  }
  bounds.set(key, box);
  return box;
}

/** Top centre of a muscle half, in viewBox units: where its tooltip points. */
export function partAnchor(side: BodySide, slug: MuscleSlug, half: BodyHalf): { x: number; y: number } {
  const box = boundsOf(side, slug, half);
  return { x: (box.minX + box.maxX) / 2, y: box.minY };
}

/** True when at least two thirds of the muscle's height is inside the view, so a sliver at the crop line isn't tappable. */
export function partInView(side: BodySide, slug: MuscleSlug, view: BodyView): boolean {
  const { minY, maxY } = boundsOf(side, slug);
  const { y, height } = BODY_VIEWS[view];
  const visible = Math.min(maxY, y + height) - Math.max(minY, y);
  return maxY > minY && visible >= ((maxY - minY) * 2) / 3;
}

/** A theme preset with any given colors on top (undefined props keep the preset's value). */
export function resolveTheme(name: ThemeName, overrides: Partial<BodyTheme> = {}): BodyTheme {
  const set = Object.entries(overrides).filter(([, v]) => v !== undefined);
  return { ...THEMES[name], ...Object.fromEntries(set) };
}
