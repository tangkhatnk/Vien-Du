import {
  isValidBreakPlan,
  totalDurationSeconds,
} from "../../backend/src/adventure/domain.ts";
import "./boarding.css";
import { MountainIcon, RouteIcon, TrainIcon, WaveIcon } from "./icons";

type BoardingTicketProps = {
  goal: string;
  topicName: string;
  minutes: number;
  breakCount: number;
  breakMinutes: number;
  station: string;
  branch: "mountain" | "coast" | undefined;
  carriageName: string;
  mode: "solo" | "group";
  synchronizedTrip?: boolean;
  tripCode?: string;
};

export function BoardingTicket({
  goal,
  topicName,
  minutes,
  breakCount,
  breakMinutes,
  station,
  branch,
  carriageName,
  mode,
  synchronizedTrip = false,
  tripCode,
}: BoardingTicketProps) {
  const validStudyDuration = Number.isSafeInteger(minutes) && minutes >= 1 && minutes <= 240;
  const breakPlan = { count: breakCount, seconds: breakMinutes * 60 };
  const validBreakPlan = breakCount === 0 || (
    validStudyDuration && isValidBreakPlan(breakPlan, minutes * 60)
  );
  const validPlan = validStudyDuration && validBreakPlan;
  const totalMinutes = validPlan
    ? totalDurationSeconds(minutes * 60, breakCount > 0 ? breakPlan : undefined) / 60
    : null;

  const safeGoal = goal.trim() || "Chưa đặt mục tiêu học tập";
  const safeTopic = topicName.trim() || "Chưa chọn chủ đề";
  const safeStation = station.trim() || "Ga Khởi đầu";
  const safeCarriage = carriageName.trim() || "Toa của bạn";
  const focusValue = validStudyDuration ? `${minutes} phút` : "Cần kiểm tra";
  const restValue = !validBreakPlan
    ? "Cần kiểm tra"
    : breakCount === 0
      ? "Không nghỉ"
      : `${breakCount * breakMinutes} phút`;
  const totalValue = totalMinutes === null ? "Cần kiểm tra" : `${totalMinutes} phút`;
  const branchLabel = branch === "coast"
    ? "Ven biển"
    : branch === "mountain"
      ? "Qua núi"
      : "Chưa chọn tuyến";
  const safeTripCode = typeof tripCode === "string" && /^V-[A-F0-9]{12}$/u.test(tripCode)
    ? tripCode
    : undefined;

  const BranchIcon = branch === "coast" ? WaveIcon : branch === "mountain" ? MountainIcon : RouteIcon;

  return (
    <section className="boarding-ticket" aria-label="Vé chuyến học">
      <div className="boarding-ticket__paper">
        <header className="boarding-ticket__band">
          <span className="boarding-ticket__brand"><TrainIcon />Viễn Du</span>
          <span className="boarding-ticket__mode">
            {mode === "group" ? (synchronizedTrip ? "Cùng chuyến" : "Cùng đoàn") : "Một mình"}
          </span>
        </header>

        <div
          className="boarding-ticket__route"
          role="group"
          aria-label={`Từ ${safeStation}, tuyến ${branchLabel}`}
        >
          <div className="boarding-ticket__route-stop">
            <span className="boarding-ticket__field-label">Ga đi</span>
            <strong className="boarding-ticket__station">{safeStation}</strong>
          </div>
          <span className="boarding-ticket__track" aria-hidden="true" />
          <div className="boarding-ticket__route-stop boarding-ticket__route-stop--branch">
            <span className="boarding-ticket__field-label">Tuyến</span>
            <strong><BranchIcon />{branchLabel}</strong>
          </div>
        </div>

        <div className="boarding-ticket__destination">
          <span className="boarding-ticket__field-label">Mục tiêu hôm nay</span>
          <h3>{safeGoal}</h3>
        </div>

        <dl className="boarding-ticket__facts">
          <div>
            <dt>Chủ đề</dt>
            <dd>{safeTopic}</dd>
          </div>
          <div>
            <dt>Toa tàu</dt>
            <dd>{safeCarriage}</dd>
          </div>
        </dl>
      </div>

      <span className="boarding-ticket__tear" aria-hidden="true" />

      <aside className="boarding-ticket__stub" aria-label="Mã chuyến và thời lượng">
        <div className="boarding-ticket__trip-code">
          <span className="boarding-ticket__field-label">Mã chuyến</span>
          {safeTripCode
            ? <code>{safeTripCode}</code>
            : <span className="boarding-ticket__pending-code">Chờ cấp mã chuyến</span>}
        </div>

        <dl className="boarding-ticket__stats">
          <div>
            <dt>Tập trung</dt>
            <dd>{focusValue}</dd>
          </div>
          <div>
            <dt>Giải lao</dt>
            <dd>{restValue}{validPlan && breakCount > 0 && <small>{breakCount} lần × {breakMinutes} phút</small>}</dd>
          </div>
          <div className="boarding-ticket__total">
            <dt>Tổng thời lượng</dt>
            <dd>{totalValue}</dd>
          </div>
        </dl>
      </aside>
    </section>
  );
}
