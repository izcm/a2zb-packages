/**
 * Whether clicking `id` selects the last unselected id, so that every id is selected.
 * `toggleRow` calls `removeFilter` in that case, because everything selected shows the same rows as no filter.
 *
 * False when `id` is already selected, because that click deselects it.
 *
 * Note: this function never deselects anything. It only answers the question; `toggleRow` does the selecting and deselecting.
 *
 * @param id - the clicked id
 * @param options.selectedIds - the ids selected now
 * @param options.allIds - every id that can be selected
 * @returns true if selecting `id` makes every id in `allIds` selected
 *
 * @example
 * const allIds = ["a", "b", "c"];
 * isLastToSelect("c", { selectedIds: ["a", "b"], allIds }); // true
 * isLastToSelect("b", { selectedIds: ["a"], allIds }); // false, "c" is still unselected
 * isLastToSelect("a", { selectedIds: ["a", "b"], allIds }); // false, "a" is already selected
 */
export function isLastToSelect(
  id: string,
  { selectedIds, allIds }: { selectedIds: string[]; allIds: string[] },
) {
  return (
    !selectedIds.includes(id) &&
    allIds.every((other) => other === id || selectedIds.includes(other))
  );
}
