import { useCallback, useImperativeHandle, useRef, useState, type FocusEvent, type MouseEvent, type Ref } from "react";
import { Check, FileText } from "lucide-react";
import { stations } from "../adventure/adventureFormat";
import { BoardingTicket } from "../adventure/BoardingTicket";
import { FlipClock } from "../adventure/FlipClock";
import { TrainIcon } from "../adventure/icons";
import { SCENE_ENGINE_CENTER_X } from "../adventure/sceneMotion";
import { ThemeToggle, useTheme } from "../adventure/theme";
import { JourneyPoster } from "../adventure/JourneyPoster";
import { TrainScene } from "../adventure/TrainScene";
import "../adventure/journeyHero.css";
import "../adventure/quietFocusCanvas.css";
import { RIDE_CLOCK, RIDE_STOP_GAP, RIDE_STOPS } from "./rideModel";
import { goToSection, useRide } from "./useRide";
import "./landing.css";

// The carriage a new learner starts with, and a first trip as the app would show it.
const carriages = [{ id: "landing", name: "Toa Mây", color: "#398575" }];
const goal = "Hiểu pha sáng và pha tối của quang hợp";
const firstLeg = {
  seconds: 900, station: 0, threshold: 1800, remaining: 900, branch: "mountain" as const,
  votes: {}, voteUntil: null, journal: [],
};

const landmarks = RIDE_STOPS.map((stop, index) => ({
  worldX: SCENE_ENGINE_CENTER_X + (index + 1) * RIDE_STOP_GAP,
  title: stop.sign,
  detail: `Trạm ${index + 1}/${RIDE_STOPS.length}`,
}));

/** Holds its own state, so a falling clock does not re-render the page around it. */
function StageClock({ control }: { control: Ref<(seconds: number) => void> }) {
  const [seconds, setSeconds] = useState<number>(RIDE_CLOCK.from);
  useImperativeHandle(control, () => setSeconds, []);
  return <FlipClock seconds={seconds} label="Lượt học còn lại" motionAllowed={false} />;
}

