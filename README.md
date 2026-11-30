# muscle-body-map

An interactive map of the human body's muscles for **React** and **React Native** (Expo included).
Color each muscle by how hard it works, and hover or tap it to see its name and effort.

**[Live examples →](https://hawkbt.github.io/muscle-body-map/)** · [GitHub](https://github.com/hawkbt/muscle-body-map) · [npm](https://www.npmjs.com/package/muscle-body-map)

- **28 muscle regions** on the front and back of the body, each with a left and a right side.
- **Effort as color:** give a muscle a value from 0 to 100 and it gets a step of your color scale.
- **Tooltip** on hover, keyboard focus or tap, showing the name, the percentage and the color. Turn it off or draw your own.
- **Upper body, lower body or the whole body**, for exercises that only use one part.
- **Your colors:** any scale, a dark or light theme, or a fixed color per muscle.
- **Small, no dependencies:** about 13 kB, plain SVG, typed with TypeScript.

## Install

```bash
npm install muscle-body-map
# or
yarn add muscle-body-map
# or
pnpm add muscle-body-map
```

React Native also needs `react-native-svg` (Expo: `npx expo install react-native-svg`).

## Quick start

### React (web)

```tsx
import { Body } from "muscle-body-map/react";

const benchPress = [
  { slug: "middle-chest", value: 95 },
  { slug: "upper-chest", value: 70 },
  { slug: "triceps", value: 60 },
  { slug: "anterior-deltoid", value: 55 },
];

export function ExerciseMuscles() {
  return (
    <div style={{ display: "flex", gap: 16 }}>
      <Body data={benchPress} side="front" />
      <Body data={benchPress} side="back" />
    </div>
  );
}
```

### React Native / Expo

```tsx
import { Body } from "muscle-body-map/native";

export function ExerciseMuscles() {
  return <Body data={[{ slug: "biceps", value: 80 }]} scale={0.8} />;
}
```

Both components take the same props. The only differences: on the web you size it with `className` or `style` and get `onBodyPartHover`; on a phone the tooltip opens on tap.

## How it works

You pass `data`, a list of the muscles to color. Muscles not in the list stay neutral.

```ts
type BodyPartData = {
  slug: MuscleSlug;        // which muscle, e.g. "biceps" (full list below)
  value?: number;          // effort from 0 to 100: picks the color and shows as "85%"
  intensity?: number;      // or pick a step of the color scale yourself: 1, 2, 3...
  color?: string;          // or give a fixed color
  side?: "left" | "right"; // only color one side of the body
};
```

When more than one is set, `color` wins over `intensity`, and `intensity` wins over `value`.

With the default 4-color scale, `value` maps like this:

| value | 1–25 | 26–50 | 51–75 | 76–100 |
|---|---|---|---|---|
| color | lime `#adf129` | amber `#ffb330` | orange `#f97430` | red `#f22a36` |

With a scale of `n` colors, each step covers `100 / n`.

## Props

| Prop | Type | Default | What it does |
|---|---|---|---|
| `data` | `BodyPartData[]` | required | The muscles to color. |
| `side` | `"front" \| "back"` | `"front"` | Which side of the body to draw. |
| `view` | `"full" \| "upper" \| "lower"` | `"full"` | Draw the whole body, or crop to the upper or lower body. |
| `colors` | `string[]` | lime → red | The effort scale, light to heavy. Any number of colors. |
| `theme` | `"dark" \| "light"` | `"dark"` | Neutral colors for a dark or a light page. |
| `fill` | `string` | from theme | Color of muscles that aren't worked. |
| `outline` | `string` | from theme | Color of the body (head, hands, joints). |
| `stroke` | `string` | from theme | Lines between muscles. |
| `strokeWidth` | `number` | `0.5` | Width of those lines. |
| `activeStroke` | `string` | from theme | Outline of the hovered, tapped or active muscle. |
| `border` | `string` | `"none"` | A line around the whole body. |
| `tooltip` | `boolean \| (info) => ReactNode` | `true` | Show the tooltip, hide it with `false`, or render your own. |
| `labels` | `Partial<Record<MuscleSlug, string>>` | English names | Rename muscles, for example to translate them. |
| `activePart` | `MuscleSlug \| null` | the hovered one | Outline a muscle yourself. |
| `hiddenParts` | `MuscleSlug[]` | `[]` | Muscles not to draw. |
| `onBodyPartPress` | `(slug, half) => void` | | Called when a muscle is clicked or tapped. |
| `onBodyPartHover` | `(slug \| null) => void` | | Web only. Called when the pointer or keyboard focus moves. |
| `scale` | `number` | `1` | Size: the full body is 200 × 420 times `scale`. |
| `className`, `style` | | | Web: on the wrapper; set a width and the height follows. Native: `style` only. |

## Examples

### Only the upper or lower body

```tsx
<Body data={squat} view="lower" side="back" />
```

`upper` goes from the head to the hands; `lower` from the hips to the feet. Muscles mostly outside the
view are left out, so they can't be tapped by accident.

### Your own colors

```tsx
// Four blues from light to heavy, on a white page
<Body data={data} theme="light" colors={["#bae6fd", "#38bdf8", "#0284c7", "#075985"]} />

// Two steps are fine too
<Body data={data} colors={["#fde68a", "#dc2626"]} />

// Fixed colors, no scale
<Body data={[{ slug: "biceps", color: "#e11d48" }, { slug: "triceps", color: "#2563eb" }]} />
```

### Pick muscles (no tooltip)

```tsx
const [selected, setSelected] = useState<MuscleSlug[]>([]);

<Body
  data={selected.map((slug) => ({ slug, color: "#adf129" }))}
  tooltip={false}
  onBodyPartPress={(slug) =>
    setSelected((list) => (list.includes(slug) ? list.filter((s) => s !== slug) : [...list, slug]))
  }
/>
```

### Your own tooltip

The function gets everything about the muscle under the pointer:

```ts
type TooltipInfo = {
  slug: MuscleSlug;
  label: string;          // "Biceps", or your own label
  half: "left" | "right"; // which side of the body
  worked: boolean;
  value?: number;         // what you passed, 0–100
  intensity?: number;     // the color step, 1-based
  levels: number;         // how many colors the scale has
  color: string;          // the muscle's color
};
```

```tsx
<Body
  data={data}
  tooltip={(info) => (
    <div className="my-tooltip">
      {info.label}: {info.worked ? `${info.value}%` : "rest"}
    </div>
  )}
/>
```

### Translated names

```tsx
<Body data={data} labels={{ biceps: "Bíceps", quadriceps: "Cuádriceps" }} />
```

### A legend

The scale is exported, so a legend uses the same colors:

```tsx
import { DEFAULT_COLORS } from "muscle-body-map";

<div style={{ display: "flex", height: 6, width: 120 }}>
  {DEFAULT_COLORS.map((c) => <span key={c} style={{ flex: 1, background: c }} />)}
</div>
```

## Muscles

| `slug` | Name | Shown on | In view |
|---|---|---|---|
| `trapezius` | Trapezius | front, back | upper |
| `upper-chest` | Upper Chest | front | upper |
| `middle-chest` | Middle Chest | front | upper |
| `lower-chest` | Lower Chest | front | upper |
| `serratus-anterior` | Serratus Anterior | front | upper |
| `latissimus-dorsi` | Latissimus Dorsi | front, back | upper |
| `rhomboids` | Rhomboids | back | upper |
| `lower-back` | Lower Back | back | upper |
| `anterior-deltoid` | Anterior Deltoid | front | upper |
| `lateral-deltoid` | Lateral Deltoid | front, back | upper |
| `posterior-deltoid` | Posterior Deltoid | back | upper |
| `rotator-cuff` | Rotator Cuff | back | upper |
| `biceps` | Biceps | front | upper |
| `brachialis` | Brachialis | front | upper |
| `brachioradialis` | Brachioradialis | front, back | upper |
| `triceps` | Triceps | back | upper |
| `forearms` | Forearms | front, back | upper |
| `rectus-abdominis` | Rectus Abdominis | front | upper |
| `obliques` | Obliques | front, back | upper |
| `hip-flexors` | Hip Flexors | front | upper, lower |
| `gluteus-maximus` | Gluteus Maximus | back | upper, lower |
| `gluteus-medius` | Gluteus Medius | back | upper, lower |
| `quadriceps` | Quadriceps | front | lower |
| `hamstrings` | Hamstrings | back | lower |
| `adductors` | Adductors | front, back | upper, lower |
| `abductors` | Abductors | front | upper, lower |
| `calves` | Calves | front, back | lower |
| `tibialis-anterior` | Tibialis Anterior | front | lower |

"Chest" is three regions (`upper-chest`, `middle-chest`, `lower-chest`) and "shoulders" three deltoids,
so you can show which part of the muscle an exercise hits. Color all three for the whole muscle.

## Without React

The main entry has the drawing as plain data, for other frameworks or for drawing it yourself:

```ts
import { BODY_PARTS, BODY_OUTLINE, BODY_VIEWBOX, MUSCLE_LABELS, describePart } from "muscle-body-map";

BODY_PARTS.front; // [{ slug: "biceps", path: { left: ["M…Z"], right: ["M…Z"] } }, …] SVG path strings
```

Also exported: `MUSCLE_SLUGS`, `DEFAULT_COLORS`, `THEMES`, `BODY_VIEWS`, `levelFromValue`,
`tooltipDetail`, `partAnchor`, `partInView` and all the types.

## Accessibility

On the web every muscle is a button you can reach with Tab. Its tooltip opens on focus, and Enter
or Space presses it. The default scale changes in lightness as well as hue, so its steps can be told
apart without color vision (this is tested). If you use your own scale, do the same, and add a legend
or a text list next to the map.

## Contributing

```bash
pnpm install
pnpm demo        # live examples at http://localhost:5173, served from the source
pnpm test        # unit tests
pnpm typecheck
pnpm build       # writes dist/
```

The muscle shapes live in `src/shapes.ts`. Each one is drawn once as a list of points on one side
of the body, mirrored to the other side, and smoothed into a curve.

## License

[MIT](./LICENSE)
