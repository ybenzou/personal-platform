# Illustration · Editing a compound contour

Draw a contour through A = (0, 0), J = (4, 2), B = (8, 0). The design calls for a smooth horizontal join at J. Let D = (1, 0) be an editable handle offset.

**Fragile.** Store the first cubic's last control point at (3, 2) and the next one's first control at (5, 2). Moving only the shared endpoint leaves a kink.

**Construct.** For each cubic use its own parameter from 0 to 1. Use the control lists

    left  = [A, (1, 0), J − D, J]
    right = [J, J + D, (7, 0), B]

The join derivatives are both 3D. A shared transformation on the two pieces preserves endpoint coincidence. Map dependent interior details through the same local frame. An intended corner only needs a joined position.

**Perturb.** Move J to (4, 3). The inner controls move to (3, 3) and (5, 3). The chord endpoints stay fixed. With the old controls the join derivatives would be (3, 3) and (3, −3), a 90° change of direction even though the positional error is zero. Inspect the rendered outline and restore J. Check that the changed bulge has clearance from other content.
