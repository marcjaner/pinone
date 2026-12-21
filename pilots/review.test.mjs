import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import puppeteer from 'puppeteer-core'

test('both pilot videos lead to working experiments and full lessons', async t => {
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
      await page.waitForFunction(() => document.querySelector('video').readyState >= 2)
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
