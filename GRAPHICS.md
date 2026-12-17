# Pin One illustration standard

Start with the Electric charge lesson. A learner can move one electron, locate its empty position, identify which object gained charge, and verify that the total stays zero. Each figure should support an equally specific observation.

## Before drawing

Write one sentence naming the relationship, the change to try and the feature that proves it. Put that idea in the lesson. Choose a schematic for connections, a physical view for placement, a plot for variation, or matched views for comparison. Leave a figure static when every relevant state is already visible.

## Drawing conventions

- Use the inline SVG helpers in figures.js. Work on white in a 340–400 unit viewBox. Fit the reading column and check small phones. Split crowded drawings into aligned views.
- Inherit graphite ink. Use roughly 1.5 unit circuit strokes, 2–2.5 for the primary trace and thin light guides. Use 16–18 unit Source Sans labels. Keep text clear of lines and the edges. Label the feature directly with quantity and unit.
- Use standard symbols, filled junction dots, explicit terminal polarity and conventional current arrows. Distinguish charge carriers from current. Use the same outlined plus and solid minus particles throughout. Dashed empty positions show where particles started.
- Keep orientation and scale fixed across comparisons. For a changing scale, make the scale itself the subject of the experiment and label it. Generate traces, points, measurements and accessible descriptions from the same values. Round only for display.
- Show a cause and its consequence together. Put units beside inputs, mark discrete stops, and give the initial state a useful result. Never rely on color, hovering, animation or a separate legend. Keep controls keyboard accessible.
- Animate only a user-initiated change that helps track an object. Respect reduced motion. The final state must work as a still illustration. Explain the model's assumptions and give each SVG a meaningful text equivalent.

## Before shipping

1. Check the worked example independently, then test zero where valid, extrema and one intermediate value. Check a physical invariant such as charge conservation or the sum of branch currents.
2. Run `node --test graphics.test.cjs`. Add a numerical assertion for each new physical model. Check every lesson has a figure and no NaN or infinite coordinates.
3. Inspect the default and most crowded state on a phone and desktop. Check clipping, labels, contrast, keyboard focus, motion preferences and monochrome print. The caption should explain what follows from the picture.
