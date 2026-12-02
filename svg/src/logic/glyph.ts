// the strokeWidth to set on a shape drawn in a `box`-wide box and stretched to
// `size`, so it shows up `weight` thick. e.g. box 24, size 96, weight 2 → 0.5,
// which the 4× stretch turns into 2. for Lucide icons use glyphStrokeLucide
export function glyphStroke(size: number, weight: number, box: number) {
  return weight * (box / size);
}

// instead of setting default to 24 in glyphstroke
// callers should use this helper when its lucide icons
export function glyphStrokeLucide(size: number, weight = 1) {
  return glyphStroke(size, weight, 24);
}
