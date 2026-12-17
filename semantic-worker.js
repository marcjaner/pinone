import { env, pipeline } from "./files/ai/transformers.min.js";
const directory = new URL("./files/ai/", self.location.href).href;
env.allowRemoteModels = false;
env.allowLocalModels = true;
env.localModelPath = new URL(directory).pathname;
env.backends.onnx.wasm.wasmPaths = directory;
env.backends.onnx.wasm.numThreads = 1;
env.useBrowserCache = false;
let pending,
  ready,
  processing = false;
const vectors = [];
let encode;
async function initialize(texts) {
  const model = await pipeline("feature-extraction", "minilm", {
    dtype: "q8",
    device: "wasm",
  });
  encode = async (values) =>
    (await model(values, { pooling: "mean", normalize: true })).tolist();
  for (let i = 0; i < texts.length; i += 6)
    vectors.push(...(await encode(texts.slice(i, i + 6))));
}
async function run() {
  if (processing) return;
  processing = true;
  try {
    await ready;
    while (pending) {
      const query = pending;
      pending = null;
      const [embedding] = await encode([query.slice(0, 400)]);
      const scores = vectors.map((v) =>
        v.reduce((sum, n, i) => sum + n * embedding[i], 0),
      );
      self.postMessage({ query, scores });
    }
  } catch (e) {
    self.postMessage({ error: e.message });
  } finally {
    processing = false;
  }
}
self.onmessage = ({ data }) => {
  if (data.texts) ready = initialize(data.texts);
  if (data.query) pending = data.query;
  run();
};
