import "./studyContent.css";

type StudyNotesInputProps = {
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
  hasDocuments: boolean;
};

export function StudyNotesInput({
  value,
  onChange,
  disabled,
  hasDocuments,
}: StudyNotesInputProps) {
  const help = hasDocuments
    ? "Câu hỏi sẽ dựa trên tài liệu bạn đã kiểm tra. Ghi chú được lưu riêng, không thay thế tài liệu."
    : "AI dùng nội dung này để tạo câu hỏi. Chưa có nội dung? Chọn ‘Nhờ AI soạn’.";

  return (
    <section className="study-notes-input" aria-labelledby="study-notes-input-title">
      <div className="study-notes-input__intro">
        <h3 id="study-notes-input-title">Nội dung bạn đã có</h3>
        <p>
          Mục tiêu là điều bạn muốn đạt được. Ghi chú là kiến thức dùng để tạo câu hỏi.
        </p>
        <p className="study-notes-input__example">
          <strong>Ví dụ:</strong> Dán đoạn bài học về quang hợp hoặc ghi các ý chính
          cần nhớ.
        </p>
      </div>

      <label className="study-notes-input__field">
        Ghi chú học tập (không bắt buộc)
        <textarea
          rows={5}
          maxLength={50000}
          disabled={disabled}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-describedby="study-notes-input-help"
          placeholder="Dán nội dung bài học hoặc ghi các khái niệm, định nghĩa và ý chính muốn ôn."
        />
      </label>
      <p id="study-notes-input-help" className="study-notes-input__help">
        {help}
      </p>
    </section>
  );
}
