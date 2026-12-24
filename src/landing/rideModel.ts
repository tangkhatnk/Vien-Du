/** World units between two stops of the landing ride; one scenery tile is 900. */
export const RIDE_STOP_GAP = 1500;

/** The four parts of the app the ride stops at, in page order. `shownAt` is when a stop is fully
    drawn, counted from the moment the train leaves the one before (a leg of travel is 1). */
export const RIDE_STOPS = [
  { id: "ve", shownAt: 1.1, sign: "TẤM VÉ" },
  { id: "tap-trung", shownAt: 1.1, sign: "TẬP TRUNG" },
  { id: "on-tap", shownAt: 1.7, sign: "ÔN TẬP" },
  { id: "ban-do", shownAt: 1.62, sign: "BẢN ĐỒ" },
] as const;

/** The focus stop's clock, in seconds left. It keeps falling while the fog is in. */
export const RIDE_CLOCK = { from: 14 * 60 + 25, to: 13 * 60 + 5 } as const;

const TILE = 900;
const WHEEL_RADIUS = 7;

/** Everything the scene needs to draw the train at one point of the ride. */
export function rideFrame(distance: number) {
  return {
    distance,
    /** The three terrain tiles hop forward a whole tile, so they never run out. */
    terrainOrigin: Math.floor(distance / TILE) * TILE,
    /** Rolling without slipping. */
    wheelDegrees: (distance / WHEEL_RADIUS) * (180 / Math.PI),
  };
}
