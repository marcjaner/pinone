---
name: pinone-theory-video
description: Create or revise a narrated Pin One theory video, from a beginner's prediction through a deterministic animation, always-visible subtitles, and a linked experiment. Use for conceptual electronics lessons such as electric charge or voltage.
---

# Pin One theory video

Read GRAPHICS.md, EDITORIAL.md and pilots/README.md from the repository root. Find the stable lesson ID, source fields and experiment in lessons.js or advanced.js and the drawing helpers in figures.js. Use pilots/charge.json and pilots/charge.html as the worked example.

## Begin with a prediction

Write the question the viewer should be able to answer after watching. Pick one visible change that settles it. In Electric charge, following an electron tells you which object becomes positive. The experiment asks whether moving three changes the total.

- Open on a familiar event, name the subject and make the prediction clear in the first few seconds. A new viewer should understand the goal without reading the page.
- Introduce one object and label its marks before adding comparisons. Carry identities and positions from the physical view into the diagram. Show what stays fixed.
- Change one variable. Build the equation from visible quantities and define symbols and units before relying on them. State any simplifying assumption that affects the result.
- Give the viewer time to predict a new case before revealing it. Return to the opening event and answer the question. Leave a different value or arrangement for the learner to test.

## Check the intuition

When the lesson introduces a component, give the viewer a reason to want it before asking for a calculation. Show a familiar failure, name the component and explain in plain language what it does. Replay the same event with the component in place. Explain the mechanism behind the difference, then show a limit. For example, a capacitor keeps a bike light on through a brief battery interruption. A longer interruption shows why the stored energy matters. Make the experiment test that outcome.

## Produce and check

Use the production workflow in pilots/README.md. Reuse shared SVG helpers and the local Source Sans font. Keep the white background and graphite palette. Use motion to track causes and consequences. Avoid generic introductions, hype, and commentary that merely reports a camera move.

Check the model at zero where valid, an intermediate value and its extremes. Verify an invariant even during motion, counting particles in transit if needed. Inspect a frame halfway through each transformation for overlapping terms. Listen with the picture hidden, then watch muted to check the permanent subtitles.

For a placement pilot, put the film before the written explanation and experiment. Keep a direct route to the full lesson. A new topic needs its own review-player mapping and tests. Preserve the existing lessons and saved progress.
