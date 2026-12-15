// true when this click selects the only one that is not selected yet
export function isLastToSelect(
  id: string,
  selectedIds: string[],
  allIds: string[],
) {
  return (
    !selectedIds.includes(id) &&
    allIds.every((other) => other === id || selectedIds.includes(other))
  );
}
