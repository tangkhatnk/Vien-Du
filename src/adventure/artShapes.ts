/** Small shape builders shared by the drawings. Pure, so the same input always draws the same picture. */
export type Point = readonly [number, number];

const n = (value: number) => Number(value.toFixed(1));

/** A curve through every point. */
export function curve(points: readonly Point[], start = "M"): string {
  let d = `${start}${n(points[0][0])} ${n(points[0][1])}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const before = points[i - 1] ?? points[i];
    const [a, b] = [points[i], points[i + 1]];
    const after = points[i + 2] ?? b;
    d += `C${n(a[0] + (b[0] - before[0]) / 6)} ${n(a[1] + (b[1] - before[1]) / 6)} ` +
      `${n(b[0] - (after[0] - a[0]) / 6)} ${n(b[1] - (after[1] - a[1]) / 6)} ${n(b[0])} ${n(b[1])}`;
  }
  return d;
}

/** A soft closed shape through every point. */
export function blob(points: readonly Point[]): string {
  const count = points.length;
  const at = (i: number) => points[(i + count) % count];
  let d = `M${n(points[0][0])} ${n(points[0][1])}`;
  for (let i = 0; i < count; i += 1) {
    const [p, a, b, q] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${n(a[0] + (b[0] - p[0]) / 6)} ${n(a[1] + (b[1] - p[1]) / 6)} ` +
      `${n(b[0] - (q[0] - a[0]) / 6)} ${n(b[1] - (q[1] - a[1]) / 6)} ${n(b[0])} ${n(b[1])}`;
  }
  return `${d}Z`;
}

/** [centre, width, height] of one limestone tower. */
export type Tower = readonly [number, number, number];

/**
 * The skyline of a row of limestone towers, as a closed shape standing on `base`.
 * With `period`, towers near one end reappear at the other, so tiles join up.
 */
export function karstRidge(towers: readonly Tower[], base: number, from: number, to: number, period?: number): string {
  const points: Point[] = [];
  for (let x = from; x <= to; x += 6) {
    let height = 4;
    for (const [centre, width, tall] of towers) {
      for (const shift of period ? [-period, 0, period] : [0]) {
        const t = Math.abs(x - centre - shift) / (width / 2);
        if (t < 1) height = Math.max(height, tall * (1 - t ** 2.7) ** 0.72);
      }
    }
    // Whole waves per 900 units keep the crags periodic too.
    const crag = Math.sin((x * 2 * Math.PI * 29) / 900) * 1.6 + Math.sin((x * 2 * Math.PI * 53) / 900 + 1) * 1.1;
    points.push([x, base - height - crag * Math.min(1, height / 40)]);
  }
  return `${curve(points)}V${base}H${from}Z`;
}
