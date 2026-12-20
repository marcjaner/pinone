// The guest store and downloadable backups retain the original v1 format.
function createProgress(storage, warn, changed = () => {}) {
  const guestKey = "pinone.progress.v1";
  const known = id => lessons.some(l => l.id === id);
  const empty = () => ({ version: 1, completed: [], last: null });
  function validate(data) {
    if (data?.version !== 1 || !Array.isArray(data.completed) ||
        !data.completed.every(known) || !(data.last === null || known(data.last)))
      throw Error("Invalid progress");
    return { version: 1, completed: [...new Set(data.completed)], last: data.last };
  }
  function read(key) {
    try { return JSON.parse(storage().getItem(key)); } catch { return null; }
  }
  function write(key, data) {
    try { storage().setItem(key, JSON.stringify(data)); } catch { warn(); }
  }
  let guest = empty();
  try { guest = validate(read(guestKey)); } catch {}
  let owner = null, records = new Map();
  const key = () => "pinone.account.v1." + owner;
  function absorb(rows, authoritative = false) {
    if (!Array.isArray(rows)) return;
    for (const row of rows) {
      if (!row || !Number.isSafeInteger(row.changed)) continue;
      const { item, value, changed } = row;
      if (item === "@last" ? !known(value) : !known(item) || typeof value !== "boolean") continue;
      const previous = records.get(item)?.changed || 0;
      if (changed > previous || (authoritative && changed === previous))
        records.set(item, { item, value, changed });
    }
  }
  const last = () => owner ? records.get("@last")?.value || null : guest.last;
  const has = id => owner ? records.get(id)?.value === true : guest.completed.includes(id);
  const snapshot = () => ({
    version: 1, completed: lessons.map(l => l.id).filter(has), last: last(),
  });
  function update(entries) {
    if (owner) {
      absorb(read(key()));
      for (const [item, value] of entries) {
        const previous = records.get(item)?.changed || 0;
        records.set(item, { item, value, changed: Math.max(Date.now(), previous + 1) });
      }
      write(key(), [...records.values()]);
      changed();
    } else {
      for (const [item, value] of entries) {
        if (item === "@last") guest.last = value;
        else if (!value) guest.completed = guest.completed.filter(id => id !== item);
        else if (!has(item)) guest.completed.push(item);
      }
      write(guestKey, guest);
    }
  }
  function merge(data, resume) {
    const edits = data.completed.filter(id => !has(id)).map(id => [id, true]);
    if (resume && data.last) edits.push(["@last", data.last]);
    if (edits.length) update(edits);
  }
  return {
    get last() { return last(); },
    has, snapshot,
    visit(id) { update([["@last", id]]); },
    toggle(id) { update([[id, !has(id)]]); },
    select(id) {
      owner = id;
      records = new Map();
      if (owner) absorb(read(key()));
    },
    get guestCount() {
      if (owner && read(key() + ".asked")) return 0;
      return guest.completed.filter(id => !owner || !has(id)).length;
    },
    decideMerge(accept) {
      if (!owner) return;
      if (accept) merge(guest, !last());
      write(key() + ".asked", true);
    },
    async sync(client) {
      if (!owner) return false;
      const id = owner, active = records;
      absorb(read(key()));
      const { data, error } = await client.rpc("sync_progress", {
        owner_id: id, changes: [...records.values()],
      });
      if (active !== records) return false;
      if (error) throw error;
      absorb(read(key()));
      absorb(data, true);
      write(key(), [...records.values()]);
      return true;
    },
    export() {
      const link = document.createElement("a");
      link.href = "data:application/json;charset=utf-8," +
        encodeURIComponent(JSON.stringify(snapshot()));
      link.download = "pinone-progress.json";
      link.click();
    },
    async import(file) {
      const active = records;
      const data = validate(JSON.parse(await file.text()));
      if (active !== records) throw Error("Account changed");
      merge(data, true);
    },
  };
}
const progress = createProgress(
  () => localStorage,
  () => { document.querySelector("#warning").hidden = false; },
  () => window.dispatchEvent(new Event("progress-edit")),
);
