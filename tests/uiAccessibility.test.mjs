import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(`../src/adventure/${path}`, import.meta.url), "utf8");
const theme = read("theme.css");

function tokens(block) {
  return Object.fromEntries([...block.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-f]{6})\b/giu)].map((match) => [match[1], match[2]]));
}
function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

test("text field edges reach 3:1 against every field and page surface in both themes", () => {
  const light = tokens(theme.slice(theme.indexOf(":root {"), theme.indexOf(":root[data-theme=\"light\"]")));
  const dark = { ...light, ...tokens(theme.slice(theme.indexOf(":root[data-theme=\"dark\"]"))) };
  for (const [name, palette] of [["light", light], ["dark", dark]]) {
    for (const surface of ["surface", "surface-raised", "bg"]) {
      const ratio = contrast(palette["line-field"], palette[surface]);
      assert.ok(ratio >= 3, `${name} --line-field on --${surface} is ${ratio.toFixed(2)}:1`);
    }
  }
  assert.match(read("adventure.css"), /\.adventure select \{\n {2}width: 100%;\n {2}border: 1px solid var\(--line-field\);/u);
});

test("the library's add buttons hand focus to the chosen source once the station has rendered", () => {
  const app = read("AdventureApp.tsx").replace(/\r\n?/gu, "\n");
  const open = app.slice(app.indexOf("function openWorkspaceSourceMode"), app.indexOf("function persistQuickTripStudyDraft"));
  assert.ok(open.indexOf("pendingSourceFocus.current = mode") < open.indexOf("go(\"station\")"));
  const start = app.indexOf("const pendingSourceFocus");
  const effect = app.slice(start, app.indexOf("}, [view]);", start));
  assert.match(effect, /view !== "station"/u);
  assert.match(effect, /\.study-notes-input__field textarea/u);
  assert.match(effect, /target\.focus\(/u);
});

test("page headings step from h1 to h2 on the library, journal and history", () => {
  assert.doesNotMatch(read("RevisionMaterialsLibrary.tsx"), /<h3/u);
  assert.match(read("StudyJournal.tsx"), /<h2>Chưa có phiên học nào<\/h2>/u);
  assert.match(read("ExperimentResults.tsx"), /<h2>\{topicLabel\(run\.topic\)\}<\/h2>/u);
});

test("the journal's single column can shrink to a phone width", () => {
  const css = read("studyJournal.css");
  const block = css.slice(css.indexOf(".study-journal {"), css.indexOf("}", css.indexOf(".study-journal {")));
  assert.match(block, /grid-template-columns: minmax\(0, 1fr\);/u);
});

test("selects drop native rendering, which Safari draws at half height, and keep room for their own arrow", () => {
  const css = read("adventure.css");
  const start = css.indexOf(".adventure select:not([multiple]) {");
  assert.notEqual(start, -1);
  const rule = css.slice(start, css.indexOf("\n}", start));
  assert.match(rule, /appearance:\s*none/u);
  assert.match(rule, /padding-right:\s*40px/u);
  assert.match(rule, /background-image:\s*url\("data:image\/svg\+xml,/u);
});
