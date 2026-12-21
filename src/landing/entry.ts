/**
 * The bare site root on the web is the landing page, for new and returning
 * visitors alike. Any other path or query (a shared link, or the app's own
 * `?view=` routes, so a reload mid-trip stays in the app) and the Windows app
 * (`viendu://`) open the app directly.
 */
export function shouldShowLanding(location: Pick<Location, "protocol" | "pathname" | "search">): boolean {
  if (location.protocol !== "http:" && location.protocol !== "https:") return false;
  return location.pathname === "/" && location.search === "";
}
