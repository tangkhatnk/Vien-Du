import { useEffect, useState, type AnimationEvent, type ReactNode } from "react";
import { ArrowIcon, NextIcon, PreviousIcon } from "./icons";
import {
  formatStudyJournalDuration,
  getStudyJournalPagePosition,
  moveStudyJournalPage,
  type StudyJournalEntry,
  type StudyJournalLayout,
} from "./studyJournal";
import "./studyJournal.css";

export type StudyJournalProps = {
  /** Buttons for the whole journal, shown beside its title. */
  actions?: ReactNode;
  entries: readonly StudyJournalEntry[];
  onOpenSession(id: string): void;
};

/** A page turn in progress: the leaf is drawn over the book until its animation ends. */
type Turn = { id: number; layout: StudyJournalLayout; from: number; to: number };

const dateFormatter = new Intl.DateTimeFormat("vi-VN", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

function JournalPage({
  entry,
  number,
  view,
  onOpenSession,
}: {
  entry: StudyJournalEntry;
  number: number;
  view: StudyJournalLayout;
  onOpenSession(id: string): void;
}) {
  const date = new Date(entry.startedAt);
  const dateTime = Number.isFinite(date.getTime()) ? date.toISOString() : undefined;
  const dateLabel = dateTime ? dateFormatter.format(date) : "Thời gian không rõ";
  const hasQuizResult = entry.quizResult.correct !== undefined && entry.quizResult.total !== undefined;

  return <article className="study-journal-page" data-journal-view={view}>
    <header className="study-journal-page__header">
      <time dateTime={dateTime}>{dateLabel}</time>
      <span className="study-journal-page__number" aria-label={`Trang ${number}`}>{String(number).padStart(2, "0")}</span>
    </header>
    <div className="study-journal-page__main">
      <p className="study-journal-page__topic">{entry.topic}</p>
      <h2 className="study-journal-page__summary">{entry.summary}</h2>
      <dl className="study-journal-page__facts">
        <div>
          <dt>Thời gian tập trung</dt>
          <dd>{formatStudyJournalDuration(entry.focusedSeconds)}</dd>
        </div>
        <div>
          <dt>Kết quả ôn tập</dt>
          <dd>{entry.quizResult.label}{hasQuizResult && <span> · {entry.quizResult.correct}/{entry.quizResult.total}</span>}</dd>
        </div>
      </dl>
      {entry.corrected && <p className="study-journal-page__corrected" role="note">Đã hiệu chỉnh</p>}
    </div>
    <footer className="study-journal-page__footer">
      <button
        type="button"
        className="study-journal-page__open"
        aria-label="Mở chi tiết phiên học"
        onClick={() => onOpenSession(entry.id)}
      >Mở chi tiết <ArrowIcon /></button>
    </footer>
  </article>;
}

function JournalNavigation({
  count,
  pageIndex,
  layout,
  onTurn,
}: {
  count: number;
  pageIndex: number;
  layout: StudyJournalLayout;
  onTurn(layout: StudyJournalLayout, direction: -1 | 1): void;
}) {
  const position = getStudyJournalPagePosition(count, pageIndex, layout);
  const firstPage = position.visibleIndexes[0];
  const lastPage = position.visibleIndexes[position.visibleIndexes.length - 1];
  const label = firstPage === lastPage
    ? `Trang ${firstPage! + 1} / ${count}`
    : `Trang ${firstPage! + 1}–${lastPage! + 1} / ${count}`;

  return <nav className={`study-journal-navigation study-journal-navigation--${layout}`}
    aria-label="Điều hướng nhật ký" data-layout={layout}>
    <button
      type="button"
      data-page-action={`${layout}-previous`}
      aria-label="Trang trước"
      disabled={position.previousDisabled}
      onClick={() => onTurn(layout, -1)}
    ><PreviousIcon /> Trang trước</button>
    <span aria-live="polite">{label}</span>
    <button
      type="button"
      data-page-action={`${layout}-next`}
      aria-label="Trang sau"
      disabled={position.nextDisabled}
      onClick={() => onTurn(layout, 1)}
    >Trang sau <NextIcon /></button>
  </nav>;
}

const reducedMotion = () => typeof window !== "undefined"
  && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;

export function StudyJournal({ entries, onOpenSession, actions }: StudyJournalProps) {
  const [pageIndex, setPageIndex] = useState(0);
  const [turn, setTurn] = useState<Turn | null>(null);
  // Where the reader is heading; navigation reflects it as soon as a turn starts.
  const target = turn ? turn.to : pageIndex;

  const startTurn = (layout: StudyJournalLayout, direction: -1 | 1) => {
    const to = moveStudyJournalPage(target, entries.length, layout, direction);
    if (to === target) return;
    // A second click mid-turn lands the first turn at once and flips the next leaf.
    const instant = reducedMotion();
    setPageIndex(instant ? to : target);
    setTurn(instant ? null : { id: Date.now(), layout, from: target, to });
  };

  const landTurn = (done: Turn) => {
    setPageIndex(done.to);
    setTurn((current) => current?.id === done.id ? null : current);
  };
  const finishTurn = (done: Turn) => (event: AnimationEvent) => {
    if (event.target === event.currentTarget) landTurn(done);
  };

  // A leaf hidden by a layout change mid-turn never fires animationend.
  useEffect(() => {
    if (!turn) return;
    const fallback = window.setTimeout(() => landTurn(turn), 1000);
    return () => window.clearTimeout(fallback);
  }, [turn]);

  const page = (index: number | undefined, view: StudyJournalLayout) => {
    const entry = index === undefined ? undefined : entries[index];
    return entry
      ? <JournalPage key={entry.id} entry={entry} number={index! + 1} view={view} onOpenSession={onOpenSession} />
      : <div className="study-journal-page study-journal-page--blank" aria-hidden="true" />;
  };

  const leaf = (done: Turn, front: ReactNode, back: ReactNode | null) =>
    <div
      key={done.id}
      className="study-journal-leaf"
      data-turn={done.to > done.from ? "next" : "previous"}
      aria-hidden="true"
      inert
      onAnimationEnd={finishTurn(done)}
    >
      <div className="study-journal-leaf__face study-journal-leaf__face--front">{front}</div>
      {back && <div className="study-journal-leaf__face study-journal-leaf__face--back">{back}</div>}
    </div>;

  // Spread: the old leaf turns over the spine and its back carries the next page.
  const spreadTurn = turn?.layout === "spread" ? turn : null;
  const spreadFrom = getStudyJournalPagePosition(entries.length, spreadTurn?.from ?? pageIndex, "spread").visibleIndexes;
  const spreadTo = getStudyJournalPagePosition(entries.length, spreadTurn?.to ?? pageIndex, "spread").visibleIndexes;
  const forward = spreadTurn ? spreadTurn.to > spreadTurn.from : true;
  const spreadLeft = forward ? spreadFrom[0] : spreadTo[0];
  const spreadRight = forward ? spreadTo[1] : spreadFrom[1];

  // Single page: the old page lifts away, or the earlier page swings back in.
  const singleTurn = turn?.layout === "single" ? turn : null;
  const singleBase = singleTurn
    ? Math.max(singleTurn.from, singleTurn.to)
    : getStudyJournalPagePosition(entries.length, pageIndex, "single").currentIndex;

  return <section className="study-journal" aria-labelledby="study-journal-title">
    <header className="page-top">
      <div>
        <h1 id="study-journal-title">Nhật ký học tập</h1>
        <p>Mỗi trang ghi lại mục tiêu, thời gian tập trung và kết quả ôn tập của một phiên.</p>
      </div>
      {actions && <div className="page-top__actions">{actions}</div>}
    </header>

    {entries.length === 0
      ? <div className="study-journal-empty" role="status">
        <div className="study-journal-empty__label">
          <h2>Chưa có phiên học nào</h2>
          <p>Phiên học sẽ hiện ở đây sau khi kết thúc.</p>
        </div>
      </div>
      : <>
        <div className="study-journal-book study-journal-spread" data-study-journal-spread="spread">
          <div className="study-journal-book__pages">
            {page(spreadLeft, "spread")}
            {page(spreadRight, "spread")}
            {spreadTurn && (forward
              ? leaf(spreadTurn, page(spreadFrom[1], "spread"), page(spreadTo[0], "spread"))
              : leaf(spreadTurn, page(spreadFrom[0], "spread"), page(spreadTo[1], "spread")))}
          </div>
        </div>
        <JournalNavigation count={entries.length} pageIndex={target} layout="spread" onTurn={startTurn} />

        <div className="study-journal-book study-journal-single" data-study-journal-spread="single">
          <div className="study-journal-book__pages">
            {page(singleBase, "single")}
            {singleTurn && leaf(singleTurn, page(Math.min(singleTurn.from, singleTurn.to), "single"), null)}
          </div>
        </div>
        <JournalNavigation count={entries.length} pageIndex={target} layout="single" onTurn={startTurn} />
      </>}
  </section>;
}
