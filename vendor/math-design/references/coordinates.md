# Coordinate mapping

Map the chosen design with a plot, a construction layer or executable layout data. Extract regions and anchors from the concept or existing draft. Reuse these values for the final geometry. Tick spacing belongs to the plot and imposes no grid on the composition.

## Map the available rectangle

For a Cartesian window [x₀, x₁] × [y₀, y₁] inside a top-left screen rectangle (L, T, W, H), use positive spans X, Y. To preserve lengths up to a common scale, set

    s = min(W / X, H / Y)
    u = L + (W - sX) / 2
    v = T + (H - sY) / 2
    screen(x, y) = (u + s(x - x₀), v + s(y₁ - y))
    model(px, py) = (x₀ + (px - u)/s, y₁ - (py - v)/s)

The offsets center the plot. Choose different alignment if the brief calls for it. Independent x and y scales change angles and circles. Declare such distortion when intentional. For responsive pages, measure the content area, derive a new arrangement as necessary and then map each graphic into its own region. Shrinking a page as a single picture can make text unreadable.

## Keep units straight

- Compose local transforms from child to parent. For a local point q, scale it, rotate around the local pivot and translate that pivot to its parent anchor. Project to screen once. Invert in reverse order for dragging.
- In SVG, map a local point using the element's screen matrix. For pointer input, apply the inverse matrix to client coordinates. Account for the viewBox and any letterboxing. Check singular matrices before inversion.
- In a canvas, separate CSS units from backing pixels. Resize all buffers consistently, reset transforms before redrawing and use actual buffer-to-CSS ratios. Check offscreen buffers, clipping and overlays too.
- In perspective, retain depth and clip invalid points before projection. A screen point alone cannot identify a unique 3D point. Pick a relevant surface or depth constraint.

## Optional working plot

From the skill directory, run `node scripts/plot.cjs > plan.svg` for the example or `node scripts/plot.cjs plan.json > plan.svg`. Use UTF-8 redirection. Alternatively import the pure function `plot(plan)`. The format below uses [x₀, y₀, x₁, y₁] for the extent, [x, y, width, height] for regions and [x, y] for points. Tick steps are positive. Each line joins the named anchors in order.

```json
{
  "extent": [0, 0, 100, 60], "step": [20, 10],
  "regions": {"content": [10, 10, 80, 40]},
  "points": {"A": [10, 20], "K": [50, 40], "B": [90, 20]},
  "lines": [["A", "K", "B"]]
}
```

Use the same data in the renderer. Test a noncentral point through the forward and inverse transforms. Compare it with a landmark on the rendered output as well. A matched pair of incorrect transforms can round-trip perfectly.

The plotter tries several label positions, then shortens or hides crowded labels. Each dot retains the full name and coordinates in its SVG title. For dense plans, plot a smaller group or inspect the source values.
