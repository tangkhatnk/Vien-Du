import { memo, useEffect, useId, useRef, useState } from "react";
import { mapGeometry, stopIndices as stops } from "./mapGeometry";
import { MapScenery, OverheadStationFootprint } from "./mapScenery";
import { explorationProgress } from "./exploration";
import { MapFog } from "./MapFog";
import type { Journey } from "../../backend/src/adventure/domain";
import "./fog.css";
import { LocateIcon, TrainIcon } from "./icons";

type Carriage = { id: string; name: string; color: string };
const names = [
  "Ga Khởi đầu",
  "Đồng cỏ Gió",
  "Rừng Sương mù",
  "Đèo Ánh sao",
  "Thành phố Bình minh",
];
const stationRoofColors = ["#4f6f8f", "#5f7f6a", "#6b6a58", "#8a5a4a", "#9c7a45"];

export const TopDownMap = memo(function TopDownMap({
  journey,
  carriages,
  ownId,
  draftSeconds = 0,
  targetSeconds,
}: {
  journey?: Journey;
  carriages: Carriage[];
  ownId: string;
  draftSeconds?: number;
  targetSeconds?: number;
}) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [zoom, setZoom] = useState(1);
  const [selected, setSelected] = useState<string | null>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const { route, distances, total, path, position } = mapGeometry(
    journey?.branch,
  );
  const progress = explorationProgress(journey, draftSeconds, targetSeconds);
  const stage = progress.station;
  const fraction = progress.fraction;
  const distance =
    distances[stops[stage]] +
    (stage < 4
      ? fraction * (distances[stops[stage + 1]] - distances[stops[stage]])
      : 0);
  const futureStations = stops.slice(1).map((stop) => ({
    x: route[stop][0],
    y: route[stop][1],
    distance: distances[stop],
  }));
  const exploration = Math.min(
    1,
    Math.max(
      0,
      (distance - distances[stops[0]]) /
        (distances[stops[4]] - distances[stops[0]]),
    ),
  );
  const engine = position(distance);
  const initialTrain = useRef(engine);
  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const frame = requestAnimationFrame(() => {
      element.scrollTo({
        left: initialTrain.current.x / 1100 * element.scrollWidth - element.clientWidth / 2,
        top: initialTrain.current.y / 650 * (element.querySelector("svg")?.clientHeight ?? 0) - element.clientHeight / 2,
        behavior: "auto",
      });
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  const current =
    carriages.find((car) => car.id === selected) ??
    carriages.find((car) => car.id === ownId) ??
    carriages[0];
  const coast = journey?.branch === "coast";
  function locate() {
    const element = viewport.current;
    if (!element) return;
    element.scrollTo({
      left: (engine.x / 1100) * element.scrollWidth - element.clientWidth / 2,
      top:
        (engine.y / 650) * (element.querySelector("svg")?.clientHeight ?? 0) -
        element.clientHeight / 2,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  }
  return (
    <section
      className="overhead-map panel"
      aria-label="Bản đồ tiến trình từ trên xuống"
    >
      <div className="overhead-toolbar">
        <div>
          <small>Góc nhìn từ trên xuống</small>
          <h2>Một đoàn tàu, một hành trình</h2>
        </div>
        <div className="overhead-controls" aria-label="Điều khiển bản đồ">
          <button
            aria-label="Thu nhỏ bản đồ"
            disabled={zoom <= 1}
            onClick={() => setZoom((v) => Math.max(1, v - 0.25))}
          >
            −
          </button>
          <span aria-live="polite">{Math.round(zoom * 100)}%</span>
          <button
            aria-label="Phóng to bản đồ"
            disabled={zoom >= 2}
            onClick={() => setZoom((v) => Math.min(2, v + 0.25))}
          >
            +
          </button>
          <button onClick={locate}><LocateIcon /> Tìm tàu</button>
        </div>
      </div>
      <p className="overhead-hint">
        {carriages.length} toa · 1 đầu tàu · Kéo thanh cuộn để khám phá, chọn
        toa để xem tên.
      </p>
      <div
        className="overhead-viewport"
        ref={viewport}
        tabIndex={0}
        aria-label="Vùng bản đồ có thể cuộn ngang"
      >
        <svg
          className="overhead-world"
          style={{ width: `${zoom * 100}%`, minWidth: 760 * zoom }}
          viewBox="0 0 1100 650"
          role="group"
          aria-label={`Bản đồ khám phá: tàu có ${carriages.length} toa, đang ở ${names[stage]}; vùng chưa tới được phủ sương`}
        >
          <defs>
            {/* A survey graticule: the map reads as a night rail chart. */}
            <pattern id={`${id}-graticule`} width="55" height="55" patternUnits="userSpaceOnUse">
              <path d="M55 0H0V55" fill="none" stroke="#c9d6e6" strokeWidth="1" />
            </pattern>
          </defs>
          <rect className="map-paper" width="1100" height="650" rx="24" fill="#13233a" />
          <path d="M-20 62 Q150 -24 324 45 T657 38 Q845 5 1120 52 V650 H-20Z" fill="#1d3b4c" />
          <path d="M-20 155 Q172 92 339 143 T682 130 Q894 95 1120 156 V650 H-20Z" fill="#22444f" opacity=".55" />
          <path d="M-20 462 Q197 398 367 458 T718 438 Q930 393 1120 450 V650 H-20Z" fill="#183449" opacity=".55" />
          {coast ? (
            <g className="map-coast" aria-hidden="true">
              <path d="M930 -15 Q820 71 884 154 Q922 204 984 234 Q1040 266 1003 352 Q966 441 1029 510 Q1058 545 1120 554 V-15Z" fill="#0f2236" />
              <path d="M920 -12 Q811 73 875 158 Q915 210 976 239 Q1028 267 992 355 Q956 443 1019 515" fill="none" stroke="#4b5f6d" strokeWidth="29" strokeLinecap="round" />
              <path d="M930 -12 Q821 72 886 154 Q926 205 986 232 Q1037 262 1002 352 Q965 439 1027 511" fill="none" stroke="#c9d6e6" strokeWidth="3" strokeLinecap="round" opacity=".55" />
              <path d="M1034 112q24 10 46 0M1033 126q17 7 34 0M1036 417q24 10 47 0M1043 433q17 7 34 0" fill="none" stroke="#5d86a8" strokeWidth="2.5" strokeLinecap="round" opacity=".8" />
              <path d="M978 514q25-12 43-2t32 2v24q-35 17-77-2Z" fill="#4b5f6d" opacity=".9" />
            </g>
          ) : (
            <g className="map-lakes" aria-hidden="true">
              <path d="M394 399 Q424 354 491 367 Q545 351 592 389 Q622 417 574 438 Q521 459 453 439 Q398 433 394 399Z" fill="#2c5266" />
              <path d="M410 394 Q441 367 494 377 Q545 364 579 391 Q601 409 564 425 Q514 441 460 426 Q421 423 410 394Z" fill="#10263d" />
              <path d="M432 392q36-13 69-4M483 418q30 7 52 0" fill="none" stroke="#c9d6e6" strokeWidth="2" strokeLinecap="round" opacity=".5" />
              <path d="M287 426 Q337 402 384 413 T431 404" fill="none" stroke="#10263d" strokeWidth="7" strokeLinecap="round" />
              <path d="M287 423 Q337 399 384 410 T431 401" fill="none" stroke="#5d86a8" strokeWidth="1.5" strokeLinecap="round" opacity=".7" />
            </g>
          )}
          <MapScenery kind="overview" coast={coast} />
          <rect width="1100" height="650" rx="24" fill={`url(#${id}-graticule)`} opacity=".07" pointerEvents="none" />
          <g aria-hidden="true">
            {stage >= 4 && (
              <text x="40" y="58" className="overhead-region">
                VIỄN DU · MIỀN BÌNH MINH
              </text>
            )}
            {stage >= 1 && (
              <text x="85" y="375" className="overhead-region">
                NÚI MÂY
              </text>
            )}
            {stage >= 2 && (
              <text x="470" y="465" className="overhead-region">
                HỒ ÊM
              </text>
            )}
            {coast && stage >= 3 && (
              <text
                x="977"
                y="98"
                className="overhead-region"
                transform="rotate(12 977 98)"
              >
                BỜ BIỂN
              </text>
            )}
          </g>
          <path
            className="map-rail-layer map-rail-bed"
            d={path}
            pathLength={total}
            fill="none"
            stroke="#0b1520"
            strokeWidth="34"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            className="map-rail-layer map-rail-sleepers"
            d={path}
            pathLength={total}
            fill="none"
            stroke="#3a5d86"
            strokeWidth="28"
            strokeDasharray="2 13"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            className="map-rail-layer map-rail-runner"
            d={path}
            pathLength={total}
            fill="none"
            stroke="#2a3a4c"
            strokeWidth="13"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            className="map-rail-layer map-rail-progress"
            d={path}
            pathLength={total}
            fill="none"
            stroke="#f2b544"
            strokeWidth="7"
            strokeDasharray={`${Math.min(total, distance)} ${total}`}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <MapFog
            id={id}
            path={path}
            distance={distance}
            total={total}
            stations={futureStations}
            progress={exploration}
          />
          {stops.slice(0, stage + 1).map((stop, i) => {
            const [x, y] = route[stop];
            return (
              <g key={stop} className="map-station-marker" aria-label={`${names[i]}: đã khám phá`}>
                <OverheadStationFootprint
                  x={x + 55}
                  y={y - 35}
                  scale={0.52}
                  roofColor={stationRoofColors[i]}
                />
                <circle cx={x} cy={y} r="22" fill="#13233a" stroke="#f2b544" strokeWidth="3" />
                <circle cx={x} cy={y} r="15" fill="#1e3a5f" />
                <text x={x} y={y + 5} textAnchor="middle" className="map-station-number">
                  {i + 1}
                </text>
                <rect x={x - 86} y={y + 27} width="172" height="32" rx="6" fill="#13233a" stroke="#3a5d86" strokeWidth="1.5" />
                <text x={x} y={y + 49} textAnchor="middle" className="map-station-name">{names[i]}</text>
              </g>
            );
          })}
          <g
            className="map-engine"
            transform={`translate(${engine.x} ${engine.y}) rotate(${engine.angle})`}
            aria-label="Đầu tàu"
          >
            <ellipse cx="3" cy="15" rx="30" ry="18" fill="#050b14" opacity=".4" />
            <circle cx="-15" cy="12" r="7" fill="#0b1520" stroke="#6d87a0" strokeWidth="2" />
            <circle cx="15" cy="12" r="7" fill="#0b1520" stroke="#6d87a0" strokeWidth="2" />
            <rect x="-27" y="-18" width="54" height="34" rx="11" fill="#274a74" stroke="#efe6d2" strokeWidth="2.5" />
            <rect x="-21" y="-12" width="21" height="24" rx="6" fill="#1e3a5f" />
            <path d="M-18-15h14M-18 13h14" stroke="#f2b544" strokeWidth="2" strokeLinecap="round" opacity=".75" />
            <rect x="4" y="-11" width="19" height="21" rx="9" fill="#3a5d86" stroke="#1e3a5f" strokeWidth="1.5" />
            <circle cx="13.5" cy="-0.5" r="4" fill="#0b1520" stroke="#8fa6c0" strokeWidth="1.2" />
            <path d="M26-9 Q37 0 26 9Z" fill="#1e3a5f" stroke="#efe6d2" strokeWidth="2" />
            <circle cx="29" cy="0" r="5" fill="#f2b544" opacity=".3" />
            <circle cx="29" cy="0" r="3" fill="#f2b544" />
          </g>
          {carriages.map((car, i) => {
            const p = position(distance - (i + 1) * 49);
            return (
              <g
                key={car.id}
                transform={`translate(${p.x} ${p.y}) rotate(${p.angle})`}
                role="button"
                tabIndex={0}
                aria-label={`Toa ${i + 1}: ${car.name}${car.id === ownId ? ", của bạn" : ""}`}
                aria-pressed={current?.id === car.id}
                onClick={() => setSelected(car.id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setSelected(car.id);
                  }
                }}
                className="overhead-car"
              >
                <ellipse cx="1" cy="14" rx="27" ry="15" fill="#050b14" opacity=".38" />
                <circle cx="-14" cy="12" r="6" fill="#0b1520" stroke="#6d87a0" strokeWidth="2" />
                <circle cx="14" cy="12" r="6" fill="#0b1520" stroke="#6d87a0" strokeWidth="2" />
                <rect
                  className="overhead-car-body"
                  x="-22"
                  y="-17"
                  width="44"
                  height="33"
                  rx="10"
                  fill={car.color}
                  stroke={current?.id === car.id ? "#f2b544" : "#efe6d2"}
                  strokeWidth={current?.id === car.id ? 3.5 : 2}
                />
                <rect x="-16" y="-11" width="32" height="22" rx="6" fill="#050b14" opacity=".22" />
                <path d="M-15-13.5h5m4 0h5m4 0h5M-15 12.5h5m4 0h5m4 0h5" stroke="#f2b544" strokeWidth="1.8" strokeLinecap="round" opacity=".7" />
                <circle cx="0" cy="-0.5" r="8" fill="#13233a" stroke="#efe6d2" strokeWidth="1" />
                <text y="3.5" textAnchor="middle" className="map-car-number">
                  {i + 1}
                </text>
              </g>
            );
          })}
          <g transform="translate(1034 555)" aria-hidden="true">
            <circle r="29" fill="#13233a" stroke="#3a5d86" strokeWidth="1.5" />
            <path d="M0 -18 L8 10 L0 5 L-8 10Z" fill="#f4efe2" />
            <text y="-34" textAnchor="middle" fontSize="13" fill="#bccada">
              BẮC
            </text>
          </g>
        </svg>
      </div>
      <div className="overhead-status" aria-live="polite">
        <strong>{names[stage]}</strong>
        <span>
          {stage === 4
            ? "Đã đến đích"
            : `${Math.round(fraction * 100)}% đến trạm kế tiếp`}
        </span>
        <span>Ngã rẽ: {coast ? "Bờ biển" : "Qua núi"}</span>
      </div>
      <div className="overhead-exploration-progress">
        <div>
          <strong>Tiến độ khám phá</strong>
          <span>Đã mở {stage + 1}/5 trạm</span>
        </div>
        <progress
          value={Math.min(4, stage + fraction)}
          max={4}
          aria-label="Tiến độ khám phá hành trình"
          aria-valuetext={`${stage + 1} trên 5 trạm đã mở${stage < 4 ? `, ${Math.round(fraction * 100)} phần trăm tới trạm kế tiếp` : ""}`}
        />
        <small>{stage === 4 ? "Toàn bộ tuyến đường đã được khám phá." : "Tuyến và cảnh quan phía trước vẫn được che bởi sương."}</small>
      </div>
      <div className="overhead-carriages" aria-label="Danh sách toa tàu">
        {carriages.map((car, i) => (
          <button
            key={car.id}
            aria-pressed={current?.id === car.id}
            onClick={() => setSelected(car.id)}
          >
            <i style={{ background: car.color }} />
            Toa {i + 1}
            {car.id === ownId ? " · Bạn" : ""}
          </button>
        ))}
      </div>
      {current && (
        <p className="overhead-selected">
          <TrainIcon /> <strong>{current.name}</strong>
          {current.id === ownId ? " · Toa của bạn" : " · Thành viên đoàn"}
          <span>
            Vị trí toa {carriages.indexOf(current) + 1} / {carriages.length}
          </span>
        </p>
      )}
      {draftSeconds > 0 && (
        <p className="overhead-hint">
          Vị trí gồm thời gian học của phiên này; tiến độ chính thức được lưu
          khi kết thúc phiên.
        </p>
      )}
      <div className="overhead-legend">
        <span><i className="fog-legend-known" /> Vùng đã khám phá</span>
        <span><i className="fog-legend-hidden" /> Sương che vùng chưa tới</span>
        <span><i className="fog-legend-route" /> Tuyến đã đi</span>
      </div>
    </section>
  );
});
