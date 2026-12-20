// Display name and aliases | quick explanation | worked context | existing reading route
const concepts = `
Pin,pins|A metal contact where a wire or another part connects to a chip or board.|A button can connect to one pin and a light to another. The program reads the button and controls the light.|devkit/pinout
GPIO|General-purpose input/output. A programmable connection that can read a signal or send one. Some pins can only read.|GPIO21 means signal number 21. Find the printed label on the board instead of counting 21 contacts from the end.|devkit/pinout
Bus,buses|A set of connections that devices share to exchange information.|Imagine a screen and a sensor sharing two signal wires. The board sends an address first so only the intended device responds. This is how an I²C bus works.|devkit/communication
I²C,I2C|A way for chips to talk over two signal wires. One carries the message. The other sets the rhythm.|To update a display, the board sends its address, then instructions and pixel data. SDA carries these bits. Each tick on SCL tells the receiver when to read one. Power and ground have separate connections.|parts/oled/wiring
SDA|The I²C wire that carries the message, one bit at a time.|The controller can send a command on SDA and a sensor can use the same wire to reply. In the display example, SDA connects to GPIO21.|parts/oled/wiring
SCL|The I²C clock wire. It tells devices when to read the data wire.|Think of someone tapping a beat while you write down one digit per tap. In the display example GPIO22 provides that beat.|parts/oled/wiring
Clock,clock signal|A repeating electrical signal that keeps actions in step.|On a data connection a tick tells a receiver when to read. Inside a processor the ticks coordinate steps of a calculation.|devkit/communication
Address,addresses|A number that tells devices sharing a connection which one should respond.|The OLED example looks for 0x3C. The prefix 0x means the number uses hexadecimal notation. A different display may answer to another number.|parts/oled/code
Pull-up,pull-ups,pull-up resistor,pull-up resistors|A resistor that gently brings a wire to a high voltage when nothing else is pulling it low.|A button can connect the wire to ground when pressed. Release it and the resistor brings the reading back up. Without it the disconnected input could give unpredictable readings.|parts/pushbutton
Ground,GND|The point a circuit calls zero volts. Other voltages are measured relative to it.|A board and a display need a common reference to agree on what counts as a high or low signal. The GND wire joins their reference points.|parts/oled/wiring
Signal,signals|A changing electrical quantity that carries information.|A button can produce two voltage levels. A knob can produce a whole range of voltages between its two ends.|parts/potentiometer
Header,headers|A row of pins or sockets for attaching wires or another board.|The two long rows down the sides of the ESP32 board let you reach the chip’s signals and power connections.|devkit/pinout
Terminal,terminals|A connection point on a part.|A resistor has two wire ends. You can swap them. An LED also has two connections, but their direction matters.|led
Jumper wire,jumper wires|A short wire that joins two points while you try a circuit.|Bridge the center gap of a breadboard with a jumper to connect two groups of holes.|parts/breadboard
Rail,rails|A common connection that distributes power to several parts.|A breadboard’s long edge strips can carry power along the board. The printed plus sign alone supplies no voltage.|parts/breadboard
Microcontroller,microcontrollers|A small computer on a chip that runs a program and interacts with connected parts.|An Arduino Uno uses one to read a button and turn on a light. The board adds connectors and a way to load the program.|parts/uno
Protocol,protocols|Agreed rules for exchanging messages.|I²C specifies how to start a message, select a device and tell whether it answered.|devkit/communication
SPI,VSPI|A way to send bits in time with a clock, usually with separate wires for sending and receiving.|A chip select wire tells one device to listen. MOSI carries data out from the controller and MISO carries the reply.|devkit/communication/spi
UART|A circuit that sends or receives data one bit at a time without a shared clock wire.|Both ends agree how fast to send bits. A sender’s TX wire reaches the other end’s RX input.|devkit/communication/uart
ADC|An analog-to-digital converter measures a voltage and gives your program a number.|Turn a knob halfway and the Uno example reads about 512 on a scale from 0 to 1023.|parts/potentiometer
DAC|A digital-to-analog converter turns a number into a voltage.|A larger number can produce a higher steady output voltage. The available range depends on the chip.|devkit/pinout
PWM|Pulse-width modulation switches a signal on and off repeatedly and varies how long it stays on.|A servo uses the length of each pulse as a position command. A longer pulse can move the arm farther around.|parts/servo
Pulse,pulses|A brief change in a signal before it returns to its starting level.|The servo sees a short high voltage followed by a longer low interval. The length of the high interval sets the target position.|parts/servo
Bit,bits|One choice between two values, written 0 or 1.|One bit can record whether a button is pressed. Two bits can describe four possibilities, 00, 01, 10 and 11.|binary
Clock edge,rising edge|The moment a clock signal switches levels. A rising edge goes from low to high.|A rising-edge flip-flop copies the input at that moment and remembers it until the next rising edge.|parts/flip-flop
Setup time,setup and hold times,hold time|A storage circuit needs its input to stay steady briefly before and after the instant it records a bit.|Setup is the interval before the change of clock level. Hold is the interval after it. Changing the data too close to that instant makes the result unreliable.|latch
Voltage,voltages,volts|The difference in electrical energy per unit of charge between two points. Think of it as the push that can move charge.|A meter needs two probes because every voltage compares two places. Swap the probes and the sign reverses.|voltage
Current,electric current|How much electric charge moves past a point each second.|A larger current means more charge passes in the same time. One ampere means one coulomb of charge per second.|current
Resistance|How strongly a part limits current for a given voltage.|With the same voltage across a resistor, doubling its resistance halves the current.|resistance
Resistor,resistors|A part that limits current. Its resistance is measured in ohms.|A resistor in series with a light-emitting diode helps keep the current within the LED’s rating.|resistors
Tolerance|How far a real value may differ from the value printed on a part.|A 100 ohm resistor with 5% tolerance can measure anywhere from 95 to 105 ohms.|resistors
Capacitance|The amount of charge stored on one side of a capacitor per volt across it.|With the same charging current, a larger capacitance makes the voltage rise more slowly.|capacitors
Polarity|Which side of a connection is positive and which is negative.|Reversing a battery swaps the direction of its voltage. Some components can be damaged by reversed connections.|meter
Anode|The end of a diode where current enters when it conducts in its usual direction.|On a diode symbol, find the end with the bar. That is the cathode. The opposite end is the anode.|diode
Cathode|The two ends of a diode. In its usual conducting direction, current enters the anode and leaves the cathode.|Find the bar on the diode symbol. That end is the cathode. A band marks this end on many physical diodes.|diode
Forward voltage|The voltage across a diode while it carries current in its usual direction.|In an LED circuit the supply voltage splits between the LED and its resistor. The LED’s share depends on the current.|led
Gain,voltage gain|How much an amplifier changes the size of a signal.|With a voltage gain of 3, a 0.1 volt change at the input produces a 0.3 volt change at the output, within the amplifier’s limits.|gain
Negative feedback,feedback|Negative feedback sends part of the output back in a way that reduces the input difference.|A voltage follower compares its output with the requested voltage and adjusts until they nearly match.|follower
Open-collector,open collector|An output that can pull a wire low but needs help to bring it high.|When the output transistor switches off, a pull-up resistor brings the wire high. When it switches on, the wire goes low.|parts/comparator
Threshold,thresholds|A boundary value at which a specified change occurs.|A timer can switch when a capacitor reaches a particular voltage. A MOSFET threshold describes the start of conduction, not a fully on switch.|parts/mosfet
Frequency|How many complete repetitions happen in one second.|A pulse every 20 milliseconds repeats 50 times each second. That is 50 hertz.|frequency
Schematic,schematics|A drawing showing which parts connect to each other using symbols and lines.|Parts can sit far apart on the page and still share a connection. Trace the lines to find the electrical path.|schematics
Load,loads|The part of a circuit receiving power or a signal from another part.|Connect a load to a voltage divider and it draws current. The measured output voltage can fall as a result.|divider
`.trim().split("\n").map(row => {
  const [names, quick, example, route] = row.split("|");
  const aliases = names.split(",");
  const title = aliases[0];
  const id = title.replace("²","2").toLowerCase().replaceAll(" ","-");
  return {id,title,aliases,quick,example,route};
});
const conceptNames = new Map(concepts.flatMap(c => c.aliases.map(a => [a.toLowerCase(), c])));
const conceptPattern = new RegExp("\\b(" + [...conceptNames.keys()].sort((a,b)=>b.length-a.length).join("|") + ")(?=\\b|(?<=gpio)\\d)", "gi");

