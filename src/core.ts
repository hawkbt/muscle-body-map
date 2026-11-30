export type BodySide = "front" | "back";
export type BodyHalf = "left" | "right";

/** Every muscle region on the map, with its English name. */
export const MUSCLE_LABELS = {
  trapezius: "Trapezius",
  "upper-chest": "Upper Chest",
  "middle-chest": "Middle Chest",
  "lower-chest": "Lower Chest",
  "serratus-anterior": "Serratus Anterior",
  "latissimus-dorsi": "Latissimus Dorsi",
  rhomboids: "Rhomboids",
  "lower-back": "Lower Back",
  "anterior-deltoid": "Anterior Deltoid",
  "lateral-deltoid": "Lateral Deltoid",
  "posterior-deltoid": "Posterior Deltoid",
  "rotator-cuff": "Rotator Cuff",
  biceps: "Biceps",
  brachialis: "Brachialis",
  brachioradialis: "Brachioradialis",
  triceps: "Triceps",
  forearms: "Forearms",
  "rectus-abdominis": "Rectus Abdominis",
  obliques: "Obliques",
  "hip-flexors": "Hip Flexors",
  "gluteus-maximus": "Gluteus Maximus",
  "gluteus-medius": "Gluteus Medius",
  quadriceps: "Quadriceps",
  hamstrings: "Hamstrings",
  adductors: "Adductors",
  abductors: "Abductors",
  calves: "Calves",
  "tibialis-anterior": "Tibialis Anterior",
} as const;

export type MuscleSlug = keyof typeof MUSCLE_LABELS;
export const MUSCLE_SLUGS = Object.keys(MUSCLE_LABELS) as MuscleSlug[];

/** Light → heavy. Adjacent steps also differ in lightness, so they read without color vision (tested). */
export const DEFAULT_COLORS = ["#adf129", "#ffb330", "#f97430", "#f22a36"] as const;

export const BODY_WIDTH = 200;
export const BODY_HEIGHT = 420;
export const BODY_VIEWBOX = `0 0 ${BODY_WIDTH} ${BODY_HEIGHT}`;

export type BodyTheme = {
  /** Muscles that are not worked. */
  fill: string;
  /** The silhouette (head, hands, feet, joints). */
  outline: string;
  /** Lines between muscles. */
  stroke: string;
  /** Outline of the hovered, tapped or active muscle. */
  activeStroke: string;
  /** A line around the whole body, or "none". */
  border: string;
  tooltipBackground: string;
  tooltipText: string;
  tooltipMuted: string;
};

export const THEMES = {
  dark: {
    fill: "#2e2e33",
    outline: "#222226",
    stroke: "#0d0d0f",
    activeStroke: "#fafafa",
    border: "none",
    tooltipBackground: "#18181b",
    tooltipText: "#fafafa",
    tooltipMuted: "#a1a1aa",
  },
  light: {
    fill: "#d4d4d8",
    outline: "#e4e4e7",
    stroke: "#ffffff",
    activeStroke: "#18181b",
    border: "none",
    tooltipBackground: "#ffffff",
    tooltipText: "#18181b",
    tooltipMuted: "#71717a",
  },
} as const satisfies Record<string, BodyTheme>;

export type ThemeName = keyof typeof THEMES;

export type BodyPart = {
  slug: MuscleSlug;
  path: { left?: string[]; right?: string[] };
};

/** One worked muscle. Give `value` (0–100 %) or `intensity` (a step of `colors`), or a fixed `color`. */
export type BodyPartData = {
  slug: MuscleSlug;
  /** How hard the muscle works, 0–100. Picks the color step and shows as a percentage in the tooltip. */
  value?: number;
  /** 1-based step of the `colors` scale. Wins over `value` for the color. */
  intensity?: number;
  /** A fixed color. Wins over `value` and `intensity`. */
  color?: string;
  /** Only color one half of the body. */
  side?: BodyHalf;
};

/** What a tooltip knows about a muscle. */
export type TooltipInfo = {
  slug: MuscleSlug;
  label: string;
  half: BodyHalf;
  worked: boolean;
  value?: number;
  intensity?: number;
  levels: number;
  color: string;
};

/** How much of the body to draw. Upper ends below the hands; lower starts at the hips. */
export type BodyView = "full" | "upper" | "lower";

/** Vertical crop of each view, in viewBox units. */
export const BODY_VIEWS: Record<BodyView, { y: number; height: number }> = {
  full: { y: 0, height: BODY_HEIGHT },
  upper: { y: 0, height: 250 },
  lower: { y: 180, height: BODY_HEIGHT - 180 },
};

export const viewBoxOf = (view: BodyView) => `0 ${BODY_VIEWS[view].y} ${BODY_WIDTH} ${BODY_VIEWS[view].height}`;
