import { act, cleanup, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import LearningGlobe from "@/components/chronicle/LearningGlobe";
const renderer = vi.hoisted(() => ({ toggle: vi.fn(), destroy: vi.fn() }));
vi.mock("cobe", () => ({ default: () => renderer }));
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
it("pauses WebGL rendering offscreen and in hidden tabs, then resumes on return", () => {
  let intersect: (entries: { isIntersecting: boolean }[]) => void;
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: typeof intersect) {
        intersect = callback;
      }
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(false);
  const view = render(<LearningGlobe />);
  expect(renderer.toggle).toHaveBeenLastCalledWith(true);
  act(() => intersect([{ isIntersecting: false }]));
  expect(renderer.toggle).toHaveBeenLastCalledWith(false);
  hidden.mockReturnValue(true);
  act(() => intersect([{ isIntersecting: true }]));
  expect(renderer.toggle).toHaveBeenLastCalledWith(false);
  hidden.mockReturnValue(false);
  act(() => document.dispatchEvent(new Event("visibilitychange")));
  expect(renderer.toggle).toHaveBeenLastCalledWith(true);
  view.unmount();
  expect(renderer.destroy).toHaveBeenCalledOnce();
});
