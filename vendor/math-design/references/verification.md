# Verification

View the result at its intended size with diagnostics hidden. Compare it with the chosen direction. If the idea no longer comes through, distinguish a weak concept from a lost relationship before changing the geometry. Check the clean rendering again after the change.

Pick a meaningful failure mode. Derive the expected relationship from the request or a stated design choice. Keep the check independent of the code path under test. A rendered landmark, a measured text box or a sampled path can reveal errors hidden in model coordinates.

## Choose a measurement

| Relation | Observable | Caveat |
| --- | --- | --- |
| Joined points | Euclidean distance between rendered endpoints | Include the group transforms and convert to common units |
| Alignment or clearance | Signed distance along the relevant axis or normal | Negative clearance may be an intentional overlap |
| Directed angle | Shortest signed angular difference modulo a turn | A vector of zero length has no direction |
| Curved join | Endpoint distance, then angle between one-sided tangents if required | A cusp or a corner may be intentional |
| Proportion | Compare usable spans with the intended split or constraint | Do not treat a preferred ratio as an acceptance rule |
| Motion and interaction | Landmark deviation, hit test and readout in the same frame | Check an interior and boundary state when relevant |

Set any tolerance with the output unit and sampling precision in mind. Record undefined or unobserved quantities separately. A missing requested element is a brief failure even when its geometry cannot be measured.

## Check a change

1. Pick a change the work should support, or temporarily edit an input in a working copy. Do not add controls to a deliverable to make it testable.
2. Predict a moving quantity and a preserved relationship before changing the input. Include a fixed landmark when available. Re-render after fonts, layout, state and transforms settle.
3. Compare actual output to the prediction. Check the original and changed view for legibility, occlusion and composition. Restore the initial input and check for drift in reversible work. For irreversible motion replay from the same initial state.
4. If it fails, compare the intended relation, source values, mapped coordinates and displayed result in order. Correct the first divergence and recheck the full output. If inspection is unavailable, distinguish calculated expectations from observed results.

## Optional numeric helpers

From the skill directory, use `require('./scripts/geometry.cjs')` in Node.js. All positions are numeric pairs. `frame(extent, rect)` accepts [xmin,ymin,xmax,ymax] and a screen [left,top,width,height], and returns scale, project and invert. `distance(a,b)` returns a length. `turn(from,to)` returns the shortest signed rotation in degrees in [−180,180). `measure(samples, expected, tolerance)` compares equally sized lists of measured and expected point pairs. Supply actual output observations, choose a nonnegative tolerance and interpret the returned errors, maximum and worst index in context.

For a changed layout, distinguish a revised design from a stale dependency. Compare a landmark at the same viewport, scale and state. If a new rule intentionally moved it, apply that rule to the working geometry and dependent elements. If the layout engine resolved a variable size, feed the measured bounds into that frame. Preserve any archived draft as a draft. Never silence a failed comparison by assigning the observed result as the expected value.

Keep measurements out of the final presentation unless requested. A static capture supports claims about that view alone. A plot reconstructed from final paths cannot establish the original order of construction.
