import { afterEach, describe, expect, it } from "vitest";
import {
  ArrowNavigationOptions,
  useArrowNavigation,
} from "../use-arrow-navigation.js";
import { act, cleanup, render, screen } from "@testing-library/react";

/**
 * SHARED CONCEPTS FOR TESTS
 *
 * - Tab stop: the item with `tabIndex=0`, the one the Tab key lands on.
 *   There should only ever be one, all other items have `tabIndex=-1`.
 *
 * - "X is the tab stop": X is the one and only item with `tabIndex=0`.
 *   Checked with `expect(getTabStops()).toEqual(["X"])`.
 */

describe("useArrowNavigation", () => {
  afterEach(cleanup);

  // a small react component with buttons we can use to test focus
  function Items(options: ArrowNavigationOptions) {
    const { getItemProps } = useArrowNavigation(options);

    return options.ids.map((id) => (
      <button key={id} {...getItemProps(id)}>
        {id}
      </button>
    ));
  }

  function renderWith(options: ArrowNavigationOptions) {
    const { rerender } = render(<Items {...options} />);

    return {
      // get the item(s) that have tabIndex=0 (this should only be one something is wrong if its many)
      // return the text content of button since its set to {id}
      getTabStops: () =>
        screen
          .queryAllByRole("button")
          .filter((button) => button.tabIndex === 0)
          .map((button) => button.textContent),
      // focus on the button with given name
      // unless name is set with aria-label
      // it defaults to the element's .textContent
      // "why act ?"" => our tests check things that depend on focusedId, and focus changes it.
      // focus is wrapped in act so the expects after it run on the changed state
      focus: (id: string) =>
        act(() => screen.getByRole("button", { name: id }).focus()),
      // rerender the component => hook also rerenders with the new inputs
      rerender: (next: ArrowNavigationOptions) =>
        rerender(<Items {...options} />),
    };
  }

  it("makes the last focused item the tab stop", () => {
    // initial render sets tabIndex=0 on "abc" (separate test confirms this)
    const { focus, getTabStops } = renderWith({ ids: ["abc", "123"] });

    // usually the user will swap focus with the arrow keys
    // instead of simulating that, we move focus directly and check
    // that the hook updates tab stop
    focus("123");
    expect(getTabStops()).toEqual(["123"]);
  });

  it("wraps from the last item to the first, and from first item to the last");
  it(
    "makes the first enabled item the tab stop when the last focused item is removed or disabled",
  );
  it("moves focus to the first item on Home");
  it("moves focus to the last item on End");
  it(
    "ignores arrow keys, Home and End when a modifier key (ctrl, meta, alt, shift) is held",
  );
  it("does nothing on other keys, eg Enter and Space");
  it("skips disabled items");

  describe("on initial render", () => {
    it("makes the first item the only tab stop", () => {
      const { getTabStops } = renderWith({ ids: ["abc", "123"] });
      expect(getTabStops()).toEqual(["abc"]);
    });

    it("makes the first enabled item the tab stop when the first item is disabled", () => {
      const { getTabStops } = renderWith({
        ids: ["disabled", "enabled"],
        isDisabled: (id) => id === "disabled",
      });
      expect(getTabStops()).toEqual(["enabled"]);
    });

    it("does not move focus on render");
  });

  describe("direction", () => {
    it("works in both directions by default");
    it("only works with left / right arrows for horizontal mode");
    it("only works with up / down arrows for vertical mode");
  });
});
