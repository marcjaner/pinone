const assetQuery = new URL(document.currentScript.src).search;
const passages = lessons.flatMap((l) =>
  Object.keys(l.refs)
    .filter(
      (key) =>
        [
          "definition",
          "concept",
          "practical",
          "explanation",
          "derivation",
        ].includes(key) && l[key],
    )
    .map((key) => ({ l, key })),
);
let worker, queryTimer;
function enhanceSearch(q) {
  clearTimeout(queryTimer);
  if (
    !/^https?:$/.test(location.protocol) ||
    !passages.length ||
    words(q).length < 2 ||
    !/[a-z]{3}/i.test(q)
  )
    return;
  queryTimer = setTimeout(() => {
    if (worker === null) return;
    if (!worker) {
      try {
        worker = new Worker("semantic-worker.js" + assetQuery, { type: "module" });
        worker.onmessage = ({ data }) => {
          if (data.error) {
            disableSemantic(data.error);
            return;
          }
          if (
            !dialog.open ||
            search.value.trim() !== data.query ||
            document.activeElement !== search
          )
            return;
          const ranked = passages
            .map((passage, i) => ({ ...passage, score: data.scores[i] }))
            .sort((a, b) => b.score - a.score);
          if (ranked[0].score >= 0.39) results(ranked);
        };
        worker.onerror = (e) => disableSemantic(e.message);
        worker.postMessage({
          texts: passages.map(({ l, key }) => l.title + ". " + l[key]),
        });
      } catch (e) {
        disableSemantic(e.message);
        return;
      }
    }
    worker.postMessage({ query: q });
  }, 220);
}
function disableSemantic(message) {
  console.warn("Using text search.", message);
  worker?.terminate();
  worker = null;
}
