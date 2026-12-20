const test = require("node:test");
const assert = require("node:assert/strict");
const read = file => require("node:fs").readFileSync(__dirname+"/"+file+".js","utf8");
const { concepts, conceptSearch, conceptPattern, lessons, parts, benchParts } = Function(
  "const sources={};" +
  ["lessons","advanced","components","bench-basics","bench-devices","bench","concepts"].map(read).join("\n") +
  ";return {concepts,conceptSearch,conceptPattern,lessons,parts,benchParts}"
)();

test("Every concept has a unique route, short definition, example and destination",()=>{
  assert.equal(new Set(concepts.map(c=>c.id)).size,concepts.length);
  for (const c of concepts) {
    assert.ok(c.quick.split(/\s+/).length<=45 && c.example,c.title);
    for(const alias of c.aliases) assert.ok(conceptSearch(alias).includes("#concepts/"+c.id+'"'),alias);
    const [page,part] = c.route.split("/");
    assert.ok(page==="devkit" || (page==="parts" ? [...parts,...benchParts].some(p=>p.id===part) : lessons.some(l=>l.id===page)),c.route);
  }
});
test("Multiword terms win and code-like words stay intact",()=>{
  assert.deepEqual([...("clock edge, GPIO21, I2C, i²c, pull-up resistors, spinning, business").matchAll(conceptPattern)].map(m=>m[0]),
    ["clock edge","GPIO","I2C","i²c","pull-up resistors"]);
  assert.match(conceptSearch("What is a bus?"),/#concepts\/bus/);
  assert.equal(conceptSearch("<script>"),"");
});

const base = {page:"#devkit/communication",passage:"clock",context:"SCL sets the pace",action:"explain"};
async function request(fields,save,generate) {
  const {handle} = await import("./infra/reading.mjs");
  return handle(new Request("https://example.test/api/reading",{
    method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({...base,...fields}),
  }),save,generate);
}
test("Reports discard client-supplied identity and timestamps",async()=>{
  let saved;
  const r=await request({action:"report",user_id:"ignored",created_at:"ignored"},x=>{saved=x});
  assert.equal(r.status,200);
  assert.deepEqual(Object.keys(saved).sort(),["page","passage"]);
  assert.equal(saved.passage,"clock");
  assert.equal((await request({action:"report"},()=>{throw Error()})).status,503);
});
test("AI gets context as data, and no request stores it as feedback",async()=>{
  for(const action of ["explain","simpler","example"]) {
    const r=await request({action},null,async messages=>{
      assert.match(messages[0].content,/up to 60 words/);
      assert.deepEqual(JSON.parse(messages[1].content),{context:base.context,selected:base.passage});
      return "One tick for each bit.";
    });
    assert.equal((await r.json()).answer,"One tick for each bit.");
  }
});
test("Reject malformed input before using storage or AI",async()=>{
  for(const fields of [{action:"constructor"},{action:"unexpected"},{page:"https://example.org"},{passage:" "},{passage:"a".repeat(1201)},{context:[]}]) {
    assert.equal((await request(fields)).status,400);
  }
});

test("Hetzner HTTP service handles reports and forwards only the selection context to OpenRouter",async t=>{
  const {readingServer,save}=await import("./infra/reading-server.mjs");
  const {generate}=await import("./infra/reading.mjs");
  const reports=[];
  const calls=[];
  const send=async(url, options)=>{
    calls.push({url,options});
    return Response.json({choices:[{message:{content:"A regular beat."}}]});
  };
  const server=readingServer((report,auth)=>save(report,auth,async (url,options)=>{
    reports.push({url,...options});
    return new Response(null,{status:options.headers.Authorization==="Bearer expired" ? 401 : 204});
  }),messages=>generate(messages,{OPENROUTER_API_KEY:"test-only"},send));
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  t.after(()=>server.close());
  const endpoint="http://127.0.0.1:"+server.address().port+"/api/reading";
  const post=(body,headers)=>fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json",apikey:"public",...headers},body:JSON.stringify(body)});
  assert.equal((await post({})).status,400);
  assert.equal((await post({...base,context:"a".repeat(17000)})).status,413);
  assert.equal((await post({...base,action:"report"})).status,200);
  assert.equal(reports[0].headers.Authorization,undefined);
  assert.equal((await post({...base,action:"report",user_id:"fake"},{Authorization:"Bearer session"})).status,200);
  assert.equal(reports[1].url,"http://rest:3000/rpc/report_unclear");
  assert.equal(reports[1].headers.Authorization,"Bearer session");
  assert.deepEqual(JSON.parse(reports[1].body),{page:base.page,passage:base.passage});
  assert.equal((await post({...base,action:"report"},{Authorization:"Bearer expired"})).status,503);
  assert.equal(reports.length,3);
  assert.equal(calls.length,0);
  assert.deepEqual(await (await post(base)).json(),{answer:"A regular beat."});
  assert.equal(calls[0].url,"https://openrouter.ai/api/v1/chat/completions");
  assert.equal(calls[0].options.headers.Authorization,"Bearer test-only");
  assert.equal(JSON.parse(calls[0].options.body).model,"openai/gpt-6-luna");
  assert.equal(JSON.parse(calls[0].options.body).max_tokens,200);
  assert.equal(JSON.parse(calls[0].options.body).reasoning.effort,"none");
  await assert.rejects(generate([],{},send),/Missing AI credentials/);
  assert.equal(calls.length,1);
});

test("Reading answers stop at 60 words and prefer complete sentences", async () => {
  const answer = async text => (await (await request({},null,async()=>text)).json()).answer;
  const sixty = "word ".repeat(59) + "word";
  assert.equal(await answer(sixty),sixty);
  assert.equal(await answer(sixty + " extra"),sixty + "…");
  assert.equal(await answer("One sentence. " + sixty),"One sentence.");
});
