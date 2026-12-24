import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import {
  SCENE_ENGINE_CENTER_X,
  SCENE_RAIL_Y,
  SCENE_TRAIN_CARRIAGE_STEP,
  SCENE_WORLD_LAYER_VIEWPORTS,
  SCENE_WORLD_TILE_WIDTH,
  sceneMotionCanInterpolate,
  sceneMotionDistanceGapCanInterpolate,
  sceneMotionInterpolationDurationMs,
  sceneMotionInterpolatedOffset,
  sceneMotionRebaseOffset,
  sceneMotionForStudyElapsed,
  sceneStationScreenX,
  sceneStationWorldX,
  sceneTrainLayout,
  sceneTrainScale,
  sceneViewBoxForZoom,
  sceneWorldLayerOffsetPercent,
  sceneWorldSpeedForSchedule,
} from "./sceneMotion";
import { JourneyBackdrop, JourneyScenery, StationHalt } from "./JourneyScenery";
import "./fog.css";
import "./travelScene.css";

type Carriage = { id: string; name: string; color: string };
type SceneArrival = { label: string; completed: boolean };
type SceneRestStop = { index: number; count: number };
type SceneUpcomingRestStop = SceneRestStop & { remainingSeconds: number };

export type SceneRestAnchor = {
  index: number;
  count: number;
  elapsedStudySeconds: number;
};

export type SceneSessionTiming = {
  elapsedSeconds: number;
  remainingSeconds: number;
  elapsedStudySeconds: number;
  targetStudySeconds: number;
  restAnchors: SceneRestAnchor[];
};

/** Bogies, drawn once and shared by the engine and every carriage. */
function Bogie({ x }: { x: number }) {
  return <g transform={`translate(${x} -8)`}>
    <path className="train-bogie" d="M-20-3H20L16 3H-16Z" />
    {[-11, 11].map((wheel) => <g key={wheel} transform={`translate(${wheel} 0)`}>
      <g className="travel-wheel">
        <circle className="train-wheel" r="7" />
        <path className="train-spoke" d="M-4 0h8M0-4v8" />
      </g>
    </g>)}
  </g>;
}

/** A named halt fixed in the world, for scenes whose camera is moved from outside. */
export type SceneLandmark = { worldX: number; title: string; detail: string };

