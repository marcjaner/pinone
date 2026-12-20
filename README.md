# Pin One

Run `python3 -m http.server 4173 --bind 127.0.0.1` from this folder. Visit http://127.0.0.1:4173/ and keep the same origin for consistent browser storage. The plain HTML, CSS and JavaScript site also works directly from index.html, with text search only in file mode.

Eight chapters include 40 lessons with interactive diagrams, derivations and exercises. The 13 component entries pair illustrated reference notes with worked examples and related lessons. Models are idealized and specific to each example.

## References and search

Hover, focus or tap a numbered citation. Select the title to read the original or jump to its bibliography entry. Read [the editorial guide](EDITORIAL.md) and [the graphics guide](GRAPHICS.md) before adding lessons. Run `node --test *.test.cjs` to check the diagrams, citations and search.

Press Cmd/Ctrl + K. Try “Why does an LED need a resistor?”, “5 V and 1 kΩ”, “Which part stores energy in a magnetic field?”, “LM358” or “4.2”. Use the arrow keys to select a result. Escape and backdrop clicks close search.

Exact questions, textbook exercises and calculations have deterministic answers. For other multiword searches the browser starts a worker that loads the bundled model, embeds cited passages and reranks the text matches by similarity. The first semantic search loads about 44 MB locally and builds the index in memory. Questions remain on the device. Text search stays available if the model cannot run. A passage is an excerpt and may only partially answer a question.

## Bundled assets

Source Sans 3 and Source Serif 4 are under the SIL Open Font License (LICENSE and files/LICENSE respectively). The browser uses Source Sans 3.

- [Transformers.js 3.8.1](https://www.npmjs.com/package/@huggingface/transformers/v/3.8.1) and the [MiniLM model](https://huggingface.co/Xenova/all-MiniLM-L6-v2/tree/751bff37182d3f1213fa05d7196b954e230abad9) use the Apache 2.0 license in files/ai/LICENSE. The quantized model SHA-256 is afdb6f1a0e45b715d0bb9b11772f032c399babd23bfc31fed1c170afc848bdb1.
- The ONNX Runtime Web files bundled with Transformers.js use the MIT license in files/ai/LICENSE-onnxruntime.

## Optional accounts and progress sync

Without configuration the site runs locally as before. For a configured build, use Node 22+, run `npm ci`, and set both `SUPABASE_URL` (origin without trailing slash) and `SUPABASE_PUBLISHABLE_KEY` (sb_publishable_ prefix) in the build environment. Run `sh build.sh` and serve `dist/`. Both values are public. Never use a secret or service-role key.

Apply `supabase/migrations/202612180001_progress.sql` to the target Supabase database before enabling accounts. Enable email and password with automatic confirmation. There is no email verification or password recovery. Treat email addresses as unverified usernames. Google login is disabled. Test with two accounts and two browsers before enabling production.

Guest storage and v1 JSON exports remain compatible. Each account keeps a separate local cache, including after sign-out. The optional signup checkbox saves completed lessons from this browser. Returning users can import missing completions in Account. Importing adds guest completions and uses the guest resume point only if the account has none. Annotations remain browser-local and shared across accounts on that browser. Clearing site data removes unsynced edits.

On sign-in, focus, reconnect, manual sync and after edits, the client reconciles completions and resume position independently. Unchecking a lesson stores an explicit false. The latest device timestamp wins per item, with server state winning ties. Incorrect device clocks can affect conflict resolution. Sync retries after one minute on error.

Run `sh scripts/test-progress-db.sh` with PostgreSQL tools on PATH to check the migration and isolation in a disposable local cluster. This uses mock auth roles and does not connect to a hosted project.

## Updating the preview

Run `node version-assets.cjs` after editing the HTML, styles or scripts. This updates the shared cache key in index.html without bundling or changing the progress storage origin. Check with `node version-assets.cjs --check`.

## Hardware explorer

Open `#hardware` for the catalogue and `#devkit` for the Espressif ESP32-DevKitC V4 with ESP32-WROOM-32E-N4. Use `#devkit/J3-6` for a specific header contact. The rear view shows mirrored header positions only. The schematic view traces UART0 and links to the full board schematic. Neither drawing is a fabrication file.

Board facts and references live in devkit.js. The SVG in board-art.js uses the IDs of header contacts and component records as interaction targets. The explorer uses those IDs for filtering, keyboard interaction, search and direct links. Verify a new variant against its own schematic, header tables, module data sheet and photograph before adapting those records.

## Annotation prototype

Open [Electric charge](http://127.0.0.1:4173/#charge) and choose Annotate beside the lesson number. In Smart mode, sweep across at least 45% of a word to highlight it, or trace a circle or box. For precise placement choose Circle or Box and drag between opposite corners. After one shape the tool returns to Smart. Draw preserves freehand strokes.

Draw an arrow toward a diagram or passage to write at the tail. Draw away from it to write at the tip. If neither end clearly points at content, the note opens at the tip. You can also draw toward or away from a circle, box or highlight to attach a note. The tip can stop just short of the mark. Draw the arrowhead in the same stroke or immediately afterward. Type at the free end of the arrow. Shift+Enter inserts a new line, Enter saves and Escape cancels. The curve and its direction stay attached to the marked passage. Tap a mark for editing, notes or passage search. The selection checkmark returns to the tools. Eraser removes whole marks and their notes. Undo restores one swipe at a time.

On touchscreens use the hand to scroll or swipe from the header. Done beside the lesson number exits annotation mode. Return with Annotate to see marks again. Marks stay in this browser on this origin, separate from progress exports. Text marks follow word positions across line wraps. Sketches scale with their block and can drift when the text reflows. Editing lesson content can invalidate saved positions.

## Deployment

[Open Pin One](https://pinone.netlify.app/). Run `sh build.sh` to verify asset versions, run the tests and generate the static site in `dist/`. To publish manually from a linked Netlify checkout, run `netlify deploy --prod`.

Pushes to main publish the frontend. The account and [reading](READING.md) services run on Hetzner. Deploy the server changes first using the [Hetzner deployment and rollback guide](infra/README.md#manual-production-updates). Only the public API origin and publishable key belong in the static build.

## Link previews

Run `sh build.sh` and serve `dist/` to test share links. The build writes static HTML for each lesson and hardware entry, including Open Graph and X metadata. It uses Netlify’s DEPLOY_PRIME_URL or URL, falling back to https://pinone.netlify.app. Old fragment-only bookmarks still open. Copy the updated URL after opening one to share a specific card.

After changing a title, model, or lesson question in `scripts/questions.json`, run `node scripts/render-social.cjs` from the repo root and open the printed local URL in a WebGL browser. Wait for the rendered count, then include the updated PNGs in `files/social/`. The server stops after the last card. Guides without interactive models use simplified package illustrations in `scripts/guide-models.js`.
