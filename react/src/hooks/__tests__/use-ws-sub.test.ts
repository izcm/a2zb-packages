import { describe, expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";

import { useWsSub } from "../use-ws-sub.js";

describe("useWsSub", () => {
  describe("mount", () => {
    it("calls subscribe with refs", () => {
      const subscribe = vi.fn();
      renderHook(() =>
        useWsSub({ addItem: () => {}, updateItem: () => {} }, subscribe),
      );

      expect(subscribe).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
      );
    });
  });

  describe("unmount", () => {
    it("calls cleanup functions", () => {
      // subscribe returns an array of cleanup functions
      const cleanup = vi.fn();
      const subscribe = vi.fn(() => [cleanup]);

      const { unmount } = renderHook(() =>
        useWsSub({ addItem: () => {}, updateItem: () => {} }, subscribe),
      );

      unmount();

      expect(cleanup).toHaveBeenCalledOnce();
    });
  });

  it.todo("calls the newest `addItem` and `updateItem` after a rerender");
  it.todo("does not subscribe again when `addItem` or `updateItem` changes");
  it.todo("cleans up and subscribes again when `subscribe` changes");
});
