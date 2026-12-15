import { useEffect, type RefObject } from "react";

const BLOCKS = "section, article, .panel, dl";
// These either sit at the top of their page, run their own motion, or must never wait.
const SKIP = ".journey-hero, .study-journal, .page-status, .modal, [role='dialog']";
const MIN_HEIGHT = 60;
const STAGGER_MS = 60;
const MAX_STAGGER_MS = 240;
const REVEAL_MS = 480;

/** Innermost content blocks only, so a block and its parent never move together. */
export function revealCandidates(root: ParentNode): HTMLElement[] {
  const blocks = [...root.querySelectorAll<HTMLElement>(BLOCKS)]
    .filter((el) => !el.closest(SKIP));
  return blocks.filter((el) => !blocks.some((other) => other !== el && el.contains(other)));
}

// Blocks below the fold rise into place once as they scroll into view. Blocks
// already on screen when the page opens show at once: the page transition has
// introduced them. Content added later is picked up as it renders.
export function useScrollReveal(root: RefObject<HTMLElement | null>, page: string, enabled: boolean) {
  useEffect(() => {
    const main = root.current;
    if (!enabled || !main || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const finish = (el: HTMLElement) => {
      el.removeAttribute("data-reveal");
      el.style.removeProperty("--reveal-delay");
    };
    const observer = new IntersectionObserver((entries) => {
      let order = 0;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target as HTMLElement;
        observer.unobserve(el);
        el.style.setProperty("--reveal-delay", `${Math.min(order++ * STAGGER_MS, MAX_STAGGER_MS)}ms`);
        el.dataset.reveal = "shown";
        // A timer, not transitionend: that event also bubbles up from child hover transitions.
        window.setTimeout(() => finish(el), REVEAL_MS + MAX_STAGGER_MS + 100);
      }
    }, { rootMargin: "0px 0px -8% 0px" });

    const seen = new WeakSet<Element>();
    const scan = () => {
      for (const el of revealCandidates(main)) {
        if (seen.has(el)) continue;
        seen.add(el);
        const box = el.getBoundingClientRect();
        if (box.height < MIN_HEIGHT || box.top < window.innerHeight) continue;
        el.dataset.reveal = "pending";
        observer.observe(el);
      }
    };
    scan();
    // Keyboard focus never lands in a block that is still hidden.
    const showFocused = (event: FocusEvent) => {
      const block = (event.target as Element).closest<HTMLElement>('[data-reveal="pending"]');
      if (!block) return;
      observer.unobserve(block);
      finish(block);
    };
    main.addEventListener("focusin", showFocused);
    let frame = 0;
    const mutations = new MutationObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(scan);
    });
    mutations.observe(main, { childList: true, subtree: true });
    return () => {
      cancelAnimationFrame(frame);
      main.removeEventListener("focusin", showFocused);
      mutations.disconnect();
      observer.disconnect();
      main.querySelectorAll<HTMLElement>("[data-reveal]").forEach(finish);
    };
  }, [root, page, enabled]);
}
