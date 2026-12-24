export function AdventureConfirmDialog({
  confirm,
  ownsWaitingLegacyTrip,
  busy,
  onCancel,
  onConfirm,
}: {
  confirm: "finish" | "leave" | "reset";
  ownsWaitingLegacyTrip: boolean;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="modal-backdrop">
      <section
        className="modal panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
      >
        <h2 id="confirm-title">
          {confirm === "finish"
            ? "Kết thúc buổi học?"
              : confirm === "reset" ? "Tạo lại hành trình trên thiết bị?"
                : ownsWaitingLegacyTrip ? "Hủy chuyến chờ cho mọi người?" : "Rời đoàn cũ?"}
        </h2>
        <p>
          {confirm === "finish"
            ? "Thời gian bạn đã tập trung sẽ được lưu, XP đã nhận vẫn giữ nguyên."
            : confirm === "reset" ? "Dữ liệu của tài khoản này trên thiết bị sẽ bị xóa; dữ liệu đã đồng bộ lên máy chủ vẫn còn. Hãy tải dữ liệu gốc trước."
              : ownsWaitingLegacyTrip
                ? "Chuyến đang chờ sẽ bị hủy cho tất cả thành viên. Lịch sử và buổi học đã lưu vẫn được giữ."
                : "Bạn chỉ rời khỏi đoàn cũ. Buổi học và lịch sử vẫn giữ nguyên."}
        </p>
        <div className="choice-row">
          <button autoFocus onClick={onCancel}>
            {confirm === "finish" ? "Học tiếp" : "Quay lại"}
          </button>
          <button
            className="primary"
            disabled={busy}
            onClick={onConfirm}
          >
            {confirm === "leave" ? ownsWaitingLegacyTrip ? "Hủy chuyến chờ" : "Rời đoàn cũ" : confirm === "finish" ? "Kết thúc và lưu" : "Tạo lại hành trình"}
          </button>
        </div>
      </section>
    </div>
  );
}
