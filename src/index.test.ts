import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BODY_OUTLINE,
  BODY_PARTS,
  DEFAULT_COLORS,
  MUSCLE_SLUGS,
  THEMES,
  describePart,
  levelFromValue,
  partAnchor,
  partInView,
  resolveTheme,
  tooltipDetail,
} from "./index.js";

const FILL = THEMES.dark.fill;

test("every muscle has mirrored left and right paths on at least one view", () => {
  const all = [...BODY_PARTS.front, ...BODY_PARTS.back];
  for (const slug of MUSCLE_SLUGS) assert.ok(all.some((p) => p.slug === slug), slug);
  for (const { slug, path } of all) {
    assert.ok(path.left?.length && path.left.length === path.right?.length, slug);
    for (const d of [...path.left, ...path.right!]) assert.match(d, /^M[\d.,C-]+Z$/, slug);
  }
  assert.ok(BODY_OUTLINE.every((d) => /^M[\d.,C-]+Z$/.test(d)));
  const left = partAnchor("front", "upper-chest", "left");
  const right = partAnchor("front", "upper-chest", "right");
  assert.ok(Math.abs(left.x + right.x - 200) < 0.5, "halves mirror around x = 100");
});

test("a 0–100 value picks a step of the scale", () => {
  assert.equal(levelFromValue(0, 4), 0);
  assert.equal(levelFromValue(1, 4), 1);
  assert.equal(levelFromValue(25, 4), 1);
  assert.equal(levelFromValue(26, 4), 2);
  assert.equal(levelFromValue(100, 4), 4);
  assert.equal(levelFromValue(250, 4), 4);
  assert.equal(levelFromValue(Number.NaN, 4), 0);
  assert.equal(levelFromValue(80, 2), 2);
});

test("color comes from color, then intensity, then value, then the theme fill", () => {
  const data = [
    { slug: "biceps", color: "#123456", value: 90 },
    { slug: "triceps", intensity: 2, value: 100 },
    { slug: "calves", value: 60 },
    { slug: "forearms", value: 0 },
    { slug: "quadriceps", value: 70, side: "left" },
  ] as const;
  const color = (slug: (typeof data)[number]["slug"], half: "left" | "right" = "left") =>
    describePart(data, slug, half, DEFAULT_COLORS, FILL).color;
  assert.equal(color("biceps"), "#123456");
  assert.equal(color("triceps"), DEFAULT_COLORS[1]);
  assert.equal(color("calves"), DEFAULT_COLORS[2]);
  assert.equal(color("forearms"), FILL);
  assert.equal(color("quadriceps", "left"), DEFAULT_COLORS[2]);
  assert.equal(color("quadriceps", "right"), FILL);
  assert.equal(describePart([{ slug: "biceps", intensity: 9 }], "biceps", "left", DEFAULT_COLORS, FILL).color, DEFAULT_COLORS[3]);
});

test("the tooltip shows the name and the percentage, the level or not worked", () => {
  const info = (part: Parameters<typeof describePart>[0][number]) => describePart([part], part.slug, "left", DEFAULT_COLORS, FILL);
  assert.equal(tooltipDetail(info({ slug: "biceps", value: 84.6 })), "85%");
  assert.equal(tooltipDetail(info({ slug: "biceps", intensity: 3 })), "Level 3 of 4");
  assert.equal(tooltipDetail(info({ slug: "biceps", color: "#f00" })), "Worked");
  assert.equal(tooltipDetail(describePart([], "biceps", "left", DEFAULT_COLORS, FILL)), "Not worked");
  assert.equal(info({ slug: "biceps", value: 50 }).label, "Biceps");
  assert.equal(describePart([], "biceps", "left", DEFAULT_COLORS, FILL, { biceps: "Bíceps" }).label, "Bíceps");
});

test("upper and lower views keep their own muscles", () => {
  assert.ok(partInView("front", "upper-chest", "upper"));
  assert.ok(partInView("front", "rectus-abdominis", "upper"));
  assert.ok(!partInView("front", "calves", "upper"));
  assert.ok(!partInView("front", "quadriceps", "upper"));
  assert.ok(partInView("back", "gluteus-maximus", "lower"));
  assert.ok(partInView("front", "calves", "lower"));
  assert.ok(!partInView("front", "upper-chest", "lower"));
  assert.ok(!partInView("front", "forearms", "lower"), "a sliver at the crop line is not tappable");
  for (const side of ["front", "back"] as const) for (const { slug } of BODY_PARTS[side]) assert.ok(partInView(side, slug, "full"), slug);
});

test("theme overrides replace only the colors given", () => {
  const theme = resolveTheme("light", { fill: "#eee", stroke: undefined });
  assert.equal(theme.fill, "#eee");
  assert.equal(theme.stroke, THEMES.light.stroke);
});

test("default scale steps get darker by a visible amount (readable without hue)", () => {
  const lightness = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    }) as [number, number, number];
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  };
  const steps = DEFAULT_COLORS.map(lightness);
  for (let i = 1; i < steps.length; i++) assert.ok(steps[i - 1]! - steps[i]! >= 0.05, `${DEFAULT_COLORS[i - 1]} vs ${DEFAULT_COLORS[i]}`);
  assert.ok(steps.at(-1)! - lightness(THEMES.dark.fill) > 0.3);
});
