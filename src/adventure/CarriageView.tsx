import { useId } from "react";
import type { Snapshot } from "../../backend/src/adventure/domain";
import { Heading } from "./AdventurePageParts";
import { CarriageInterior } from "./CarriageInterior";
import { BookIcon, CheckIcon, PlantIcon, StarIcon } from "./icons";
import { MapArt } from "./MapArt";
import type { SessionHistoryEntry } from "./storage";
import "./carriage.css";

const colors = [
  { value: "#398575", name: "Xanh lá" },
  { value: "#d98b55", name: "Cam đất" },
  { value: "#7384b3", name: "Xanh tím" },
  { value: "#b97186", name: "Hồng" },
];

const decors = [
  { value: "plant", name: "Chậu cây", icon: <PlantIcon /> },
  { value: "books", name: "Sách", icon: <BookIcon /> },
  { value: "stars", name: "Ngôi sao", icon: <StarIcon /> },
];

export function CarriageView({
  carriage,
  carriageName,
  setCarriageName,
  sessions,
  minutesTotal,
  busy,
  onCustomize,
}: {
  carriage: Snapshot["person"] | undefined;
  carriageName: string;
  setCarriageName: (name: string) => void;
  sessions: SessionHistoryEntry[];
  minutesTotal: number;
  busy: boolean;
  onCustomize: (color?: string, decor?: string) => void;
}) {
  const art = `cabin-art-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const station = carriage?.journey.station ?? 0;
  const coast = carriage?.journey.branch === "coast";
  const quizzed = sessions.filter((session) => session.quiz).length;
  const level = Math.floor(minutesTotal / 60) + 1;
  return (
    <>
      <Heading
        title={carriage?.name ?? "Toa của tôi"}
        text="Toa tàu luôn đi cùng bạn, kể cả khi bạn chuyển hoặc rời đoàn."
      />
      {/* The postcards in the cabin are cut from this drawing. */}
      <svg className="art-source" aria-hidden="true"><defs><MapArt id={art} coast={coast} /></defs></svg>
      <section className="carriage" aria-label="Toa của bạn">
        <div className="carriage__view">
          <CarriageInterior color={carriage?.color} decor={carriage?.decor} station={station} coast={coast} sessions={sessions.length} art={art} />
        </div>
        <div className="carriage__tools">
          <div className="carriage__tool">
            <h2 id="carriage-color">Màu toa</h2>
            <div className="swatches" role="group" aria-labelledby="carriage-color">
              {colors.map(({ value, name }) => <button
                key={value}
                type="button"
                style={{ background: value }}
                aria-label={name}
                aria-pressed={carriage?.color === value}
                disabled={busy}
                onClick={() => onCustomize(value)}
              >{carriage?.color === value ? <CheckIcon /> : null}</button>)}
            </div>
          </div>
          <div className="carriage__tool">
            <h2 id="carriage-decor">Góc cửa sổ</h2>
            <div className="choice-row" role="group" aria-labelledby="carriage-decor">
              {decors.map(({ value, name, icon }) => <button
                key={value}
                type="button"
                aria-pressed={carriage?.decor === value}
                disabled={busy}
                onClick={() => onCustomize(undefined, value)}
              >{icon} {name}</button>)}
            </div>
          </div>
          <form className="carriage__tool" onSubmit={(event) => { event.preventDefault(); onCustomize(); }}>
            <h2><label htmlFor="carriage-name">Tên toa</label></h2>
            <div className="carriage__name">
              <input
                id="carriage-name"
                maxLength={60}
                placeholder={carriage?.name}
                value={carriageName}
                onChange={(event) => setCarriageName(event.target.value)}
              />
              <button type="submit" disabled={busy}>Lưu tên toa</button>
            </div>
          </form>
        </div>
      </section>
      <section className="carriage-log" aria-labelledby="carriage-log-title">
        <h2 id="carriage-log-title">Kệ kỷ niệm</h2>
        <dl>
          <div><dt>Cấp toa</dt><dd>{level}</dd><dd className="carriage-log__note">{minutesTotal} XP, thêm {level * 60 - minutesTotal} XP để lên cấp</dd></div>
          <div><dt>Bưu thiếp</dt><dd>{station + 1}/5</dd><dd className="carriage-log__note">Mỗi ga đã tới là một tấm trên vách</dd></div>
          <div><dt>Chuyến đã đi</dt><dd>{sessions.length}</dd><dd className="carriage-log__note">{sessions.length ? "Đã nhận biển tên lữ hành" : "Hoàn thành một phiên để nhận biển tên"}</dd></div>
          <div><dt>Dấu ấn hiểu bài</dt><dd>{quizzed}</dd><dd className="carriage-log__note">Phiên đã làm quiz</dd></div>
        </dl>
        <p>Trang trí không cộng điểm. 1 phút học hợp lệ là 1 XP, và nghỉ hay xao nhãng không làm mất XP.</p>
      </section>
    </>
  );
}
