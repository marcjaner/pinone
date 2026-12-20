const digitalInputsRef = {
  title: "Arduino Lesson 6. Digital Inputs",
  author: "Simon Monk · Adafruit",
  section: "Arduino Code",
  url: "https://learn.adafruit.com/adafruit-arduino-lesson-6-digital-inputs/arduino-code",
};
const pushSwitchRef = {
  ...digitalInputsRef,
  section: "Push Switches",
  url: "https://learn.adafruit.com/adafruit-arduino-lesson-6-digital-inputs/push-switches",
};
const unoPinoutRef = {
  title: "UNO R3 full pinout",
  author: "Arduino",
  section: "Page 1",
  url: "https://docs.arduino.cc/resources/pinouts/A000066-full-pinout.pdf",
};

// The same pair of contacts drives both Arduino examples.
function buttonWiring({ pressed }) {
  return svg(
    "UNO D2 connects to pair A and GND to pair B. The button is " +
      (pressed ? "closed." : "open."),
    txt(66, 22, "UNO R3") +
      txt(242, 22, "Pushbutton") +
      '<rect x="14" y="34" width="104" height="100" rx="5"/>' +
      txt(65, 67, "D2") +
      txt(65, 111, "GND") +
      path("M107 62H274M107 106H274") +
      '<rect x="192" y="34" width="100" height="100" rx="5" stroke-dasharray="4 4"/>' +
      repeat(
        2,
        (i) =>
          dot(107, 62 + i * 44) + dot(210, 62 + i * 44) + dot(274, 62 + i * 44),
      ) +
      path(pressed ? "M242 106V62" : "M242 106L269 75", 'stroke-width="2.5"') +
      txt(314, 67, "A") +
      txt(314, 111, "B"),
    146,
  );
}

function knobWiring({ percent }) {
  const x = 71 + 1.98 * percent;
  return svg(
    "UNO GND and 5V connect to the outer legs and A0 to the middle leg. The wiper is at " +
      percent +
      " percent.",
    txt(170, 20, "Potentiometer") +
      '<rect x="71" y="35" width="198" height="16"/>' +
      path("M71 43H56V115M269 43H284V115") +
      path(`M170 115V79H${x}V54m-6 7 6-7 6 7`, 'stroke-width="2.5"') +
      '<rect x="18" y="105" width="304" height="52" rx="4"/>' +
      dot(56, 115) +
      dot(170, 115) +
      dot(284, 115) +
      txt(56, 143, "GND") +
      txt(170, 143, "A0") +
      txt(284, 143, "5V") +
      txt(170, 180, "UNO R3"),
    192,
  );
}

