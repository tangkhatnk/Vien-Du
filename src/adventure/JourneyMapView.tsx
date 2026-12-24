import { useId, type ComponentProps } from "react";
import { date, stationStories, stations } from "./adventureFormat";
import { Heading } from "./AdventurePageParts";
import { explorationProgress } from "./exploration";
import { focused, type ActiveTrip } from "./focus";
import { MountainIcon, WaveIcon } from "./icons";
import { JourneyView } from "./JourneyView";
import { StopPostcard } from "./MapArt";

export function JourneyMapView({
  journey,
  trainCars,
  owner,
  mapActive,
  mode,
  pendingSoloSeconds,
  mapProgress,
  busy,
  needsLogin,
  onVote,
}: {
  journey: ComponentProps<typeof JourneyView>["journey"];
  trainCars: ComponentProps<typeof JourneyView>["carriages"];
  owner: string;
  mapActive: ActiveTrip | null;
  mode: "solo" | "group";
  pendingSoloSeconds: number;
  mapProgress: ReturnType<typeof explorationProgress>;
  busy: boolean;
  needsLogin: boolean;
  onVote: (branch: "mountain" | "coast") => void;
}) {
  const art = `journey-art-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <>
      <Heading
        title="Bản đồ hành trình"
        text="Mỗi phút tập trung tô màu thêm một đoạn đường, từ làng quê tới thành phố."
      />
      <JourneyView
        journey={journey}
        carriages={trainCars}
        ownId={owner}
        draftSeconds={mapActive ? focused(mapActive) : 0}
        targetSeconds={mapActive?.target}
        mapArtId={art}
      />
      {mode === "solo" && pendingSoloSeconds > 0 && <p className="overhead-hint">Vùng đã mở được lưu trên thiết bị. Phiên chưa đồng bộ sẽ được máy chủ xác nhận khi có mạng.</p>}
      <ol className="stop-cards" aria-label="Năm ga trên tuyến">
        {stations.map((name, i) => {
          const reached = i <= mapProgress.station;
          const here = i === mapProgress.station;
          return <li key={name} className={`stop-card${here ? " stop-card--here" : reached ? "" : " stop-card--ahead"}`}>
            <StopPostcard art={art} stop={i} painted={reached} />
            <div className="stop-card__text">
              <small>{here ? `Bạn đang ở đây · ${Math.floor(mapProgress.remainingSeconds / 60)} phút tích lũy` : reached ? "Đã tới" : "Chưa tới"}</small>
              <h3>{reached ? name : `Ga ${i + 1}`}</h3>
              <p>{reached ? stationStories[i] : "Học thêm để biết tên ga và câu chuyện ở đây."}</p>
            </div>
          </li>;
        })}
      </ol>
      {journey?.voteUntil && (
        <section className="panel">
          <h2>Chọn ngã rẽ của hành trình</h2>
          <p>
            Hết hạn {date(journey.voteUntil)}. Nếu hòa hoặc không ai bầu, tàu đi qua núi.
          </p>
          <div className="choice-row">
            {(["mountain", "coast"] as const).map((branch) => (
              <button
                key={branch}
                aria-pressed={journey.votes[owner] === branch}
                className={
                  journey.votes[owner] === branch ? "selected" : ""
                }
                disabled={busy || needsLogin}
                onClick={() => onVote(branch)}
              >
                {branch === "mountain" ? <><MountainIcon /> Qua núi</> : <><WaveIcon /> Ven biển</>}
              </button>
            ))}
          </div>
        </section>
      )}
      <p className="muted">
        Tuyến hiện tại:{" "}
        {journey?.branch === "coast" ? "Ven biển" : "Qua núi"} · 1 phút học hợp lệ = 1 đơn vị tiến độ. Phần dư ở đích vẫn được giữ.
      </p>
    </>
  );
}
