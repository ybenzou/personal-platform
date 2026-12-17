# Visual character under change

Work at the intended viewing size. Preserve the scale and placement of encoded data. Use the simplest relationship that captures the visual effect.

## Read the reference at three scales

At a glance, identify the first focal point, broad light and dark masses, and intervals of silence. At final size, compare hierarchy, line weight, type color, relative density and overlap. Close up, distinguish construction marks from texture and compression noise. For a redraw, identify the strongest signature and the quietest region. Preserve both. Inspect the character of lettering as carefully as the illustration. Match actual ink height, width, stroke contrast, tracking and line spacing before substituting fonts. Recheck after the output renderer loads them.

## Silhouette and local irregularity

Describe a contour as meaningful spans. Keep tips, changes of direction, junctions and tangencies explicit. For built forms, preserve structural edges and vary the silhouette through setbacks, roof profiles, changing widths and intervals where the subject supports it. Sharp corners can coexist with smooth spans. Draw the broad envelope first, then model local exceptions at their own scales.

For a soft span parameterized by normalized arc length t, displace along the unit normal n.

    Q(t) = P(t) + n(t) A · 16 t²(1−t)² · f(kt)

Here f is a bounded, smooth field. The envelope pins endpoint position and slope. Use only where the normal exists. Split at cusps and preserve joints. Limit the offset by clearance and local curvature. Inspect for loops. Use periodic noise for a closed continuous edge or break it at an intentional seam.

## Depth, light and material

Separate depth by occlusion, local contrast, edge sharpness and atmospheric falloff. When there is a light source, share its direction across related surfaces. For a matte plane, a possible relative intensity is

    I = a + (1−a) max(0, cos(θnormal − θlight))

Use radians and 0 ≤ a ≤ 1. Apply to linear-light values when approximating light. Distinguish base color, broad form shading, contact shadow, narrow highlights and material detail. Keep highlights attached to the form and clip surface detail to its owner. Let harder, smoother materials carry sharper transitions where warranted. Printed ink can convey depth with tint or hatch spacing alone. Simplify details that fuse into a dark block at final size.

## Deliberate asymmetry

Choose the relationship that two parts actually share. They may share a horizon or visual weight while differing in width, silhouette, offset or emphasis. Express a deliberate deviation as a named signed offset from a shared anchor. Preserve the direction of the imbalance during a resize. Protect structural alignments, reading order and data values. Inspect a version with the offset removed to see what the exception contributes.

## Optical placement

Compare geometric center G with the distribution of visible marks. Sample the composited mark against its local background. One proxy for each weight is represented area times absolute luminance contrast. Include opacity only once. Negative space, reading direction and salience can make the eye disagree with this proxy.

    M = Σ wᵢ pᵢ / Σ wᵢ
    Δ = clamp(g (T − M), −b, b)

T is the desired visual position, which can be off center. Choose a gain g in [0,1] and per-axis clearance limits b. With zero mass, skip correction. Translate a visual group by Δ only if the viewed result improves. Preserve data points and physical pivots. Update all attached marks and hit regions. For lettering, compare visible side bearings and baseline overshoot as well as the centroid.

## Density and rhythm

Follow a sequence of edges, marks, lines or groups. Where does repetition pause, accelerate or change scale? Preserve the relative intervals and the largest quiet areas. If there are n decorative marks on a span with density ρ ≥ 0, place the i-th one where the fraction of cumulative mass reaches (i + ½)/n, starting at i = 0. Keep total mass positive. Reserve clearance after assigning widths. Retain true metric spacing wherever spacing encodes data.

## Reproducible variation

Give each optional family a seed. Key samples by stable identity and property. Let nearby marks share a slowly varying field before adding restrained local variation. Keep dominant features individually authored. Independent jitter on every point often destroys rhythm. In motion, keep identity across frames. Compare at two scales, vary one input, then restore. Regenerating a detail must leave unrelated objects unchanged.

## Etched glaze

For an asymmetric ceramic bowl, keep the lip and foot anchored. Use a continuous side profile and a narrower highlight on the glaze. Let a band of etched strokes thin near the highlight.

```js
const {rhythm, deviation, sample, diffuse} = require('./scripts/expression.cjs')
const seed = 'glaze'
const t = rhythm(24, [3, 2, 0, 1, 2])
const strokes = t.map((u, i) => ({
  u, height: 2 + sample(seed, 'stroke-' + i, 'height'),
  light: diffuse((u - 0.5) * Math.PI, -0.4, 0.35)
}))
const edgeOffset = u => deviation(u, 0.7, seed, 'wall', 2)
```

The empty third bin leaves a pause. Changing the stroke count does not change the wall. At small sizes, remove unresolved marks while preserving the pause and the profile. Compare the whole with the chosen reference before accepting the result.
