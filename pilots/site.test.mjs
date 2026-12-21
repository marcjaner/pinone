import test from 'node:test'
import assert from 'node:assert/strict'
import puppeteer from 'puppeteer-core'
import {readFileSync} from 'node:fs'

test('Watch loads on demand and keeps the reader and bench in place',async t=>{
  const browser=await puppeteer.launch({
    executablePath:process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  })
  t.after(()=>browser.close())
  const page=await browser.newPage()
  const errors=[], requests=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',req=>{if(req.url().includes('.mp4'))requests.push(req.url())})
  const base=process.env.SITE
  const state=()=>page.evaluate(()=>({
    tab:document.querySelector('.modebar [aria-pressed=true]')?.textContent,
    scroll:scrollY, same:window.originalModel===document.querySelector('.model canvas'),
    width:document.documentElement.scrollWidth
  }))
  for(const name of ['breadboard','uno','servo','charge','current','voltage','capacitors']){
    const hardware=['breadboard','uno','servo'].includes(name)
    const width=hardware?1280:375
    await page.setViewport({width,height:850})
    const count=requests.length
    const route=(hardware?'hardware/':'learn/')+name+'/'
    await page.goto(!base?new URL('../index.html#'+(hardware?'parts/':'')+name,import.meta.url).href:base+route,{waitUntil:'domcontentloaded'})
    await page.waitForSelector('#watch',{timeout:6000})
    assert.equal(requests.length,count)
    if(hardware)await page.click('.modebar [data-tab="wiring"]')
    await page.evaluate(()=>{window.originalModel=document.querySelector('.model canvas')})
    const before=await state()
    assert.ok(before.width<=width,name)
    assert.ok(await page.$(hardware?'.modebar #watch':'.meta #watch'))
    await page.$eval('#movie video',el=>el.muted=true)
    await page.click('#watch')
    await page.waitForFunction(()=>document.querySelector('#movie video').currentTime>0,{timeout:15000})
    const seconds=JSON.parse(readFileSync(new URL(name+'.timing.json',import.meta.url))).at(-1)[0]
    assert.ok(Math.abs((await page.$eval('video',el=>el.duration))-seconds)<.11,name)
    assert.ok(new URL(requests.at(-1)).pathname.endsWith((base?'/videos/':'/pilots/')+name+'.mp4'))
    await page.waitForSelector('#play-film[aria-label="Pause"] svg')
    await page.click('#play-film')
    await page.waitForSelector('#play-film[aria-label="Play"] svg')
    await page.click('#mute-film')
    await page.waitForSelector('#mute-film[aria-label="Mute"] svg')
    await page.click('#mute-film')
    await page.waitForSelector('#mute-film[aria-label="Unmute"] svg')
    if(name==='servo'){
      await page.click('#expand-film')
      await page.waitForSelector('#expand-film[aria-label="Exit full screen"] svg')
      await page.click('#expand-film')
      await page.waitForSelector('#expand-film[aria-label="Full screen"] svg')
    }
    await page.$eval('#seek-film',el=>{el.value=30;el.dispatchEvent(new Event('input'))})
    await page.waitForFunction(()=>!document.querySelector('video').seeking)
    assert.ok(await page.$eval('#movie',el=>el.scrollWidth<=el.clientWidth+1))
    await page.click('#try-film')
    await page.waitForSelector('#movie article svg',{visible:true})
    if(hardware)await page.click('#close-film')
    else await page.keyboard.press('Escape')
    await page.waitForFunction(()=>!document.querySelector('#movie').open&&document.querySelector('video').paused)
    assert.deepEqual(await state(),before)
    if(hardware){
      await page.setViewport({width:375,height:812})
      await page.waitForSelector('main .meta #watch')
      assert.ok((await state()).width<=375)
    }
    console.log(name,'passed')
  }
  assert.deepEqual(errors,[])
})
