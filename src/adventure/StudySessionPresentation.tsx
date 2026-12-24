import type { ReactNode } from "react";
import { isValidBreakPlan, totalDurationSeconds } from "../../backend/src/adventure/domain.ts";
import { clock, focusDuration } from "./adventureFormat";
import { LearningBuddy } from "./LearningPathView";
import type { ActiveTrip } from "./focus";

export function StudyPreparationSummary({
  goal,
  subject,
  minutes,
  breakCount,
  breakMinutes,
  children,
}: {
  goal: string;
  subject: string;
  minutes: number;
  breakCount: number;
  breakMinutes: number;
  children: ReactNode;
}) {
  const validStudyDuration = Number.isSafeInteger(minutes) && minutes >= 1 && minutes <= 240;
  const breakPlan = { count: breakCount, seconds: breakMinutes * 60 };
  const validBreakPlan = breakCount === 0 || (
    validStudyDuration && isValidBreakPlan(breakPlan, minutes * 60)
  );
  const validPlan = validStudyDuration && validBreakPlan;
  const totalMinutes = validPlan
    ? Math.round(totalDurationSeconds(minutes * 60, breakCount > 0 ? breakPlan : undefined) / 60)
    : null;

  return <>
    <section className="study-companion study-preparation-summary" aria-labelledby="study-preparation-summary-title">
      <div className="study-companion__buddy study-preparation-summary__buddy"><LearningBuddy compact /></div>
      <div className="study-companion__content study-preparation-summary__content">
        <h2 id="study-preparation-summary-title" className="study-preparation-summary__title">Tóm tắt buổi học</h2>
        <dl className="study-preparation-summary__details">
          <div className="study-preparation-summary__goal">
            <dt>Mục tiêu</dt>
            <dd>{goal.trim() || "Chưa đặt mục tiêu học tập"}</dd>
          </div>
          <div className="study-preparation-summary__subject">
            <dt>Môn học</dt>
            <dd>{subject.trim() || "Chưa chọn môn học"}</dd>
          </div>
          <div>
            <dt>Tập trung</dt>
            <dd>{validStudyDuration ? `${minutes} phút` : "Chưa hợp lệ"}</dd>
          </div>
          <div>
            <dt>Giải lao</dt>
            <dd>{!validBreakPlan
              ? "Chưa hợp lệ"
              : breakCount === 0
                ? "Không nghỉ"
                : `${breakCount} lần × ${breakMinutes} phút`}</dd>
          </div>
          <div>
            <dt>Tổng thời lượng</dt>
            <dd>{totalMinutes === null ? "Chưa hợp lệ" : `${totalMinutes} phút`}</dd>
          </div>
        </dl>
      </div>
    </section>
    <details className="study-preparation-summary__journey">
      <summary>Chi tiết hành trình</summary>
      {children}
    </details>
  </>;
}

type FocusStudyCompanionProps = {
  state: ActiveTrip["state"];
  resting: boolean;
  focusedSeconds: number;
  targetSeconds: number;
  distractions: number;
};

export function FocusStudyCompanion({
  state,
  resting,
  focusedSeconds,
  targetSeconds,
  distractions,
}: FocusStudyCompanionProps) {
  const focused = Math.max(0, focusedSeconds);
  const target = Math.max(1, targetSeconds);
  const status = resting
    ? "Giải lao"
    : state === "away"
      ? "Bạn đang rời màn hình học"
      : state === "reconnecting"
        ? "Đang kết nối lại"
        : state === "paused"
          ? "Buổi học đang tạm dừng"
          : state === "pending"
            ? "Đang chờ buổi học"
        : "Đang tập trung";

  return (
    <section className="study-companion study-companion--focus" aria-label="Tiến độ buổi học">
      <div className="study-companion__buddy"><LearningBuddy compact /></div>
      <div className="study-companion__content">
        <p className="study-companion__status">{status}</p>
        <div className="study-companion__progress-label">
          <span>{focusDuration(focused)} tập trung</span>
          <strong>{Math.min(100, Math.round((focused / target) * 100))}%</strong>
        </div>
        <progress className="study-companion__progress" value={Math.min(focused, target)} max={target} aria-label="Thời gian tập trung" />
        <p className="study-companion__detail">{distractions} lần rời màn hình · lúc rời đi không tính vào thời gian học</p>
      </div>
    </section>
  );
}

/**
 * The results of a finished session, hung under the arrival scene like a station
 * board: the companion's verdict, then the four measured values.
 */
export function SessionResultBoard({
  completed,
  focusedSeconds,
  distractions,
  pending,
}: {
  completed: boolean;
  focusedSeconds: number;
  distractions: number;
  pending: boolean;
}) {
  const minutes = Math.floor(Math.max(0, focusedSeconds) / 60);
  return (
    <section className="summary-board" aria-label="Kết quả buổi học">
      <div className="summary-board__verdict">
        <div className="study-companion__buddy"><LearningBuddy compact /></div>
        <div>
          <p className="summary-board__status" data-completed={completed}>{completed ? "Đã hoàn thành" : "Đã dừng sớm"}</p>
          <p className="summary-board__detail">Bạn đã tập trung {focusDuration(focusedSeconds)}. Buổi học được lưu trong nhật ký của bạn.</p>
        </div>
      </div>
      <dl className="summary-stats">
        <div>
          <dt>Thời gian tập trung</dt>
          <dd>{clock(focusedSeconds)}</dd>
          <dd className="summary-stats__note">Đã trừ lúc xao nhãng</dd>
        </div>
        <div>
          <dt>Điểm kinh nghiệm</dt>
          <dd>{minutes} XP</dd>
          <dd className="summary-stats__note">
            {minutes === 0
              ? "Mỗi phút tập trung được 1 XP, dưới 1 phút thì chưa có. XP không đo mức độ thành thạo"
              : "XP tính theo thời gian tập trung, không đo mức độ thành thạo"}
          </dd>
        </div>
        <div>
          <dt>Số lần xao nhãng</dt>
          <dd>{distractions}</dd>
          <dd className="summary-stats__note">Mỗi lần rời màn hình học tính một lần</dd>
        </div>
        <div>
          <dt>Trạng thái</dt>
          <dd>{pending ? "Đang chờ" : "Đã lưu"}</dd>
          <dd className="summary-stats__note">Không cần làm câu hỏi ôn tập để lưu</dd>
        </div>
      </dl>
    </section>
  );
}
