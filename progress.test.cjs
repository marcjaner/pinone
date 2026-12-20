const test = require("node:test");
const assert = require("node:assert/strict");
const code = require("node:fs").readFileSync(__dirname + "/progress.js","utf8");
const create = Function("lessons", code + ";return createProgress")(
  ["charge","current","resistance"].map(id => ({id})));
function setup() {
  const values = new Map();
  const storage = {getItem: key => values.get(key), setItem: (k,v) => values.set(k,v)};
  return () => create(() => storage, assert.fail);
}
const reply = data => ({rpc: async () => ({data})});

test("Guest v1 backups and resume stay separate from account progress", async () => {
  const open = setup(), p = open();
  const backup = {version:1,completed:["charge"],last:"charge"};
  await p.import({text: async () => JSON.stringify(backup)});
  assert.deepEqual(open().snapshot(), backup);
  p.select("alice");
  assert.equal(p.has("charge"),false);
  p.decideMerge(false);
  assert.equal(p.guestCount,0);
  p.select("bob");
  assert.equal(p.guestCount,1);
  p.visit("current");
  p.decideMerge(true);
  assert.equal(p.has("charge"),true);
  assert.equal(p.last,"current");
  p.select("alice");
  assert.equal(p.has("charge"),false);
  p.select(null);
  assert.deepEqual(p.snapshot(), backup);
});
test("Offline removals survive reload and stale server responses", async () => {
  const open = setup(), p = open();
  p.select("alice");
  const remote = [{item:"charge",value:true,changed:10}];
  await p.sync(reply(remote));
  p.toggle("charge");
  await assert.rejects(p.sync({rpc:async()=>({error:new Error("offline")})}));
  const next = open();
  next.select("alice");
  await next.sync({rpc: async (name, args) => {
    assert.equal(name,"sync_progress");
    assert.equal(args.owner_id,"alice");
    assert.equal(args.changes[0].value,false);
    return {data:remote};
  }});
  assert.equal(next.has("charge"),false);
});
test("An older request cannot undo edits or populate another account", async () => {
  const p = setup()();
  p.select("alice");
  p.toggle("charge");
  const first = p.sync({rpc:async (_,args)=>({data:args.changes})});
  p.toggle("charge");
  await first;
  assert.equal(p.has("charge"), false);
  const late = p.sync(reply([{item:"current",value:true,changed:50}]));
  p.select("bob");
  assert.equal(await late,false);
  assert.equal(p.has("current"), false);
});

test("Only completed lessons missing from the account count toward import", async () => {
  const p = setup()();
  p.visit("charge");
  assert.equal(p.guestCount, 0);
  p.toggle("charge");
  p.toggle("current");
  assert.equal(p.guestCount, 2);
  p.select("alice");
  await p.sync(reply([{item:"current", value:true, changed:10}]));
  assert.equal(p.guestCount, 1);
  p.decideMerge(true);
  assert.equal(p.guestCount, 0);
  assert.deepEqual(p.snapshot().completed, ["charge","current"]);
});
