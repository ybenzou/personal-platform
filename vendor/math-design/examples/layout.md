# Layout · A ratio under constraints

Suppose a spread has two regions, a 32 px gap and 40 px outer margins. The author wants the first region prominent. The text in the other needs at least 450 px in this arrangement, and the illustration needs 420 px. These are example measurements.

**Fragile.** Set the first column to 61.8% of the viewport and put the rest beside it. At a width of 1112 px, the first column uses about 687 px, leaving about 313 px for text after the margins and gap.

**Construct.** Compute U = width − 2 × 40 − 32. With U = 1000, a candidate U/φ gives 618.03 px. That would leave 381.97 px. Restrict the first span to [420, U − 450] and obtain 550 px. Derive the second origin from the first span and gap. Other objectives may give a different split.

**Perturb.** At width 1312, U = 1200, a feasible candidate is about 741.64 and 458.36 px. At width 960, U = 848, both minima cannot fit. Reflow or revisit the layout with actual text metrics. A clamped width alone cannot fix infeasibility. Inspect line breaks and spacing after the font loads. Restore the initial width.
