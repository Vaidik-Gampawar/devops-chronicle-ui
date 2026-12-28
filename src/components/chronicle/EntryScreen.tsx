import { useEffect } from "react";

// The initial screen lives in the HTML so it is visible before the JS bundle loads.
// Mount the app underneath it immediately, then release interaction after the intro.
export default function EntryScreen() {
  useEffect(() => {
    const screen = document.getElementById("entry-screen");
    const root = document.getElementById("root");
    const skip = document.getElementById(
      "entry-skip",
    ) as HTMLButtonElement | null;
    if (!screen) return;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let dismissed = false;
    let removal: ReturnType<typeof setTimeout> | undefined;
    function finish() {
      if (dismissed) return;
      dismissed = true;
      const restoreFocus = screen!.contains(document.activeElement);
      root?.removeAttribute("inert");
      document.body.classList.remove("is-entering");
      screen!.classList.add("entry-screen--leaving");
      screen!.setAttribute("aria-hidden", "true");
      if (restoreFocus) {
        const main = root?.querySelector<HTMLElement>("main");
        main?.setAttribute("tabindex", "-1");
        main?.focus({ preventScroll: true });
      }
      if (reducedMotion) screen!.remove();
      else removal = setTimeout(() => screen!.remove(), 300);
    }
    if (skip) skip.disabled = false;
    skip?.addEventListener("click", finish);
    // This is a short introduction, not a simulated network percentage.
    const remaining = reducedMotion ? 0 : Math.max(0, 1200 - performance.now());
    const reveal = setTimeout(finish, remaining);
    return () => {
      clearTimeout(reveal);
      clearTimeout(removal);
      skip?.removeEventListener("click", finish);
      root?.removeAttribute("inert");
      document.body.classList.remove("is-entering");
      screen.remove();
    };
  }, []);
  return null;
}
