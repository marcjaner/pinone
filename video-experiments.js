// Ideal 3 V supply, 10 mA constant load until its 2 V cutoff.
// mA × ms = µC, so dividing by µF gives volts.
function bikeLight(microfarads, ms) {
  const limit = microfarads * (3 - 2) / 10
  const volts = 3 - 10 * Math.min(ms,limit) / microfarads
  return {volts, limit, lit:ms < limit, dark:Math.max(0,ms-limit)}
}

function videoExperiment(host,name){
  const sliders=name!=='breadboard' && name!=='charge'
  host.querySelector('#choices').classList.toggle('sliders',sliders)
  if(sliders)return pilotExperiment(host,name)
  const lesson=lessons.find(item=>item.id===name)
  const isBoard=name==='breadboard'
  host.querySelector('#heading').textContent=lesson.theory
  host.querySelector('#precision').textContent=lesson.explanation
  host.querySelector('#challenge').textContent=isBoard
    ? 'Keep the long leg at 2C. Would the LED light with the short leg at 2E? What about 2F?'
    : 'Move three electrons to the right. What happens to the total charge?'
  host.querySelector('#setup').textContent=isBoard
    ? 'Select a hole for the short leg. The negative wire follows it to a free hole on the same clip. The resistor feeds the clip at 2C.'
    : ''
  const choices=host.querySelector('#choices')
  const diagram=host.querySelector('#diagram')
  const result=host.querySelector('output')
  const labels=isBoard?[...'ABCDEFGHIJ']:['0','1','2','3','4','5']
  choices.setAttribute('aria-label',isBoard?'Hole in row 2':'Electrons transferred')
  choices.replaceChildren()
  function select(value){
    diagram.innerHTML=draw(lesson.figure,[value])
    Array.from(choices.children).forEach((el,i)=>el.setAttribute('aria-pressed',String(i===value)))
    if(isBoard){
      const hole='2'+labels[value]
      result.textContent=
        value<5 ? 'Off. '+hole+' and 2C share a clip, so the voltage across the LED is zero.' :
        'On. '+hole+' and 2C are on separate clips. Current flows through the LED.'
    }else{
      result.textContent=value ? 'The left side lost '+value+(value===1?' electron.':' electrons.')+' The right side gained '+(value===1?'it.':'them.') : 'Both objects start neutral.'
    }
  }
  labels.forEach((text,i)=>{
    const button=document.createElement('button')
    button.textContent=text
    button.onclick=()=>select(i)
    choices.append(button)
  })
  if(isBoard){
    choices.children[2].disabled=true
    choices.children[2].setAttribute('aria-label','2C, long leg')
    diagram.innerHTML=draw(lesson.figure,[2])
    result.textContent=''
  }else select(0)
}
function lightComparison(ms){
  const states=[10,100].map(value=>{
    const {lit,volts,limit}=bikeLight(value,ms)
    return {value,lit,volts,limit}
  })
  const description=states.map(({value,lit,volts})=>
    value+' µF at '+volts.toFixed(2)+' V, light '+(lit?'on':'off')).join('. ')
  return svg(description,states.map(({value,lit,volts,limit},i)=>{
    const y=26+104*i
    const x=t=>42+21*t
    const end=Math.min(limit,ms)
    const trace='M42 '+(y+19)+'L'+x(end)+' '+(y+19+42*(3-volts))+'H'+x(ms)
    return txt(72,y,value+' µF')+txt(186,y,volts.toFixed(2)+' V')+txt(284,y,lit?'On':'Off')+
      txt(16,y+24,'3 V')+txt(16,y+66,'2 V')+
      path('M42 '+(y+19)+'h252 M42 '+(y+61)+'h252','opacity=".3"')+
      path('M'+x(ms)+' '+(y+13)+'v55',dashed)+path(trace,'stroke-width="2.5"')+
      dot(x(ms),y+19+42*(3-volts),4)
  }).join('')+repeat(4,i=>txt(42+i*84,221,i*4+' ms')),236)
}

