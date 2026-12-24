import { isQuizCount } from "./quizDrafts";

export function QuizReviewPreference({
  count,
  skipped,
  disabled = false,
  onCountChange,
  onToggleSkip,
  prefetchEnabled = false,
  sourcePresent = false,
  sourceReviewed = false,
  sourceConsent = false,
  onPrefetchChange = () => {},
  onSourceConsentChange = () => {},
}: {
  count: string;
  skipped: boolean;
  disabled?: boolean;
  onCountChange: (value: string) => void;
  onToggleSkip: () => void;
  prefetchEnabled?: boolean;
  sourcePresent?: boolean;
  sourceReviewed?: boolean;
  sourceConsent?: boolean;
  onPrefetchChange?: (enabled: boolean) => void;
  onSourceConsentChange?: (consent: boolean) => void;
}) {
  return <div className="quiz-review-preference">
    <div className="quiz-review-preference__count">
      {!skipped && <label className="quiz-count-label" htmlFor="departure-quiz-count">
        Số câu hỏi ôn tập
        <input
          id="departure-quiz-count"
          type="number"
          min={1}
          max={30}
          step={1}
          value={count}
          disabled={disabled}
          aria-invalid={!isQuizCount(Number(count))}
          onChange={(event) => onCountChange(event.currentTarget.value)}
          aria-describedby="departure-quiz-hint"
        />
      </label>}
      <button
        type="button"
        className="departure-quiz-skip"
        aria-pressed={skipped}
        disabled={disabled}
        onClick={onToggleSkip}
      >
        {skipped ? "Bật ôn tập" : "Bỏ qua ôn tập"}
      </button>
    </div>
    {!skipped && <small id="departure-quiz-hint" className="departure-quiz-hint">
      {isQuizCount(Number(count))
        ? "Bạn có thể làm hoặc bỏ qua câu hỏi, không cần tài khoản. Câu hỏi chỉ được tạo sẵn nếu bạn bật tùy chọn bên dưới."
        : "Nhập số nguyên từ 1 đến 30."}
    </small>}
    {skipped && <small id="departure-quiz-hint" className="departure-quiz-hint">
      Ứng dụng sẽ không tạo câu hỏi trong lúc học. Học xong, bạn vẫn có thể tạo câu hỏi bằng AI, không cần tài khoản.
    </small>}
    <fieldset className="quiz-prefetch-options">
      <legend>Câu hỏi do AI tạo</legend>
      <label>
        <input type="checkbox" checked={prefetchEnabled} disabled={disabled || skipped}
          onChange={(event) => onPrefetchChange(event.currentTarget.checked)} />
        <span>Tạo sẵn câu hỏi trong lúc học (tùy chọn)</span>
      </label>
      {prefetchEnabled && sourcePresent && sourceReviewed && <label>
        <input type="checkbox" checked={sourceConsent} disabled={disabled || skipped}
          onChange={(event) => onSourceConsentChange(event.currentTarget.checked)} />
        <span>Cho phép gửi nội dung đã kiểm tra cho AI để tạo câu hỏi</span>
      </label>}
      {prefetchEnabled && sourcePresent && !sourceReviewed && <small role="status">
        Câu hỏi chỉ được tạo sau khi bạn xác nhận tài liệu và cho phép gửi.
      </small>}
      {!prefetchEnabled && <small>Khi tắt, ứng dụng không gửi nội dung và không tạo sẵn câu hỏi.</small>}
    </fieldset>
  </div>;
}
