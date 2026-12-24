import { useLayoutEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SCENE_ENGINE_CENTER_X, SCENE_RAIL_Y, SCENE_WORLD_TILE_WIDTH } from "../adventure/sceneMotion";
import { RIDE_CLOCK, RIDE_STOPS, RIDE_STOP_GAP, rideFrame } from "./rideModel";

/** Wide and tall enough for a card beside its text, above the train. Everyone else gets the plain page. */
export const RIDE_QUERY = "(min-width: 1000px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)";

const BAR_HEIGHT = 64;
/** Where the rail sits on the stage, as a share of its height. */
const RAIL_AT = 0.84;
const LEAVE = 0.25;
const ARRIVE_AT = 0.62;
const HOLD = 0.95;

/**
 * Turns the landing page into one train ride: scrolling moves the world past the
 * train, and each stop opens one part of the app. Without the ride (small screens,
 * reduced motion, no script) the same markup reads as a normal page.
 */
export function useRide(root: RefObject<HTMLElement | null>, setClock: (seconds: number) => void) {
  useLayoutEffect(() => {
    const landing = root.current;
    if (!landing) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    // One entrance on load, at every size: the train pulls in while the words settle.
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.timeline({ defaults: { ease: "power3.out" } })
        .from(".landing-hero__sign > *", { y: 28, opacity: 0, duration: 0.8, stagger: 0.09 }, 0.1)
        .from(".ride__scene .travel-train-overlay", { xPercent: -75, duration: 1.9 }, 0)
        .from(".ride__scene .travel-wheel", { rotation: -900, transformOrigin: "50% 50%", duration: 1.9 }, 0);
    }, landing);

    mm.add(RIDE_QUERY, () => {
      landing.classList.add("landing--ride");
      const q = gsap.utils.selector(landing);
      const ride = landing.querySelector<HTMLElement>(".ride")!;
      const stage = landing.querySelector<HTMLElement>(".ride__stage")!;
      const terrain = q(".ride__scene .travel-periodic-world");
      const halts = [...stage.querySelectorAll<SVGGElement>(".travel-landmark")];
      const wheels = q(".ride__scene .travel-wheel");
      const moveWorld = gsap.quickSetter(q(".ride__scene .travel-world-motion"), "x", "px");
      const turnWheels = gsap.quickSetter(wheels, "rotation", "deg");
      gsap.set(wheels, { transformOrigin: "50% 50%" });

      const state = { distance: 0, clock: RIDE_CLOCK.from };
      let scale = 1;
      let origin = -1;
      const render = () => {
        const frame = rideFrame(state.distance);
        moveWorld(-frame.distance * scale);
        turnWheels(frame.wheelDegrees);
        if (frame.terrainOrigin !== origin) {
          origin = frame.terrainOrigin;
          terrain.forEach((tile) => tile.setAttribute("transform", `translate(${origin} 0)`));
        }
        halts.forEach((halt) => {
          const near = Math.abs(Number(halt.dataset.worldX) - SCENE_ENGINE_CENTER_X - frame.distance) < SCENE_WORLD_TILE_WIDTH * 1.2;
          halt.style.display = near ? "" : "none";
        });
        setClock(Math.round(state.clock));
      };
      const measure = () => {
        // The scene fits its 900 x 420 view inside the stage; the rail drops to its place on it.
        scale = Math.min(stage.clientWidth / SCENE_WORLD_TILE_WIDTH, stage.clientHeight / 420);
        const railNow = stage.clientHeight / 2 + (SCENE_RAIL_Y - 210) * scale;
        stage.style.setProperty("--ride-drop", `${Math.round(stage.clientHeight * RAIL_AT - railNow)}px`);
        render();
      };
      measure();

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        onUpdate: render,
        scrollTrigger: {
          id: "ride",
          trigger: ride,
          start: `top ${BAR_HEIGHT}px`,
          end: "bottom bottom",
          scrub: 0.5,
          onRefresh: measure,
        },
      });

      tl.addLabel("start", 0);
      RIDE_STOPS.forEach((stop, index) => {
        const at = 0.12 + index * (1 + HOLD);
        const leaving = index === 0 ? q(".landing-hero__sign") : q(`#${RIDE_STOPS[index - 1].id} .landing-wrap`);
        const copy = q(`#${stop.id} .landing-copy > *`);
        const card = q(`#${stop.id} .ride__card`);

        tl.to(leaving, { opacity: 0, y: -48, duration: LEAVE, ease: "power1.in" }, at)
          .to(state, { distance: (index + 1) * RIDE_STOP_GAP, duration: 1, ease: "power1.inOut" }, at)
          .fromTo(copy, { opacity: 0, y: 44 }, { opacity: 1, y: 0, duration: 0.3, stagger: 0.05, ease: "power2.out" }, at + ARRIVE_AT)
          .fromTo(card, { opacity: 0, y: 90, rotation: 2 }, { opacity: 1, y: 0, rotation: 0, duration: 0.38, ease: "power2.out" }, at + ARRIVE_AT)
          // A section link lands once everything at the stop has appeared.
          .addLabel(stop.id, at + stop.shownAt);

        const held = at + 1;
        if (stop.id === "tap-trung") {
          // Leaving the study screen: fog rolls in, the clock keeps running, then you come back.
          tl.to(state, { clock: RIDE_CLOCK.to, duration: HOLD }, held)
            .fromTo(q(".ride__fog"), { opacity: 0 }, { opacity: 1, duration: 0.24, ease: "power1.inOut" }, held + 0.2)
            .fromTo(q(".landing-stage__away"), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.14 }, held + 0.26)
            .to(q(".landing-stage__away"), { opacity: 0, duration: 0.12 }, held + 0.66)
            .to(q(".ride__fog"), { opacity: 0, duration: 0.24, ease: "power1.inOut" }, held + 0.66);
        }
        if (stop.id === "on-tap") {
          tl.fromTo(q(".landing-source mark"), { backgroundSize: "0% 100%" }, { backgroundSize: "100% 100%", duration: 0.24 }, held + 0.04)
            .fromTo(q(".landing-question"), { opacity: 0, y: 48 }, { opacity: 1, y: 0, duration: 0.24, ease: "power2.out" }, held + 0.22)
            .fromTo(q(".landing-question .is-answer svg"), { scale: 0 }, { scale: 1, transformOrigin: "50% 50%", duration: 0.14, ease: "back.out(2)" }, held + 0.48);
        }
        if (stop.id === "ban-do") {
          // The last leg is the evening one: the other palette fades in over the same scene.
          tl.fromTo(q(".ride__dusk"), { opacity: 0 }, { opacity: 1, duration: 0.8, ease: "power1.inOut" }, at + 0.05);
          const line = q(".journey-poster__travelled")[0];
          const length = Number.parseFloat(line?.getAttribute("stroke-dasharray") ?? "0");
          tl.fromTo(line, { strokeDashoffset: length }, { strokeDashoffset: 0, duration: 0.5, ease: "power1.inOut" }, held + 0.05);
        }
      });
      tl.to({}, { duration: 0.12 });

      return () => {
        landing.classList.remove("landing--ride");
        stage.style.removeProperty("--ride-drop");
        terrain.forEach((tile) => tile.removeAttribute("transform"));
        halts.forEach((halt) => { halt.style.display = ""; });
        setClock(RIDE_CLOCK.from);
      };
    }, landing);

    return () => mm.revert();
  }, [root, setClock]);
}

/** Section links: during the ride a section is a moment on the timeline, not a place on the page. */
export function goToSection(id: string) {
  const ride = ScrollTrigger.getById("ride");
  const label = id === "landing-main" ? "start" : id;
  const heading = document.querySelector<HTMLElement>(`#${id} h2`);
  if (ride?.animation && label in (ride.animation as gsap.core.Timeline).labels) {
    window.scrollTo({ top: ride.labelToScroll(label), behavior: "smooth" });
  } else {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(id)?.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
  }
  heading?.focus({ preventScroll: true });
}