function unoExperiment(host,choices){
  choices.innerHTML='<label>Turn L on when D2 is <select><option>LOW</option><option>HIGH</option></select></label><button aria-pressed="false">Press button</button>'
  const rule=choices.querySelector('select')
  const button=choices.querySelector('button')
  let pressed=false
  function update(){
    const input=pressed?'LOW':'HIGH'
    const on=input===rule.value
    const state='Button '+(pressed?'pressed':'released')+'. D2 reads '+input+', so L is '+(on?'on.':'off.')
    button.setAttribute('aria-pressed',String(pressed))
    button.textContent=pressed?'Release button':'Press button'
    const rays=on?repeat(8,i=>path('M286 49v-7','transform="rotate('+45*i+' 286 70)"')):''
    host.querySelector('#diagram').innerHTML=svg(state,
      txt(52,21,'D2 input')+txt(286,21,'D13 output')+
      path('M52 50V70H114m-7-6 7 6-7 6M226 70H251m-7-6 7 6-7 6')+dot(52,50)+
      '<rect x="114" y="46" width="112" height="48" rx="3"/>'+txt(170,75,'ATmega328P')+
      '<circle cx="286" cy="70" r="13" '+(on?black:white)+'/>'+rays+
      txt(52,122,input)+txt(286,122,on?'HIGH':'LOW')+txt(170,122,on?'Light on':'Light off'),138)
    host.querySelector('output').textContent=state
  }
  rule.onchange=update
  button.onclick=()=>{pressed=!pressed;update()}
  update()
}

function pilotExperiment(host,name){
  const lesson=lessons.find(item=>item.id===name)
  const servo=benchDevices.find(device=>device.id==='servo')
  const film={
    current:{
      question:'If 6 C crosses the line in 2 seconds, how many amps is that?',
      result:([s])=>'6 C ÷ '+s+' s = '+fmt(6/s)+' A'
    },
    voltage:{
      question:'Set A to 1 V and B to 4 V. What happens when you raise A to 4 V?',
      result:([a,b])=>a===b?'Both probes are at the same potential. The meter reads zero.':
        'The positive probe is '+Math.abs(a-b)+' V '+(a>b?'above':'below')+' the negative probe.'
    },
    capacitors:{
      title:'Keeping the light on',
      text:'A capacitor stores energy by separating electric charge. When the battery loses contact, the capacitor can drive current through the light. Its voltage falls as it gives up energy.',
      question:'Which light will stay on through a 5 ms gap?',
      setup:'Both start at 3 V and draw 10 mA until they switch off at 2 V. Move the slider to see what happens while the battery is disconnected.',
      ranges:[['Time disconnected',0,12,1,0,'ms']],
      diagram:([ms])=>lightComparison(ms),
      result:([ms])=>{
        const small=bikeLight(10,ms), large=bikeLight(100,ms)
        if(small.lit)return 'Both lights are on. Each capacitor starts fully charged.'
        if(large.lit)return 'The 10 µF light switched off at 1 ms. The 100 µF light is still on at '+large.volts.toFixed(1)+' V.'
        return 'Both lights are off. The 100 µF capacitor kept its light on for 10 ms, ten times as long.'
      }
    },
    uno:{
      title:'What does an Arduino do?',
      text:'The UNO is a programmable board. Its microcontroller reads inputs, follows your instructions and controls outputs. Here, a button connects D2 to ground when pressed. An internal resistor holds D2 high when you release it. Pin 13 controls the built-in light marked L.',
      question:'With the button released, which program turns L on?'
    },
    servo:{
      title:'Pulse width and arm position',
      text:'A pulse starts every 20 ms. In this model, the time the signal stays high ranges from 1,000 µs at 0° to 2,000 µs at 180°. Real servos need calibration.',
      question:'At 60°, how long does the signal stay high?',
      setup:'The graph shows the first 2.5 ms of one pulse. For the physical setup, use a separate regulated 4.8 V supply rated for stall current, share ground with the ESP32 and check that your servo accepts a 3.3 V signal.',
      ranges:[['Model angle',0,180,1,90,'°']],
      diagram:([angle])=>servo.draw({angle}),
      result:([angle])=>servoPulse(angle)+' µs high. The next pulse starts 20 ms after this one began.'
    }
  }[name]
  host.querySelector('#heading').textContent=film.title??lesson.theory
  host.querySelector('#precision').textContent=film.text??lesson.explanation
  host.querySelector('#challenge').textContent=film.question
  host.querySelector('#setup').textContent=film.setup||''
  const choices=host.querySelector('#choices')
  choices.setAttribute('aria-label',film.question)
  if(name==='uno')return unoExperiment(host,choices)
  const ranges=film.ranges??controls[lesson.figure]
  choices.innerHTML=ranges.map(([label,min,max,step,value])=>
    '<label>'+label+'<span></span><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"></label>').join('')
  function update(){
    const values=Array.from(choices.querySelectorAll('input'),(input,i)=>{
      const value=input.valueAsNumber
      const reading=value+' '+ranges[i][5]
      input.previousElementSibling.textContent=reading
      input.setAttribute('aria-valuetext',reading)
      return value
    })
    host.querySelector('#diagram').innerHTML=film.diagram?film.diagram(values):draw(lesson.figure,values,true)
    host.querySelector('output').textContent=film.result(values)
  }
  choices.querySelectorAll('input').forEach(input=>input.oninput=update)
  update()
}
