/**
 * How much room a showcase needs, in layout pixels, for a gallery tile to
 * shrink it until it fits. Shared by the live tile (ComponentGallery.jsx) and
 * the page its clip is filmed on (src/capture/main.jsx), so they match.
 *
 * - offsetWidth/Height ignore the tile's own transform, so the reading cannot
 *   feed the scale back into itself.
 * - Nothing inside an element that clips or scrolls counts: a long article in
 *   a scrolling pane needs the pane's room, not the article's.
 * - An element that scales itself counts at the size it scales to.
 * - Anything that is not a full-bleed background keeps air above and below.
 */
const AIR = 24;

export function stageReach(box, stage) {
  let { w: width, h: height } = stage;

  const walk = (el, depth, scale) => {
    for (const child of el.children) {
      const style = getComputedStyle(child);
      const own = style.transform === 'none' ? 1 : new DOMMatrixReadOnly(style.transform).a || 1;
      const k = scale * own;
      const w = (child.offsetWidth || 0) * k;
      const h = (child.offsetHeight || 0) * k;
      const fullBleed = w >= stage.w * 0.95 && h <= stage.h;

      width = Math.max(width, w);
      if (h) height = Math.max(height, fullBleed ? h : h + AIR * 2);
      if (depth > 0 && style.overflowY === 'visible') walk(child, depth - 1, k);
    }
  };
  walk(box, 2, 1);

  return { width, height };
}
