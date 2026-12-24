import { memo, useEffect, useId, useRef, useState } from "react";
import type { Journey } from "../../backend/src/adventure/domain";
import { stations } from "./adventureFormat";
import { explorationProgress } from "./exploration";
import { LocateIcon } from "./icons";
import { MapArt } from "./MapArt";
import {
  MAP_CAR_STEP, MAP_HEIGHT, MAP_TRAIN_SCALE, MAP_TUNNELS, MAP_WIDTH, mapDistance, mapLevels, mapLine, mapStops,
} from "./mapGeometry";
import { CarriageArt, EngineArt, TrainPaint } from "./TrainArt";
import "./journeyPoster.css";

type Carriage = { id: string; name: string; color: string };

/** Colour runs a little ahead of the engine, so the train never stands on bare paper. */
const COLOUR_LEAD = 70;

/** The strip of land that belongs to each level of the line: [top, bottom]. */
const COLOUR_BANDS = [[490, MAP_HEIGHT + 60], [346, 490], [-60, 346]] as const;

type Place = ReturnType<typeof mapLine.position>;

/** Standing on the line, facing the way it travels. */
const onLine = ({ x, y, tilt, direction }: Place) =>
  `translate(${x.toFixed(1)} ${(y + 3).toFixed(1)}) rotate(${tilt.toFixed(1)}) scale(${direction * MAP_TRAIN_SCALE} ${MAP_TRAIN_SCALE})`;

/**
 * The journey as a map that colours itself in: the line climbs from the village to
 * the city through two tunnels, and everything beyond the train is still pencil on paper.
 */
