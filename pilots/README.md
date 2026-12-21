# Pin One video pilots

Open [review.html](review.html) locally. In Breadboard, switch between cuts 3 and 4 at the current playhead. The opening, zoom, circuit and row buttons jump to the corresponding shots. The seven films also play independently. Every frame includes English subtitles below the illustration. The WebVTT files are separate transcripts. Do not overlay a second copy in the player.

## Learning sequence

Watch the film first, then read the explanation from the lesson and test a prediction. The review player uses the site’s figure helpers. The full lesson link leads to the worked example and references.

- Electric charge asks which object becomes positive. The experiment checks whether moving three electrons changes the combined charge.
- Breadboard asks whether two holes share a clip. At 1:55 the film compares both legs on one clip with one leg on each side of the gap. In the experiment the anode stays in 2C. The resistor and negative lead use free holes on their respective clips. Moving the cathode between 2E and 2F changes the result even though both holes are in row 2.

## Five follow-up films

- [Electric current](review.html#current) counts six coulombs crossing a line. Change the interval to 2 s to get 3 A. The plus signs are units of charge. The final shot distinguishes conventional current from electron drift. See [OpenStax §9.1](https://openstax.org/books/university-physics-volume-2/pages/9-1-electrical-current).
- [Voltage](review.html#voltage) swaps the probes while holding the two potentials fixed. With A at 1 V and B at 4 V the meter reads −3 V. Bringing A up to 4 V gives zero. See [OpenStax §7.2](https://openstax.org/books/university-physics-volume-2/pages/7-2-electric-potential-and-potential-difference).
- [Capacitors](review.html#capacitors) compares two bike lights during a break in battery contact. Both start at 3 V. Each ideal driver draws 10 mA down to 2 V and then switches off. With no leakage or series resistance, the voltage stays at cutoff after shutdown. The usable charge is C × (3 V − 2 V), so 10 µF supplies 10 µC in 1 ms and 100 µF supplies 100 µC in 10 ms. At 5 ms the second light is still on at 2.5 V. Film time is stretched. The magnets illustrate work against attraction. The capacitor uses an electric field. See [OpenStax §8.1](https://openstax.org/books/university-physics-volume-2/pages/8-1-capacitors-and-capacitance), [§8.3](https://openstax.org/books/university-physics-volume-2/pages/8-3-energy-stored-in-a-capacitor) and [§9.1](https://openstax.org/books/university-physics-volume-2/pages/9-1-electrical-current).
- [Arduino UNO R3](review.html#uno) introduces the board through a night light and a watering system. These are functional diagrams. A pump needs a suitable driver and power supply. The worked circuit uses only the [board page](../index.html#parts/uno) pushbutton and built-in LED. Compare two programs with identical wiring. See [Arduino UNO R3](https://docs.arduino.cc/hardware/uno-rev3/), [pinout](https://docs.arduino.cc/resources/pinouts/A000066-full-pinout.pdf) and [input pull-up](https://docs.arduino.cc/built-in-examples/digital/InputPullupSerial/).
- [SG90 servo](review.html#servo) opens the gearbox, traces the common ground and measures a pulse. At 60° the teaching model uses 1,333 µs every 20 ms. Physical endpoints vary. See [TowerPro SG90](https://towerpro.com.tw/product/sg90-analog/), [Pololu wiring](https://www.pololu.com/blog/16/electrical-characteristics-of-servos-and-introduction-to-the-servo-control-interface) and [pulse timing](https://www.pololu.com/blog/17/servo-control-interface-in-detail).

## Editorial notes

The balloon and hair example follows [The Physics Classroom, Triboelectric Charging, p. 1](https://www.physicsclassroom.com/getattachment/Physics-Video-Tutorial/Static-Electricity/Triboelectric-Charging/Lecture-Notes/LessonNotes.pdf?lang=en-US#page=1). The charge diagram counts equal elementary charges in an isolated pair. The circles represent charge balance, not a microscopic arrangement of atoms. The path across the gap illustrates a transfer. See [OpenStax, University Physics Volume 2, §5.1](https://openstax.org/books/university-physics-volume-2/pages/5-1-electric-charge).

The breadboard is a 30-row model. The cutaway shows one pair of clips, and the assembly view crops to rows 9–19. The edge rails are unused. See [Adafruit, Breadboards for Beginners](https://learn.adafruit.com/breadboards-for-beginners/breadboards).

The LED example assumes a 3 V battery pack and a red LED with a forward voltage near 2 V. With 330 Ω in series the approximate current is (3 V − 2 V) / 330 Ω ≈ 3 mA. The animation shows whether the LED conducts, without modelling brightness. See [Adafruit, Forward Voltage and KVL](https://learn.adafruit.com/all-about-leds/forward-voltage-and-kvl).

For continuity checks, the positive terminal goes to A10, the resistor spans D10–D15, the jumper starts at E15, the LED spans I15–I18 with its anode at I15, and J18 goes to negative. The jumper ending at F16 leaves the circuit open. F15 and G15 each complete the same path. Disconnect power before changing the wiring.

For script review, [Wikipedia’s editing guide](https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing) flags canned contrasts, promotional claims and formulaic lists. [Kobak et al.](https://arxiv.org/abs/2406.07016) measured shifts in word use across biomedical abstracts. Neither source can decide whether a particular sentence works in a lesson. Read each cue aloud against its shot. Cut any line that merely announces the topic. Leave enough silence to answer a question before showing the result.

## Re-rendering

Work from this directory. The scenes use the site font and shared particle helpers. The servo uses the site’s Three.js model and requires WebGL in Chrome. The source JSON pairs animation positions with narration. Charge uses its original animation time and Breadboard uses shot numbers. The final empty cue ends each film. voice.py measures the recorded lines, adds short pauses and saves the real start times in *.timing.json. frame.js maps those times to draw(t) and paints the subtitles before encoding.

With Node 24, Chrome and FFmpeg on the path (set CHROME to the executable outside the default macOS location), run these commands to rebuild from the saved WAV files.

```sh
npm ci
python3 clicks.py
node render.mjs charge breadboard current voltage capacitors uno servo
```

For narration changes, install kokoro-onnx==0.6.1 and soundfile==0.14.0 in a Python 3.12 environment. Save [the Kokoro release files](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0) kokoro-v1.0.int8.onnx and voices-v1.0.bin as model.onnx and voices.bin in a separate directory. Run the following before rendering.

```sh
python voice.py /path/to/models charge breadboard current voltage capacitors uno servo
```

Run clicks.py after regenerating the narration. It uses only Python’s standard library and adds contact sounds to a separate mix while preserving the original WAV.

The current voice is af_heart. Review pronunciation and cue timing after each revision. The site build copies only approved MP4 and VTT files from this folder into dist/videos. Update the list in build.sh, the Watch durations in video.js and the experiments in video-experiments.js when publishing a film. Run `node --test pilots/site.test.mjs` at the root for local playback or set SITE to a deployed URL with a trailing slash.

Run `node --test review.test.mjs` from this directory to check video durations, lesson links and prediction controls on mobile and desktop.

## Producing a new topic

Choose the repository skill `pinone-theory-video` or `pinone-hardware-video`. Use a new basename for the film so the approved examples remain available.

1. Write `<name>.json` as ordered pairs of numeric scene position and spoken text. End with a higher position and empty text. The positions drive animation, while the voice recording determines the actual duration. Keep each cue short enough for two subtitle lines. Check the pause choices in voice.py against the new cue keys.
2. Create `<name>.html` with a synchronous `window.draw(position)` that can render any frame independently. Draw the first frame on load. Use one SVG in its own container or a 1920 × 1080 canvas. Reserve the bottom 204 pixels for frame.js. Use the same font family alias as the corresponding pilot.
3. From pilots/, run `python voice.py /path/to/models <name>` and `node render.mjs <name>`. The default audio is the narration WAV. If adding sounds, make a topic-specific mix and select it in render.mjs. Never reuse another film’s cue positions for effects.
4. Check the exported MP4 and WebVTT against the measured cue times. Check every caption change, the busiest frame, the opening goal, and the final prediction. Review on phone and desktop. When adding to the review player, map the new topic to its lesson and experiment explicitly and test each control.
5. Run `node --test review.test.mjs` here and `node --test *.test.cjs` at the repository root. Keep review files separate from the deployed site until release is requested.
