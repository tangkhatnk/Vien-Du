import type { SessionCorrectionFlags } from "../../backend/src/adventure/domain.ts";
import { hasSessionCorrections } from "./learning";

export function SessionCorrectionNotice({
  correctionFlags,
  recordedEnd,
}: {
  correctionFlags?: Partial<SessionCorrectionFlags>;
  recordedEnd: string;
}) {
  if (!hasSessionCorrections(correctionFlags)) return null;

  return <aside className="info-box session-correction-notice" role="note">
    <strong>Một số nội dung hoặc số liệu buổi học này đã được chỉnh sửa.</strong>
    <p>Lịch sử hiển thị giá trị sau khi chỉnh.</p>
    {correctionFlags?.elapsedSeconds && <p>
      Giờ kết thúc vẫn là {recordedEnd}; chỉ thời lượng được chỉnh sửa.
    </p>}
  </aside>;
}
