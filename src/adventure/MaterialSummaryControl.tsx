import type { MaterialSource } from "./materialSources";

export function MaterialSummaryControl({
  source,
  summary,
  pending = false,
  error = "",
  canGenerate = true,
  disabledReason = "",
  onGenerate,
  onCancel,
}: {
  source: MaterialSource;
  summary?: string;
  pending?: boolean;
  error?: string;
  canGenerate?: boolean;
  disabledReason?: string;
  onGenerate: () => void;
  onCancel?: () => void;
}) {
  if (!source.reviewed)
    return <p className="material-hint" role="status">Hãy xác nhận nội dung tài liệu trước khi tạo tóm tắt.</p>;

  return <div className="material-summary-control">
    <p className="material-hint">Khi bạn tạo tóm tắt, nội dung đã kiểm tra của tài liệu này sẽ được gửi đến Google Gemini.</p>
    <button type="button" aria-busy={pending} disabled={pending || !canGenerate} onClick={onGenerate}>
      {pending ? "Đang tạo tóm tắt…" : "Tóm tắt tài liệu"}
    </button>
    {pending && onCancel && <button type="button" onClick={onCancel}>Hủy tạo tóm tắt</button>}
    {!canGenerate && disabledReason && <p className="material-hint">{disabledReason}</p>}
    {error && <p role="alert" className="material-hint">{error}</p>}
    {summary && <section className="material-summary-result" aria-label="Tóm tắt tài liệu">
      <h3>Tóm tắt do AI tạo</h3>
      <p>{summary}</p>
    </section>}
  </div>;
}
