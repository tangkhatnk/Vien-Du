// The axis shows the top value, its half and zero, so the top must split into a whole half.
// Durations above 28 s snap to whole 2-minute steps because the public formatter rounds to minutes.
export function trendAxisMaximum(values: readonly (number | null)[], duration = false): number {
  const largest = Math.max(0, ...values.filter((item): item is number => item !== null));
  if (duration && largest > 28) return Math.ceil(largest / 120) * 120;
  return Math.max(2, Math.ceil(largest / 2) * 2);
}
