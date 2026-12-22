import assert from "node:assert/strict";
import test from "node:test";
import {
  canContinueStudyOnboarding,
  canOpenStudyWorkspace,
  canShowStudyOnboarding,
  createStudyOnboardingProgress,
  isValidStudyOnboardingProgress,
  reduceStudyOnboardingProgress,
  restoreStudyOnboardingProgress,
} from "../src/adventure/studyOnboardingModel.ts";

const survey = {
  goal: "Ôn phản ứng hóa học",
  topicId: "chemistry",
  topicLabel: "Hóa học",
  preferredMinutes: 45,
  level: "Lớp 9",
  confidence: 2,
};
const next = (progress) => reduceStudyOnboardingProgress(progress, { type: "guide/next" });
const at = (step, changes = {}) => ({ ...createStudyOnboardingProgress(survey), step, ...changes });

test("a first visit opens on the welcome screen with editable defaults", () => {
  const progress = createStudyOnboardingProgress();

  assert.equal(progress.version, 2);
  assert.equal(progress.phase, "guide");
  assert.equal(progress.step, 0);
  assert.equal(progress.sourceChoice, null);
  assert.deepEqual(progress.survey, {
    goal: "",
    topicId: "biology",
    topicLabel: "Sinh học",
    preferredMinutes: 25,
    level: "",
    confidence: null,
  });
  assert.equal(next(progress).step, 1);
});

test("the guide asks for goal, duration and material once each, then ends on the ticket", () => {
  let progress = next(createStudyOnboardingProgress());
  assert.equal(next(progress), progress, "a goal is required");
  progress = reduceStudyOnboardingProgress(progress, { type: "guide/change", changes: { goal: survey.goal } });
  progress = next(progress);
  assert.equal(progress.step, 2);
  progress = next(progress);
  assert.equal(progress.step, 3);
  assert.equal(next(progress), progress, "a material answer is required");
  progress = reduceStudyOnboardingProgress(progress, { type: "guide/source", choice: "none" });
  assert.equal(progress.step, 3, "choosing does not advance by itself");
  progress = next(progress);
  assert.equal(progress.step, 4);
  progress = next(progress);
  assert.equal(progress.phase, "complete");
  assert.equal(progress.survey.goal, survey.goal);
  assert.equal(progress.survey.level, "");
});

test("an invalid duration blocks the step without losing the other answers", () => {
  for (const preferredMinutes of [null, 0, 2.5, 241]) {
    const progress = reduceStudyOnboardingProgress(at(2), { type: "guide/change", changes: { preferredMinutes } });
    assert.equal(canContinueStudyOnboarding(progress), false, String(preferredMinutes));
    assert.equal(next(progress), progress);
    assert.equal(progress.survey.goal, survey.goal);
    assert.equal(isValidStudyOnboardingProgress(progress), true, "an unfinished edit can still be saved");
  }
  assert.equal(next(at(2, { survey: { ...survey, preferredMinutes: 240 } })).step, 3);
});

test("the material answer only applies on its own step, and Back keeps every answer", () => {
  const goalStep = at(1);
  assert.equal(reduceStudyOnboardingProgress(goalStep, { type: "guide/source", choice: "files" }), goalStep);

  const back = reduceStudyOnboardingProgress(at(4, { sourceChoice: "files" }), { type: "guide/previous" });
  assert.equal(back.step, 3);
  assert.equal(back.sourceChoice, "files");
  assert.deepEqual(back.survey, survey);
  const welcome = at(0);
  assert.equal(reduceStudyOnboardingProgress(welcome, { type: "guide/previous" }), welcome);
});

test("every step can be skipped and resumes where it was left", () => {
  for (const step of [0, 1, 2, 3, 4]) {
    const progress = at(step, { sourceChoice: step === 4 ? "notes" : null });
    const skipped = reduceStudyOnboardingProgress(progress, { type: "guide/skip" });
    assert.equal(skipped.phase, "skipped", `step ${step}`);
    assert.equal(canOpenStudyWorkspace(skipped), true);
    assert.deepEqual(reduceStudyOnboardingProgress(skipped, { type: "guide/reopen", draft: survey }), progress);
  }
});

