"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import {
  BODY_OUTLINE,
  BODY_PARTS,
  BODY_VIEWS,
  BODY_WIDTH,
  DEFAULT_COLORS,
  describePart,
  partAnchor,
  partInView,
  resolveTheme,
  tooltipDetail,
  viewBoxOf,
  type BodyHalf,
  type BodyPartData,
  type BodySide,
  type BodyTheme,
  type BodyView,
  type MuscleSlug,
  type ThemeName,
  type TooltipInfo,
} from "./index.js";

export type { BodyHalf, BodyPartData, BodySide, BodyView, MuscleSlug, TooltipInfo };

export type BodyProps = {
  /** The muscles to color. Muscles not listed use `fill`. */
  data: readonly BodyPartData[];
  side?: BodySide;
  /** Draw the whole body (default), only the upper body, or only the lower body. */
  view?: BodyView;
  /** The intensity scale, light → heavy. Any number of steps. */
  colors?: readonly string[];
  /** Preset for the neutral colors. Any of the props below override it. */
  theme?: ThemeName;
  fill?: string;
  outline?: string;
  stroke?: string;
  strokeWidth?: number;
  activeStroke?: string;
  border?: string;
  /** Show a tooltip on hover, focus or tap (default), hide it (`false`), or render your own. */
  tooltip?: boolean | ((info: TooltipInfo) => ReactNode);
  /** Rename muscles, for example to translate them. */
  labels?: Partial<Record<MuscleSlug, string>>;
  /** Outline this muscle. Defaults to the one under the pointer. */
  activePart?: MuscleSlug | null;
  hiddenParts?: readonly MuscleSlug[];
  onBodyPartPress?: (slug: MuscleSlug, half: BodyHalf) => void;
  onBodyPartHover?: (slug: MuscleSlug | null) => void;
  /** Width in px is `200 × scale` (height follows), unless `className` or `style` set a width. Default 1. */
  scale?: number;
  className?: string;
  style?: CSSProperties;
};

type Shown = { slug: MuscleSlug; half: BodyHalf };

const HALVES = ["left", "right"] as const;

export function Body({
  data,
  side = "front",
  view = "full",
  colors = DEFAULT_COLORS,
  theme = "dark",
  tooltip = true,
  labels,
  activePart,
  hiddenParts = [],
  onBodyPartPress,
  onBodyPartHover,
  scale = 1,
  strokeWidth = 0.5,
  className,
  style,
  ...overrides
}: BodyProps) {
  const t = resolveTheme(theme, overrides);
  const crop = BODY_VIEWS[view];
  const [hovered, setHovered] = useState<Shown | null>(null);
  const [pinned, setPinned] = useState<Shown | null>(null);
  const shown = hovered ?? pinned;
  const active = activePart === undefined ? shown?.slug : activePart;

  const hover = (next: Shown | null) => {
    setHovered(next);
    onBodyPartHover?.(next?.slug ?? null);
  };
  const press = (slug: MuscleSlug, half: BodyHalf) => {
    setPinned((current) => (current?.slug === slug && current.half === half ? null : { slug, half }));
    onBodyPartPress?.(slug, half);
  };

  const info = shown ? describePart(data, shown.slug, shown.half, colors, t.fill, labels) : null;
  const anchor = shown ? partAnchor(side, shown.slug, shown.half) : null;

  return (
    <div className={className} style={{ position: "relative", display: "inline-block", ...style }}>
      <svg
        viewBox={viewBoxOf(view)}
        width={BODY_WIDTH * scale}
        height={crop.height * scale}
        role="group"
        aria-label={side === "front" ? "Body, front" : "Body, back"}
        style={{ display: "block", width: "100%", height: "auto" }}
      >
        {/* A wide stroke under the fill draws one line around the overlapping silhouette shapes. */}
        {t.border !== "none" ? BODY_OUTLINE.map((d) => <path key={`b${d}`} d={d} fill="none" stroke={t.border} strokeWidth={2} />) : null}
        {BODY_OUTLINE.map((d) => (
          <path key={d} d={d} fill={t.outline} onClick={() => setPinned(null)} />
        ))}
        {BODY_PARTS[side]
          .filter((part) => !hiddenParts.includes(part.slug) && partInView(side, part.slug, view))
          .map(({ slug, path }) => {
            const isActive = active === slug;
            const firstHalf = path.left?.length ? "left" : "right";
            return (
              <g
                key={slug}
                role="button"
                tabIndex={0}
                aria-label={describePart(data, slug, firstHalf, colors, t.fill, labels).label}
                aria-pressed={isActive}
                stroke={isActive ? t.activeStroke : t.stroke}
                strokeWidth={isActive ? strokeWidth * 2.4 : strokeWidth}
                style={{ cursor: "pointer", outline: "none" }}
                onFocus={() => hover({ slug, half: firstHalf })}
                onBlur={() => hover(null)}
                onKeyDown={(event) => {
                  if (event.key !== "Enter" && event.key !== " ") return;
                  event.preventDefault();
                  press(slug, firstHalf);
                }}
              >
                {HALVES.flatMap((half) =>
                  (path[half] ?? []).map((d) => (
                    <path
                      key={d}
                      d={d}
                      fill={describePart(data, slug, half, colors, t.fill, labels).color}
                      // Touch fires enter/leave around every tap, so only a mouse hovers; a tap pins instead.
                      onPointerEnter={(event) => event.pointerType === "mouse" && hover({ slug, half })}
                      onPointerLeave={(event) => event.pointerType === "mouse" && hover(null)}
                      onClick={() => press(slug, half)}
                    />
                  )),
                )}
              </g>
            );
          })}
      </svg>
      {tooltip && info && anchor ? (
        <div
          role="tooltip"
          style={{
            position: "absolute",
            left: `${(anchor.x / BODY_WIDTH) * 100}%`,
            top: `${((anchor.y - crop.y) / crop.height) * 100}%`,
            transform: "translate(-50%, calc(-100% - 6px))",
            pointerEvents: "none",
            whiteSpace: "nowrap",
            zIndex: 1,
          }}
        >
          {typeof tooltip === "function" ? tooltip(info) : <DefaultTooltip info={info} theme={t} />}
        </div>
      ) : null}
    </div>
  );
}

function DefaultTooltip({ info, theme }: { info: TooltipInfo; theme: BodyTheme }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 6,
        padding: "5px 9px",
        borderRadius: 8,
        background: theme.tooltipBackground,
        color: theme.tooltipText,
        boxShadow: "0 2px 10px rgba(0,0,0,.25)",
        font: "500 12px/1.3 system-ui, sans-serif",
      }}
    >
      <span aria-hidden style={{ width: 10, height: 10, borderRadius: 3, background: info.color, flexShrink: 0 }} />
      <span>{info.label}</span>
      <span style={{ color: theme.tooltipMuted, fontVariantNumeric: "tabular-nums" }}>{tooltipDetail(info)}</span>
    </div>
  );
}
