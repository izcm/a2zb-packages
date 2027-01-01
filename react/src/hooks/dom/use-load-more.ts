import { useEffect, type RefObject } from "react";

export type LoadMoreOptions = {
  /** The element the items are directly inside, eg the `<ul>` or `<tbody>`. */
  ref: RefObject<HTMLElement | null>;
  /** How many items are shown now. When it changes, the hook watches the new last item. */
  count: number;
  /** Called when the last item becomes visible. Load the next items here. */
  onLoadMore?: () => void;
  /** True while items are loading. `onLoadMore` is not called then. */
  isLoading?: boolean;
  /** Whether there are more items to load. If not true, `onLoadMore` is not called. */
  hasMore?: boolean;
};

/**
 * Calls `onLoadMore` when the last item in a list becomes visible, by scrolling
 * or with the keyboard.
 *
 * Doesn't load anything itself: the caller does that in `onLoadMore`.
 *
 * @param options - see {@link LoadMoreOptions}
 * @example
 * const ref = useRef<HTMLUListElement>(null);
 * useLoadMore({ ref, count: items.length, onLoadMore, isLoading, hasMore });
 *
 * <ul ref={ref}>{items.map(…)}</ul>
 */
export function useLoadMore({
  ref,
  count,
  onLoadMore,
  isLoading,
  hasMore,
}: LoadMoreOptions) {
  useEffect(() => {
    const lastItem = ref.current?.lastElementChild;
    if (!lastItem || !onLoadMore || isLoading || !hasMore) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) onLoadMore();
    });

    observer.observe(lastItem);
    return () => observer.disconnect();
  }, [ref, count, onLoadMore, isLoading, hasMore]);
}
