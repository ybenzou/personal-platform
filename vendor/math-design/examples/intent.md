# Preserving visual intent through an edit

## What should survive?

Suppose a sketch deliberately lets an ink stroke cross the edge of a caption. The contact makes the two read together. The actual letters must stay clear. The stroke's irregular contour and the amount of empty space elsewhere are independent choices.

A rule that removes all overlap would break the contact. Repeating the original screen coordinates would lose it when the caption wraps.

## Express just the relationship

In a local frame with y up, let the caption occupy [left, right] × [bottom, top]. Its padded edge starts at left. The nearest ink of the letters is at x = inkLeft. Place the stroke's rightmost point inside that margin and attach it to the caption's vertical midpoint. Retain the hand-drawn path with its rightmost point at local (0, 0).

```js
function attachment({left, bottom, top, inkLeft}, desiredOverlap, clearance) {
  const room = inkLeft - left - clearance
  if (room <= 0) return null
  return [left + Math.min(desiredOverlap, room), (bottom + top) / 2]
}
```

Distances here include the visible stroke width. Use positive overlap and nonnegative clearance. This one-dimensional bound works when the painted stroke lies entirely to the left of its anchor.

## Change the conditions

With left = 100, bottom = 20, top = 80, inkLeft = 124, desired overlap 12 and clearance 6, the anchor is (112, 50). Change the caption to left = 40, bottom = 10, top = 110, inkLeft = 55. Expect (49, 60). The contact survives and the nearer lettering still has 6 units of clearance.

If inkLeft becomes 44, the requested clearance consumes the available margin. Revisit the space or the composition. A silent snap to the edge discards the intended contact. Compare the clean rendering with the original sketch, including the weight of the stroke at output size.
