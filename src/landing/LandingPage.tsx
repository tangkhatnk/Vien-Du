import { ArrowRight, Clock, Coffee, ListChecks, NotebookPen, ScanText, UserRound } from "lucide-react";
import { stations } from "../adventure/adventureFormat";
import { ThemeToggle } from "../adventure/theme";
import heroWide from "./photos/desert-train-1280.webp";
import heroNarrow from "./photos/desert-train-960.webp";
import carriageWindow from "./photos/carriage-window.webp";
import fieldFromTrain from "./photos/field-from-train.webp";
import studyNotes from "./photos/study-notes.webp";
import "@fontsource/big-shoulders-display/600";
import "./landing.css";

const icon = { className: "landing-icon", strokeWidth: 1.75, "aria-hidden": true } as const;

const steps = [
  {
    title: "Lấy vé",
    text: "Viết điều bạn muốn học hôm nay, chọn môn và thời lượng. Vé ghi mã chuyến, ga hiện tại, giờ học và giờ nghỉ.",
  },
  {
    title: "Tàu chạy khi bạn học",
    text: "Đồng hồ chạy theo giờ thật. Rời màn học được tính một lần xao nhãng, sương phủ kín cảnh tàu cho tới khi bạn quay lại.",
  },
  {
    title: "Cập ga, ghi nhật ký",
    text: "Hết giờ, tàu vào ga. Nhật ký ghi thời gian tập trung hợp lệ, số lần xao nhãng và điểm câu hỏi ôn tập.",
  },
];

const materialPoints = [
  {
    icon: <ScanText {...icon} />,
    title: "Đọc chữ ngay trên máy",
    text: "PDF scan tới 20 trang và ảnh PNG, JPG, WebP, BMP. Nhận chữ tiếng Việt và tiếng Anh, không cần mạng.",
  },
  {
    icon: <ListChecks {...icon} />,
    title: "Câu hỏi bám đúng nguồn",
    text: "Khi có mạng, AI soạn câu hỏi từ phần tài liệu bạn đã duyệt. Tài liệu chưa duyệt không được dùng làm nguồn.",
  },
  {
    icon: <NotebookPen {...icon} />,
    title: "Biết phần nào cần ôn",
    text: "Câu trả lời sai chỉ ra phần kiến thức cần ôn lại, ngay trong nhật ký của phiên đó.",
  },
];

