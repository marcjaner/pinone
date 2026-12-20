# Reading Pin One from any starting point

Someone arriving on a pin, a wiring tab or an equation from search should be able to answer three questions. What am I looking at? What can I do with it? What changes when I try?

## How to write a page

1. Start with a visible result. “Turn the knob and the screen gets brighter” gives a reader a reason to learn about voltage.
2. Describe the cause in ordinary language. Then name it. A wire carrying a regular beat tells the display when to read the other wire. That beat is the clock.
3. Put essential constraints next to the action. Never hide a voltage limit, a model assumption or a wiring precaution inside a preview.
4. Introduce symbols, units and code names where they first matter. Distinguish the printed label, physical contact and software name. Show what a successful result looks like.
5. Check every tab as a direct entry point. Keep the technical detail and sources available after the reader has a mental picture. Follow EDITORIAL.md and GRAPHICS.md.

## Three ways to get unstuck

- Read the page alone. If a reader has to open three definitions to parse the first sentence, rewrite the sentence.
- Look up a term. One editorial entry owns its spelling variants, a ten-second definition, a concrete example and a destination. Link the first useful occurrence in a section. Preserve code, controls, citations and text selection. Support hover, touch and keyboard. Keep an alphabetical index and include aliases in search.
- Select a passage. Keep native selection. Copy exact wording, quote with attribution, flag an unclear passage or ask for a short explanation in context. Label generated answers, keep them separate from sources and offer a simpler version or example. Never send text merely because it was selected.

## Editorial review

Start with direct visits to ESP32 communication, OLED wiring and code, then check the remaining devices, component data sheets and theory chapters. For each, record unfamiliar terms, missing causal steps and what the reader can verify. Resolve a missing step in prose, a repeated term in the library and a relationship worth experimenting with in a lesson. Review unclear reports by passage and revisit recurring questions. Do not retain AI requests as feedback.

Before shipping, try a narrow viewport, keyboard navigation, returning from a definition, selecting across a link, offline reading and the failure paths for remote actions. Verify the destination teaches the intended meaning. Preserve lesson IDs and saved progress.

## Implementation and operations

- Edit the entries in `concepts.js`. Fields are display name and comma-separated aliases, short definition, example and destination, separated by vertical bars. Names are editorial content. Test search with both I2C and I²C. Follow the destination before merging.
- The selection tools live in `reader.js`. Quotes copy the passage, page title and a link with a fingerprint of the paragraph. Editing that paragraph can invalidate the anchor. The page itself remains reachable.
- Deploy the Netlify function alongside the site for `POST /api/reading`. Use Netlify AI Gateway or set `OPENAI_API_KEY` server-side. Optional `OPENAI_BASE_URL` and `READING_MODEL` select another compatible endpoint and model. The default model is `gpt-4o-mini`. Keep provider keys out of the static build. Review usage and spending limits before enabling public traffic.
- Explain sends up to 1,200 selected characters and 2,200 characters of nearby text and editorial context to the configured model. Simpler and Give an example request a new explanation of the same selection. The app does not save these conversations. If the provider is unavailable, the reader can still use the authored entries.
- Unclear sends only the selected passage and page route. The function adds a timestamp and writes one record to the Netlify Blobs store `reading-reports`. Review records there and remove them after triage. The site has no public report listing. Static-only hosting cannot save reports or generate answers.

## First editorial pass

| Area | Barrier found | Change and remaining work |
| --- | --- | --- |
| ESP32 and display | “Bus” appeared before the reader knew what the wires do. | Start with two devices sharing wires. Show how the address chooses a device. Add a dedicated timing experiment in a later pass. |
| Breadboard, Uno, button and knob | A physical action jumped straight to a software value. | Explain the clips, voltage change and number returned. Check that someone can predict the reading before running the example. |
| Motor and distance sensor | “High” and pulse duration assumed a model of timing. | Connect duration to arm position or the sound’s round trip. |
| Thirteen components | Data sheet language appeared before a use case. | Revised introductions. The specification sections still need examples for saturation, propagation delay and output drive. |
| Forty theory lessons | Some definitions started with equations or unfamiliar terms. | Revised openings and linked terms. Derivations, exercises and captions still need a sentence-level review. |
| Inventory | Bench notes can assume knowledge of batteries, sensors and audio interfaces. | Check rendering and term links. Review these entries separately, including I²S, impedance, cell capacity and continuity. |
