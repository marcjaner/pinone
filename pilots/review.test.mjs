import { runInNewContext } from 'node:vm'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import puppeteer from 'puppeteer-core'

test('charge and breadboard lead to working experiments and full lessons', async t => {
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  })
  t.after(() => browser.close())
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  for (const width of [375,1200]) {
    await page.setViewport({ width, height:800, isMobile:width<500 })
    for (const name of ['charge','breadboard']) {
      const board = name === 'breadboard'
      await page.goto(new URL('review.html',import.meta.url).href)
      await page.click(board ? 'nav button:last-child' : 'nav button:first-child')
      await page.waitForFunction(id => {
        const video=document.querySelector('video')
        return video.currentSrc.endsWith('/'+id+'.mp4') && video.readyState>=2
      },{},name)
      const seconds = JSON.parse(readFileSync(new URL(name+'.timing.json',import.meta.url))).at(-1)[0]
      const duration = await page.$eval('video', video => video.duration)
      assert.ok(Math.abs(duration-seconds)<.11, name+' duration differs from narration')
      const choices = await page.$$('#choices button')
      assert.equal(choices.length,board ? 10 : 6)
      for (const [i,button] of choices.entries()) {
        if (board && i===2) {
          assert.ok(await button.evaluate(el => el.disabled), '2C is occupied')
          continue
        }
        await button.click()
        const label = await page.$eval('#diagram svg', el => el.getAttribute('aria-label'))
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth),width)
        if (board) {
          const result = await page.$eval('output',el => el.textContent)
          assert.ok(result.startsWith(i<5 ? 'Off.' : 'On.'))
          assert.ok(label.includes(i<5 ? 'A through E' : 'F through J'))
        } else {
          assert.match(label,new RegExp('^'+i+' electron.*Total charge zero'))
        }
      }
      await page.click('#lesson')
      await page.waitForSelector('#drawing svg')
      assert.equal(new URL(page.url()).hash,'#'+name)
    }
  }
  assert.deepEqual(errors,[])
})

test('switching breadboard cuts retains the circuit timestamp',async t=>{
  const browser=await puppeteer.launch({
    executablePath:process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  })
  t.after(()=>browser.close())
  const page=await browser.newPage()
  await page.goto(new URL('review.html#breadboard',import.meta.url).href)
  await page.$eval('video',video=>{video.muted=true})
  await page.click('[data-time="94.78"]')
  await page.waitForFunction(()=>document.querySelector('video').currentTime>94.8)
  const start=await page.$eval('video',video=>{video.pause();return video.currentTime})
  for(const name of ['breadboard-cut3.mp4','breadboard.mp4']){
    await page.select('#compare select',name)
    await page.waitForFunction(src=>{
      const video=document.querySelector('video')
      return video.currentSrc.endsWith(src)&&video.readyState>=2&&!video.seeking
    },{},name)
    const at=await page.$eval('video',video=>video.currentTime)
    assert.ok(Math.abs(start-at)<.05)
  }
})

test('the five follow-up experiments answer the closing predictions',async t=>{
  const browser=await puppeteer.launch({
    executablePath:process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  })
  t.after(()=>browser.close())
  const page=await browser.newPage()
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  const predictions={
    current:[[[2],'3 A']],
    voltage:[[[1,4],'A − B = -3 V'],[[4,4],'A − B = 0 V']],
    capacitors:[[[0],'Both lights are on'],[[1],'still on at 2.9 V'],[[5],'still on at 2.5 V'],[[10],'Both lights are off'],[[12],'Both lights are off']],
    uno:[],
    servo:[[[60],'1333 µs high']]
  }
  for(const width of [375,1200]){
    await page.setViewport({width,height:800,isMobile:width<500})
    await page.goto(new URL('review.html#current',import.meta.url).href)
    for(const [name,cases] of Object.entries(predictions)){
      await page.click('[data-film="'+name+'"]')
      await page.waitForFunction(id=>document.querySelector('video').getAttribute('src')===id+'.mp4',{},name)
      const route=['uno','servo'].includes(name)?'parts/'+name:name
      assert.equal(await page.$eval('#lesson',el=>el.hash),'#'+route)
      if(name==='uno'){
        for(const [rule,light] of [['LOW','off'],['HIGH','on']]){
          await page.select('#choices select',rule)
          const state=()=>page.$eval('output',el=>el.textContent)
          assert.equal(await state(),'Button released. D2 reads HIGH, so L is '+light+'.')
          await page.click('#choices button')
          assert.equal(await state(),'Button pressed. D2 reads LOW, so L is '+(light==='on'?'off.':'on.'))
          await page.click('#choices button')
          assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
        }
      }
      for(const [values,expected] of cases){
        await page.$$eval('#choices input',(inputs,values)=>inputs.forEach((input,i)=>{
          input.value=values[i]
          input.dispatchEvent(new Event('input'))
        }),values)
        const result=await page.$eval('article',el=>el.textContent)
        assert.ok(result.includes(expected),result)
        assert.ok(await page.$('#diagram svg[aria-label]'))
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
      }
      await page.waitForFunction(()=>document.querySelector('video').readyState>=2)
      const seconds=JSON.parse(readFileSync(new URL(name+'.timing.json',import.meta.url))).at(-1)[0]
      assert.ok(Math.abs(await page.$eval('video',el=>el.duration)-seconds)<.11,name)
    }
  }
  assert.deepEqual(errors,[])
})

test('review controls work below the subtitled picture',async t=>{
  const browser=await puppeteer.launch({
    executablePath:process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  })
  t.after(()=>browser.close())
  const page=await browser.newPage()
  await page.goto(new URL('review.html#uno',import.meta.url).href)
  await page.waitForFunction(()=>document.querySelector('#seek').max>80)
  await page.click('#mute')
  await page.click('#play')
  await page.waitForFunction(()=>document.querySelector('video').currentTime>0)
  await page.click('#play')
  assert.ok(await page.$eval('video',el=>el.paused&&el.muted&&!el.controls))
  await page.$eval('#seek',el=>{el.value=40;el.dispatchEvent(new Event('input'))})
  await page.waitForFunction(()=>document.querySelector('video').currentTime===40)
  await page.click('footer button')
  assert.equal(await page.$eval('video',el=>el.currentTime),35)
})

test('constant-current lights use equal charge per millisecond until cutoff',()=>{
  const model=readFileSync(new URL('../video-experiments.js',import.meta.url),'utf8')
  const light=runInNewContext(model+';bikeLight')
  for(const size of [10,100]){
    for(let ms=0;ms<=12;ms+=.125){
      const {volts,lit,limit}=light(size,ms)
      assert.equal(limit,size===10?1:10)
      assert.equal(lit,ms<limit)
      assert.ok(Math.abs((3-volts)*size-10*Math.min(ms,limit))<1e-10)
    }
  }
})