const credits = [
  { by: "Kabelleger / David Gubler", licence: "CC BY-SA 3.0", page: "https://commons.wikimedia.org/wiki/File:ONCF_DH_370_with_passenger_train_near_Oued-Metlili.jpg" },
  { by: "Ciara Ní Riain", licence: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Train_window_view_Norway.jpg" },
  { by: "IssamBarhoumi", licence: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Train_in_the_field.jpg" },
  { by: "Shixart1985", licence: "CC BY 2.0", page: "https://commons.wikimedia.org/wiki/File:Hands_holding_an_open_book_as_someone_writes_in_a_notebook_surrounded_by_scattered_pages.jpg" },
];

/** The front door for first-time web visitors: what Viễn Du is, how a trip works, one way in. */
export default function LandingPage({ onEnter }: { onEnter: () => void }) {
  return <div className="landing">
    <a className="landing-skip" href="#landing-main">Bỏ qua tới nội dung</a>
    <header className="landing-top">
      <div className="landing-wrap landing-top__bar">
        <span className="landing-brand">Viễn Du</span>
        <nav className="landing-top__nav" aria-label="Giới thiệu">
          <a href="#cach-hoc">Cách học</a>
          <a href="#nam-ga">Năm ga</a>
          <a href="#tai-lieu">Tài liệu</a>
        </nav>
        <div className="landing-top__actions">
          <ThemeToggle />
          <button type="button" className="landing-btn landing-btn--night" onClick={onEnter}>
            Vào hành trình <ArrowRight {...icon} />
          </button>
        </div>
      </div>
    </header>

    <main id="landing-main" tabIndex={-1}>
      <section className="landing-hero" aria-labelledby="landing-title">
        <img
          className="landing-hero__photo"
          src={heroWide}
          srcSet={`${heroNarrow} 960w, ${heroWide} 1280w`}
          sizes="100vw"
          width={1280}
          height={790}
          alt="Đoàn tàu khách đỏ kem uốn mình qua vùng đồi khô dưới trời xanh"
          fetchPriority="high"
        />
        <div className="landing-wrap landing-hero__inner">
          <div className="landing-hero__copy">
            <h1 id="landing-title" className="landing-display">Học từng chặng,<br />đi thật xa.</h1>
            <span className="landing-hero__rule" aria-hidden="true" />
            <p>
              Viễn Du là ứng dụng học tập trung cho học sinh. Mỗi phiên học là một chuyến tàu:
              bạn đặt mục tiêu, tàu chạy khi bạn học và cập ga mới khi bạn học đủ.
            </p>
          </div>
          <div className="landing-ticket">
            <dl>
              <div>
                <Clock {...icon} />
                <dt>Thời lượng</dt>
                <dd>1 đến 240 phút</dd>
              </div>
              <div>
                <Coffee {...icon} />
                <dt>Nghỉ giữa giờ</dt>
                <dd>Tối đa 10 lần</dd>
              </div>
              <div>
                <UserRound {...icon} />
                <dt>Bắt đầu</dt>
                <dd>Không cần tài khoản</dd>
              </div>
            </dl>
            <button type="button" className="landing-btn landing-btn--lamp" onClick={onEnter}>
              Lên tàu ngay <ArrowRight {...icon} />
            </button>
          </div>
        </div>
      </section>

      <section className="landing-section" id="cach-hoc" aria-labelledby="landing-how">
        <div className="landing-wrap landing-split landing-split--media-first">
          <div className="landing-split__text">
            <h2 id="landing-how">Một phiên học là một chuyến tàu</h2>
            <ol className="landing-steps">
              {steps.map((step, index) => <li key={step.title}>
                <span className="landing-steps__number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>)}
            </ol>
          </div>
          <img className="landing-photo" src={carriageWindow} width={1280} height={812} loading="lazy" decoding="async"
            alt="Hàng ghế cam bên ô cửa sổ toa tàu nhìn ra vách núi phủ tuyết" />
        </div>
      </section>

      <section className="landing-section landing-section--night night-surface" id="nam-ga" aria-labelledby="landing-line">
        <div className="landing-wrap landing-split">
          <div className="landing-split__text">
            <h2 id="landing-line">Năm ga trên một tuyến đường</h2>
            <p className="landing-lead">
              Mỗi phút tập trung đưa tàu tới gần ga kế tiếp. Tên ga chỉ hiện khi tàu tới nơi,
              và bản đồ hành trình mở dần theo thời gian bạn học.
            </p>
            <ol className="landing-stations">
              {stations.map((name, index) => <li key={name} className={index === 0 ? "is-reached" : undefined}>
                <span className="landing-stations__number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                {index === 0
                  ? <strong className="landing-stations__name">{name}</strong>
                  : <span className="landing-stations__hidden">Ga {index + 1}: tên hiện khi tàu tới</span>}
              </li>)}
            </ol>
            <p className="landing-fact">Mỗi 60 giây học hợp lệ là 1 điểm kinh nghiệm cho toa của bạn.</p>
          </div>
          <img className="landing-photo" src={fieldFromTrain} width={1280} height={960} loading="lazy" decoding="async"
            alt="Cánh đồng hoa vàng trải dài bên thân toa tàu đỏ dưới bầu trời nhiều mây" />
        </div>
      </section>

      <section className="landing-section" id="tai-lieu" aria-labelledby="landing-material">
        <div className="landing-wrap landing-split landing-split--media-first">
          <div className="landing-split__text">
            <h2 id="landing-material">Câu hỏi ôn tập từ chính tài liệu của bạn</h2>
            <ul className="landing-points">
              {materialPoints.map((point) => <li key={point.title}>
                <span className="landing-points__icon">{point.icon}</span>
                <h3>{point.title}</h3>
                <p>{point.text}</p>
              </li>)}
            </ul>
          </div>
          <img className="landing-photo" src={studyNotes} width={1280} height={854} loading="lazy" decoding="async"
            alt="Hai bàn tay mở sách và ghi chép vào vở giữa những trang giấy rời" />
        </div>
      </section>

      <section className="landing-close" aria-labelledby="landing-close">
        <div className="landing-wrap landing-close__inner">
          <h2 id="landing-close" className="landing-display">Chuyến đầu tiên chỉ cần một mục tiêu.</h2>
          <p>Mở ngay trên trình duyệt, không cần đăng ký. Đăng nhập sau nếu bạn muốn đồng bộ giữa các thiết bị.</p>
          <button type="button" className="landing-btn landing-btn--lamp" onClick={onEnter}>
            Lên tàu ngay <ArrowRight {...icon} />
          </button>
        </div>
      </section>
    </main>

    <footer className="landing-footer">
      <div className="landing-wrap landing-footer__inner">
        <span className="landing-brand">Viễn Du</span>
        <p>
          Ảnh từ Wikimedia Commons, đã cắt và nén:{" "}
          {credits.map((credit, index) => <span key={credit.page}>
            <a href={credit.page} target="_blank" rel="noreferrer">{credit.by}</a> ({credit.licence}){index < credits.length - 1 ? "; " : "."}
          </span>)}
        </p>
      </div>
    </footer>
  </div>;
}
