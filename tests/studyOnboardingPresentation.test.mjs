import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test, { after, before } from "node:test";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { createStudyOnboardingProgress } from "../src/adventure/studyOnboardingModel.ts";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
let vite;
let StudyOnboarding;

before(async () => {
  vite = await createServer({
    configFile: resolve(projectRoot, "vite.config.ts"),
    configLoader: "runner",
    cacheDir: resolve(projectRoot, "node_modules/.vite-study-onboarding-presentation-tests"),
    appType: "custom",
    logLevel: "silent",
    server: { middlewareMode: true },
  });
  ({ StudyOnboarding } = await vite.ssrLoadModule("/src/adventure/StudyOnboarding.tsx"));
});

after(async () => {
  await vite?.close();
});

const answers = { goal: "Ôn phản ứng hóa học", topicId: "chemistry", topicLabel: "Hóa học", preferredMinutes: 45 };
const at = (step, changes = {}) => ({ ...createStudyOnboardingProgress(answers), step, ...changes });
const markup = (progress, props = {}) => renderToStaticMarkup(React.createElement(StudyOnboarding, {
  progress,
  topics: [{ id: "biology", name: "Sinh học" }, { id: "chemistry", name: "Hóa học" }],
  reviewCount: 3,
  onProgressChange: () => true,
  ...props,
}));
const primary = (html) => html.match(/<button class="primary"[^>]*>/u)[0];

test("the welcome screen explains the app before asking anything", () => {
  const html = markup(at(0));
  assert.match(html, /<h1[^>]*>Chào bạn đến với Viễn Du<\/h1>/u);
  assert.match(html, /Bạn học, tàu chạy/u);
  assert.match(html, /tính là xao nhãng/u);
  assert.doesNotMatch(html, /<input|<textarea|<select|<ol/u);
  assert.doesNotMatch(html, />Quay lại<\/button>/u);
});

test("each question has one heading, its number, and the same way forward, back and out", () => {
  const titles = ["Hôm nay bạn muốn học gì?", "Bạn muốn học bao lâu?", "Bạn có sẵn tài liệu không?"];
  for (const [index, title] of titles.entries()) {
    const html = markup(at(index + 1, { sourceChoice: "none" }));
    assert.equal(html.match(/<h1/gu).length, 1);
    assert.ok(html.includes(`tabindex="-1">${title}</h1>`), title);
    assert.ok(html.includes(`Câu ${index + 1}/3`), title);
    assert.ok(html.includes(`<li aria-current="step"><span aria-hidden="true">${index + 1}</span>`), title);
    assert.match(html, />Quay lại<\/button>/u);
    assert.match(html, />Tiếp tục<\/button>/u);
    assert.match(html, />Bỏ qua hướng dẫn<\/button>/u);
    assert.doesNotMatch(primary(html), /disabled/u);
  }
});

test("every guide screen opens with the parked train on the night surface", () => {
  const scene = React.createElement("button", { type: "button" }, "Parked train");
  for (const step of [0, 1, 2, 3, 4]) {
    const header = markup(at(step, { sourceChoice: "none" }), { scene }).match(/<header class="journey-hero journey-surface">.*?<\/header>/su)?.[0];
    assert.ok(header, `step ${step} has the night header`);
    // The scene is a picture: its buttons must stay out of the tab order.
    assert.match(header, /<div class="journey-hero__scene" inert=""><button type="button">Parked train<\/button><\/div>/u);
    assert.match(header, /<h1/u);
    assert.doesNotMatch(header, /<textarea|class="primary"/u);
    assert.equal(header.includes("study-onboarding__progress"), step > 0);
  }
});

test("goal and duration are each asked on a single step", () => {
  const steps = [0, 1, 2, 3, 4].map((step) => markup(at(step, { sourceChoice: "none" })));
  assert.deepEqual(steps.map((html) => html.includes('id="onboarding-goal"')), [false, true, false, false, false]);
  assert.deepEqual(steps.map((html) => html.includes('id="onboarding-minutes"')), [false, false, true, false, false]);
  assert.match(steps[1], /<option value="chemistry" selected="">Hóa học/u);
  assert.match(steps[2], /aria-pressed="true"[^>]*>45 phút/u);
});

test("a missing answer disables Continue and says what is needed", () => {
  const cases = [
    [at(1, { survey: { ...at(1).survey, goal: "" } }), /Viết mục tiêu từ 3 ký tự trở lên/u],
    [at(2, { survey: { ...at(2).survey, preferredMinutes: null } }), /Nhập số phút nguyên từ 1 đến 240/u],
    [at(3), /Chọn một ý ở trên/u],
  ];
  for (const [progress, hint] of cases) {
    const html = markup(progress);
    assert.match(primary(html), /disabled=""/u);
    assert.match(html, hint);
    assert.match(html, />Bỏ qua hướng dẫn<\/button>/u);
  }
});

test("optional questions stay folded and state what leaves the device", () => {
  const html = markup(at(2));
  const details = html.slice(html.indexOf("<details"), html.indexOf("</details>"));
  assert.match(details, /^<details class="study-onboarding__more"><summary>/u);
  assert.match(details, /không bắt buộc/u);
  assert.match(details, /for="onboarding-level"/u);
  assert.match(details, /for="onboarding-confidence"/u);
  assert.match(details, /Lớp chỉ được gửi đi khi bạn nhờ AI lập kế hoạch/u);
});

test("the material step offers three explicit answers and never starts AI or a file picker", async () => {
  const html = markup(at(3, { sourceChoice: "files" }));
  assert.equal(html.match(/aria-pressed="false"/gu).length, 2);
  assert.match(html, /aria-pressed="true"><strong>Chọn tệp từ máy/u);
  assert.match(html, /Hướng dẫn này không gửi gì cho AI/u);
  assert.doesNotMatch(html, /type="file"/u);
  const component = await readFile(resolve(projectRoot, "src/adventure/StudyOnboarding.tsx"), "utf8");
  assert.doesNotMatch(component, /postGuestAi|generateStudyPlan|await request\(|document\.querySelector/u);
});

test("the ticket repeats the answers and leaves starting the clock to the learner", () => {
  const html = markup(at(4, { sourceChoice: "none" }));
  assert.match(html, /Ôn phản ứng hóa học/u);
  assert.match(html, /Hóa học/u);
  assert.match(html, /45 phút/u);
  assert.match(html, /Đồng hồ chỉ chạy khi bạn bấm/u);
  assert.match(html, /làm 3 câu hỏi ôn lại/u);
  assert.match(html, /Tới chỗ bắt đầu học/u);
  assert.doesNotMatch(markup(at(4, { sourceChoice: "none" }), { reviewCount: 0 }), /câu hỏi ôn lại/u);
});

test("locked drafts stay read-only while the learner can still leave the guide", () => {
  for (const [step, fields] of [[1, 2], [2, 7], [3, 3]]) {
    const html = markup(at(step, { sourceChoice: "none" }), { locked: true });
    assert.equal(html.match(/disabled=""/gu).length, fields, `step ${step}`);
  }
});

test("a finished or skipped guide renders nothing", () => {
  assert.equal(markup(at(0, { phase: "complete" })), "");
  assert.equal(markup(at(2, { phase: "skipped" })), "");
});
