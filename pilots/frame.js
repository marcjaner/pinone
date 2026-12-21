// Each shot starts with its spoken cue. Keep subtitles in a dedicated white band.
window.prepare = async shots => {
  const hardware = document.querySelector('canvas')
  const subtitles = hardware || document.body.appendChild(document.createElement('canvas'))
  if (!hardware) {
    document.querySelector('svg').parentNode.style.height = '876px'
    const style = document.head.appendChild(document.createElement('style'))
    style.textContent='svg {height:876px} canvas{display:block}'
    subtitles.width=1920
    subtitles.height=204
  }
  const ctx=subtitles.getContext('2d')
  const font='500 54px '+(hardware?'Source':'"Source Sans 3"')
  await document.fonts.load(font)
  function lines(text){
    ctx.font=font
    const width=s=>ctx.measureText(s).width
    if(width(text)<1580)return [text]
    const breaks=Array.from(text.matchAll(/ /g),m=>m.index)
    const candidates=breaks.map(i=>[text.slice(0,i),text.slice(i+1)])
    const score=([a,b])=>Math.max(width(a),width(b))-(/[.,?]$/.test(a)?135:0)
    return candidates.sort((a,b)=>score(a)-score(b))[0]
  }
  const captions=shots.map(s=>lines(s[2]))
  window.frame = time => {
    const i=Math.max(0,Math.min(shots.length-2,shots.findLastIndex(s=>s[0]<=time)))
    const [start,key,text]=shots[i], [end,next]=shots[i+1]
    const fraction=Math.max(0,Math.min(1,(time-start)/(end-start)))
    window.draw(key+(next-key)*fraction)
    const top=hardware?876:0
    ctx.save()
    ctx.fillStyle='white'
    ctx.fillRect(0,top,1920,204)
    ctx.font=font
    ctx.textAlign='center'
    ctx.textBaseline='middle'
    ctx.fillStyle='#515151'
    captions[i].forEach((line,j)=>{
      if(ctx.measureText(line).width>1810)throw Error('Subtitle too long: '+line)
      ctx.fillText(line,960,top+83+(j-(captions[i].length-1)/2)*62)
    })
    ctx.restore()
    return hardware?hardware.toDataURL('image/jpeg',.98):document.querySelector('svg').outerHTML+text
  }
}
