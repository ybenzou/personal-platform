# Failure cases

| Observation | Check | Possible correction |
| --- | --- | --- |
| A polished rendering lost the character of the draft | Compare the clean versions at their intended size. Which chosen relationship changed? | Restore that choice in the model, or revisit the concept if the draft itself missed the brief |
| A constraint keeps undoing an intentional choice | Check whether the rule comes from the brief, a dependency or a convenient default | Keep the actual requirement. Remove or relax the incidental rule and inspect again |
| A guide matches every point after completion | Change the anchor. Does the artwork follow, or just the guide? | Drive both views from the same parameters. Label inferred measurements as such. |
| All local distances pass, yet one layer is displaced | Compare the same landmark through each layer's final screen transform at a fractional device scale | Apply the intended per-layer map once, including offscreen compositing |
| A detail is well formed but the requested whole looks incomplete | Revisit the original brief and inspect the full silhouette, hierarchy and crop | Reconsider grouping, occlusion or the composition before adjusting a local curve |
| A continuous join has a visible kink | Inspect one-sided tangent directions at the join | Couple the handle directions if smoothness is intended |
| A narrow screen clips a label | Measure the loaded text, available space and actual wrapping | Reflow the affected group and recompute dependent anchors |
| A stationary feature moves during an unrelated edit | Replay the same input with a stable seed and compare local and parent frames | Separate accidental dependencies or unstable indexing |
| A check reports zero error while the artwork is wrong | Compare the observed output with the requested behavior using an independent measurement | Replace a comparison that computes both sides from the same expression |
