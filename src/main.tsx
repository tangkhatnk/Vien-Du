import { lazy, Suspense, useState } from "react";
import { createRoot } from "react-dom/client";
import AdventureApp from "./adventure/AdventureApp";
import { bootstrapThemePreference, ThemeProvider } from "./adventure/theme";
import { shouldShowLanding } from "./landing/entry";
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/500.css";
import "@fontsource/be-vietnam-pro/600.css";
import "@fontsource/be-vietnam-pro/700.css";
import "@fontsource/big-shoulders-display/800";
import "./adventure/theme.css";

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
  const [landing, setLanding] = useState(() => shouldShowLanding(window.location, () => window.localStorage));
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
