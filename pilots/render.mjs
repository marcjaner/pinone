import puppeteer from 'puppeteer-core'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { readFileSync, renameSync } from 'node:fs'

async function openScene(name,shots) {
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    args: name==='servo'?[]:['--allow-file-access-from-files','--disable-gpu']
  })
  const page = await browser.newPage()
  await page.setViewport({width:1920,height:1080})
  await page.goto(new URL(name+'.html',import.meta.url).href)
  await page.evaluate(async()=>{ await document.fonts.ready })
  await page.addScriptTag({path:'frame.js'})
  await page.evaluate(shots=>window.prepare(shots),shots)
  return {browser,page}
}

async function render(name) {
  const shots = JSON.parse(readFileSync(name+'.timing.json'))
  const seconds = shots.at(-1)[0]
  const fps=30
  const encoder=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-i',name==='breadboard'?'breadboard.mix.wav':name+'.wav','-map','0:v','-map','1:a','-c:v','libx264','-preset','veryfast','-crf','15','-pix_fmt','yuv420p','-af','loudnorm=I=-17:TP=-2:LRA=7','-ar','48000','-c:a','aac','-b:a','160k','-movflags','+faststart',name+'.tmp.mp4'],{stdio:['pipe','ignore','inherit']})
  const done=once(encoder,'close')
  // The scene is deterministic, so a fresh browser can resume at any frame.
  let scene, previous, frame
  try {
    for(let i=0;i<seconds*fps;i++){
      if (i%(fps*20)===0) {
        await scene?.browser.close()
        scene=await openScene(name,shots)
      }
      for(let attempt=0;;attempt++){
        try {
          const data=await scene.page.evaluate(t=>window.frame(t),i/fps)
          if(data!==previous){
            frame=data.startsWith('data:') ? Buffer.from(data.split(',')[1],'base64') :
              await scene.page.screenshot({type:'jpeg',quality:98})
            previous=data
          }
          break
        } catch(error) {
          if (attempt>=2 || !/closed|crash|disconnect/i.test(error.message)) throw error
          await scene.browser.close().catch(()=>{})
          scene=await openScene(name,shots)
        }
      }
      if(!encoder.stdin.write(frame)) await once(encoder.stdin,'drain')
      if(i%(fps*5)===0) console.log(name,i/fps)
    }
  } finally {
    encoder.stdin.end()
    await scene?.browser.close()
  }
  if((await done)[0]) throw Error(name+' encode failed')
  renameSync(name+'.tmp.mp4',name+'.mp4')
}
for(const name of process.argv.slice(2)) await render(name)
