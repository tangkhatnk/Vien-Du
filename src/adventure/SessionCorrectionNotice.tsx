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
    <strong>Một số nội dung hoặc số liệu phiên này đã được hiệu chỉnh.</strong>
    <p>Lịch sử hiển thị giá trị sau khi chỉnh.</p>
    {correctionFlags?.elapsedSeconds && <p>
      Thời điểm kết thúc vẫn giữ theo lúc đo: {recordedEnd}; riêng thời lượng đã được chỉnh.
    </p>}
  </aside>;
}
