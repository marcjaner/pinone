const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const read = file => fs.readFileSync(__dirname+"/"+file+".js","utf8");
const {benchParts,benchSearch,benchBibliography,relatedHardware,lessons,devkit,featuredHardware,chapterContents,chapters}=Function(
[read("citations").split("let openNote")[0],
...["lessons","advanced","figures","components","devkit","bench-basics","bench-devices","hardware-guides","bench"].map(read),
"const progress={has:()=>false};",
read("app").split("const group =")[1].split("function contents()")[0].replace(/^/,"const group ="),
"return {benchParts,benchSearch,benchBibliography,relatedHardware,lessons,devkit,featuredHardware,chapterContents,chapters}"].join("\n"))();
const byId=id=>benchParts.find(p=>p.id===id);
test("The contents include every lesson once and four available 3D previews",()=>{
 const html=chapters.map((name,i)=>chapterContents(name,i,2)).join("");
 assert.equal(html.match(/<details open/g).length,1);
 for(const l of lessons) assert.equal(html.split('href="#'+l.id+'"').length,2)
 const cards=[...featuredHardware().matchAll(/src="(files\/models\/[^"]+)"/g)];
 assert.equal(cards.length,4)
 for(const [,file] of cards)assert.ok(fs.existsSync(__dirname+"/"+file));
});
test("Each addition has a preview, references, related lessons and valid drawings",()=>{
 assert.equal(benchParts.length,7);
 for(const p of benchParts){
 assert.ok(fs.existsSync(__dirname+"/files/models/"+p.id+".svg"));
 const refs=benchBibliography(p).list();
 assert.doesNotMatch(refs,/undefined/);
 for(const keys of Object.values(p.refFields||{})) for(const i of keys)assert.ok(p.refs[i]?.url.startsWith("https://"));
 for(const id of p.lessons){
 assert.ok(lessons.some(l=>l.id===id));
 assert.ok(relatedHardware(id).includes("#parts/"+p.id));
 }
 for(const draw of [p.draw,p.diagram].filter(Boolean)){
 const result=typeof draw==="function"?draw(p.initial):draw;
 assert.match(result,/<svg/);
 assert.doesNotMatch(result,/NaN|undefined/);
 }
 }
});
test("Device search keeps wiring, code and breadboard lesson routes distinct",()=>{
 assert.match(benchSearch("ESP32 servo"),/#parts\/servo\/wiring/);
 assert.match(benchSearch("ssd1306 code"),/#parts\/oled\/code/);
 assert.match(benchSearch("breadboard"),/#breadboard/);
 assert.equal(benchSearch("es32"),"");
 assert.equal(devkit.pins.find(p=>p.gpio===18).id,"J3-9");
});
test("Diagrams and code reflect control settings",()=>{
 for(const [angle,us] of [[0,1000],[90,1500],[180,2000]])assert.ok(byId("servo").code({angle}).includes("pulse_us = "+us));
 for(const percent of [0,50,100])assert.ok(byId("potentiometer").draw({percent}).includes((percent/20).toFixed(2)+" V"))
 assert.match(byId("ultrasonic").draw({distance:85}),/5000 µs/);
 assert.doesNotMatch(byId("oled").draw({text:"<script>"}),/<script>/);
 for(const bridge of [true,false])assert.ok(byId("breadboard").draw({hole:"J3",bridge}).includes(bridge?"connected":"separate"));
});
