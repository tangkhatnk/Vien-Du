import { Fragment, useEffect, useState } from "react";
import { API_URL, request } from "../services/api";
import type { DeviceCategory, SessionCorrectionFlags } from "../../backend/src/adventure/domain";
import { studyTopics } from "./topics";
import "./experimentResults.css";

export type ExperimentRun = {
  id: string;
  tripCode: string;
  testerCode: string;
  goalSummary: string;
  documentSummary?: string | null;
  topic: string;
  targetSeconds: number;
  elapsedSeconds: number;
  focusedSeconds: number;
  distractions: number;
  breakSeconds: number | null;
  plannedBreakSeconds: number | null;
  plannedBreakCount: number | null;
  studyElapsedSeconds: number | null;
  deviceCategory: DeviceCategory | null;
  completed: boolean;
  quizScore: number | null;
  quizTotal: number | null;
  correctionFlags: SessionCorrectionFlags;
  startedAt: string;
  endedAt: string;
};
type Results = { runs: ExperimentRun[]; total: number; limit: number; offset: number };

export function formatExperimentDuration(seconds: number): string {
  const total = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const remainder = total % 60;
  const parts: string[] = [];
  if (hours) parts.push(`${hours} giờ`);
  if (minutes) parts.push(`${minutes} phút`);
  if (remainder || parts.length === 0) parts.push(`${remainder} giây`);
  return parts.join(" ");
}

export function experimentStudySeconds(run: ExperimentRun): number {
  return run.studyElapsedSeconds ?? Math.max(0, run.elapsedSeconds - (run.breakSeconds ?? 0));
}

export function experimentEfficiencyPercent(run: ExperimentRun): number | null {
  const denominator = run.studyElapsedSeconds;
  if (!Number.isFinite(denominator) || denominator === null || denominator <= 0 ||
      !Number.isFinite(run.focusedSeconds) || run.focusedSeconds < 0) return null;
  return Math.round(run.focusedSeconds / denominator * 100);
}

function compactDateTime(value: string, options: Intl.DateTimeFormatOptions): string {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "Không rõ";
  try {
    return new Intl.DateTimeFormat("vi-VN", options).format(date);
  } catch {
    return "Không rõ";
  }
}

const deviceLabels: Record<DeviceCategory, string> = {
  pc: "PC", ios: "iOS", android: "Android", tablet: "iPad/Tablet",
  unknown: "Không xác định",
};
const deviceLabel = (category: ExperimentRun["deviceCategory"]) =>
  category == null ? "Chưa ghi nhận" : deviceLabels[category];

function topicLabel(topic: string): string {
  return studyTopics.find((item) => item.id === topic)?.name ?? topic;
}

function QuizBadge({ run }: { run: ExperimentRun }) {
  const scored = run.quizTotal !== null && run.quizScore !== null;
  return <span className={`experiment-quiz-badge ${scored ? "experiment-quiz-badge--scored" : "experiment-quiz-badge--pending"}`}>
    {scored ? `${run.quizScore}/${run.quizTotal} điểm` : "Chưa làm"}
  </span>;
}

const publicCorrectionFields: (keyof ExperimentRun["correctionFlags"])[] = [
  "goal", "topic", "targetSeconds", "elapsedSeconds", "actualStudySeconds", "focusedSeconds",
  "actualBreakSeconds", "distractions", "quizResult",
];

export function experimentRunHasCorrections(flags: ExperimentRun["correctionFlags"] | undefined) {
  return Boolean(flags && publicCorrectionFields.some((field) => flags[field] === true));
}

function CorrectionBadge({ run }: { run: ExperimentRun }) {
  if (!experimentRunHasCorrections(run.correctionFlags)) return null;
  return <span className="experiment-correction-badge" aria-label="Buổi học có số liệu đã chỉnh sửa">Đã chỉnh sửa</span>;
}

function GoalSummary({ run }: { run: ExperimentRun }) {
  return <div className="experiment-goal-summary">
    <span>{run.goalSummary || "Không ghi mục tiêu"}</span>
    {run.documentSummary ? <p className="experiment-document-summary">{run.documentSummary}</p> : null}
  </div>;
}

