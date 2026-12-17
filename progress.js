// Stable lesson IDs are shared across local storage, backups and future account sync.
const progress = (() => {
  const key = "pinone.progress.v1";
  const known = (id) => lessons.some((item) => item.id === id);
  let state = { version: 1, completed: [], last: null };
  function validate(data) {
    if (
      data?.version !== 1 ||
      !Array.isArray(data.completed) ||
      !data.completed.every(known) ||
      !(data.last === null || known(data.last))
    )
      throw Error("Invalid progress");
    return {
      version: 1,
      completed: [...new Set(data.completed)],
      last: data.last,
    };
  }
  try {
    const saved = localStorage.getItem(key);
    if (saved) state = validate(JSON.parse(saved));
  } catch {}
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      document.querySelector("#warning").hidden = false;
    }
  }
  return {
    get last() {
      return state.last;
    },
    has: (id) => state.completed.includes(id),
    visit(id) {
      state.last = id;
      save();
    },
    toggle(id) {
      state.completed = state.completed.includes(id)
        ? state.completed.filter((x) => x !== id)
        : [...state.completed, id];
      save();
    },
    export() {
      const link = document.createElement("a");
      link.href =
        "data:application/json;charset=utf-8," +
        encodeURIComponent(JSON.stringify(state));
      link.download = "pinone-progress.json";
      link.click();
    },
    async import(file) {
      const data = validate(JSON.parse(await file.text()));
      state.completed = [...new Set([...state.completed, ...data.completed])];
      state.last = data.last || state.last;
      save();
    },
  };
})();
