import { lazy, Suspense, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import AdventureApp from "./adventure/AdventureApp";
import { bootstrapThemePreference, ThemeProvider } from "./adventure/theme";
import { shouldShowLanding } from "./landing/entry";
import "@fontsource-variable/bricolage-grotesque/opsz.css";
import "./adventure/theme.css";
import "./adventure/lettering.css";

// Loaded only when shown, so the app bundle itself does not grow.
const LandingPage = lazy(() => import("./landing/LandingPage"));

bootstrapThemePreference();

if ("serviceWorker" in navigator) {
  if (import.meta.env.PROD &&
      (location.protocol === "https:" || location.hostname === "localhost")) {
    void navigator.serviceWorker.register("/sw.js").catch(() => {
      // The local workspace still works when service workers are unavailable.
    });
  } else if (import.meta.env.DEV) {
    // Retire our production shell on this dev origin. Otherwise an old cached
    // bundle can intercept Vite requests and keep opening the previous app.
    void navigator.serviceWorker.getRegistrations().then(async (registrations) => {
      const own = registrations.filter((registration) =>
        [registration.active, registration.waiting, registration.installing]
          .some((worker) => worker && new URL(worker.scriptURL).pathname === "/sw.js"));
      await Promise.all(own.map((registration) => registration.unregister()));
      if (navigator.serviceWorker.controller && own.length > 0) location.reload();
    }).catch(() => {});
  }
}

function Root() {
  const [landing, setLanding] = useState(() => shouldShowLanding(window.location));
  // Forward from the landing page into the app. The app handles Back to here itself.
  useEffect(() => {
    if (!landing) return;
    const sync = () => setLanding(shouldShowLanding(window.location));
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [landing]);
  if (!landing) return <AdventureApp />;
  const enter = () => {
    window.history.pushState(null, "", "/?view=station");
    window.scrollTo(0, 0);
    setLanding(false);
  };
  return <Suspense fallback={null}><LandingPage onEnter={enter} /></Suspense>;
}

createRoot(document.getElementById("root")!).render(
  <ThemeProvider><Root /></ThemeProvider>,
);
