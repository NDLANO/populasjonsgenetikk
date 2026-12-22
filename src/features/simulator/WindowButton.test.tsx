import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { WindowButton } from "./WindowButton";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it("opens a separate window with the current content, not the initial URL", () => {
  vi.spyOn(window, "top", "get").mockReturnValue(null);
  const open = vi.spyOn(window, "open").mockImplementation(() => null);
  const getWindowUrl = vi.fn(() => "https://example.test/?lang=nn#simulator-state=current");
  render(
    <WindowButton
      embeddedLabel="Eget vindu"
      fullscreenLabel="Fullskjerm"
      exitLabel="Avslutt"
      getWindowUrl={getWindowUrl}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Eget vindu" }));
  expect(getWindowUrl).toHaveBeenCalledOnce();
  expect(open).toHaveBeenCalledWith(
    "https://example.test/?lang=nn#simulator-state=current",
    "_blank",
    "noopener",
  );
});

it("enters and exits fullscreen on the existing document, without opening or reloading a window", () => {
  const requestFullscreen = vi.fn().mockResolvedValue(undefined);
  const exitFullscreen = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(document.documentElement, "requestFullscreen", {
    configurable: true,
    value: requestFullscreen,
  });
  Object.defineProperty(document, "exitFullscreen", { configurable: true, value: exitFullscreen });
  Object.defineProperty(document, "fullscreenElement", { configurable: true, value: null });
  const open = vi.spyOn(window, "open").mockImplementation(() => null);
  const getWindowUrl = vi.fn(() => "unused");
  render(
    <WindowButton
      embeddedLabel="Eget vindu"
      fullscreenLabel="Fullskjerm"
      exitLabel="Avslutt"
      getWindowUrl={getWindowUrl}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Fullskjerm" }));
  expect(requestFullscreen).toHaveBeenCalledOnce();
  Object.defineProperty(document, "fullscreenElement", {
    configurable: true,
    value: document.documentElement,
  });
  fireEvent(document, new Event("fullscreenchange"));
  fireEvent.click(screen.getByRole("button", { name: "Avslutt" }));
  expect(exitFullscreen).toHaveBeenCalledOnce();
  expect(open).not.toHaveBeenCalled();
  expect(getWindowUrl).not.toHaveBeenCalled();
  Object.defineProperty(document, "fullscreenElement", { configurable: true, value: null });
});