function conceptSearch(query) {
  const name = query.toLowerCase().replace(/^what (is|are) (an? |the )?/,"").replace(/\?$/,"").trim();
  const c = conceptNames.get(name);
  return c ? `<a href="#concepts/${c.id}"><span>${c.title}<p>${c.quick}</p></span></a>` : "";
}

function conceptPage(id) {
  const c = concepts.find(item => item.id === id);
  document.title = (c?.title || "Concepts") + " · Pin One";
  if (!c) {
    main.innerHTML = '<h1>Concepts</h1><div class="term-index">' +
      [...concepts].sort((a,b)=>a.title.localeCompare(b.title)).map(item =>
        `<a href="#concepts/${item.id}">${item.title}</a>`).join("") + '</div>';
    return;
  }
  const [route,part,tab] = c.route.split("/");
  const title = route === "parts" ? [...parts,...benchParts].find(p=>p.id === part).title :
    route === "devkit" ? "ESP32" : lessons.find(l=>l.id === route).title;
  main.innerHTML = `<article class="concept"><a href="#concepts">← Concepts</a>
    <h1>${c.title}</h1><p>${c.quick}</p><p>${c.example}</p>
    <a class="read-on" href="#${c.route}">${title}${tab || route === "devkit" ? " · " + (route === "devkit" && tab ? tab.toUpperCase() : tab || part) : ""} →</a></article>`;
  linkTerms(main,c);
}

// Only walk prose. Preserve elements used for diagrams, citations, ink and code.
function linkTerms(root, self) {
  const seen = new Set([self]);
  for (const p of root.querySelectorAll("h2,h3,p,figcaption")) {
    if (p.matches("h2,h3") || p.closest("details")) {
      seen.clear();
      seen.add(self);
    }
    if (!p.matches("p,figcaption") || p.closest(".knowledge,.references,.working")) continue;
    const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);

    for (const node of nodes) {
      if (node.parentElement.closest("a,button,svg,code,.cite,output")) continue;
      const fragment = document.createDocumentFragment();
      let offset = 0;
      for (const m of node.data.matchAll(conceptPattern)) {
        const c = conceptNames.get(m[0].toLowerCase());
        if (seen.has(c)) continue;
        seen.add(c);
        const a = document.createElement("a");
        a.className = "term";
        a.href = "#concepts/" + c.id;
        a.textContent = m[0];
        fragment.append(node.data.slice(offset,m.index), a);
        offset = m.index + m[0].length;
      }
      if (offset) {
        fragment.append(node.data.slice(offset));
        node.replaceWith(fragment);
      }
    }
  }
}
