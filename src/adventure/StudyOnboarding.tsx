import { useEffect, useRef, useState, type ReactNode } from "react";
import { QUICK_TIMES } from "./DurationPicker";
import { ArrowIcon, ClockIcon, ExpandIcon, ShowIcon, TrainIcon } from "./icons";
import {
  canContinueStudyOnboarding,
  reduceStudyOnboardingProgress,
  type StudyOnboardingAction,
  type StudyOnboardingProgress,
  type StudySourceChoice,
  type StudySurvey,
} from "./studyOnboardingModel.ts";
import "./journeyHero.css";
import "./studyOnboarding.css";

type Topic = { id: string; name: string };

const STATIONS = ["Mục tiêu", "Thời lượng", "Tài liệu", "Vé của bạn"] as const;

const SOURCE_CHOICES: { id: StudySourceChoice; label: string; detail: string }[] = [
  { id: "notes", label: "Tự ghi hoặc dán nội dung", detail: "Bài ghi trên lớp, đề cương, đoạn văn cần học." },
  { id: "files", label: "Chọn tệp từ máy", detail: "Word, PowerPoint, PDF hoặc ảnh chụp vở." },
  { id: "none", label: "Chưa có, cứ học trước", detail: "Bạn thêm tài liệu lúc khác cũng được." },
];

const HEADINGS = [
  { title: "Chào bạn đến với Viễn Du", intro: "Mỗi buổi học ở đây là một chuyến tàu." },
  { title: "Hôm nay bạn muốn học gì?", intro: "Chọn một việc nhỏ, vừa đủ cho một buổi. Mục tiêu sẽ được ghi trên vé." },
  { title: "Bạn muốn học bao lâu?", intro: "Tàu chạy đúng số phút này. Nếu chưa chắc, cứ bắt đầu với 25 phút." },
  { title: "Bạn có sẵn tài liệu không?", intro: "Có tài liệu thì câu hỏi ôn tập có thể dựa trên chính bài của bạn." },
  { title: "Vé của bạn đã sẵn sàng", intro: "Xem lại một lượt. Bạn vẫn đổi được mọi thứ ở màn hình tiếp theo." },
] as const;

function GuideLine({ step }: { step: number }) {
  return <ol className="study-onboarding__progress" aria-label="Các bước hướng dẫn">
    {STATIONS.map((station, index) => <li key={station} aria-current={index + 1 === step ? "step" : undefined}
      data-complete={index + 1 < step ? "true" : undefined}>
      <span aria-hidden="true">{index === STATIONS.length - 1 ? <TrainIcon /> : index + 1}</span>
      <span>{station}</span>
    </li>)}
  </ol>;
}

/** The station page's night header: the parked train, then the current step where the station sign hangs. */
function GuideHeader({ scene, children }: { scene?: ReactNode; children: ReactNode }) {
  return <header className="journey-hero journey-surface">
    {/* A picture here: the carriage and zoom buttons wait until the guide is done. */}
    {scene && <div className="journey-hero__scene" inert>{scene}</div>}
    <div className="study-onboarding__sign">{children}</div>
  </header>;
}

