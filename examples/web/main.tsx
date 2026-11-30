import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { DEFAULT_COLORS, MUSCLE_LABELS, type BodyPartData, type BodyView, type MuscleSlug } from "muscle-body-map";
import { Body } from "muscle-body-map/react";

const EXERCISES: Record<string, BodyPartData[]> = {
  "Bench press": [
    { slug: "middle-chest", value: 95 },
    { slug: "upper-chest", value: 70 },
    { slug: "lower-chest", value: 65 },
    { slug: "anterior-deltoid", value: 55 },
    { slug: "triceps", value: 60 },
  ],
  Squat: [
    { slug: "quadriceps", value: 95 },
    { slug: "gluteus-maximus", value: 85 },
    { slug: "adductors", value: 55 },
    { slug: "hamstrings", value: 35 },
    { slug: "lower-back", value: 30 },
    { slug: "calves", value: 15 },
  ],
  "Pull-up": [
    { slug: "latissimus-dorsi", value: 95 },
    { slug: "biceps", value: 65 },
    { slug: "rhomboids", value: 50 },
    { slug: "trapezius", value: 40 },
    { slug: "posterior-deltoid", value: 35 },
    { slug: "forearms", value: 30 },
  ],
  Deadlift: [
    { slug: "hamstrings", value: 85 },
    { slug: "gluteus-maximus", value: 90 },
    { slug: "lower-back", value: 80 },
    { slug: "trapezius", value: 55 },
    { slug: "quadriceps", value: 50 },
    { slug: "forearms", value: 45 },
    { slug: "latissimus-dorsi", value: 30 },
  ],
};

function Choice<T extends string>({ options, value, onChange }: { options: readonly T[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="buttons">
      {options.map((option) => (
        <button key={option} type="button" aria-pressed={option === value} onClick={() => onChange(option)}>
          {option}
        </button>
      ))}
    </div>
  );
}

function Legend({ colors }: { colors: readonly string[] }) {
  return (
    <div className="legend">
      <span>Light</span>
      <span className="bar" aria-hidden>
        {colors.map((c) => (
          <i key={c} style={{ background: c }} />
        ))}
      </span>
      <span>Heavy</span>
    </div>
  );
}

function ExerciseExample() {
  const names = Object.keys(EXERCISES);
  const [exercise, setExercise] = useState(names[0]!);
  const data = EXERCISES[exercise]!;
  return (
    <section>
      <h2>An exercise</h2>
      <p>Give each muscle a value from 0 to 100. Hover a muscle (or tap it on a phone) to see its name, how hard it works and its color.</p>
      <Choice options={names} value={exercise} onChange={setExercise} />
      <div className="stage">
        <Body data={data} side="front" />
        <Body data={data} side="back" />
      </div>
      <Legend colors={DEFAULT_COLORS} />
      <pre>{`const data = [
  { slug: "middle-chest", value: 95 },
  { slug: "triceps", value: 60 },
];

<Body data={data} side="front" />
<Body data={data} side="back" />`}</pre>
    </section>
  );
}

function ViewExample() {
  const [view, setView] = useState<BodyView>("upper");
  const data = EXERCISES[view === "lower" ? "Squat" : "Bench press"]!;
  return (
    <section>
      <h2>Upper body, lower body or the whole body</h2>
      <p>
        <code>view</code> crops the drawing, so it takes less space when an exercise only uses one part.
      </p>
      <Choice options={["upper", "lower", "full"] as const} value={view} onChange={setView} />
      <div className="stage">
        <Body data={data} view={view} side="front" />
        <Body data={data} view={view} side="back" />
      </div>
      <pre>{`<Body data={data} view="upper" />`}</pre>
    </section>
  );
}

const BLUES = ["#bae6fd", "#38bdf8", "#0284c7", "#075985"];

function ColorsExample() {
  return (
    <section className="light">
      <h2>Your own colors, on a light page</h2>
      <p>
        <code>colors</code> is the scale from light to heavy, with as many steps as you like. <code>theme=&quot;light&quot;</code> switches
        the neutral colors; <code>fill</code>, <code>outline</code>, <code>stroke</code> and <code>activeStroke</code> override any of them.
      </p>
      <div className="stage">
        <Body data={EXERCISES["Pull-up"]!} side="back" theme="light" colors={BLUES} />
        <Body data={[{ slug: "biceps", color: "#e11d48" }, { slug: "forearms", intensity: 2 }]} theme="light" colors={BLUES} />
      </div>
      <pre>{`<Body data={data} theme="light" colors={["#bae6fd", "#38bdf8", "#0284c7", "#075985"]} />

// A fixed color for one muscle, or a step of the scale:
<Body data={[{ slug: "biceps", color: "#e11d48" }, { slug: "forearms", intensity: 2 }]} />`}</pre>
    </section>
  );
}

function SelectExample() {
  const [selected, setSelected] = useState<MuscleSlug[]>(["biceps"]);
  const toggle = (slug: MuscleSlug) => setSelected((list) => (list.includes(slug) ? list.filter((s) => s !== slug) : [...list, slug]));
  const data = selected.map((slug) => ({ slug, color: "#adf129" }));
  return (
    <section>
      <h2>Pick muscles, no tooltip</h2>
      <p>
        <code>onBodyPartPress</code> tells you which muscle was clicked. Here it builds a selection, and <code>tooltip=&#123;false&#125;</code> turns the
        tooltip off.
      </p>
      <div className="stage">
        <Body data={data} side="front" tooltip={false} onBodyPartPress={toggle} />
        <Body data={data} side="back" tooltip={false} onBodyPartPress={toggle} />
      </div>
      <p className="selected" aria-live="polite">
        {selected.length ? selected.map((s) => MUSCLE_LABELS[s]).join(", ") : "Nothing selected"}
      </p>
      <pre>{`<Body data={data} tooltip={false} onBodyPartPress={(slug) => toggle(slug)} />`}</pre>
    </section>
  );
}

function TooltipExample() {
  return (
    <section>
      <h2>Your own tooltip</h2>
      <p>
        Pass a function to <code>tooltip</code> to draw it yourself. It gets the name, the value, the level and the color.
      </p>
      <div className="stage">
        <Body
          data={EXERCISES.Squat!}
          view="lower"
          tooltip={(info) => <div className="custom-tip">{info.worked ? `${info.label}: ${info.value}% effort` : `${info.label} rests`}</div>}
        />
      </div>
      <pre>{`<Body
  data={data}
  tooltip={(info) => <div className="tip">{info.label}: {info.value}% effort</div>}
/>`}</pre>
    </section>
  );
}

function App() {
  return (
    <main>
      <div className="intro">
        <h1>muscle-body-map</h1>
        <p>
          An interactive map of the body&apos;s muscles for React and React Native. Color muscles by how hard they work; hover or tap to see the name and the
          effort. <a href="https://github.com/hawkbt/muscle-body-map">GitHub</a> ·{" "}
          <a href="https://www.npmjs.com/package/muscle-body-map">npm</a>
        </p>
        <code className="install">npm install muscle-body-map</code>
      </div>
      <ExerciseExample />
      <ViewExample />
      <ColorsExample />
      <SelectExample />
      <TooltipExample />
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
