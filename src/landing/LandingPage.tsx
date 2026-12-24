import { Check, FileText } from "lucide-react";
import { stations } from "../adventure/adventureFormat";
import { BoardingTicket } from "../adventure/BoardingTicket";
import { FlipClock } from "../adventure/FlipClock";
import { TrainIcon } from "../adventure/icons";
import { ThemeToggle } from "../adventure/theme";
import { TopDownMap } from "../adventure/TopDownMap";
import { TrainScene } from "../adventure/TrainScene";
import "../adventure/journeyHero.css";
import "../adventure/quietFocusCanvas.css";
import "./landing.css";

// The carriage a new learner starts with, and a first trip as the app would show it.
const carriages = [{ id: "landing", name: "Toa Mây", color: "#398575" }];
const goal = "Hiểu pha sáng và pha tối của quang hợp";
const firstLeg = {
  seconds: 900, station: 0, threshold: 1800, remaining: 900, branch: "mountain" as const,
  votes: {}, voteUntil: null, journal: [],
};

/** The front door for first-time web visitors: what Viễn Du is, shown with its own screens. */
export default function LandingPage({ onEnter }: { onEnter: () => void }) {
  return <div className="adventure landing">
    <a className="landing-skip" href="#landing-main">Bỏ qua tới nội dung</a>
    <header className="topbar journey-surface">
      <span className="brand">
        <span className="brand-icon" aria-hidden="true"><TrainIcon /></span>
        <span className="brand-name">Viễn Du</span>
      </span>
      <nav aria-label="Giới thiệu">
        <a href="#ve">Tấm vé</a>
        <a href="#tap-trung">Màn tập trung</a>
        <a href="#on-tap">Ôn tập</a>
        <a href="#ban-do">Bản đồ</a>
      </nav>
      <div className="top-actions">
        <ThemeToggle />
        <button type="button" onClick={onEnter}>Bắt đầu học</button>
      </div>
    </header>

    <main id="landing-main" tabIndex={-1}>
      <section className="landing-hero journey-hero journey-surface" aria-labelledby="landing-title">
        {/* A picture here: its carriage and zoom buttons belong to the app. */}
        <div className="journey-hero__scene" inert>
          <TrainScene carriages={carriages} ownId="landing" running={false} fogStrength={0} motionAllowed={false} />
        </div>
        <div className="landing-wrap landing-hero__sign">
          <h1 id="landing-title">App học tập trung cho học sinh</h1>
          <p>
            Mỗi phiên học là một chuyến tàu. Bạn đặt mục tiêu, tàu chạy khi bạn học
            và vào ga khi hết giờ.
          </p>
          <div className="landing-hero__action">
            <button type="button" className="primary" onClick={onEnter}>Bắt đầu học</button>
            <span>Từ 1 đến 240 phút, không cần tài khoản</span>
          </div>
        </div>
      </section>

      <section className="landing-section" id="ve" aria-labelledby="landing-ticket">
        <div className="landing-wrap landing-split">
          <div className="landing-copy">
            <h2 id="landing-ticket">Tấm vé cho mỗi buổi học</h2>
            <p>
              Viết điều bạn muốn học, chọn môn và số phút. Cuống vé cộng sẵn giờ nghỉ,
              nên bạn biết trước lúc nào xong.
            </p>
            <dl className="landing-facts">
              <div><dt>Thời lượng</dt><dd>1 đến 240 phút</dd></div>
              <div><dt>Nghỉ giữa giờ</dt><dd>Tối đa 10 lần</dd></div>
              <div><dt>Điểm kinh nghiệm</dt><dd>1 điểm mỗi phút học</dd></div>
            </dl>
          </div>
          <div className="landing-ticket" inert>
            <BoardingTicket goal={goal} topicName="Sinh học" minutes={45} breakCount={2} breakMinutes={5}
              station={stations[0]} branch="mountain" carriageName={carriages[0].name} mode="solo" />
          </div>
        </div>
      </section>

      <section className="landing-section landing-section--raised" id="tap-trung" aria-labelledby="landing-focus">
        <div className="landing-wrap">
          <div className="landing-copy landing-copy--row">
            <h2 id="landing-focus">Đồng hồ chạy theo giờ thật</h2>
            <p>
              Rời màn học được tính là một lần xao nhãng, và sương phủ kín cảnh tàu
              cho tới khi bạn quay lại. Giờ nghỉ đã đặt thì không tính.
            </p>
          </div>
          <div className="landing-stage quiet-focus-canvas__stage" inert>
            <div className="quiet-focus-canvas__scene">
              <TrainScene carriages={carriages} ownId="landing" running={false} fogStrength={0} coast motionAllowed={false} />
            </div>
            <div className="quiet-focus-canvas__panel">
              <p className="landing-stage__goal">{goal}</p>
              <p>Lượt học 1/3</p>
              <FlipClock seconds={14 * 60 + 25} label="Lượt học còn lại" motionAllowed={false} />
            </div>
          </div>
        </div>
      </section>

      <section className="landing-section" id="on-tap" aria-labelledby="landing-review">
        <div className="landing-wrap landing-split landing-split--media-first">
          <div className="landing-copy">
            <h2 id="landing-review">Câu hỏi ôn tập từ tài liệu của bạn</h2>
            <p>
              Thêm ghi chú, PDF hoặc ảnh chụp vở. Khi có mạng, AI soạn câu hỏi
              từ phần bạn đã kiểm tra.
            </p>
            <ul className="landing-points">
              <li>Chữ trong ảnh và PDF quét được đọc ngay trên máy, cả tiếng Việt và tiếng Anh.</li>
              <li>Câu trả lời sai chỉ ra phần cần ôn lại, lưu cùng nhật ký của phiên.</li>
            </ul>
          </div>
          <div className="landing-review" inert>
            <div className="landing-source">
              <p className="landing-source__name"><FileText aria-hidden="true" /> Ghi chú Sinh học <span>Đã kiểm tra</span></p>
              <p>
                <mark>Pha sáng diễn ra ở màng thylakoid,</mark> cần ánh sáng và nước.
                Pha tối diễn ra ở chất nền của lục lạp.
              </p>
            </div>
            <div className="landing-question">
              <p className="landing-question__text">Pha sáng của quang hợp diễn ra ở đâu?</p>
              <ul>
                <li>Chất nền của lục lạp</li>
                <li className="is-answer">Màng thylakoid <Check aria-hidden="true" /></li>
                <li>Ti thể</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="landing-section landing-section--raised" id="ban-do" aria-labelledby="landing-map">
        <div className="landing-wrap">
          <div className="landing-copy landing-copy--row">
            <h2 id="landing-map">Bản đồ năm ga mở dần theo giờ học</h2>
            <p>
              Mỗi phút tập trung đưa tàu tới gần ga kế tiếp. Tên ga và vùng đất quanh đó
              chỉ hiện khi tàu tới nơi.
            </p>
          </div>
          <div className="landing-map" inert>
            <TopDownMap journey={firstLeg} carriages={carriages} ownId="landing" />
          </div>
        </div>
      </section>

      <section className="landing-close ticket-stub-surface" aria-labelledby="landing-close">
        <div className="landing-wrap landing-close__inner">
          <h2 id="landing-close">Chuyến đầu tiên chỉ cần một mục tiêu</h2>
          <p>Mở ngay trên trình duyệt. Đăng nhập sau nếu bạn muốn học tiếp trên máy khác.</p>
          <button type="button" className="primary" onClick={onEnter}>Bắt đầu học</button>
        </div>
      </section>
    </main>

    <footer className="landing-footer ticket-stub-surface">
      <div className="landing-wrap landing-footer__inner">
        <span className="brand"><span className="brand-icon" aria-hidden="true"><TrainIcon /></span> Viễn Du</span>
        <nav aria-label="Các phần của trang">
          <a href="#ve">Tấm vé</a>
          <a href="#tap-trung">Màn tập trung</a>
          <a href="#on-tap">Ôn tập</a>
          <a href="#ban-do">Bản đồ</a>
        </nav>
      </div>
    </footer>
  </div>;
}
