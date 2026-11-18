import { describe, expect, it, vi, beforeEach } from "vitest";
import { act, renderHook } from "@testing-library/react";

import { useTheme } from "../use-theme.js";

describe("useTheme", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute("data-theme");
  });

  function setup() {
    const hook = renderHook(() => useTheme());

    return {
      hook,
      getTheme: () => hook.result.current.theme,
      applyTheme: hook.result.current.applyTheme,
    };
  }

  describe("mount", () => {
    it("defaults to light theme when storage is empty", () => {
      const { getTheme } = setup();
      expect(getTheme()).toBe("light");
    });

    it("uses dark theme when window says prefers-color-scheme dark", () => {
      vi.stubGlobal("matchMedia", () => ({ matches: true })); // we unstub globals in vitest config
      const { getTheme } = setup();
      expect(getTheme()).toBe("dark");
    });

    it("uses the page's data-theme when storage is empty", () => {
      document.documentElement.setAttribute("data-theme", "light");

      const { getTheme } = setup();
      expect(getTheme()).toBe("light");
    });

    it("restores theme from storage on mount", () => {
      localStorage.setItem("theme", "favourite");

      const { getTheme } = setup();
      expect(getTheme()).toEqual("favourite");
    });
  });

  describe("applyTheme", () => {
    // nb: spies are restored automatically via restoreMocks in vitest config

    it("sets data-theme attribute on document", () => {
      const spy = vi.spyOn(document.documentElement, "setAttribute");

      const { applyTheme } = setup();
      act(() => {
        applyTheme("fresh");
      });

      expect(document.documentElement.getAttribute("data-theme")).toBe("fresh");
      expect(spy).toHaveBeenCalledWith("data-theme", "fresh");
    });

    it("persists theme to localStorage", () => {
      const spy = vi.spyOn(localStorage, "setItem");

      const { applyTheme } = setup();
      act(() => {
        applyTheme("fresh");
      });

      expect(localStorage.getItem("theme")).toBe("fresh");
      expect(spy).toHaveBeenCalledWith("theme", "fresh");
    });
  });
});
