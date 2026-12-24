import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const app = readFileSync(new URL("../src/adventure/AdventureApp.tsx", import.meta.url), "utf8").replace(/\r\n?/gu, "\n");
const station = app.slice(app.indexOf('<div className="boarding-preparation">'), app.indexOf("</StudyPlanWorkspace>"));

test("the hub leads with the next-trip ticket and its start button, extras follow behind one disclosure", () => {
  const ticket = station.indexOf('<section className="panel form departure-settings"');
  const start = station.indexOf("Bắt đầu buổi học ·");
  const customize = station.indexOf('<details className="trip-customize"');
  assert.ok(ticket !== -1 && start > ticket && customize > start, "ticket and start button come before the disclosure");
  const extras = station.slice(customize);
  for (const block of ['className="panel form departure-materials"', "<StudyExercisePreparationEditor", "<QuizReviewPreference", 'className="info-box trip-rules"']) {
    assert.ok(extras.includes(block), `${block} sits inside the disclosure`);
  }
  // The duration picker, with its breaks, is asked once: in the ticket.
  assert.equal((station.match(/<StudyWorkspaceSettings/gu) ?? []).length, 1);
  assert.ok(station.indexOf("<StudyWorkspaceSettings") < customize);
});

test("anything that blocks the start, or a focus hand-off into the extras, opens the disclosure", () => {
  assert.match(app, /tripCustomizeNeedsAttention = studyGuideNeedsConfirmation \|\| Boolean\(materialProgress\) \|\|\s*!canStartSessionWithQuizReview\(quizCount, skipQuizReview\)/u);
  assert.match(app, /if \(node && tripCustomizeAttention\.current\) node\.open = true;/u);
  assert.match(app, /"Số câu hỏi chưa hợp lệ"/u);
  for (const helper of ["function focusRevisionSource", "function focusRevisionNote", "const pendingSourceFocus"]) {
    const body = app.slice(app.indexOf(helper), app.indexOf(".focus(", app.indexOf(helper)));
    assert.match(body, /revealTripCustomize\(/u, `${helper} opens the disclosure before focusing`);
  }
});

test("the ticket stub carries the departure station, the total and the start button together", () => {
  const stub = station.slice(station.indexOf('className="departure-ticket__stub ticket-stub-surface"'), station.indexOf('<details className="trip-customize"'));
  for (const piece of ["departure-ticket__from", "<DurationTotal", "ref={boardingStartRef}", 'id="study-plan-start-block-reason"']) {
    assert.ok(stub.includes(piece), `${piece} sits on the stub`);
  }
  const settings = readFileSync(new URL("../src/adventure/StudyWorkspaceSettings.tsx", import.meta.url), "utf8");
  assert.match(settings, /showTotal=\{false\}/u, "the picker does not show the same total a second time");
});
