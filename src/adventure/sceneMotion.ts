export const SCENE_ENGINE_CENTER_X = 450;
/** Top of the rail in scene units; the train stands on it and shrinks towards it. */
export const SCENE_RAIL_Y = 300;
export const SCENE_REST_STATION_X = SCENE_ENGINE_CENTER_X;
export const SCENE_ARRIVAL_STATION_X = SCENE_ENGINE_CENTER_X;
export const SCENE_TRAIN_ARRIVAL_X = SCENE_ENGINE_CENTER_X;
export const SCENE_WORLD_TILE_WIDTH = 900;
export const SCENE_WORLD_LAYER_VIEWPORTS = 3;
export const SCENE_BASE_WORLD_SPEED = 50 / 3;
export const SCENE_MIN_STATION_SPACING = 220;
export const SCENE_TRAIN_CARRIAGE_STEP = 138;

/** Keep the engine centered while the surrounding world moves past it. */
export function sceneTrainLayout(engineX: number) {
  return {
    travelX: engineX,
    travelShift: 0,
    restShift: 0,
    arrivalShift: SCENE_ENGINE_CENTER_X - engineX,
  };
}

/** The rear wall of the last carriage is the furthest-left rendered extent. */
export function sceneTrainLeftExtent(carriageCount: number): number {
  return carriageCount * SCENE_TRAIN_CARRIAGE_STEP + 72;
}

/** Compress the train around its engine only enough to fit its current viewBox. */
export function sceneTrainScale(
  carriageCount: number,
  engineWorldX: number,
  viewBoxLeft: number,
): number {
  const availableLeft = engineWorldX - viewBoxLeft;
  return Math.max(0, Math.min(1, availableLeft / sceneTrainLeftExtent(carriageCount)));
}

export function sceneViewBoxForZoom(zoom: number, terminal = false): string {
  const width = 900 / zoom;
  const height = 420 / zoom;
  const centerX = terminal ? SCENE_ARRIVAL_STATION_X : SCENE_ENGINE_CENTER_X;
  const left = centerX - width / 2;
  return `${left} ${210 - height / 2} ${width} ${height}`;
}

/**
 * Use one global speed for the whole trip, with enough space between station
 * centers for their captions even when a legacy or unusually dense schedule
 * has short study stages.
 */
export function sceneWorldSpeedForSchedule(
  targetStudySeconds: number,
  restAnchorStudySeconds: number[],
): number {
  const target = Number.isFinite(targetStudySeconds) && targetStudySeconds > 0
    ? targetStudySeconds
    : 0;
  const points = [
    0,
    ...restAnchorStudySeconds.filter((value) => Number.isFinite(value) && value > 0 && value < target),
    target,
  ].sort((a, b) => a - b);
  let minimumGap = Number.POSITIVE_INFINITY;
  for (let index = 1; index < points.length; index += 1) {
    const gap = points[index] - points[index - 1];
    if (gap > 0) minimumGap = Math.min(minimumGap, gap);
  }
  return Number.isFinite(minimumGap)
    ? Math.max(SCENE_BASE_WORLD_SPEED, SCENE_MIN_STATION_SPACING / minimumGap)
    : SCENE_BASE_WORLD_SPEED;
}

export function sceneWorldDistance(elapsedStudySeconds: number, speed = SCENE_BASE_WORLD_SPEED): number {
  const elapsed = Number.isFinite(elapsedStudySeconds) ? Math.max(0, elapsedStudySeconds) : 0;
  const safeSpeed = Number.isFinite(speed) ? Math.max(0, speed) : SCENE_BASE_WORLD_SPEED;
  return elapsed * safeSpeed;
}

/** Shared camera translation plus a static-tile origin for the repeating land. */
export function sceneMotionForStudyElapsed(
  elapsedStudySeconds: number,
  speed = SCENE_BASE_WORLD_SPEED,
) {
  const distance = sceneWorldDistance(elapsedStudySeconds, speed);
  const periodicOrigin = Math.floor(distance / SCENE_WORLD_TILE_WIDTH) * SCENE_WORLD_TILE_WIDTH;
  return {
    distance,
    cameraOffset: -distance,
    periodicOrigin,
    periodicOffset: periodicOrigin - distance,
  };
}

/** Fixed world coordinate for a station scheduled at a study-time anchor. */
export function sceneStationWorldX(anchorStudySeconds: number, speed = SCENE_BASE_WORLD_SPEED): number {
  return SCENE_ENGINE_CENTER_X + sceneWorldDistance(anchorStudySeconds, speed);
}

/** Current screen coordinate after applying the same world camera as terrain. */
export function sceneStationScreenX(
  anchorStudySeconds: number,
  elapsedStudySeconds: number,
  speed = SCENE_BASE_WORLD_SPEED,
): number {
  return sceneStationWorldX(anchorStudySeconds, speed) - sceneWorldDistance(elapsedStudySeconds, speed);
}

/**
 * Origin of the repeating land for a running camera. It moves to the next tile two
 * seconds early, so the camera cannot run past the drawn land between two clock ticks.
 */
export function scenePeriodicOrigin(distance: number, speed: number): number {
  const lead = Math.min(speed * 2, SCENE_WORLD_TILE_WIDTH / 2);
  return Math.floor((distance + lead) / SCENE_WORLD_TILE_WIDTH) * SCENE_WORLD_TILE_WIDTH;
}

/** Study second of the next halt: the first scheduled rest ahead, otherwise the terminal. */
export function sceneNextStop(
  elapsedStudySeconds: number,
  targetStudySeconds: number,
  restAnchorStudySeconds: number[],
): number {
  return Math.min(targetStudySeconds, ...restAnchorStudySeconds.filter((anchor) => anchor > elapsedStudySeconds));
}

/**
 * Playback rate that brings the running camera back in step with the study clock.
 * Null when they are too far apart to close the gap unseen, after a clock change or sleep.
 */
export function sceneTravelRate(shownStudySeconds: number, elapsedStudySeconds: number): number | null {
  const drift = elapsedStudySeconds - shownStudySeconds;
  if (!(Math.abs(drift) <= 1)) return null;
  return Math.abs(drift) < 0.05 ? 1 : 1 + drift / 5;
}

/** Convert a world-unit camera offset to a percentage of the viewport-sized compositor layer. */
export function sceneWorldLayerOffsetPercent(cameraOffset: number, viewportWorldWidth: number): number {
  if (!Number.isFinite(cameraOffset) || !Number.isFinite(viewportWorldWidth) || viewportWorldWidth <= 0) return 0;
  return cameraOffset / viewportWorldWidth * 100;
}