export const JourneyPoster = memo(function JourneyPoster({
  journey,
  carriages,
  ownId,
  draftSeconds = 0,
  targetSeconds,
  artId,
}: {
  journey?: Journey;
  carriages: Carriage[];
  ownId: string;
  draftSeconds?: number;
  targetSeconds?: number;
  /** Id for the drawing, when something else on the page reuses it. */
  artId?: string;
}) {
  const own = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const art = artId ?? `${own}-art`;
  const [zoom, setZoom] = useState(1);
  const [selected, setSelected] = useState<string | null>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const { station, fraction } = explorationProgress(journey, draftSeconds, targetSeconds);
  const finished = station === mapStops.length - 1;
  const distance = mapDistance(station, fraction);
  const engine = mapLine.position(distance);
  const places = carriages.map((_, i) => mapLine.position(distance - (i + 1) * MAP_CAR_STEP));
  const atTunnel = [engine, ...places].some(({ x, inTunnel }) =>
    inTunnel || x < MAP_TUNNELS.left + MAP_CAR_STEP || x > MAP_TUNNELS.right - MAP_CAR_STEP);
  const coast = journey?.branch === "coast";
  const current = carriages.find((car) => car.id === selected) ??
    carriages.find((car) => car.id === ownId) ?? carriages[0];

  function showTrain(behavior: ScrollBehavior) {
    const element = viewport.current;
    const drawing = element?.querySelector("svg");
    if (!element || !drawing) return;
    element.scrollTo({
      left: engine.x / MAP_WIDTH * drawing.clientWidth - element.clientWidth / 2,
      top: engine.y / MAP_HEIGHT * drawing.clientHeight - element.clientHeight / 2,
      behavior,
    });
  }
  const showTrainOnOpen = useRef(showTrain);
  useEffect(() => {
    const frame = requestAnimationFrame(() => showTrainOnOpen.current("auto"));
    return () => cancelAnimationFrame(frame);
  }, []);

  return <section className="journey-poster" aria-label="Bản đồ hành trình">
    <header className="journey-poster__bar">
      <div>
        <h2>{stations[station]}</h2>
        <p aria-live="polite">
          {finished ? "Đã tới ga cuối, cả tấm bản đồ đã được tô màu" : `${Math.round(fraction * 100)}% đường tới ga kế tiếp`}
          {" · "}{coast ? "Tuyến ven biển" : "Tuyến qua núi"}
        </p>
      </div>
      <div className="overhead-controls" role="group" aria-label="Điều khiển bản đồ">
        <button type="button" aria-label="Thu nhỏ bản đồ" disabled={zoom <= 1} onClick={() => setZoom((v) => Math.max(1, v - 0.25))}>−</button>
        <span aria-live="polite">{Math.round(zoom * 100)}%</span>
        <button type="button" aria-label="Phóng to bản đồ" disabled={zoom >= 2} onClick={() => setZoom((v) => Math.min(2, v + 0.25))}>+</button>
        <button type="button" onClick={() => showTrain(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth")}>
          <LocateIcon /> Tìm tàu
        </button>
      </div>
    </header>
    <progress
      value={Math.min(4, station + fraction)}
      max={4}
      aria-label="Tiến độ khám phá hành trình"
      aria-valuetext={`${station + 1} trên 5 ga đã tới${finished ? "" : `, ${Math.round(fraction * 100)} phần trăm tới ga kế tiếp`}`}
    />
    <div className="journey-poster__viewport" ref={viewport} tabIndex={0} role="group" aria-label="Vùng bản đồ, có thể cuộn">
      <svg
        className="journey-poster__drawing"
        style={{ width: `${zoom * 100}%`, minWidth: 820 * zoom }}
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        role="group"
        aria-label={`Bản đồ: tàu có ${carriages.length} toa, đang ở ${stations[station]}; ${finished ? "cả tấm đã được tô màu" : "phần chưa tới còn là giấy chưa tô màu"}`}
      >
        <defs>
          <MapArt id={art} coast={coast} />
          <TrainPaint id={own} />
          <filter id={`${own}-pencil`} colorInterpolationFilters="sRGB">
            <feColorMatrix type="saturate" values="0" />
          </filter>
          {/* A brush edge where colour meets paper. */}
          <filter id={`${own}-brush`} filterUnits="userSpaceOnUse" x="-80" y="-80" width={MAP_WIDTH + 160} height={MAP_HEIGHT + 160} colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency=".018 .03" numOctaves="3" seed="4" />
            <feDisplacementMap in="SourceGraphic" scale="40" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <mask id={`${own}-coloured`} maskUnits="userSpaceOnUse" x="0" y="0" width={MAP_WIDTH} height={MAP_HEIGHT}>
            {finished
              ? <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="#fff" />
              : <g filter={`url(#${own}-brush)`} fill="#fff">
                {COLOUR_BANDS.map(([top, bottom], level) => {
                  if (level > engine.level) return null;
                  const reach = level < engine.level ? MAP_WIDTH + 60 : (engine.direction > 0 ? engine.x : MAP_WIDTH - engine.x) + COLOUR_LEAD;
                  // The middle level runs right to left, so it is painted from the right.
                  return <rect
                    key={top}
                    className="journey-poster__colour"
                    x={level === 1 ? MAP_WIDTH - reach : -60}
                    y={top}
                    width={reach + 60}
                    height={bottom - top + 1}
                  />;
                })}
              </g>}
          </mask>
          <mask id={`${own}-inside`} maskUnits="userSpaceOnUse" x="0" y="0" width={MAP_WIDTH} height={MAP_HEIGHT}>
            <path fill="#fff" d={`M${MAP_TUNNELS.right} 380H${MAP_WIDTH}V${MAP_HEIGHT}H${MAP_TUNNELS.right}ZM0 230H${MAP_TUNNELS.left}V510H0Z`} />
          </mask>
          <g id={`${own}-picture`}>
            <rect className="journey-poster__paper" width={MAP_WIDTH} height={MAP_HEIGHT} />
            <g className="journey-poster__pencil" filter={`url(#${own}-pencil)`}><use href={`#${art}`} /></g>
            <g mask={`url(#${own}-coloured)`}><use href={`#${art}`} /></g>
          </g>
        </defs>
        <use href={`#${own}-picture`} aria-hidden="true" />
        <g fill="none" aria-hidden="true">
          {mapLevels.map(({ path, start, length }) => distance > start && <path
            key={start}
            className="journey-poster__travelled"
            d={path}
            transform="translate(0 1.5)"
            pathLength={length}
            strokeDasharray={`${Math.min(length, distance - start)} ${length}`}
          />)}
        </g>

        {mapStops.map((stop, i) => i > station
          ? <circle key={stop.x} className="journey-poster__stop-ahead" cx={stop.x} cy={stop.y} r="11" aria-hidden="true" />
          : <g key={stop.x} className="journey-poster__stop" transform={`translate(${stop.x} ${stop.y})`} aria-label={`${stations[i]}: đã tới`} role="img">
            <circle className="journey-poster__halt" cy="1.5" r="7" />
            <g transform="translate(0 20)">
              <rect x={-stations[i].length * 4.7 - 26} width={stations[i].length * 9.4 + 52} height="32" rx="16" />
              <circle cx={-stations[i].length * 4.7 - 10} cy="16" r="11" />
              <text className="journey-poster__number" x={-stations[i].length * 4.7 - 10} y="21" textAnchor="middle">{i + 1}</text>
              <text className="journey-poster__name" x="11" y="21.5" textAnchor="middle">{stations[i]}</text>
            </g>
          </g>)}

        {carriages.map((car, i) => <g
          key={car.id}
          className="overhead-car"
          transform={onLine(places[i])}
          role="button"
          tabIndex={0}
          aria-label={`Toa ${i + 1}: ${car.name}${car.id === ownId ? ", của bạn" : ""}`}
          aria-pressed={current?.id === car.id}
          onClick={() => setSelected(car.id)}
          onKeyDown={(event) => {
            if (event.key !== "Enter" && event.key !== " ") return;
            event.preventDefault();
            setSelected(car.id);
          }}
        >
          <CarriageArt paint={own} color={car.color} number={i + 1} marked={current?.id === car.id && carriages.length > 1} mirrored={places[i].direction < 0} />
        </g>)}
        <g className="journey-poster__engine" transform={onLine(engine)} role="img" aria-label="Đầu tàu">
          <path className="train-headlamp-beam" d="M71-41L320-86V4L71-36Z" fill={`url(#${own}-beam)`} />
          <EngineArt paint={own} mirrored={engine.direction < 0} />
        </g>
        {/* The mountains again, in front: this is how the train goes into a tunnel. */}
        {atTunnel && <g mask={`url(#${own}-inside)`} aria-hidden="true"><use href={`#${own}-picture`} /></g>}
        <g className="journey-poster__here" transform={`translate(${engine.x.toFixed(1)} ${(engine.y - 50).toFixed(1)})`} aria-hidden="true">
          <path d="M0 0C-4-8-13-13-13-24A13 13 0 0 1 13-24C13-13 4-8 0 0Z" />
          <circle cy="-24" r="5" />
        </g>
      </svg>
    </div>
    {carriages.length > 1 && <div className="overhead-carriages" role="group" aria-label="Danh sách toa tàu">
      {carriages.map((car, i) => <button key={car.id} type="button" aria-pressed={current?.id === car.id} onClick={() => setSelected(car.id)}>
        <i style={{ background: car.color }} />
        Toa {i + 1} · {car.name}{car.id === ownId ? " (bạn)" : ""}
      </button>)}
    </div>}
    <p className="journey-poster__note">
      {finished ? "Bạn đã tô xong cả tuyến đường." : "Phần chưa tô màu là đoạn đường bạn chưa tới."}
      {draftSeconds > 0 && " Vị trí này tính cả buổi học đang chạy; tiến độ chỉ được lưu khi kết thúc buổi học."}
    </p>
  </section>;
});