function ExperimentRouteIllustration() {
  return <div className="experiment-details-art" aria-hidden="true">
    <svg viewBox="0 0 360 260" focusable="false">
      <path d="M40 205 C74 192 92 146 126 144 C163 142 166 202 206 190 C248 177 244 100 286 82 C302 75 317 78 330 88"
        fill="none" stroke="var(--line, #d8dfd4)" strokeWidth="22" strokeLinecap="round" />
      <path d="M40 205 C74 192 92 146 126 144 C163 142 166 202 206 190 C248 177 244 100 286 82 C302 75 317 78 330 88"
        fill="none" stroke="var(--green, #377566)" strokeWidth="2.5" strokeDasharray="2 10" strokeLinecap="round" />
      <circle cx="40" cy="205" r="9" fill="var(--surface, #fffefa)" stroke="var(--green, #377566)" strokeWidth="3" />
      <circle cx="330" cy="88" r="9" fill="var(--surface, #fffefa)" stroke="var(--green, #377566)" strokeWidth="3" />
      <g transform="translate(177 119) rotate(-12 31 19)">
        <rect x="2" y="3" width="62" height="34" rx="11" fill="var(--surface-raised, #f1f5ee)" stroke="var(--green, #377566)" strokeWidth="2" />
        <path d="M13 12h14v9H13zm20 0h14v9H33z" fill="var(--green, #377566)" opacity=".72" />
        <path d="M2 27h62" stroke="var(--green, #377566)" strokeWidth="2" opacity=".55" />
        <circle cx="17" cy="38" r="4" fill="var(--muted, #788078)" />
        <circle cx="49" cy="38" r="4" fill="var(--muted, #788078)" />
      </g>
      <path d="M76 66h54M92 54v24M109 58v16" fill="none" stroke="var(--line, #d8dfd4)" strokeWidth="4" strokeLinecap="round" />
      <path d="M249 222h55M266 210v24M283 214v16" fill="none" stroke="var(--line, #d8dfd4)" strokeWidth="4" strokeLinecap="round" />
    </svg>
  </div>;
}

function RunDetailsContent({ run, id }: { run: ExperimentRun; id: string }) {
  const fullTimestampOptions: Intl.DateTimeFormatOptions = {
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
  };
  const startedDate = compactDateTime(run.startedAt, fullTimestampOptions);
  const endedDate = compactDateTime(run.endedAt, fullTimestampOptions);
  return <div id={id} className="experiment-details experiment-details-content">
    <h3>Chi tiết buổi học</h3>
    <div className="experiment-details-layout">
      <dl>
      <div><dt>Mã ẩn danh</dt><dd><code>{run.id}</code></dd></div>
      <div><dt>Mã người học</dt><dd><code>{run.testerCode}</code></dd></div>
      <div><dt>Tóm tắt mục tiêu</dt><dd><GoalSummary run={run} /></dd></div>
      <div><dt>Thiết bị</dt><dd>{deviceLabel(run.deviceCategory)}</dd></div>
      <div><dt>Bắt đầu (giờ địa phương của bạn)</dt><dd><time dateTime={run.startedAt}>{startedDate}</time></dd></div>
      <div><dt>Kết thúc (giờ địa phương của bạn)</dt><dd><time dateTime={run.endedAt}>{endedDate}</time></dd></div>
      <div><dt>Thời lượng đặt ra</dt><dd>{formatExperimentDuration(run.targetSeconds)}</dd></div>
      <div><dt>Tổng thời lượng</dt><dd>{formatExperimentDuration(run.elapsedSeconds)}</dd></div>
      <div><dt>Thời gian học (không tính nghỉ)</dt><dd>{run.studyElapsedSeconds == null
        ? "Chưa ghi nhận"
        : formatExperimentDuration(run.studyElapsedSeconds)}</dd></div>
      <div><dt>Thời gian tập trung</dt><dd>{formatExperimentDuration(run.focusedSeconds)}</dd></div>
      {run.correctionFlags?.elapsedSeconds && <div><dt>Ghi chú thời gian</dt><dd>Chỉ tổng thời lượng được chỉnh sửa; giờ bắt đầu và kết thúc giữ nguyên.</dd></div>}
      <div><dt>Xao nhãng</dt><dd>{run.distractions} lần</dd></div>
      <div><dt>Giải lao thực tế</dt><dd>{run.breakSeconds == null ? "Chưa có thời gian giải lao" : formatExperimentDuration(run.breakSeconds)}</dd></div>
      <div><dt>Giải lao dự kiến</dt><dd>{run.plannedBreakSeconds == null ? "Không ghi nhận lịch nghỉ" : formatExperimentDuration(run.plannedBreakSeconds)}</dd></div>
      </dl>
      <ExperimentRouteIllustration />
    </div>
  </div>;
}

