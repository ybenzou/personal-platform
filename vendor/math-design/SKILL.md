---
name: math-design
description: Design, redraw, or refine editable layouts, illustrations, figures, and interactions. Use shared geometry to keep visual details aligned as content, scale, or state changes.
license: See LICENSE
---

# MathDesign 1.0.0

Follow steps 0–4 in order. Let the brief guide the style and the choice of tools.

## 0. Understand the brief

Identify the audience, medium, content, actions, constraints, and deliverables. Separate facts from assumptions. For edits, preserve work outside the requested scope.

For a redraw, inspect the reference. Keep its wording, reading order, relationships, and visual identity. Rebuild the artwork in the requested medium.

## 1. Compose freely

Before choosing a coordinate system, set the visual direction. Start with the supplied reference or make a sketch. Decide what the viewer should notice first.

Keep a draft for comparison. Identify distinctive silhouettes, typography, light, spacing, and intentional irregularities. Decide what stays fixed and what moves together. Defer the construction references until the concept is clear.

## 2. Build the geometry

Map the composition on MATLAB-style Cartesian axes. Set the origin, extent, units, and scale. Plot regions, anchor nodes, bounds, and gaps in a working layer or executable layout data. Connect them to the actual transforms and reflow rules.

Use functions or piecewise geometry for contours. Place text and supplied assets by measured bounds. Share inputs across dependent shapes, motion, state, and hit regions. Keep independent choices editable.

For illustrations and redraws, consult [visual character](references/expression.md). Model the features the design needs.

- Preserve key turns, straight edges, and joints along irregular contours.
- Use overlap, light direction, and material response to convey depth.
- Keep deliberate asymmetry. Measure optical offsets from structural anchors.
- Vary density and scale around pauses in the composition.
- Key procedural detail by object and property so local edits stay local.

## 3. Review and refine

Inspect the result without guides first. Compare it with the draft at the same display size. Check hierarchy, light, type, spacing, and one distinctive detail up close. Verify content separately and try the requested actions.

Check nodes, spacing, lines, angles, and physical plausibility where relevant. Treat ratios as candidates. Predict what a change should move and preserve. Perturb one input, inspect the result, then restore it.

If the composition needs work, return to step 1. For a broken relationship, revise step 2. Render again and recheck both the detail and the whole.

## 4. Deliver

Verify the final format and interactions. Hide working axes and diagnostics unless requested. Keep the source editable. When showing construction, distinguish the original plan from measurements of the finished work.

### Resources

- The [mathematical reference library](references/index.md) is optional. Browse [proportion](references/layout.md), [curves](references/curves.md), [space](references/space.md), [graphs](references/graph.md), [symmetry](references/symmetry.md), [motion](references/dynamics.md), [fields](references/fields.md), and [recursion](references/recursion.md).
- Guides cover [coordinates](references/coordinates.md), [construction](references/construction.md), and [verification](references/verification.md).
- Examples cover [visual intent](examples/intent.md), [layout](examples/layout.md), [contours](examples/illustration.md), [interaction](examples/interaction.md), and [failure cases](examples/failure-cases.md).
- Optional Node.js helpers provide [geometry](scripts/geometry.cjs), [SVG plots](scripts/plot.cjs), and [procedural detail](scripts/expression.cjs).
