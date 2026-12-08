import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import ThemeToggle from "./ThemeToggle";
import { ThemeProvider } from "../theme";

describe("ThemeToggle", () => {
  beforeEach(() => {
    cleanup();
    window.localStorage.clear();
    delete document.documentElement.dataset.theme;
  });

  it("persists the selected theme and restores it on the next visit", async () => {
    const { unmount } = render(<ThemeProvider><ThemeToggle /></ThemeProvider>);
    fireEvent.click(screen.getByRole("button", { name: "Switch to light mode" }));

    await waitFor(() => {
      expect(window.localStorage.getItem("phishshield-theme")).toBe("light");
      expect(document.documentElement.dataset.theme).toBe("light");
    });

    unmount();
    render(<ThemeProvider><ThemeToggle /></ThemeProvider>);
    expect(screen.getByRole("button", { name: "Switch to dark mode" })).toBeTruthy();
    expect(document.documentElement.dataset.theme).toBe("light");
  });

  it("defaults to dark mode and persists switching back to it", async () => {
    render(<ThemeProvider><ThemeToggle /></ThemeProvider>);
    expect(document.documentElement.dataset.theme).toBe("dark");

    fireEvent.click(screen.getByRole("button", { name: "Switch to light mode" }));
    fireEvent.click(screen.getByRole("button", { name: "Switch to dark mode" }));

    await waitFor(() => {
      expect(window.localStorage.getItem("phishshield-theme")).toBe("dark");
      expect(document.documentElement.dataset.theme).toBe("dark");
    });
  });
});