function RunDetailsToggle({
  run,
  expanded,
  detailsId,
  onToggle,
}: {
  run: ExperimentRun;
  expanded: boolean;
  detailsId: string;
  onToggle: (runId: string) => void;
}) {
  return <button
    className="experiment-details-toggle"
    type="button"
    aria-expanded={expanded}
    aria-controls={expanded ? detailsId : undefined}
    aria-label={`${expanded ? "Ẩn" : "Xem"} chi tiết buổi học ${run.tripCode}`}
    onClick={() => onToggle(run.id)}
  >{expanded ? "Ẩn chi tiết" : "Chi tiết"}</button>;
}

function JourneyTime({ run }: { run: ExperimentRun }) {
  return <div className="experiment-time-summary">
    <strong>{formatExperimentDuration(run.focusedSeconds)}</strong>
    <span className="experiment-run-card__meta">Mục tiêu: {formatExperimentDuration(run.targetSeconds)} · {run.plannedBreakCount == null
      ? "Chưa ghi nhận số lần nghỉ"
      : `${run.plannedBreakCount} lần nghỉ`}</span>
  </div>;
}

function EfficiencySummary({ run }: { run: ExperimentRun }) {
  const efficiency = experimentEfficiencyPercent(run);
  return <div className="experiment-efficiency-summary">
    <strong>{efficiency === null ? "Chưa có dữ liệu" : `${efficiency}%`}</strong>
  </div>;
}

export function ExperimentRunListView({
  runs,
  openRunId,
  onToggle,
}: {
  runs: readonly ExperimentRun[];
  openRunId: string | null;
  onToggle: (runId: string) => void;
}) {
  return <>
    <div className="experiment-table-wrap" tabIndex={0} aria-label="Bảng lịch sử buổi học; cuộn ngang để xem thêm">
      <table className="experiment-table">
      <caption>Lịch sử các buổi học đã lưu</caption>
        <thead><tr>
          <th scope="col">Mã chuyến</th>
          <th scope="col">Bắt đầu</th>
          <th scope="col">Chủ đề</th>
          <th scope="col">Thời gian tập trung</th>
          <th scope="col">Tỷ lệ tập trung</th>
          <th scope="col">Tóm tắt mục tiêu</th>
          <th scope="col">Điểm ôn tập</th>
        </tr></thead>
        <tbody>{runs.map((run) => {
          const expanded = openRunId === run.id;
          const detailsId = `experiment-details-table-${run.id}`;
          return <Fragment key={run.id}>
            <tr>
              <td className="experiment-code-cell">
                <div className="experiment-code-actions">
                  <code className="experiment-trip-code">{run.tripCode}</code>
                  <RunDetailsToggle run={run} expanded={expanded} detailsId={detailsId} onToggle={onToggle} />
                </div>
              </td>
          <td className="experiment-started-cell">
            <time dateTime={run.startedAt}>
              <span>{compactDateTime(run.startedAt, { day: "2-digit", month: "2-digit", year: "numeric" })}</span>
              <small>{compactDateTime(run.startedAt, { hour: "2-digit", minute: "2-digit" })}</small>
            </time>
          </td>
          <td className="experiment-topic"><strong>{topicLabel(run.topic)}</strong><CorrectionBadge run={run} /></td>
          <td><JourneyTime run={run} /></td>
          <td><EfficiencySummary run={run} /></td>
          <td><GoalSummary run={run} /></td>
          <td><QuizBadge run={run} /></td>
            </tr>
            {expanded && <tr className="experiment-details-row">
              <td colSpan={7}><RunDetailsContent run={run} id={detailsId} /></td>
            </tr>}
          </Fragment>;
        })}</tbody>
      </table>
    </div>
    <div className="experiment-run-cards" aria-label="Lịch sử buổi học đã lưu">
      {runs.map((run) => {
        const expanded = openRunId === run.id;
        const detailsId = `experiment-details-card-${run.id}`;
        return <article className="experiment-run-card" key={run.id}>
        <header className="experiment-run-card__header">
          <div><span className="experiment-run-card__meta">Mã chuyến</span><code className="experiment-trip-code">{run.tripCode}</code></div>
          <time dateTime={run.startedAt}>
            {compactDateTime(run.startedAt, { day: "2-digit", month: "2-digit", year: "numeric" })}
            <small>{compactDateTime(run.startedAt, { hour: "2-digit", minute: "2-digit" })}</small>
          </time>
        </header>
        <h2>{topicLabel(run.topic)}</h2>
        <CorrectionBadge run={run} />
        <div className="experiment-run-card__metrics">
          <div><span className="experiment-run-card__metric-label">Thời gian tập trung</span><JourneyTime run={run} /></div>
          <div><span className="experiment-run-card__metric-label">Tỷ lệ tập trung</span><EfficiencySummary run={run} /></div>
          <div><span className="experiment-run-card__metric-label">Tóm tắt mục tiêu</span><GoalSummary run={run} /></div>
          <div><span className="experiment-run-card__metric-label">Điểm ôn tập</span><QuizBadge run={run} /></div>
        </div>
        <RunDetailsToggle run={run} expanded={expanded} detailsId={detailsId} onToggle={onToggle} />
        {expanded && <RunDetailsContent run={run} id={detailsId} />}
      </article>;
      })}
    </div>
  </>;
}