/** The front door for first-time web visitors: what Viễn Du is, shown with its own screens. */
export default function LandingPage({ onEnter }: { onEnter: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const clock = useRef<(seconds: number) => void>(null);
  const { theme } = useTheme();
  useRide(root, useCallback((seconds: number) => clock.current?.(seconds), []));
  const follow = (event: MouseEvent<HTMLElement>) => {
    const link = (event.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!link) return;
    event.preventDefault();
    goToSection(link.hash.slice(1));
  };
  // Tabbing back to the hero's button from further down the ride brings its stop back too.
  const revealHero = (event: FocusEvent<HTMLElement>) => {
    if (event.currentTarget.matches(":focus-visible")) goToSection("landing-main");
  };
  // The ride ends at the other time of day: dusk by day, dawn by night.
  const later = theme === "dark" ? "art-day" : "art-night";
  return <div className="adventure landing" ref={root}>
    <a className="landing-skip" href="#landing-main">Bỏ qua tới nội dung</a>
    <header className="topbar journey-surface">
      <a className="brand" href="/">
        <span className="brand-icon" aria-hidden="true"><TrainIcon /></span>
        <span className="brand-name">Viễn Du</span>
      </a>
      <nav aria-label="Giới thiệu" onClick={follow}>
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
      <div className="ride"><div className="ride__stage">
      {/* A picture here: its carriage and zoom buttons belong to the app. */}
      <div className="ride__scene" inert>
        <TrainScene carriages={carriages} ownId="landing" running={false} fogStrength={0} motionAllowed={false} landmarks={landmarks} />
        <div className={`ride__dusk ${later}`}>
          <TrainScene carriages={carriages} ownId="landing" running={false} fogStrength={0} motionAllowed={false} landmarks={landmarks} />
        </div>
        <div className="ride__fog" />
      </div>

      <section className="landing-hero" aria-labelledby="landing-title">
        <div className="landing-wrap landing-hero__sign">
          <h1 id="landing-title">Giúp học sinh tập trung học</h1>
          <p>
            Mỗi buổi học là một chuyến tàu. Bạn đặt mục tiêu, tàu chạy khi bạn học
            và vào ga khi hết giờ.
          </p>
          <div className="landing-hero__action">
            <button type="button" className="primary" onClick={onEnter} onFocus={revealHero}>Bắt đầu học</button>
            <span>Từ 1 đến 240 phút, không cần tài khoản</span>
          </div>
        </div>
      </section>

      <section className="landing-section" id="ve" aria-labelledby="landing-ticket">
        <div className="landing-wrap landing-split">
          <div className="landing-copy">
            <h2 id="landing-ticket" tabIndex={-1}>Tấm vé cho mỗi buổi học</h2>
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
          <div className="landing-ticket ride__card" inert>
            <BoardingTicket goal={goal} topicName="Sinh học" minutes={45} breakCount={2} breakMinutes={5}
              station={stations[0]} branch="mountain" carriageName={carriages[0].name} mode="solo" />
          </div>
        </div>
      </section>

      <section className="landing-section landing-section--raised" id="tap-trung" aria-labelledby="landing-focus">
        <div className="landing-wrap">
          <div className="landing-copy landing-copy--row">
            <h2 id="landing-focus" tabIndex={-1}>Đồng hồ chạy theo giờ thật</h2>
            <p>
              Mỗi lần rời màn hình học được tính là một lần xao nhãng, và sương phủ kín cảnh
              tàu cho tới khi bạn quay lại. Giờ nghỉ đã đặt thì không tính.
            </p>
          </div>
          <div className="landing-stage quiet-focus-canvas__stage ride__card" inert>
            <div className="quiet-focus-canvas__scene">
              <TrainScene carriages={carriages} ownId="landing" running={false} fogStrength={0} coast motionAllowed={false} />
            </div>
            <div className="quiet-focus-canvas__panel">
              <p className="landing-stage__goal">{goal}</p>
              <p>Lượt học 1/3</p>
              <StageClock control={clock} />
              <p className="landing-stage__away">Bạn đang rời màn hình học · đồng hồ vẫn chạy</p>
            </div>
          </div>
        </div>
      </section>

      <section className="landing-section" id="on-tap" aria-labelledby="landing-review">
        <div className="landing-wrap landing-split landing-split--media-first">
          <div className="landing-copy">
            <h2 id="landing-review" tabIndex={-1}>Câu hỏi ôn tập từ tài liệu của bạn</h2>
            <p>
              Thêm ghi chú, PDF hoặc ảnh chụp vở. Khi có mạng, AI soạn câu hỏi
              từ phần bạn đã kiểm tra.
            </p>
            <ul className="landing-points">
              <li>Chữ trong ảnh và PDF quét được đọc ngay trên máy, cả tiếng Việt và tiếng Anh.</li>
              <li>Câu trả lời sai cho biết phần cần ôn lại và được lưu trong nhật ký buổi học.</li>
            </ul>
          </div>
          <div className="landing-review ride__card" inert>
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
          <div className={`landing-copy landing-copy--row ${later}`}>
            <h2 id="landing-map" tabIndex={-1}>Bản đồ năm ga tô màu theo giờ học</h2>
            <p>
              Mỗi phút tập trung đưa tàu đi tiếp và tô màu thêm một đoạn đường. Tên ga
              chỉ hiện khi tàu tới nơi.
            </p>
          </div>
          <div className="landing-map ride__card" inert>
            <JourneyPoster journey={firstLeg} carriages={carriages} ownId="landing" />
          </div>
        </div>
      </section>

      </div></div>

      <section className="landing-close" aria-labelledby="landing-close">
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
        <nav aria-label="Các phần của trang" onClick={follow}>
          <a href="#ve">Tấm vé</a>
          <a href="#tap-trung">Màn tập trung</a>
          <a href="#on-tap">Ôn tập</a>
          <a href="#ban-do">Bản đồ</a>
        </nav>
      </div>
    </footer>
  </div>;
}
