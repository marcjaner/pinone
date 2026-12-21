---
name: pinone-hardware-video
description: Create or revise a Pin One hardware walkthrough with a physical component, cutaway, worked circuit, failure case, permanent subtitles, and a model-preserving Watch action. Use for breadboards, components and bench devices.
---

# Pin One hardware video

Read GRAPHICS.md, EDITORIAL.md and pilots/README.md from the repository root. Locate the exact part, related lesson and model in the hardware and bench sources. Check the package, pinout, limits and example against the cited documentation. Use pilots/breadboard.json and pilots/breadboard.html as references.

## Teach the connection

1. Show the complete object at a recognizable scale. Name it, explain what it lets a beginner do, and pose a concrete prediction before zooming in.
2. Keep a landmark visible as the camera moves. Reveal only the internals needed to explain the behavior. Preserve orientation, contact groups, polarity and component identity as the physical view becomes a schematic.
3. Build a working example with visible values and terminals. Show power disconnected during rewiring. Introduce a plausible mistake, pause for a prediction, then trace the actual path and explain what changed.
4. Contrast a similar-looking arrangement with a different result. In Breadboard, two LED legs on one clip have zero voltage across them. Across the gap on the same numbered row they can light in the demonstrated circuit. Keep the series resistor in both cases.
5. Finish with a fresh placement for the learner to test. Use the same coordinates and names as the interactive page.

## Produce and check

Follow pilots/README.md for the render pipeline. Use projected geometry, neutral materials and graphite emphasis. Dim unrelated features without hiding necessary connections. Time optional contact sounds to actual insertions. The existing clicks.py and mixed audio are specific to Breadboard.

Trace each circuit state independently. Check that the schematic preserves all nodes, LED polarity, current limiting and supply return. Distinguish a continuity trace from conventional current. Inspect the transition frames, listen for mispronounced units, and check subtitles with sound off.

For hardware placement, preserve the model as the primary view. See pilots/placement.html for the Watch action beside the desktop tabs or mobile breadcrumb. Open video on request. Check that closing pauses playback and preserves scroll, active tab, camera and experiment settings. Test keyboard dismissal and narrow screens.