export function ExperimentRunList({ runs }: { runs: readonly ExperimentRun[] }) {
  const [openRunId, setOpenRunId] = useState<string | null>(null);
  const toggleRun = (runId: string) => setOpenRunId((current) => current === runId ? null : runId);
  return <ExperimentRunListView runs={runs} openRunId={openRunId} onToggle={toggleRun} />;
}

export function ExperimentResults() {
  const [data, setData] = useState<Results | null>(null);
  const [offset, setOffset] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    let cancelled = false;
    request<Results>(`/experiments?limit=50&offset=${offset}`, {}, false).then((value) => {
      if (!cancelled) { setData(value); setError(""); }
    }).catch((error: unknown) => {
      if (!cancelled) setError(error instanceof Error ? error.message : "Không tải được lịch sử.");
    }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [offset, revision]);
  useEffect(() => {
    const refreshIfVisible = () => { if (!document.hidden) setRevision((value) => value + 1); };
    const interval = setInterval(refreshIfVisible, 30000);
    window.addEventListener("online", refreshIfVisible);
    return () => { clearInterval(interval); window.removeEventListener("online", refreshIfVisible); };
  }, []);
  const refresh = () => { setLoading(true); setRevision((value) => value + 1); };
  return <section className="experiment-results">
    <header className="page-top">
      <div>
        <h1>Lịch sử chung</h1>
        <p>Các buổi học đã lưu của mọi người học, không kèm tên hay tài khoản.</p>
      </div>
      <div className="page-top__actions">
        <button disabled={loading} onClick={refresh}>{loading ? "Đang tải…" : "Cập nhật lịch sử"}</button>
        <a className="experiment-export" href={`${API_URL}/experiments/export.csv`} download="viendu-trip-history.csv">Tải lịch sử CSV</a>
      </div>
    </header>
    {error && <p role="alert" className="info-box">{error}</p>}
    {data && <><p className="experiment-results__count">{data.total} buổi học đã lưu</p>
      {data.runs.length ? <ExperimentRunList runs={data.runs} />
        : <div className="panel"><h2>Chưa có buổi học</h2><p>Buổi học đã lưu sẽ xuất hiện tự động tại đây.</p></div>}
      {(offset > 0 || data.total > 50) && <div className="choice-row"><button disabled={loading || offset === 0} onClick={() => { setLoading(true); setData(null); setOffset(Math.max(0, offset - 50)); }}>Trang trước</button>
        <button disabled={loading || offset + 50 >= data.total} onClick={() => { setLoading(true); setData(null); setOffset(offset + 50); }}>Trang sau</button></div>}</>}
    <p className="page-fineprint">Buổi học đã lưu sẽ tự hiện trong lịch sử chung, mục tiêu rút gọn còn tối đa 200 ký tự. Bản tóm tắt tài liệu bạn chọn chia sẻ sẽ hiện dưới mục tiêu (tệp CSV không có phần này). Đừng ghi thông tin riêng tư vào mục tiêu: ngoài những gì bạn tự viết hoặc chia sẻ, lịch sử không hiện email, mã tài khoản, tên tệp, nội dung tài liệu hay câu trả lời chi tiết.</p>
    <p className="page-fineprint">Thời gian học không tính giờ nghỉ; thời gian tập trung trừ thêm lúc xao nhãng. Tệp CSV có tối đa 10.000 buổi học gần nhất.</p>
  </section>;
}
