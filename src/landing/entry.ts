/** Saved journeys live under this prefix, one key per owner (guest or account). */
const JOURNEY_KEY_PREFIX = "train-adventure:v1:";

/**
 * Only a first-time web visitor at the bare site root sees the landing page. Any
 * other path or query (a shared link), any saved journey on this device, or the
 * Windows app (`viendu://`) opens the app directly, so a returning learner is
 * never held in front of an active trip.
 */
export function shouldShowLanding(
  location: Pick<Location, "protocol" | "pathname" | "search">,
  storage: () => Pick<Storage, "length" | "key">,
): boolean {
  if (location.protocol !== "http:" && location.protocol !== "https:") return false;
  if (location.pathname !== "/" || location.search !== "") return false;
  try {
    const saved = storage();
    for (let index = 0; index < saved.length; index += 1) {
      if (saved.key(index)?.startsWith(JOURNEY_KEY_PREFIX)) return false;
    }
  } catch {
    // Storage the browser refuses to open: start the app as before rather than guess.
    return false;
  }
  return true;
}