const benchBasics = [
  {
    id: "breadboard",
    title: "Solderless breadboard",
    category: "Prototyping",
    summary:
      "A breadboard lets you try a circuit by plugging wires and parts into holes. Metal clips underneath join some of the holes, so two wires can touch electrically even when they sit apart.",
    anatomy:
      "On this 400-point board, each of the 30 numbered rows has two separate clips. A clip grips five wires. The channel down the middle separates the two groups. Select J3, then add a jumper wire to bridge the gap between the clips. The dark line shows which holes now connect to A3.",
    pins: [
      [
        "A–E",
        "These five holes share one clip in each row. A3 reaches E3, but A4 is on another clip.",
      ],
      ["F–J", "A separate clip joins the other five holes in the same row."],
      [
        "+ and −",
        "Long strips called rails run along the edges. They carry power only when you connect a supply. Some larger boards have a break halfway along each rail.",
      ],
    ],
    wiring:
      "Leave the board unpowered. Put one end of a short wire in E3 and the other in F3. This wire, called a jumper, joins the two clips in row 3.",
    code: "",
    expected:
      "Follow the dark strip from A3. Select J3 and add the jumper to reach the far side. A4 stays separate even with the jumper in place.",
    question:
      "Where could you move the F3 end of the jumper to connect A3 to A4 instead?",
    answer:
      "Any hole from B4 through E4 shares the clip with A4. Moving the jumper end to B4 joins the two left-hand clips.",
    refs: [
      {
        title: "Breadboards for Beginners",
        author: "Ladyada · Adafruit",
        section: "Breadboards, Other Breadboard Sizes and Breadboard Usage",
        url: "https://learn.adafruit.com/breadboards-for-beginners?view=all",
      },
    ],
    refFields: { summary: [0], anatomy: [0], wiring: [0], answer: [0] },
    lessons: ["breadboard", "schematics", "meter"],
    initial: { hole: "E3", bridge: false },
    controls:
      ["E3", "J3", "A4"]
        .map(
          (h) =>
            `<button type="button" data-set="hole" data-value="${h}">${h}</button>`,
        )
        .join("") +
      '<button type="button" data-toggle="bridge">Jumper E3–F3</button>',
    draw({ hole, bridge }) {
      const x = (i) => 36 + i * 26 + (i >= 5 ? 36 : 0);
      const connected = hole === "E3" || (hole === "J3" && bridge);
      const result = `A3 to ${hole} · ${connected ? "connected" : "separate"}`;
      const body =
        repeat(10, (i) => txt(x(i), 19, "ABCDEFGHIJ"[i])) +
        repeat(3, (r) => {
          const y = 43 + r * 34;
          return (
            txt(13, y + 5, r + 2) +
            repeat(2, (side) => {
              const active = r === 1 && (!side || bridge);
              return (
                `<g opacity="${active ? 1 : 0.4}">` +
                path(
                  `M${x(side * 5)} ${y}h104`,
                  `stroke-width="${active ? 3 : 1.5}"`,
                ) +
                repeat(
                  5,
                  (c) =>
                    `<circle cx="${x(c + 5 * side)}" cy="${y}" r="5" ${active ? black : white}/>`,
                ) +
                "</g>"
              );
            })
          );
        }) +
        (bridge ? path("M140 77Q171 32 202 77", 'stroke-width="3"') : "") +
        `<circle cx="36" cy="77" r="10"/><circle cx="${x(hole.charCodeAt(0) - 65)}" cy="${hole[1] === "3" ? 77 : 111}" r="10"/>` +
        txt(170, 151, result);
      return svg(
        `Rows 2 to 4. ${bridge ? "Jumper across E3 and F3" : "No jumper"}. ${result}.`,
        body,
        164,
      );
    },
  },
  {
    id: "uno",
    title: "Arduino UNO R3",
    category: "Development boards",
    summary:
      "The UNO R3 runs a small program you write on a computer. For example, it can read a button on one pin and light an LED on another. A pin is a metal contact that carries a signal or power.",
    anatomy:
      "Press the button and D2 reads a voltage close to zero. The program calls that reading low. The ATmega328P chip runs your program and switches D13 high to turn on the light. The USB socket lets you load it and power the board. The reset button starts the program over. The tiny light marked L is already wired to digital pin 13.",
    pins: [
      [
        "D2–D13",
        "Each digital pin can read a high or low signal or send one out. D13 also controls the L light.",
      ],
      [
        "D0 and D1",
        "These receive and transmit serial data. Leave them free when using the USB connection for messages.",
      ],
      [
        "A0–A5",
        "These inputs measure a changing voltage, such as the output of a knob.",
      ],
      [
        "5V and GND",
        "5V supplies power to small parts. GND is the shared zero-volt reference.",
      ],
    ],
    wiring:
      "Unplug USB. Connect a pushbutton between D2 and GND using one leg from each contact pair. Reconnect USB and upload the sketch to the UNO R3. The built-in LED needs no extra wiring.",
    diagram: buttonWiring,
    code: `void setup() {
  pinMode(2, INPUT_PULLUP);
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  bool pressed = digitalRead(2) == LOW;
  int level = pressed ? HIGH : LOW;
  digitalWrite(LED_BUILTIN, level);
}`,
    expected:
      "Press the button. The L light turns on even though D2 goes low. The program treats a low input as a press and sends a high output to the LED.",
    question:
      "How could you make the light stay on until you press the button?",
    answer:
      "Change the test to digitalRead(2) == HIGH. The internal pull-up resistor keeps D2 high while the button is open, so the light stays on until the button connects D2 to ground.",
    refs: [
      {
        title: "UNO R3",
        author: "Arduino",
        section: "Features",
        url: "https://docs.arduino.cc/hardware/uno-rev3/",
      },
      unoPinoutRef,
      digitalInputsRef,
      pushSwitchRef,
    ],
    refFields: {
      summary: [0],
      anatomy: [0, 1, 2],
      pins: [1],
      wiring: [1, 3],
      code: [2],
      answer: [2],
    },
    lessons: ["binary", "led", "breadboard"],
    initial: { pressed: false },
    controls: '<button type="button" data-toggle="pressed">Pushbutton</button>',
    draw({ pressed }) {
      const input = pressed ? "LOW" : "HIGH",
        output = pressed ? "HIGH" : "LOW";
      const rays = pressed
        ? repeat(8, (i) =>
            path("M286 49v-7", `transform="rotate(${i * 45} 286 70)"`),
          )
        : "";
      return svg(
        `Button ${pressed ? "pressed" : "released"}. D2 reads ${input}. D13 is ${output}, so the L light is ${pressed ? "on" : "off"}.`,
        txt(52, 21, "D2 input") +
          txt(286, 21, "D13 output") +
          path("M52 50V70H114m-7-6 7 6-7 6M226 70H251m-7-6 7 6-7 6") +
          dot(52, 50) +
          '<rect x="114" y="46" width="112" height="48" rx="3"/>' +
          txt(170, 75, "ATmega328P") +
          `<circle cx="286" cy="70" r="13" ${pressed ? black : white}/>` +
          rays +
          txt(52, 122, input) +
          txt(286, 122, output) +
          txt(170, 122, pressed ? "Light on" : "Light off"),
        138,
      );
    },
  },
  {
    id: "pushbutton",
    title: "Pushbutton",
    category: "Prototyping",
    summary:
      "A pushbutton briefly joins two contacts when you press it. Release it and a spring opens the connection again. This makes it useful for telling a program when to start or stop something.",
    anatomy:
      "This button has four legs but just two electrical contacts. The two legs marked A share one contact. The two legs marked B share the other. Pressing the cap joins A to B. The UNO’s internal pull-up resistor keeps D2 at 1 while the button is open. Pressing connects D2 to ground, so the reading drops to 0.",
    pins: [
      [
        "A",
        "Both legs in this pair are always connected. Use either one for the input wire.",
      ],
      [
        "B",
        "Both legs in the second pair are always connected. Use either one for ground.",
      ],
    ],
    wiring:
      "With the UNO R3 unplugged, place the button across the breadboard’s center gap so each pair spans the gap. Connect A to D2 and B to GND. Reconnect USB, upload the sketch and open Serial Monitor at 9600 baud.",
    diagram: buttonWiring,
    code: `void setup() {
  Serial.begin(9600);
  pinMode(2, INPUT_PULLUP);
}

void loop() {
  Serial.println(digitalRead(2));
  delay(100);
}`,
    expected:
      "The monitor shows 1 when you let go and 0 while you press. A resistor inside the UNO pulls the input toward 5 V. Closing the switch gives the input a direct path to ground. The drawing assumes ideal contacts.",
    question: "Why might the monitor always show 0, even when you let go?",
    answer:
      "If both wires use the A pair, D2 always touches ground. Move one wire to the B pair so only a press completes the connection.",
    refs: [pushSwitchRef, digitalInputsRef, unoPinoutRef],
    refFields: {
      summary: [0],
      anatomy: [0, 1],
      wiring: [0, 2],
      code: [1],
      answer: [0, 1],
    },
    lessons: ["breadboard", "binary", "meter"],
    initial: { pressed: false },
    controls: '<button type="button" data-toggle="pressed">Pushbutton</button>',
    draw({ pressed }) {
      const reading = pressed ? "0 · LOW" : "1 · HIGH";
      return svg(
        `Pull-up from 5 V to D2. Switch ${pressed ? "closed to ground" : "open"}. D2 reads ${reading}.`,
        txt(98, 18, "5 V") +
          path("M98 26v9l-7 4 14 8-14 8 14 8-7 4v17h91") +
          txt(191, 55, "Pull-up resistor") +
          dot(98, 84) +
          txt(213, 89, "D2") +
          txt(281, 89, reading) +
          path("M70 84h56M70 134h56M98 134v16m-13 0h26m-21 5h16m-11 5h6") +
          repeat(2, (i) => dot(70, 84 + i * 50) + dot(126, 84 + i * 50)) +
          path(
            pressed ? "M98 134V84" : "M98 134L132 100",
            'stroke-width="2.5"',
          ) +
          txt(45, 89, "A") +
          txt(45, 139, "B") +
          txt(202, 139, pressed ? "Closed" : "Open") +
          txt(145, 160, "GND"),
        175,
      );
    },
  },
  {
    id: "potentiometer",
    title: "Potentiometer",
    category: "Passive components",
    summary:
      "A potentiometer turns a knob position into a voltage. A program can read that voltage to adjust a setting such as volume or brightness.",
    anatomy:
      "Inside, a moving contact called a wiper slides along a resistive track. The wiper divides the track into two resistances that always add up to the same total. Here the track is linear, so turning halfway gives half the supply voltage. The UNO turns the voltage at A0 into a number. One end gives 0, the middle about 512 and the other end 1023.",
    pins: [
      [
        "Outer legs",
        "Connect one end of the track to GND and the other to 5V. Swapping the ends reverses the knob direction.",
      ],
      [
        "Middle leg",
        "The wiper sends the voltage at its position to the analog input.",
      ],
    ],
    wiring:
      "Unplug the UNO R3. Connect the outer legs to GND and 5V and the middle leg to A0. Reconnect USB, upload the sketch and open Serial Monitor at 9600 baud. Turn the knob slowly.",
    diagram: knobWiring,
    code: `void setup() {
  Serial.begin(9600);
}

void loop() {
  int reading = analogRead(A0);
  Serial.println(reading);
  delay(100);
}`,
    expected:
      "Halfway from ground, the wiper gives 2.50 V and the UNO reads about 512 on a scale from 0 to 1023. The model assumes a 5 V supply and reference, with negligible current drawn by A0.",
    question:
      "The reading rises as you turn the knob. How can you reverse that without changing the program?",
    answer:
      "With power disconnected, swap the outer wires and keep A0 on the middle leg. A position that gave 1.25 V now gives 3.75 V.",
    refs: [
      {
        title: "Arduino Lesson 8. Analog Inputs",
        author: "Simon Monk · Adafruit",
        section: "Variable Resistors (Pots)",
        url: "https://learn.adafruit.com/adafruit-arduino-lesson-8-analog-inputs/variable-resistors-pots",
      },
      {
        title: "Read Analog Voltage",
        author: "Arduino",
        section: "Circuit and Code",
        url: "https://docs.arduino.cc/built-in-examples/basics/ReadAnalogVoltage",
      },
    ],
    refFields: {
      summary: [0],
      anatomy: [0, 1],
      wiring: [1],
      code: [1],
      answer: [0, 1],
    },
    lessons: ["divider", "resistance", "voltage"],
    initial: { percent: 50 },
    controls:
      '<label>Position <input type="range" min="0" max="100" step="1" value="50" data-field="percent"></label>',
    draw({ percent }) {
      const fraction = percent / 100,
        x = 67 + 206 * fraction;
      const volts = (5 * fraction).toFixed(2),
        reading = Math.round(1023 * fraction);
      return svg(
        `Wiper at ${percent}% from ground on a linear 10 kΩ track. ${volts} V at A0 gives about ${reading}.`,
        txt(170, 20, "10 kΩ") +
          txt(28, 53, "GND") +
          txt(310, 53, "5 V") +
          path("M51 48H67M273 48H289") +
          '<rect x="67" y="40" width="206" height="16"/>' +
          `<rect x="67" y="40" width="${206 * fraction}" height="16" fill="currentColor"/>` +
          path(`M${x} 84V60m-6 7 6-7 6 7`, 'stroke-width="2.5"') +
          txt(x, 104, percent + "%") +
          txt(170, 139, `A0 · ${volts} V ≈ ${reading} counts`),
        155,
      );
    },
  },
];
