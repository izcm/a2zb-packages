import { useRef, useState, type KeyboardEvent } from "react";

export type ArrowNavigationOptions = {
  /** The items' ids, in the order they are shown. */
  ids: readonly string[];
  /** Disabled items are skipped. */
  isDisabled?: (id: string) => boolean;
  /**
   * Which arrow keys move focus: left/right, up/down, or all four.
   * With "both", up does the same as left, and down the same as right.
   * Defaults to "both".
   */
  direction?: "horizontal" | "vertical" | "both";
};

// the keys that move to the previous and next item
const ARROW_KEYS = {
  horizontal: { prev: ["ArrowLeft"], next: ["ArrowRight"] },
  vertical: { prev: ["ArrowUp"], next: ["ArrowDown"] },
  both: { prev: ["ArrowLeft", "ArrowUp"], next: ["ArrowRight", "ArrowDown"] },
};

/**
 * Moves focus between the items of a group with the arrow keys, Home and End.
 *
 * The whole group
 * The hook returns a function. Call it with an item's id, and spread the result on that item.
 *
 * The whole group is one Tab stop. Tab lands on the item that last had focus,
 * or on the first enabled item if there is none.
 *
 * Only handles focus: selection, markup and aria roles belong to the caller.
 *
 * @param options - see {@link ArrowNavigationOptions}
 * @returns an object with:
 *   - `getItemProps`: takes an item's id and returns its `ref`, `tabIndex`, `onFocus`
 *     and `onKeyDown`. Spread them on the element that takes focus, eg the `<button>`.
 * @example
 * const { getItemProps } = useArrowNavigation({ ids: ["a", "b"] });
 *
 * <button {...getItemProps("a")}>A</button>
 * <button {...getItemProps("b")}>B</button>
 */
export function useArrowNavigation({
  ids,
  isDisabled,
  direction = "both",
}: ArrowNavigationOptions) {
  const [focusedId, setFocusedId] = useState<string>();
  const elements = useRef(new Map<string, HTMLElement>());

  const enabledIds = ids.filter((id) => !isDisabled?.(id));

  // the only item Tab can land on: the last focused one, or the first if
  // there is none or it was removed or disabled
  const tabStopId = enabledIds.find((id) => id === focusedId) ?? enabledIds[0];

  const { prev: prevKeys, next: nextKeys } = ARROW_KEYS[direction];

  function onKeyDown(e: KeyboardEvent, id: string) {
    // leave browser shortcuts alone, eg alt + left goes back
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;

    const index = enabledIds.indexOf(id);
    const last = enabledIds.length - 1;

    let next: number;
    if (prevKeys.includes(e.key)) next = index <= 0 ? last : index - 1;
    else if (nextKeys.includes(e.key)) next = index === last ? 0 : index + 1;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = last;
    else return;

    // otherwise the page scrolls too
    e.preventDefault();
    elements.current.get(enabledIds[next])?.focus();
  }

  // the props for one item, spread on the element that takes focus
  const getItemProps = (id: string) => ({
    // el is the html element these props are spread on, eg the <button>.
    // React calls ref for us when that element is:
    // - added to the page: ref(el)
    // - removed from the page: ref(null)
    // - rerendered: ref(null) and then ref(el), because ref is a new function
    //   on every render
    // https://react.dev/reference/react-dom/components/common#ref-callback
    ref: (el: HTMLElement | null) => {
      if (el) elements.current.set(id, el);
      // only tidies up, so the map doesn't keep elements that are gone
      else elements.current.delete(id);
    },
    tabIndex: id === tabStopId ? 0 : -1,
    // also runs on click, so the arrow keys continue from the clicked item
    onFocus: () => setFocusedId(id),
    onKeyDown: (e: KeyboardEvent) => onKeyDown(e, id),
  });

  return { getItemProps };
}
