# From inputs to geometry

## Make the dependency explicit

Start with an editable input in the units of the task. Derive anchors and available spans, then local shapes, placement and any interactive bounds. Group repeated parts by a shared rule, preserving each part's local differences. Include only relationships justified by the design or brief.

Consider two lines that meet at (350, 420) in a default view.

```js
// A coincidence at one setting
const left = [A, [350, 420]]
const right = [[350, 420], B]
```

If their joint is meant to move along a horizontal guide, bind both to it.

```js
function paths(A, B, t, guideY) {
  const P = [A[0] + t * (B[0] - A[0]), guideY]
  return { left: [A, P], right: [P, B] }
}
```

With A = (100,200), B = (600,300), t = 0.5 and guideY = 420, P = (350,420). At t = 0.8, expect P = (500,420). Both free ends stay fixed. An independently fixed landmark can occupy the same position initially and should not follow. For an in-place update, recompute every consumer before painting the frame.

## Represent only the necessary structure

| Situation | Possible representation | Check |
| --- | --- | --- |
| Text and media | Measured bounds, baselines, focal point and crop | Substitute longer content or a different aspect ratio |
| Repeated details | Base shape plus transforms keyed by stable IDs | Add one item and inspect unaffected details |
| Compound contour | Pieces in a local frame plus joint conditions | Compare adjacent endpoints and any intended tangent |
| Time-dependent shape | Function of time or a state update with explicit initial state | Sample at a second frame rate for time-based motion |
| Coupled constraints | Jointly solve a small system or derive one variable from another | Check residuals and feasibility before display |

Define scales in suitable units. For a varying contour, generate detail in its own local frame and map all dependent marks through the same deformation. If an exact formula adds no value, use a polygon, spline or sampled path with adequate output resolution. Do not invent a formula for a supplied image.

For procedural variation, preserve a seed or explicit parameters if reproducibility matters. Derive random choices from stable part identities when only one part should change. Allow deliberate variation between runs when requested. If constraints conflict, preserve the brief and revisit the discretionary choices first.
