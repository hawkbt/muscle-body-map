import { useState, type ReactNode } from "react";
import { Platform, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { G, Path, Svg, type PathProps } from "react-native-svg";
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
  /** Show a tooltip when a muscle is tapped (default), hide it (`false`), or render your own. */
  tooltip?: boolean | ((info: TooltipInfo) => ReactNode);
  /** Rename muscles, for example to translate them. */
  labels?: Partial<Record<MuscleSlug, string>>;
  /** Outline this muscle. Defaults to the tapped one. */
  activePart?: MuscleSlug | null;
  hiddenParts?: readonly MuscleSlug[];
  onBodyPartPress?: (slug: MuscleSlug, half: BodyHalf) => void;
  /** Width is 200 points times `scale`; height follows the view (420 for the full body). Default 1. */
  scale?: number;
  style?: StyleProp<ViewStyle>;
};

type Shown = { slug: MuscleSlug; half: BodyHalf };

const HALVES = ["left", "right"] as const;

/**
 * Tap handling and the accessible name, per platform. On web, react-native-svg turns `onPress` into
 * responder props it writes onto the DOM (React warns about each); with `onPress: null` it skips that
 * and passes `onClick` through. `accessible`/`accessibilityLabel` would also land in the DOM, so web gets `aria-label`.
 */
function pressable(onPress: () => void, label?: string) {
  if (Platform.OS === "web") return { onPress: null, onClick: onPress, ...(label ? { "aria-label": label } : {}) } as unknown as PathProps;
  return label ? { onPress, accessible: true, accessibilityLabel: label } : { onPress };
}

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
  scale = 1,
  strokeWidth = 0.5,
  style,
  ...overrides
}: BodyProps) {
  const t = resolveTheme(theme, overrides);
  const crop = BODY_VIEWS[view];
  const [shown, setShown] = useState<Shown | null>(null);
  const [tooltipWidth, setTooltipWidth] = useState(0);
  const active = activePart === undefined ? shown?.slug : activePart;
  const width = BODY_WIDTH * scale;

  const press = (slug: MuscleSlug, half: BodyHalf) => {
    setShown((current) => (current?.slug === slug && current.half === half ? null : { slug, half }));
    onBodyPartPress?.(slug, half);
  };

  const info = shown ? describePart(data, shown.slug, shown.half, colors, t.fill, labels) : null;
  const anchor = shown ? partAnchor(side, shown.slug, shown.half) : null;

  return (
    <View style={[{ width, height: crop.height * scale }, style]}>
      <Svg viewBox={viewBoxOf(view)} width={width} height={crop.height * scale}>
        {/* A wide stroke under the fill draws one line around the overlapping silhouette shapes. */}
        {t.border !== "none" ? BODY_OUTLINE.map((d) => <Path key={`b${d}`} d={d} fill="none" stroke={t.border} strokeWidth={2} />) : null}
        {BODY_OUTLINE.map((d) => (
          <Path key={d} d={d} fill={t.outline} {...pressable(() => setShown(null))} />
        ))}
        {BODY_PARTS[side]
          .filter((part) => !hiddenParts.includes(part.slug) && partInView(side, part.slug, view))
          .map(({ slug, path }) => {
            const isActive = active === slug;
            return (
              <G key={slug} stroke={isActive ? t.activeStroke : t.stroke} strokeWidth={isActive ? strokeWidth * 2.4 : strokeWidth}>
                {HALVES.flatMap((half) =>
                  (path[half] ?? []).map((d) => {
                    const part = describePart(data, slug, half, colors, t.fill, labels);
                    return (
                      <Path
                        key={d}
                        d={d}
                        fill={part.color}
                        {...pressable(() => press(slug, half), `${part.label}, ${tooltipDetail(part)}`)}
                      />
                    );
                  }),
                )}
              </G>
            );
          })}
      </Svg>
      {tooltip && info && anchor ? (
        <View
          pointerEvents="none"
          onLayout={(event) => setTooltipWidth(event.nativeEvent.layout.width)}
          style={{
            position: "absolute",
            // Centred over the muscle, kept inside the body's width; hidden until measured.
            left: Math.min(Math.max(anchor.x * scale - tooltipWidth / 2, 0), Math.max(width - tooltipWidth, 0)),
            top: Math.max((anchor.y - crop.y) * scale - 32, 0),
            opacity: tooltipWidth ? 1 : 0,
          }}
        >
          {typeof tooltip === "function" ? tooltip(info) : <DefaultTooltip info={info} theme={t} />}
        </View>
      ) : null}
    </View>
  );
}

function DefaultTooltip({ info, theme }: { info: TooltipInfo; theme: BodyTheme }) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        paddingVertical: 5,
        paddingHorizontal: 9,
        borderRadius: 8,
        backgroundColor: theme.tooltipBackground,
        shadowColor: "#000",
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 4,
      }}
    >
      <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: info.color }} />
      <Text style={{ color: theme.tooltipText, fontSize: 12, fontWeight: "500" }}>{info.label}</Text>
      <Text style={{ color: theme.tooltipMuted, fontSize: 12, fontVariant: ["tabular-nums"] }}>{tooltipDetail(info)}</Text>
    </View>
  );
}
