# Interaction · A handle and a readout

Place a handle at model point P = (80t, 20) for t in [0, 1] in a window [0, 0, 80, 40]. Display the percentage 100t. The screen box is [100, 50, 240, 200] in CSS pixels.

**Fragile.** Set the handle from a drawing coordinate, set the label separately from a rounded drag increment and divide pointer x by the entire viewport width. The initial screenshot can look correct.

**Construct.** Fit the model to the box with equal units. The scale is 3 and the top padding inside the box is 40. Pointer (160, 150) maps to (20, 20), giving t = 0.25. Clamp to the usable interval only if the interaction has that limit. Set the hit region, handle and label from the same t. Round only for display.

**Perturb.** Drag to (280, 150). Expect (60, 20), the same vertical position and 75%. Resize the screen box to [100, 50, 160, 200]. With t held fixed the handle now centers at (220, 150), still 75%. Hit-test the new center. A device pixel ratio change alone must leave this CSS position unchanged. Reset and check again.
