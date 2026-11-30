import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Body } from "./react.js";

test("renders the colors and hides cropped muscles", () => {
  const html = renderToStaticMarkup(<Body data={[{ slug: "biceps", value: 100 }]} colors={["#111111", "#abcdef"]} />);
  assert.match(html, /fill="#abcdef"/);
  assert.match(html, /aria-label="Biceps"/);
  assert.match(html, /viewBox="0 0 200 420"/);
  const upper = renderToStaticMarkup(<Body data={[]} view="upper" scale={0.5} />);
  assert.match(upper, /viewBox="0 0 200 250"/);
  assert.match(upper, /height="125"/);
  assert.doesNotMatch(upper, /aria-label="Calves"/);
  assert.doesNotMatch(upper, /role="tooltip"/);
});
