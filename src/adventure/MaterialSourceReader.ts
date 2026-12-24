import { createElement, useState } from "react";
import { StudyGuideArticle } from "./StudyGuideRenderer.ts";
import type { StudyGuideIllustration } from "./studyGuideIllustrations.ts";

type MaterialSourceReaderProps = {
  title: string;
  text: string;
  onChange?: (text: string) => void;
  disabled?: boolean;
  maxLength?: number;
  aiGenerated?: boolean;
  illustrations?: StudyGuideIllustration[];
  textareaLabel?: string;
  placeholder?: string;
  emptyMessage?: string;
};

export function MaterialSourceReviewButton({ disabled = false, onClick }: {
  disabled?: boolean;
  onClick: () => void;
}) {
  return createElement("button", {
    type: "button",
    className: "primary",
    disabled,
    onClick,
  }, "Xác nhận nội dung đã kiểm tra");
}

/** Shows the exact saved source as safe formatted text, with an explicit original-text editor when allowed. */
export function MaterialSourceReader({
  title,
  text,
  onChange,
  disabled = false,
  maxLength = 50000,
  aiGenerated = false,
  illustrations,
  textareaLabel = "Nội dung tài liệu",
  placeholder,
  emptyMessage = "Chưa đọc được nội dung tài liệu.",
}: MaterialSourceReaderProps) {
  const [editing, setEditing] = useState(false);
  const canEdit = typeof onChange === "function";

  return createElement("div", { className: "material-reader" },
    canEdit ? createElement("div", { className: "material-reader__toolbar", role: "group", "aria-label": "Chế độ hiển thị tài liệu" },
      createElement("button", {
        type: "button",
        "aria-pressed": !editing,
        disabled,
        onClick: () => setEditing(false),
      }, "Bản dễ đọc"),
      createElement("button", {
        type: "button",
        "aria-pressed": editing,
        disabled,
        onClick: () => setEditing(true),
      }, "Sửa nội dung")) : null,
    editing && canEdit
      ? createElement("div", { className: "material-reader__editor" },
        createElement("label", null, textareaLabel,
          createElement("textarea", {
            rows: 8,
            maxLength,
            disabled,
            value: text,
            placeholder,
            onChange: (event: { currentTarget: { value: string } }) => onChange(event.currentTarget.value),
          })),
        createElement("p", { className: "material-hint" }, "Đây là văn bản gốc của tài liệu. Sửa xong, hãy xác nhận lại trước khi dùng để tạo câu hỏi."))
      : createElement(StudyGuideArticle, { title, text: text || emptyMessage, label: "Nội dung tài liệu", aiGenerated,
        ...(aiGenerated && illustrations ? { illustrations } : {}) }));
}
