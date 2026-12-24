import { addTransitionType, startTransition, useEffect, useState } from "react";
import { shouldShowLanding } from "../landing/entry.ts";

export function isStudyWorkspaceView(view: string): boolean {
  return view === "station" || view === "ticket";
}

const supportedViews = new Set([
  "station", "lesson", "map", "carriage", "group", "library", "journal", "experiments",
  "report", "ticket", "focus", "summary", "account", "admin",
]);

export function canonicalStudyView(
  requestedView: string,
  options: { active: boolean; firstUseNeedsWorkspace: boolean },
): string {
  const alias = requestedView === "group" ? "library" : requestedView;
  const route = alias === "lesson" || alias === "ticket"
    ? options.active ? "focus" : "station"
    : supportedViews.has(alias) ? alias : "station";
  return options.firstUseNeedsWorkspace ? "station" : route;
}

/** Correct a bookmark or forced route without adding another Back entry. */
export function replaceBrowserView(next: string): void {
  const url = new URL(window.location.href);
  url.searchParams.set("view", next);
  if (url.href === window.location.href) return;
  window.history.replaceState(null, "", url);
  window.dispatchEvent(new PopStateEvent("popstate"));
}

/**
 * Back to the bare site root leaves for the landing page. A reload closes the
 * workspace the way closing the tab does. A running trip stays in the app
 * instead, as it does for the logo.
 */
export function followBackToLanding(tripRunning: boolean): void {
  if (!shouldShowLanding(window.location)) return;
  if (tripRunning) replaceBrowserView("station");
  else window.location.reload();
}

function readView(): string {
  return new URLSearchParams(window.location.search).get("view") ?? "station";
}

// Only URL state changes; the workspace stays mounted so active trips and
// unsaved ticket fields survive navigation, including browser Back/Forward.
// The view lives in React state rather than useSyncExternalStore because
// external-store updates always render synchronously and could never start
// a view transition.
export function useBrowserView(): [string, (view: string, options?: { animate?: boolean }) => void] {
  const [view, setView] = useState(readView);
  useEffect(() => {
    const sync = () => setView(readView());
    window.addEventListener("popstate", sync);
    sync(); // Catch a URL change between the first render and this listener.
    return () => window.removeEventListener("popstate", sync);
  }, []);
  return [view, (next, { animate = false } = {}) => {
    const url = new URL(window.location.href);
    url.searchParams.set("view", next);
    if (url.href === window.location.href) return;
    window.history.pushState(null, "", url);
    if (!animate) {
      window.dispatchEvent(new PopStateEvent("popstate"));
      return;
    }
    // The popstate listener runs inside this scope, so its update joins the transition.
    startTransition(() => {
      addTransitionType("nav");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
  }];
}
