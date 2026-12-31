import { afterEach, describe, expect, it } from "vitest";
import {
  ArrowNavigationOptions,
  useArrowNavigation,
} from "../use-arrow-navigation.js";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";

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
      // press a key on the item that has focus, eg press("ArrowRight")
      // call focus first, otherwise no item gets the key press
      // fireEvent uses act itself, so we don't need to
      // hold a modifier key with eg press("ArrowRight", { ctrlKey: true })
      press: (key: string, modifiers = {}) =>
        fireEvent.keyDown(document.activeElement!, { key, ...modifiers }),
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

  it("wraps from the last item to the first, and from first item to the last", () => {});

  it(
    "makes the first enabled item the tab stop when the last focused item is removed or disabled",
  );

  it.each([
    { key: "Home", position: "first", expected: "1" },
    { key: "End", position: "last", expected: "4" },
  ])("moves focus to the $position item on $key", ({ key, expected }) => {
    const { focus, press, getTabStops } = renderWith({
      ids: ["1", "2", "3", "4"],
    });

    focus("2");
    press(key);

    expect(getTabStops()).toEqual([expected]);
  });

  it.each(["ctrlKey", "metaKey", "altKey", "shiftKey"])(
    "ignores arrow keys, Home and End when %s is held",
    (modifier) => {
      const { focus, press, getTabStops } = renderWith({
        ids: ["1", "2", "3"],
      });
      focus("2");

      for (const key of [
        "ArrowLeft",
        "ArrowRight",
        "ArrowUp",
        "ArrowDown",
        "Home",
        "End",
      ]) {
        press(key, { [modifier]: true });
        // checked after every key, otherwise left and right cancel each other out
        expect(getTabStops()).toEqual(["2"]);
      }
    },
  );
  it("does nothing on other keys, eg Enter and Space");

  it("skips disabled items", () => {
    const disabled = Array.from({ length: 3 }, (_, i) => `disabled_${i}`);

    const { focus, press, getTabStops } = renderWith({
      ids: ["enabled_1", ...disabled, "enabled_2"],
      isDisabled: (id) => disabled.includes(id),
    });

    focus("enabled_1");
    press("ArrowRight");

    expect(getTabStops()).toEqual(["enabled_2"]);
  });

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

    it("does not move focus on render", () => {
      renderWith({ ids: ["abc", "123"] });
      // when nothing has focus, activeElement is the body
      expect(document.activeElement).toBe(document.body);
    });
  });

  describe("direction", () => {
    it("works in both directions by default");
    it("only works with left / right arrows for horizontal mode");
    it("only works with up / down arrows for vertical mode");
  });
});