export function StudyOnboarding({ progress, topics, scene, locked = false, reviewCount, onProgressChange }: {
  progress: StudyOnboardingProgress;
  topics: readonly Topic[];
  scene?: ReactNode;
  /** Mirrors the workspace: its fields are read-only while the draft cannot be edited. */
  locked?: boolean;
  /** Review questions offered after the session; 0 when review is off. */
  reviewCount: number;
  onProgressChange: (progress: StudyOnboardingProgress) => boolean | void;
}) {
  const [feedback, setFeedback] = useState("");
  const heading = useRef<HTMLHeadingElement | null>(null);
  const { phase, step, survey, sourceChoice } = progress;
  const shownStep = useRef(step);
  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    heading.current?.scrollIntoView({ behavior: "auto", block: "center" });
    heading.current?.focus({ preventScroll: true });
  }, [step]);

  if (phase !== "guide") return null;

  const dispatch = (action: StudyOnboardingAction) => {
    const next = reduceStudyOnboardingProgress(progress, action);
    if (next === progress) return;
    setFeedback(onProgressChange(next) === false ? "Không lưu được trên thiết bị này. Hãy thử lại." : "");
  };
  const change = (changes: Partial<StudySurvey>) => dispatch({ type: "guide/change", changes });
  const changeMinutes = (minutes: number) => change({ preferredMinutes: Number.isFinite(minutes) ? minutes : null });
  const canContinue = canContinueStudyOnboarding(progress);
  const minutesInvalid = step === 2 && !canContinue;
  const hint = canContinue ? "" : [
    "",
    "Viết mục tiêu từ 3 ký tự trở lên để tiếp tục.",
    "Nhập số phút nguyên từ 1 đến 240 để tiếp tục.",
    "Chọn một ý ở trên để tiếp tục.",
    "Quay lại để điền nốt phần còn thiếu.",
  ][step];

  return <section className="study-onboarding" aria-labelledby="study-onboarding-title">
    <GuideHeader scene={scene}>
      {step > 0 && step < 4 && <p className="study-onboarding__eyebrow">Câu {step}/3</p>}
      <h1 ref={heading} id="study-onboarding-title" tabIndex={-1}>{HEADINGS[step].title}</h1>
      <p className="study-onboarding__intro">{HEADINGS[step].intro}</p>
      {step > 0 && <GuideLine step={step} />}
    </GuideHeader>

    {step === 0 && <ul className="study-onboarding__basics">
      <li><ClockIcon /><div><strong>Bạn chọn việc cần học và số phút</strong><span>Rồi bấm bắt đầu để tàu rời ga.</span></div></li>
      <li><TrainIcon /><div><strong>Bạn học, tàu chạy</strong><span>Số phút học được cộng dồn. Đủ một chặng thì tàu tới ga mới.</span></div></li>
      <li><ShowIcon /><div><strong>Ở lại màn hình trong lúc học</strong><span>Rời đi giữa giờ sẽ tính là xao nhãng. Giờ nghỉ đã đặt thì không.</span></div></li>
    </ul>}

    {step === 1 && <div className="study-onboarding__fields">
      <label htmlFor="onboarding-topic">Môn học
        <select id="onboarding-topic" value={survey.topicId} disabled={locked}
          onChange={(event) => change({
            topicId: event.target.value,
            topicLabel: topics.find((topic) => topic.id === event.target.value)?.name ?? event.target.value,
          })}>
          {!topics.some((topic) => topic.id === survey.topicId) && <option value={survey.topicId}>{survey.topicLabel}</option>}
          {topics.map((topic) => <option key={topic.id} value={topic.id}>{topic.name}</option>)}
        </select>
      </label>
      <label htmlFor="onboarding-goal">Mục tiêu hôm nay
        <textarea id="onboarding-goal" value={survey.goal} maxLength={500} rows={3} disabled={locked}
          aria-describedby="study-onboarding-hint"
          onChange={(event) => change({ goal: event.target.value })}
          placeholder="Ví dụ: Làm xong 5 bài tập về nhà" />
      </label>
    </div>}

    {step === 2 && <div className="study-onboarding__fields">
      <div className="study-onboarding__minutes">
        <div className="quick-times" role="group" aria-label="Thời gian gợi ý">
          {QUICK_TIMES.map((minutes) => <button key={minutes} type="button" disabled={locked}
            className={survey.preferredMinutes === minutes ? "selected" : ""}
            aria-pressed={survey.preferredMinutes === minutes}
            onClick={() => changeMinutes(minutes)}>{minutes} phút</button>)}
        </div>
        <label htmlFor="onboarding-minutes">Hoặc nhập số phút khác
          <input id="onboarding-minutes" type="number" inputMode="numeric" min={1} max={240} step={1} disabled={locked}
            value={survey.preferredMinutes ?? ""} aria-invalid={minutesInvalid} aria-describedby="study-onboarding-hint"
            onChange={(event) => changeMinutes(event.target.valueAsNumber)} />
        </label>
      </div>
      <details className="study-onboarding__more">
        <summary>Thêm thông tin (không bắt buộc) <ExpandIcon /></summary>
        <div className="study-onboarding__fields">
          <label htmlFor="onboarding-level">Bạn đang học lớp mấy?
            <input id="onboarding-level" value={survey.level} maxLength={100} disabled={locked}
              onChange={(event) => change({ level: event.target.value })}
              placeholder="Ví dụ: Lớp 9, tự học" />
          </label>
          <label htmlFor="onboarding-confidence">Bạn nắm phần này tới đâu rồi?
            <select id="onboarding-confidence" value={survey.confidence ?? ""} disabled={locked}
              onChange={(event) => change({ confidence: event.target.value ? Number(event.target.value) : null })}>
              <option value="">Không trả lời</option>
              <option value="1">Mới bắt đầu</option>
              <option value="2">Đang làm quen</option>
              <option value="3">Khá vững</option>
              <option value="4">Muốn thử nâng cao</option>
            </select>
          </label>
          <p className="study-onboarding__note">Lớp chỉ được gửi đi khi bạn nhờ AI lập kế hoạch. Mức nắm bài chỉ lưu trên thiết bị này.</p>
        </div>
      </details>
    </div>}

    {step === 3 && <>
      <div className="study-onboarding__choices" role="group" aria-label="Tài liệu cho buổi học">
        {SOURCE_CHOICES.map((choice) => <button key={choice.id} type="button" disabled={locked}
          aria-pressed={sourceChoice === choice.id}
          onClick={() => dispatch({ type: "guide/source", choice: choice.id })}>
          <strong>{choice.label}</strong><span>{choice.detail}</span>
        </button>)}
      </div>
      <p className="study-onboarding__note">Hướng dẫn này không gửi gì cho AI. Khi bạn dùng một tính năng AI, ứng dụng sẽ nói rõ nội dung nào được gửi.</p>
    </>}

    {step === 4 && <>
      <dl className="study-onboarding__ticket">
        <div><dt>Mục tiêu</dt><dd>{survey.goal}</dd></div>
        <div><dt>Môn học</dt><dd>{survey.topicLabel}</dd></div>
        <div><dt>Thời lượng</dt><dd>{survey.preferredMinutes} phút</dd></div>
        <div><dt>Tài liệu</dt><dd>{sourceChoice === "none" ? "Chưa có" : "Thêm ở bước sau, trong mục “Tùy chỉnh chuyến đi”"}</dd></div>
      </dl>
      <p className="study-onboarding__note">
        Đồng hồ chỉ chạy khi bạn bấm “Bắt đầu buổi học”.
        {reviewCount > 0 && ` Học xong, bạn có thể làm ${reviewCount} câu hỏi ôn lại. Đổi số câu hoặc tắt trong “Tùy chỉnh chuyến đi”.`}
      </p>
    </>}

    {step > 0 && <p id="study-onboarding-hint" className="study-onboarding__hint" role="status">{hint}</p>}
    {feedback && <p className="study-onboarding__feedback" role="alert">{feedback}</p>}
    <div className="study-onboarding__actions">
      {step > 0 && <button type="button" onClick={() => dispatch({ type: "guide/previous" })}>Quay lại</button>}
      <button className="primary" type="button" disabled={!canContinue} onClick={() => dispatch({ type: "guide/next" })}>
        {step === 0 ? "Bắt đầu, chỉ 3 câu hỏi" : step === 4 ? <>Tới chỗ bắt đầu học <ArrowIcon /></> : "Tiếp tục"}
      </button>
      {step < 4 && <button type="button" className="study-onboarding__quiet-action" onClick={() => dispatch({ type: "guide/skip" })}>
        Bỏ qua hướng dẫn
      </button>}
    </div>
  </section>;
}
