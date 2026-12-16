import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const departureCss = readFileSync(new URL("../src/adventure/departure.css", import.meta.url), "utf8");
const durationCss = readFileSync(new URL("../src/adventure/duration.css", import.meta.url), "utf8");

function rule(css, selector) {
  const start = css.indexOf(`${selector} {`);
  assert.notEqual(start, -1, `missing rule: ${selector}`);
  return css.slice(start, css.indexOf("}", start));
}

test("the Quiz AI checkbox stays beside its label instead of the stacked form label layout", () => {
  assert.match(rule(departureCss, ".form .quiz-prefetch-options label"), /flex-direction:\s*row/u);
});

test("study-space blocks are rule-split sections inside the boarding frame only", () => {
  const flattened = departureCss.slice(departureCss.indexOf("Inside the boarding frame"));
  assert.match(flattened, /\.departure-materials \.study-exercises,\s*\.departure-settings \.duration-breaks,/u);
  assert.match(flattened, /border-top:\s*1px solid var\(--line\)/u);
  // DurationPicker is shared with onboarding and the home form, which keep their framed breaks box.
  assert.match(rule(durationCss, ".duration-breaks"), /border:\s*1px solid var\(--line\)/u);
});