test("reopening takes the current draft, and returns to the first answer that is now missing", () => {
  const draft = { ...survey, goal: "Mục tiêu mới", preferredMinutes: 90, selectedPlanId: "plan-1" };
  const finished = at(4, { phase: "complete", sourceChoice: "notes" });
  const reopened = reduceStudyOnboardingProgress(finished, { type: "guide/reopen", draft });
  assert.equal(reopened.phase, "guide");
  assert.equal(reopened.step, 0);
  assert.equal(reopened.survey.goal, "Mục tiêu mới");
  assert.equal(reopened.survey.preferredMinutes, 90);
  assert.equal("selectedPlanId" in reopened.survey, false);

  const skipped = at(4, { phase: "skipped", sourceChoice: "notes" });
  assert.equal(reduceStudyOnboardingProgress(skipped, { type: "guide/reopen", draft: { ...draft, goal: "" } }).step, 1);
  assert.equal(reduceStudyOnboardingProgress(skipped, { type: "guide/reopen", draft: { ...draft, preferredMinutes: null } }).step, 2);
});

test("version 1 progress never sends finished or skipped learners back to the guide", () => {
  const legacy = (changes) => ({
    version: 1, phase: "survey", surveyStep: 0, tutorialStep: 0, survey, tutorial: { sourceChoice: null }, ...changes,
  });
  const cases = [
    [legacy({ phase: "complete", tutorialStep: 3, tutorial: { sourceChoice: "files" } }), "complete", 0],
    [legacy({ phase: "skipped", pausedFrom: "survey" }), "skipped", 0],
    [legacy({ phase: "skipped", pausedFrom: "tutorial", tutorialStep: 2, tutorial: { sourceChoice: "files" } }), "skipped", 4],
    [legacy({ phase: "survey", surveyStep: 1 }), "guide", 2],
    [legacy({ phase: "paused", pausedFrom: "survey", surveyStep: 1 }), "guide", 2],
    [legacy({ phase: "tutorial" }), "guide", 3],
    [legacy({ phase: "tutorial", survey: { ...survey, goal: "" } }), "guide", 1],
  ];
  for (const [saved, phase, step] of cases) {
    const restored = restoreStudyOnboardingProgress(saved);
    const label = `${saved.phase} ${saved.pausedFrom ?? ""}`;
    assert.equal(restored.phase, phase, label);
    assert.equal(restored.step, step, label);
    assert.deepEqual(restored.survey, saved.survey, label);
    assert.equal(restored.sourceChoice, saved.tutorial.sourceChoice, label);
    assert.equal(isValidStudyOnboardingProgress(restored), true, label);
  }
});

test("saved progress rejects unknown versions and coerced types", () => {
  const progress = createStudyOnboardingProgress();
  assert.equal(restoreStudyOnboardingProgress(progress), progress);
  for (const changes of [{ phase: 1 }, { phase: "tutorial" }, { step: "0" }, { step: 5 }, { version: 3 }, { sourceChoice: "url" }, { survey: null }])
    assert.equal(restoreStudyOnboardingProgress({ ...progress, ...changes }), null, JSON.stringify(changes));
  assert.equal(restoreStudyOnboardingProgress(null), null);
  assert.equal(restoreStudyOnboardingProgress({ version: 1, phase: "skipped", survey, tutorial: {} }), null);
});

test("the guide shows only before the workspace opens and never over an active session", () => {
  const guide = createStudyOnboardingProgress();
  assert.equal(canShowStudyOnboarding(false, null, guide), false);
  assert.equal(canShowStudyOnboarding(true, { id: "active-session" }, guide), false);
  assert.equal(canShowStudyOnboarding(true, null, guide), true);
  assert.equal(canOpenStudyWorkspace(guide), false);
  for (const phase of ["skipped", "complete"]) {
    assert.equal(canShowStudyOnboarding(true, null, { ...guide, phase }), false, phase);
    assert.equal(canOpenStudyWorkspace({ ...guide, phase }), true, phase);
  }
});
