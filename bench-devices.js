const devkitHeaderSource = {
  title: "ESP32-DevKitC V4",
  author: "Espressif Systems",
  section: "J2 and J3 header tables",
  url: "https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32/esp32-devkitc/user_guide.html#header-block",
};

function oledLine(text) {
  return Array.from(text, (c) => (/^[ -~]$/.test(c) ? c : "?"))
    .slice(0, 16)
    .join("");
}

// The slider describes a model. A physical servo needs its own calibration.
const servoPulse = (angle) => 1000 + Math.round((1000 * angle) / 180);

const benchDevices = [
  {
    id: "oled",
    title: "SSD1306 OLED",
    category: "Displays",
    summary:
      "This small screen can show a temperature, a score or a message. Each of its 128 × 64 dots makes its own light, so a blank pixel stays dark.",
    anatomy:
      "The SSD1306 is the chip that drives the pixels. The ESP32 builds a picture in memory before sending it to the screen. It uses I²C. One wire carries the picture data and the other tells the screen when to read it. Each letter here takes eight pixels across, so one line holds 16 characters.",
    pins: [
      [
        "GND",
        "The shared ground gives both boards the same voltage reference.",
      ],
      [
        "VCC",
        "Powers the display. This example uses a module rated for 3.3 V.",
      ],
      ["SCL", "The clock tells the display when to read each bit."],
      ["SDA", "The data line carries commands and pixels."],
    ],
    wiring:
      "With power off, match the printed labels. Some boards swap the first two pins. Use a four-pin I²C module with automatic reset and pull-up resistors to 3.3 V. Connect VCC to 3V3, GND to GND, SCL to GPIO22 and SDA to GPIO21.",
    diagram: () =>
      svg(
        "ESP32 to OLED connections, 3V3 to VCC, ground to ground, GPIO22 to clock and GPIO21 to data",
        txt(55, 20, "ESP32") +
          txt(285, 20, "OLED") +
          [
            ["GND", "GND"],
            ["3V3", "VCC"],
            ["GPIO22", "SCL"],
            ["GPIO21", "SDA"],
          ]
            .map(([a, b], i) => {
              const y = 46 + i * 29;
              return (
                txt(55, y + 5, a) +
                dot(99, y) +
                path(`M99 ${y}H241`) +
                dot(241, y) +
                txt(285, y + 5, b)
              );
            })
            .join(""),
      ),
    initial: { text: "Pin One" },
    normalizeText: oledLine,
    controls:
      '<label>Message<input type="text" data-field="text" maxlength="16" value="Pin One" spellcheck="false"></label>',
    draw({ text }) {
      const line = oledLine(text);
      const x = 64 - 4 * line.length;
      const chars = repeat(line.length, (i) =>
        txt(42 + 2 * x + i * 16 + 8, 78, `&#${line.charCodeAt(i)};`),
      );
      return svg(
        "Centered message on a 128 by 64 pixel display. Each character uses eight columns.",
        `<rect x="42" y="8" width="256" height="128" rx="3" fill="currentColor"/><g style="color:white;font-family:monospace">${chars}</g>` +
          txt(170, 165, `${line.length * 8} of 128 pixels wide`),
        176,
      );
    },
    code({ text }) {
      const message = JSON.stringify(oledLine(text)).replace(
        /[<>&]/g,
        (c) => "\\x" + c.charCodeAt(0).toString(16),
      );
      return `# Install ssd1306.py on the ESP32 first.
from machine import Pin, SoftI2C
from ssd1306 import SSD1306_I2C

bus = SoftI2C(sda=Pin(21), scl=Pin(22), freq=100000)
if 0x3C not in bus.scan():
    raise OSError("Check wiring and OLED address")

screen = SSD1306_I2C(128, 64, bus)
message = ${message}
x = (128 - len(message) * 8) // 2
screen.fill(0)
screen.text(message, x, 28, 1)
screen.show()`;
    },
    expected:
      "The message appears in the middle of the screen. The program looks for the screen by its address, like a house number on a shared street. This example assumes address 0x3C and uses printable ASCII. Other characters appear as question marks.",
    question:
      "What happens if you draw a second message but leave out screen.show()?",
    answer:
      "The first message stays on the screen. The new pixels are still in the ESP32’s memory until show() sends them.",
    lessons: ["binary", "led"],
    refs: [
      {
        title: "Monochrome OLED Breakouts",
        author: "Adafruit",
        section: "Overview and display variants",
        url: "https://learn.adafruit.com/monochrome-oled-breakouts/overview",
      },
      {
        title: "Using a SSD1306 OLED display",
        author: "MicroPython",
        section: "I²C interface and display buffer",
        url: "https://docs.micropython.org/en/latest/esp8266/tutorial/ssd1306.html",
      },
      {
        title: "Frame buffer manipulation",
        author: "MicroPython",
        section: "FrameBuffer.text and character size",
        url: "https://docs.micropython.org/en/latest/library/framebuf.html",
      },
      {
        title: "Two-wire serial protocol",
        author: "MicroPython",
        section: "Pull-ups, SoftI2C and scan",
        url: "https://docs.micropython.org/en/latest/library/machine.I2C.html",
      },
      devkitHeaderSource,
    ],
    refFields: {
      summary: [0],
      anatomy: [1, 2],
      pins: [3],
      wiring: [3, 4],
      code: [1, 3],
      answer: [1],
    },
  },
  {
    id: "servo",
    title: "SG90 servo",
    category: "Motion",
    summary:
      "A positional servo turns a small arm to a chosen position and holds it there. It can steer a model car or point a needle at a number on a dial.",
    anatomy:
      "Inside, a motor drives gears and a sensor reports the arm’s position. A short electrical pulse tells the servo where to aim. The pulse repeats every 20 milliseconds. The servo measures how long the voltage stays high. Change that duration and the arm moves to a new position.",
    pins: [
      [
        "Signal",
        "Usually orange. The ESP32 sends position commands on this wire.",
      ],
      [
        "Power",
        "Usually red. The motor draws its current from a separate supply.",
      ],
      [
        "Ground",
        "Usually brown. Join both grounds so the servo can read the command.",
      ],
    ],
    wiring:
      "Disconnect power and check the wire colors on your unit. Connect red to a regulated 4.8 V supply rated for the servo’s stall current. Join brown to supply negative and ESP32 GND. Connect orange to GPIO18 (J3-9) only if the servo accepts 3.3 V signals. Power the ESP32 by USB and keep the two positive supplies separate.",
    diagram: () =>
      svg(
        "GPIO18 to signal, regulated 4.8 volts to red, both grounds joined to brown",
        txt(54, 22, "ESP32") +
          txt(279, 22, "SG90") +
          txt(54, 54, "GPIO18") +
          path("M98 49H228") +
          dot(98, 49) +
          dot(228, 49) +
          txt(279, 54, "Orange") +
          txt(54, 88, "GND") +
          path("M98 83H228M164 83V137H131") +
          dot(98, 83) +
          dot(164, 83) +
          dot(228, 83) +
          dot(131, 137) +
          txt(279, 88, "Brown") +
          txt(68, 142, "Supply −") +
          txt(68, 176, "Supply +4.8 V") +
          dot(131, 171) +
          path("M131 171H201V117H228") +
          dot(228, 117) +
          txt(279, 122, "Red"),
        190,
      ),
    initial: { angle: 90 },
    controls:
      '<label>Model angle<input type="range" min="0" max="180" step="1" value="90" data-field="angle"></label>',
    draw({ angle }) {
      const pulse = servoPulse(angle);
      const edge = 44 + pulse / 10;
      return svg(
        `Model arm at ${angle} degrees, pulse high for ${pulse} microseconds`,
        path("M83 106a87 87 0 0 1 174 0", 'opacity=".35"') +
          repeat(13, (i) =>
            path(
              "M170 19v" + (i % 3 === 0 ? 10 : 5),
              `transform="rotate(${i * 15 - 90} 170 106)"`,
            ),
          ) +
          `<g transform="rotate(${angle - 90} 170 106)"><path d="M162 106L166 42Q170 34 174 42L178 106Z" fill="currentColor"/>${dot(170, 106, 8)}<circle cx="170" cy="106" r="3" fill="white"/></g>` +
          txt(57, 111, "0°") +
          txt(285, 111, "180°") +
          txt(170, 136, `${angle}°`) +
          path(`M18 194H44V162H${edge}V194H322`) +
          txt((44 + edge) / 2, 184, `${pulse} µs`) +
          txt(44, 217, "0 ms") +
          txt(294, 217, "2.5 ms"),
        230,
      );
    },
    code({ angle }) {
      return `from machine import Pin, PWM

# Start at 1500 with the arm unloaded.
# This is a pulse duration, not a measured angle.
pulse_us = ${servoPulse(angle)}
servo = PWM(Pin(18), freq=50, duty_ns=pulse_us * 1000)`;
    },
    expected:
      "The model spreads 1,000–2,000 µs over 180°. Many real servos move about 90° across that interval. Start at 1,500 µs with no load and adjust in small steps. Stop before the arm hits a limit or the motor strains.",
    question:
      "Why does the servo need a ground wire to the ESP32 when it has its own power supply?",
    answer:
      "The servo measures the signal voltage relative to ground. Joining the grounds gives it the same reference as the ESP32.",
    lessons: ["wave", "frequency", "power"],
    refs: [
      {
        title: "SG90 Analog",
        author: "TowerPro",
        section: "Operating voltage and external power",
        url: "https://towerpro.com.tw/product/sg90-analog/",
      },
      {
        title: "Motor Selection Guide",
        author: "Adafruit",
        section: "RC servos and position feedback",
        url: "https://learn.adafruit.com/adafruit-motor-selection-guide/rc-servos",
      },
      {
        title:
          "Electrical characteristics of servos and introduction to the servo control interface",
        author: "Pololu",
        section: "Wiring, power and pulse timing",
        url: "https://www.pololu.com/blog/16/electrical-characteristics-of-servos-and-introduction-to-the-servo-control-interface",
      },
      {
        title: "Servo control interface in detail",
        author: "Pololu",
        section: "Pulse width and physical travel",
        url: "https://www.pololu.com/blog/17/servo-control-interface-in-detail",
      },
      {
        title: "Pulse width modulation",
        author: "MicroPython",
        section: "PWM constructor and duty_ns",
        url: "https://docs.micropython.org/en/latest/library/machine.PWM.html",
      },
      devkitHeaderSource,
    ],
    refFields: {
      summary: [1],
      anatomy: [1, 2],
      pins: [2],
      wiring: [0, 2, 5],
      code: [2, 3, 4],
      answer: [2],
    },
  },
  {
    id: "ultrasonic",
    title: "HC-SR04 ultrasonic sensor",
    category: "Sensors",
    summary:
      "This module measures distance by timing an echo. Point it at a flat wall and move it farther away. The sound has farther to travel, so the echo arrives later.",
    anatomy:
      "One metal cylinder sends eight cycles of sound at 40 kHz and the other listens for the reflection. The ECHO pin acts like a stopwatch. Its voltage stays high while the sound travels to the wall and back. We use a sound speed of 340 m/s and divide the travel distance by two.",
    pins: [
      ["VCC", "Powers the sensor from a regulated 5 V supply."],
      ["TRIG", "A high pulse lasting at least 10 µs starts a reading."],
      [
        "ECHO",
        "A 5 V pulse reports the travel time. Reduce the voltage before it reaches the ESP32.",
      ],
      ["GND", "Connects to supply negative and ESP32 ground."],
    ],
    wiring:
      "With power off, connect VCC to a separate regulated 5 V supply and join the grounds. Power the ESP32 by USB. Connect GPIO25 to TRIG. Never wire ECHO directly to the ESP32. Use the two 1% resistors below to reduce 5 V to 3 V at GPIO26.",
    diagram: () =>
      svg(
        "ECHO through ten kilohms to GPIO26. Fifteen kilohms from that junction to common ground.",
        txt(57, 27, "ECHO") +
          txt(57, 49, "5 V") +
          path("M102 32H151l3 -7 6 14 6 -14 6 14 6 -14 6 14 4 -7H218") +
          txt(170, 16, "10 kΩ") +
          dot(218, 32) +
          path(
            "M218 32H246M218 32V62l-7 3 14 6 -14 6 14 6 -14 6 14 6 -7 3V122M204 122H232M209 128H227M214 134H222",
          ) +
          txt(286, 27, "GPIO26") +
          txt(286, 49, "3 V") +
          txt(170, 86, "15 kΩ") +
          txt(170, 128, "GND"),
        148,
      ),
    initial: { distance: 85 },
    controls:
      '<label>Distance<input type="range" min="2" max="400" step="1" value="85" data-field="distance"></label>',
    draw({ distance }) {
      const us = Math.round((2 * distance) / 0.034);
      const target = 59 + distance * 0.64;
      return svg(
        `Wall ${distance} centimetres away, round trip ${us} microseconds`,
        txt(170, 20, `${distance} cm to the wall`) +
          path("M21 43V103M21 46H38V65H21M21 81H38V100H21", white) +
          path(`M${target} 37V109`, 'stroke-width="4"') +
          path(
            `M39 55H${target - 3}m-6 -4 6 4 -6 4M${target - 3} 91H39l6 -4m-6 4 6 4`,
          ) +
          path(`M16 164H38V133H${38 + distance * 0.7}V164H326`) +
          txt(170, 191, `Echo duration · ${us} µs`),
        204,
      );
    },
    code: `from machine import Pin, time_pulse_us
from time import sleep_ms, sleep_us

trig = Pin(25, Pin.OUT, value=0)
echo = Pin(26, Pin.IN)
sleep_ms(70)
trig.on()
sleep_us(10)
trig.off()

t = time_pulse_us(echo, 1, 30000)
if t < 0:
    print("No echo")
else:
    distance = t * 0.034 / 2
    if 2 <= distance <= 400:
        print(round(distance, 1), "cm")
    else:
        print("Outside measuring range")`,
    expected:
      "Each run prints one reading. A wall 85 cm away gives a pulse near 5,000 µs. A tilted surface can reflect sound away from the receiver.",
    question: "If the echo takes 10,000 µs, how far away is the wall?",
    answer:
      "The sound travels 340 cm in that time. Half the journey is the return trip, so the wall is 170 cm away.",
    lessons: ["divider", "wave", "frequency"],
    refs: [
      {
        title: "Ultrasonic Ranging Module HC-SR04",
        author: "ELECFreaks",
        section: "Product features and timing diagram",
        url: "https://cdn.sparkfun.com/datasheets/Sensors/Proximity/HCSR04.pdf",
      },
      {
        title: "Ultrasonic Sonar Distance Sensors",
        author: "Adafruit",
        section: "HC-SR04 pinouts and voltage divider",
        url: "https://learn.adafruit.com/ultrasonic-sonar-distance-sensors/pinouts",
      },
      {
        title: "Hardware design",
        author: "Espressif Systems",
        section: "GPIO voltage tolerance",
        url: "https://docs.espressif.com/projects/esp-faq/en/latest/hardware-related/hardware-design.html",
      },
      {
        title: "Machine functions",
        author: "MicroPython",
        section: "time_pulse_us and timeouts",
        url: "https://docs.micropython.org/en/latest/library/machine.html",
      },
      devkitHeaderSource,
    ],
    refFields: {
      summary: [0],
      anatomy: [0],
      pins: [0, 1],
      wiring: [1, 2, 4],
      code: [0, 3],
      answer: [0],
    },
  },
];
