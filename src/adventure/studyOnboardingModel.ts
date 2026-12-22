export const STUDY_ONBOARDING_VERSION = 2 as const;

export type StudySurvey = {
  goal: string;
  topicId: string;
  topicLabel: string;
  preferredMinutes: number | null;
  level: string;
  confidence: number | null;
};

export type StudyOnboardingPhase = "guide" | "skipped" | "complete";
export type StudySourceChoice = "notes" | "files" | "none";
/** Welcome, goal, duration, material, then the ticket summary. */
export type StudyOnboardingStep = 0 | 1 | 2 | 3 | 4;

export type StudyOnboardingProgress = {
  version: typeof STUDY_ONBOARDING_VERSION;
  phase: StudyOnboardingPhase;
  step: StudyOnboardingStep;
  survey: StudySurvey;
  sourceChoice: StudySourceChoice | null;
};

export type StudyOnboardingAction =
  | { type: "guide/change"; changes: Partial<StudySurvey> }
  | { type: "guide/source"; choice: StudySourceChoice }
  | { type: "guide/next" }
  | { type: "guide/previous" }
  | { type: "guide/skip" }
  | { type: "guide/reopen"; draft: StudySurvey };

export const DEFAULT_STUDY_SURVEY: StudySurvey = {
  goal: "",
  topicId: "biology",
  topicLabel: "Sinh học",
  preferredMinutes: 25,
  level: "",
  confidence: null,
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function validSurvey(value: unknown): value is StudySurvey {
  return isRecord(value) &&
    typeof value.goal === "string" && value.goal.length <= 500 &&
    typeof value.topicId === "string" && value.topicId.trim().length >= 1 && value.topicId.length <= 100 &&
    typeof value.topicLabel === "string" && value.topicLabel.trim().length >= 1 && value.topicLabel.length <= 100 &&
    (value.preferredMinutes === null || (typeof value.preferredMinutes === "number" && Number.isFinite(value.preferredMinutes))) &&
    typeof value.level === "string" && value.level.length <= 100 &&
    (value.confidence === null || (Number.isSafeInteger(value.confidence) && Number(value.confidence) >= 1 && Number(value.confidence) <= 4));
}

function validSourceChoice(value: unknown): value is StudySourceChoice {
  return value === "notes" || value === "files" || value === "none";
}

export function createStudyOnboardingProgress(survey: Partial<StudySurvey> = {}): StudyOnboardingProgress {
  return {
    version: STUDY_ONBOARDING_VERSION,
    phase: "guide",
    step: 0,
    survey: { ...DEFAULT_STUDY_SURVEY, ...survey },
    sourceChoice: null,
  };
}

export function isValidStudyOnboardingProgress(value: unknown): value is StudyOnboardingProgress {
  return isRecord(value) && value.version === STUDY_ONBOARDING_VERSION &&
    (value.phase === "guide" || value.phase === "skipped" || value.phase === "complete") &&
    Number.isSafeInteger(value.step) && Number(value.step) >= 0 && Number(value.step) <= 4 &&
    validSurvey(value.survey) &&
    (value.sourceChoice === null || validSourceChoice(value.sourceChoice));
}

type StudyOnboardingAnswers = Pick<StudyOnboardingProgress, "survey" | "sourceChoice">;

/** The earliest question that still needs an answer; 4 once the ticket can be shown. */
function firstUnansweredStep({ survey, sourceChoice }: StudyOnboardingAnswers): StudyOnboardingStep {
  if (survey.goal.trim().length < 3) return 1;
  if (!Number.isSafeInteger(survey.preferredMinutes) ||
      Number(survey.preferredMinutes) < 1 || Number(survey.preferredMinutes) > 240) return 2;
  return sourceChoice === null ? 3 : 4;
}

export function canContinueStudyOnboarding(progress: StudyOnboardingProgress): boolean {
  const unanswered = firstUnansweredStep(progress);
  return unanswered === 4 || progress.step < unanswered;
}

const nearestStep = (step: number, answers: StudyOnboardingAnswers) =>
  Math.min(step, firstUnansweredStep(answers)) as StudyOnboardingStep;

/**
 * Version 1 had a two-step survey and a four-step tutorial. Carry it over so nobody who finished or
 * skipped that guide is asked again, and an unfinished one keeps its answers.
 */
export function restoreStudyOnboardingProgress(value: unknown): StudyOnboardingProgress | null {
  if (isValidStudyOnboardingProgress(value)) return value;
  if (!isRecord(value) || value.version !== 1 || !validSurvey(value.survey) || !isRecord(value.tutorial)) return null;
  const { survey } = value;
  const sourceChoice = validSourceChoice(value.tutorial.sourceChoice) ? value.tutorial.sourceChoice : null;
  const restored = { version: STUDY_ONBOARDING_VERSION, survey, sourceChoice };
  if (value.phase === "complete") return { ...restored, phase: "complete", step: 0 };
  const left = value.phase === "paused" || value.phase === "skipped" ? value.pausedFrom : value.phase;
  if (left !== "survey" && left !== "tutorial") return null;
  const step = left === "tutorial" ? 4 : value.surveyStep === 1 ? 2 : 0;
  return {
    ...restored,
    phase: value.phase === "skipped" ? "skipped" : "guide",
    step: nearestStep(step, { survey, sourceChoice }),
  };
}

export function reduceStudyOnboardingProgress(
  state: StudyOnboardingProgress,
  action: StudyOnboardingAction,
): StudyOnboardingProgress {
  if (action.type === "guide/reopen") {
    if (state.phase === "guide") return state;
    const { goal, topicId, topicLabel, preferredMinutes, level, confidence } = action.draft;
    const answers = {
      survey: { goal, topicId, topicLabel, preferredMinutes, level, confidence },
      sourceChoice: state.sourceChoice,
    };
    return { ...state, ...answers, phase: "guide", step: state.phase === "complete" ? 0 : nearestStep(state.step, answers) };
  }
  if (state.phase !== "guide") return state;
  switch (action.type) {
    case "guide/change":
      return { ...state, survey: { ...state.survey, ...action.changes } };
    case "guide/source":
      return state.step === 3 ? { ...state, sourceChoice: action.choice } : state;
    case "guide/next":
      if (!canContinueStudyOnboarding(state)) return state;
      return state.step === 4
        ? { ...state, phase: "complete" }
        : { ...state, step: (state.step + 1) as StudyOnboardingStep };
    case "guide/previous":
      return state.step > 0 ? { ...state, step: (state.step - 1) as StudyOnboardingStep } : state;
    case "guide/skip":
      return { ...state, phase: "skipped" };
  }
}

export function canShowStudyOnboarding(
  loaded: boolean,
  activeSession: unknown,
  progress: unknown,
): boolean {
  if (!loaded || activeSession) return false;
  return !canOpenStudyWorkspace(progress);
}

/** A skipped guide stays resumable, but no longer blocks the personal workspace. */
export function canOpenStudyWorkspace(progress: unknown): boolean {
  return isValidStudyOnboardingProgress(progress) &&
    (progress.phase === "skipped" || progress.phase === "complete");
}