export function TrainScene({
  carriages,
  ownId,
  running,
  fogStrength,
  exploration = 0,
  coast = false,
  restStop = null,
  upcomingRestStop = null,
  arrival = null,
  sessionTiming,
  motionAllowed = true,
  landmarks,
}: {
  carriages: Carriage[];
  ownId: string;
  running: boolean;
  fogStrength: number;
  exploration?: number;
  coast?: boolean;
  restStop?: SceneRestStop | null;
  upcomingRestStop?: SceneUpcomingRestStop | null;
  arrival?: SceneArrival | null;
  sessionTiming?: SceneSessionTiming;
  motionAllowed?: boolean;
  landmarks?: readonly SceneLandmark[];
}) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const element = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [selected, setSelected] = useState(ownId);
  useEffect(() => {
    let inView = true;
    const update = () => setVisible(inView && !document.hidden);
    const observer = typeof IntersectionObserver === "undefined"
      ? null
      : new IntersectionObserver(([entry]) => {
          inView = entry.isIntersecting;
          update();
        });
    if (element.current) observer?.observe(element.current);
    document.addEventListener("visibilitychange", update);
    update();
    const media = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = () => setReducedMotion(Boolean(media?.matches));
    updateMotionPreference();
    if (media?.addEventListener) media.addEventListener("change", updateMotionPreference);
    else media?.addListener?.(updateMotionPreference);
    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", update);
      if (media?.removeEventListener) media.removeEventListener("change", updateMotionPreference);
      else media?.removeListener?.(updateMotionPreference);
    };
  }, []);
  const sceneMotionAllowed = motionAllowed && visible && !reducedMotion;
  const elapsedStudySeconds = Number.isFinite(sessionTiming?.elapsedStudySeconds)
    ? Math.max(0, sessionTiming?.elapsedStudySeconds ?? 0)
    : 0;
  const targetStudySeconds = Number.isFinite(sessionTiming?.targetStudySeconds)
    ? Math.max(0, sessionTiming?.targetStudySeconds ?? 0)
    : 0;
  const restAnchors = sessionTiming?.restAnchors ?? [];
  const worldSpeed = sceneWorldSpeedForSchedule(
    targetStudySeconds,
    restAnchors.map((anchor) => anchor.elapsedStudySeconds),
  );
  const viewBox = sceneViewBoxForZoom(zoom);
  const [viewBoxLeft, viewBoxTop, viewBoxWidth, viewBoxHeight] = viewBox.split(" ").map(Number);
  const worldDistance = arrival
    ? 0
    : sceneMotionForStudyElapsed(elapsedStudySeconds, worldSpeed).distance;
  const periodicOrigin = Math.floor(worldDistance / SCENE_WORLD_TILE_WIDTH) * SCENE_WORLD_TILE_WIDTH;
  const periodicOffset = arrival ? 0 : periodicOrigin - worldDistance;
  const cameraOffset = -worldDistance;
  const cameraMotionAllowed = sceneMotionAllowed && running && !arrival && Boolean(sessionTiming);
  const previousMotionSample = useRef<{
    allowed: boolean;
    elapsedStudySeconds: number;
    worldDistance: number;
    periodicOrigin: number;
    viewportWorldWidth: number;
    animationFrame: "a" | "b";
    animation: {
      active: boolean;
      fromOffset: number;
      toOffset: number;
      durationMs: number;
      startedAt: number | null;
    };
  } | null>(null);
  const previousSample = previousMotionSample.current;
  const hasNewElapsedSample = Boolean(
    previousSample && elapsedStudySeconds !== previousSample.elapsedStudySeconds,
  );
  const worldAnimationFrame = previousSample
    ? hasNewElapsedSample
      ? previousSample.animationFrame === "a" ? "b" : "a"
      : previousSample.animationFrame
    : "a";
  const canStartWorldAnimation = Boolean(
    previousSample &&
    hasNewElapsedSample &&
    previousSample.viewportWorldWidth === viewBoxWidth &&
    sceneMotionCanInterpolate(
      cameraMotionAllowed,
      previousSample.allowed,
      elapsedStudySeconds,
      previousSample.elapsedStudySeconds,
    ) &&
    sceneMotionDistanceGapCanInterpolate(previousSample.worldDistance, worldDistance),
  );
  const canPreserveWorldAnimation = Boolean(
    previousSample &&
    !hasNewElapsedSample &&
    cameraMotionAllowed &&
    previousSample.allowed &&
    previousSample.animation.active &&
    previousSample.viewportWorldWidth === viewBoxWidth &&
    previousSample.worldDistance === worldDistance,
  );
  const worldInterpolate = canStartWorldAnimation || canPreserveWorldAnimation;
  const animationOffsets = canStartWorldAnimation && previousSample
    ? (() => {
        const renderedOffset = previousSample.animation.active
          ? sceneMotionInterpolatedOffset(previousSample.animation, performance.now())
          : previousSample.periodicOrigin - previousSample.worldDistance;
        return {
          fromOffset: sceneMotionRebaseOffset(
            renderedOffset,
            previousSample.periodicOrigin,
            periodicOrigin,
          ),
          toOffset: periodicOrigin - worldDistance,
        };
      })()
    : canPreserveWorldAnimation && previousSample
      ? previousSample.animation
      : { fromOffset: periodicOffset, toOffset: periodicOffset };
  const worldAnimationDurationMs = canStartWorldAnimation && previousSample
    ? sceneMotionInterpolationDurationMs(elapsedStudySeconds, previousSample.elapsedStudySeconds)
    : canPreserveWorldAnimation && previousSample
      ? previousSample.animation.durationMs
      : 0;
  useLayoutEffect(() => {
    const animationStartedAt = canStartWorldAnimation
      ? performance.now()
      : canPreserveWorldAnimation && previousSample
        ? previousSample.animation.startedAt
        : null;
    previousMotionSample.current = {
      allowed: cameraMotionAllowed,
      elapsedStudySeconds,
      worldDistance,
      periodicOrigin,
      viewportWorldWidth: viewBoxWidth,
      animationFrame: worldAnimationFrame,
      animation: {
        active: worldInterpolate,
        fromOffset: animationOffsets.fromOffset,
        toOffset: animationOffsets.toOffset,
        durationMs: worldAnimationDurationMs,
        startedAt: animationStartedAt,
      },
    };
  }, [
    animationOffsets.fromOffset,
    animationOffsets.toOffset,
    canPreserveWorldAnimation,
    canStartWorldAnimation,
    cameraMotionAllowed,
    elapsedStudySeconds,
    periodicOrigin,
    previousSample,
    viewBoxWidth,
    worldAnimationDurationMs,
    worldAnimationFrame,
    worldDistance,
    worldInterpolate,
  ]);

  const worldMotion = cameraMotionAllowed;
  const visibleX = (x: number) => x >= -150 && x <= 1100;
  const engineX = SCENE_ENGINE_CENTER_X;
  const trainLayout = sceneTrainLayout(engineX);
  const worldViewBox = `${viewBoxLeft - viewBoxWidth} ${viewBoxTop} ${viewBoxWidth * SCENE_WORLD_LAYER_VIEWPORTS} ${viewBoxHeight}`;
  const trainScale = sceneTrainScale(
    carriages.length,
    engineX,
    viewBoxLeft,
  );
  const chosen = carriages.find((car) => car.id === selected) ?? carriages[0];
  const terminalScreenX = sessionTiming && targetStudySeconds > 0
    ? sceneStationScreenX(targetStudySeconds, elapsedStudySeconds, worldSpeed)
    : null;
  const finalStationArrived = Boolean(
    !arrival && terminalScreenX !== null && elapsedStudySeconds >= targetStudySeconds,
  );
  const approachingRestAnchor = restStop === null && upcomingRestStop
    ? restAnchors.find((anchor) => {
        const x = sceneStationScreenX(anchor.elapsedStudySeconds, elapsedStudySeconds, worldSpeed);
        return x > engineX && x <= 1050;
      }) ?? null
    : null;
  const approachingTerminal = terminalScreenX !== null && terminalScreenX > engineX && terminalScreenX <= 1050;
  const moving = !arrival && running && sceneMotionAllowed && !finalStationArrived;
  const arrivalLabel = arrival?.label.trim() || (arrival?.completed ? "Đã đến ga cuối." : "Chuyến đã dừng.");
  const sceneStatus = arrival
    ? arrivalLabel
    : finalStationArrived
      ? "đã đến ga cuối"
      : approachingTerminal
        ? "ga cuối đang đến gần"
        : approachingRestAnchor
          ? "trạm nghỉ đang đến gần"
          : restStop
            ? `tàu đang dừng tại trạm nghỉ ${restStop.index} / ${restStop.count}`
            : moving
              ? "cảnh vật đang trôi quanh tàu"
              : "cảnh vật đang dừng";
  const terminalDetail = targetStudySeconds > elapsedStudySeconds
    ? `CÒN ${Math.ceil(targetStudySeconds - elapsedStudySeconds)} GIÂY HỌC`
    : "ĐÃ HOÀN THÀNH";
  const stationAnchors = arrival
    ? []
    : sessionTiming
      ? [
          { id: "start", anchor: 0, kind: "departure" as const, title: "GA KHỞI ĐẦU", detail: "ĐOÀN KHỞI HÀNH", label: "Ga khởi đầu của chuyến học" },
          ...restAnchors.map((anchor) => ({
            id: `rest-${anchor.index}`,
            anchor: anchor.elapsedStudySeconds,
            kind: "rest" as const,
            title: "TRẠM NGHỈ",
            detail: `${anchor.index}/${anchor.count}`,
            label: `Trạm nghỉ ${anchor.index} / ${anchor.count}`,
          })),
          ...(targetStudySeconds > 0 ? [{
            id: "terminal",
            anchor: targetStudySeconds,
            kind: "arrival" as const,
            title: "GA CUỐI",
            detail: terminalDetail,
            label: `Ga cuối, ${terminalDetail.toLowerCase()}`,
          }] : []),
        ].filter(({ anchor }) => visibleX(sceneStationScreenX(anchor, elapsedStudySeconds, worldSpeed)))
      : restStop
        ? [{
            id: `rest-${restStop.index}`,
            anchor: 0,
            kind: "rest" as const,
            title: "TRẠM NGHỈ",
            detail: `${restStop.index}/${restStop.count}`,
            label: `Trạm nghỉ ${restStop.index} / ${restStop.count}`,
          }]
        : [];
  const worldStyle = {
    "--world-camera-offset": `${sceneWorldLayerOffsetPercent(periodicOffset, viewBoxWidth)}%`,
    "--world-animation-from": `${sceneWorldLayerOffsetPercent(animationOffsets.fromOffset, viewBoxWidth)}%`,
    "--world-animation-duration": `${worldAnimationDurationMs}ms`,
  } as CSSProperties;
  const renderedStopPhase = restStop ? "parked" : "travelling";
  const captionStatus = arrival
    ? arrivalLabel
    : fogStrength > 0.25
      ? "Toa đang chờ bạn quay lại"
      : exploration >= 1
        ? "Đã khám phá toàn tuyến"
        : approachingRestAnchor
          ? "Trạm nghỉ đang đến gần."
          : restStop
            ? "Tàu nghỉ tại trạm " + restStop.index + " / " + restStop.count + "."
            : running
              ? "Mỗi phút học mở thêm một vùng đất."
              : "Cảnh dừng · tiến độ đã học được giữ.";
  return (
    <section
      ref={element}
      className="travel-scene journey-surface"
      aria-label={arrival ? `Cảnh kết thúc: ${arrivalLabel}` : "Cảnh đoàn tàu chạy qua đồng quê"}
      data-moving={moving}
      data-stop-phase={renderedStopPhase}
      data-rest-index={arrival ? undefined : restStop?.index}
      data-stop-motion={arrival ? false : sceneMotionAllowed}
      data-arrival={arrival ? "true" : undefined}
      data-arrival-complete={arrival ? arrival.completed : undefined}
      data-terminal-approaching={approachingTerminal && !finalStationArrived ? "true" : undefined}
      data-terminal-arrived={finalStationArrived ? "true" : undefined}
      data-session-elapsed={sessionTiming?.elapsedSeconds}
      data-session-remaining={sessionTiming?.remainingSeconds}
      data-session-study-elapsed={elapsedStudySeconds}
    >
      <div className="travel-toolbar">
        <span>{sceneStatus.charAt(0).toUpperCase() + sceneStatus.slice(1)}</span>
        <div className="overhead-controls">
          <button aria-label="Thu nhỏ cảnh 2D" disabled={zoom <= 1} onClick={() => setZoom((v) => Math.max(1, v - 0.25))}>
            −
          </button>
          <span>{Math.round(zoom * 100)}%</span>
          <button aria-label="Phóng to cảnh 2D" disabled={zoom >= 1.5} onClick={() => setZoom((v) => Math.min(1.5, v + 0.25))}>
            +
          </button>
        </div>
      </div>
      <div className="travel-world">
        <svg className="travel-world-map" viewBox={worldViewBox} aria-hidden="true">
          <JourneyBackdrop coast={coast} />
        </svg>
        <div
          className="travel-world-motion"
          data-world-motion={worldMotion}
          data-world-interpolate={worldInterpolate}
          data-world-animation-frame={worldAnimationFrame}
          data-world-distance={arrival ? 0 : worldDistance}
          data-world-camera-offset={arrival ? 0 : cameraOffset}
          data-world-layer-offset={periodicOffset}
          data-world-periodic-origin={arrival ? 0 : periodicOrigin}
          style={worldStyle}
        >
          <svg
            className="travel-world-map"
            viewBox={worldViewBox}
            role="group"
            aria-label={arrival
              ? `Điểm kết thúc ${arrival.completed ? "ga cuối" : "điểm dừng"}: ${arrivalLabel}`
              : `Cảnh vật quanh tàu, ${sceneStatus}`}
          >
            <g className="travel-periodic-world" aria-hidden="true">
              <JourneyScenery coast={coast} />
            </g>
            {landmarks?.map((landmark) => (
              <g key={landmark.worldX} className="travel-landmark" data-world-x={landmark.worldX} transform={`translate(${landmark.worldX} 0)`}>
                <StationHalt kind="rest" title={landmark.title} detail={landmark.detail} />
              </g>
            ))}
            {arrival ? (
              <g
                className="travel-station-position"
                transform={"translate(" + SCENE_ENGINE_CENTER_X + " 0)"}
                data-station-id="arrival"
                data-station-world-x={SCENE_ENGINE_CENTER_X}
                data-station-screen-x={SCENE_ENGINE_CENTER_X}
              >
                <g role="img" aria-label={(arrival.completed ? "Ga cuối" : "Điểm dừng cuối") + ": " + arrivalLabel}>
                  <StationHalt
                    kind="arrival"
                    title={arrival.completed ? "GA CUỐI" : "ĐIỂM DỪNG"}
                    detail={arrival.completed ? "ĐÃ HOÀN THÀNH" : "KẾT THÚC SỚM"}
                  />
                </g>
              </g>
            ) : stationAnchors.map((station) => {
              const screenX = sceneStationScreenX(station.anchor, elapsedStudySeconds, worldSpeed);
              const worldX = sceneStationWorldX(station.anchor, worldSpeed);
              return (
                <g
                  key={station.id}
                  className="travel-station-position"
                  transform={"translate(" + (worldX - periodicOrigin) + " 0)"}
                  data-station-id={station.id}
                  data-station-world-x={worldX}
                  data-station-screen-x={screenX}
                  data-station-anchor-study-seconds={station.anchor}
                >
                  <g role="img" aria-label={station.label}>
                    <StationHalt kind={station.kind} title={station.title} detail={station.detail} />
                  </g>
                </g>
              );
            })}
          </svg>
        </div>
        <svg className="travel-train-overlay" viewBox={viewBox} role="group" aria-label="Đoàn tàu nhìn ngang">
          <defs>
            <linearGradient id={`${id}-beam`}>
              <stop className="train-beam-stop" stopOpacity=".5" />
              <stop className="train-beam-stop" offset="1" stopOpacity="0" />
            </linearGradient>
          </defs>
          <g className="travel-train-motion">
            <g
              className="travel-train-position"
              data-stop-phase={renderedStopPhase}
              style={{
                "--travel-shift": `${trainLayout.travelShift}px`,
                "--arrival-shift": `${trainLayout.arrivalShift}px`,
              } as CSSProperties}
            >
              <g
                className="travel-train"
                aria-label="Đoàn tàu nhìn ngang"
                transform={`translate(${engineX} ${SCENE_RAIL_Y}) scale(${trainScale}) translate(${-engineX} ${-SCENE_RAIL_Y})`}
                data-train-scale={trainScale}
              >
                <g transform={`translate(${engineX} ${SCENE_RAIL_Y})`} aria-label="Đầu tàu">
                  <path className="train-headlamp-beam" d="M70-26L300-58V6Z" fill={`url(#${id}-beam)`} />
                  <Bogie x={-42} />
                  <Bogie x={40} />
                  <rect className="train-frame" x="-70" y="-19" width="142" height="6" rx="2" />
                  <path className="train-engine-body" d="M-70-17V-62q0-6 6-6H42q9 0 13 7l14 25q4 6 4 13v6Z" />
                  <path className="train-engine-shade" d="M-70-26H73v9H-70Z" />
                  <path className="train-engine-stripe" d="M-70-40H66l5 9H-70Z" />
                  <path className="train-engine-vents" d="M-58-59v12m8-12v12m8-12v12m8-12v12m8-12v12m8-12v12" />
                  <rect className="train-glass" x="14" y="-61" width="20" height="16" rx="3" />
                  <path className="train-glass" d="M40-61h2q6 0 9 5l6 11H40Z" />
                  <circle className="train-headlamp" cx="68" cy="-26" r="4" />
                </g>
                {carriages.map((car, i) => (
                  <g
                    key={car.id}
                    transform={`translate(${engineX - (i + 1) * SCENE_TRAIN_CARRIAGE_STEP} ${SCENE_RAIL_Y})`}
                    role="button"
                    tabIndex={0}
                    aria-label={`Toa ${i + 1}: ${car.name}${car.id === ownId ? ", của bạn" : ""}`}
                    aria-pressed={chosen?.id === car.id}
                    onClick={() => setSelected(car.id)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        setSelected(car.id);
                      }
                    }}
                    className="overhead-car"
                  >
                    <path className="train-frame" d="M58-16h18" strokeWidth="4" />
                    <Bogie x={-38} />
                    <Bogie x={38} />
                    <rect className="overhead-car-body" x="-64" y="-64" width="128" height="50" rx="7" fill={car.color} />
                    <path className="train-car-roof" d="M-64-54v-3q0-9 9-9H55q9 0 9 9v3Z" />
                    <path className="train-car-stripe" d="M-64-24H64" />
                    <g className="train-glass">
                      {[-34, -12, 10, 32].map((x) => <rect key={x} x={x} y="-48" width="16" height="17" rx="3" />)}
                    </g>
                    <circle className="train-car-badge" cx="-49" cy="-39" r="9" />
                    <text className="train-car-number" x="-49" y="-35" textAnchor="middle">{i + 1}</text>
                    {/* A pennant marks the carriage named in the caption. */}
                    {chosen?.id === car.id && <path className="train-pennant" d="M-50-66V-86L-32-80L-50-74" />}
                  </g>
                ))}
              </g>
            </g>
          </g>
        </svg>
        {fogStrength > 0 && <div className="travel-fog" aria-hidden="true" style={{ opacity: Math.min(1, fogStrength) }} />}
      </div>
      <div className="travel-caption">
        <span>{chosen?.name} · {carriages.length} toa</span>
        <span>{captionStatus}</span>
      </div>
    </section>
  );
}
