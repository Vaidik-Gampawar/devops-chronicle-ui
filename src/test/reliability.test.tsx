import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import ErrorBoundary from "@/components/chronicle/ErrorBoundary";
import ResponsiveImage from "@/components/chronicle/ResponsiveImage";
import manifest from "@/generated/image-manifest.json";
import AboutAdminForm from "@/components/admin/AboutAdminForm";
import { compressImage } from "@/lib/image-upload";
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.classList.remove("is-entering");
});
it("recovers from render errors, unlocks the intro, and offers a deliberate reload", () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  const reload = vi.fn();
  const intro = document.createElement("div");
  intro.id = "entry-screen";
  document.body.append(intro);
  document.body.classList.add("is-entering");
  function Broken(): never {
    throw new Error("private error details");
  }
  render(
    <ErrorBoundary onReload={reload}>
      <Broken />
    </ErrorBoundary>,
  );
  expect(
    screen.getByRole("heading", { name: "Let’s try that again." }),
  ).toHaveFocus();
  expect(document.getElementById("entry-screen")).toBeNull();
  expect(document.body).not.toHaveClass("is-entering");
  expect(screen.queryByText("private error details")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Reload page" }));
  expect(reload).toHaveBeenCalledOnce();
});
it("handles stale deployment chunks without an automatic reload loop", () => {
  render(
    <ErrorBoundary>
      <p>Normal page</p>
    </ErrorBoundary>,
  );
  const event = new Event("vite:preloadError", { cancelable: true });
  act(() => {
    window.dispatchEvent(event);
  });
  expect(event.defaultPrevented).toBe(true);
  expect(
    screen.getByRole("button", { name: "Reload page" }),
  ).toBeInTheDocument();
  expect(screen.queryByText("Normal page")).not.toBeInTheDocument();
});
it("provides local responsive variants and replaces broken images accessibly", () => {
  const source = Object.keys(manifest)[0];
  render(
    <ResponsiveImage
      src={source}
      alt="Profile"
      sizes="400px"
      fallback={<span>Image unavailable</span>}
    />,
  );
  const image = screen.getByRole("img", { name: "Profile" });
  expect(image.getAttribute("srcset")).toContain("/media/");
  expect(image).toHaveAttribute("sizes", "400px");
  fireEvent.error(image);
  expect(screen.getByText("Image unavailable")).toBeInTheDocument();
});
it("names profile fields and timeline actions for keyboard and screen reader users", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({
      ok: true,
      json: async () => ({
        name: "Reader",
        role: "Engineer",
        bio: "Hello",
        socials: {},
        skills: [{ name: "Linux", percentage: 50 }],
        journey: [{ title: "Started", date: "2026", description: "Learning" }],
      }),
    })),
  );
  render(<AboutAdminForm token="fixture" />);
  expect(await screen.findByRole("textbox", { name: "Name" })).toHaveValue(
    "Reader",
  );
  expect(screen.getByRole("textbox", { name: "Skill name 1" })).toHaveValue(
    "Linux",
  );
  expect(
    screen.getByRole("button", { name: "Move timeline entry up 1" }),
  ).toBeDisabled();
  expect(
    screen.getByRole("button", { name: "Remove timeline entry 1" }),
  ).toBeEnabled();
});
it("preserves unsupported image files without upload processing", async () => {
  const file = new File(["GIF89a"], "animation.gif", { type: "image/gif" });
  expect(await compressImage(file)).toBe(file);
});

it("resizes large profile uploads and uses WebP only when it saves bytes", async () => {
  const close = vi.fn();
  const draw = vi.fn();
  vi.stubGlobal(
    "createImageBitmap",
    vi.fn(async () => ({ width: 3200, height: 2400, close })),
  );
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
    drawImage: draw,
  } as unknown as CanvasRenderingContext2D);
  vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(
    function (callback) {
      expect(this.width).toBe(1600);
      expect(this.height).toBe(1200);
      callback(new Blob(["small"], { type: "image/webp" }));
    },
  );
  const source = new File(["a".repeat(1000)], "profile.jpg", {
    type: "image/jpeg",
  });
  const optimized = await compressImage(source);
  expect(optimized.name).toBe("profile.webp");
  expect(optimized.size).toBeLessThan(source.size);
  expect(draw).toHaveBeenCalledOnce();
  expect(close).toHaveBeenCalledOnce();
});
it("keeps the original upload if browser encoding fails", async () => {
  vi.stubGlobal(
    "createImageBitmap",
    vi.fn(async () => {
      throw new Error("unsupported decoder");
    }),
  );
  const source = new File(["original"], "profile.jpg", { type: "image/jpeg" });
  expect(await compressImage(source)).toBe(source);
});
