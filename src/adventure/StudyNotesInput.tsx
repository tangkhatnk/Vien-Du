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
    <div className="study-notes-input">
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
        Mục tiêu là điều bạn muốn đạt được. Ghi chú là kiến thức dùng để tạo câu hỏi. {help}
      </p>
    </div>
  );
}
