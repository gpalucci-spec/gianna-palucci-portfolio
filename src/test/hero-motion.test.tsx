import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HeroBackground } from "@/components/site/HeroBackground";
import { heroMedia } from "@/data/hero";

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe("Hero motion preference", () => {
  it("shows only the supplied poster when reduced motion is enabled", () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() } as unknown as MediaQueryList);
    const { container } = render(<HeroBackground />);
    expect(container.querySelector("video")).toBeNull();
    expect(container.querySelector("img")?.getAttribute("src")).toBe(heroMedia.poster);
  });

  it("plays the supplied video muted, looping and inline when motion is allowed", () => {
    const { container } = render(<HeroBackground />);
    const video = container.querySelector("video");
    expect(video?.getAttribute("src")).toBe(heroMedia.video);
    expect(video?.muted).toBe(true);
    expect(video?.autoplay).toBe(true);
    expect(video?.loop).toBe(true);
    expect(video?.playsInline).toBe(true);
  });
});