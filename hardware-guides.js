Object.assign(sources, {
  hornMotion: {
    author: "Math Is Fun",
    title: "Circle Sector and Segment",
    section: "Arc Length",
    url: "https://www.mathsisfun.com/geometry/circle-sector-segment.html",
  },
  seriesCells: {
    author: "Battery University",
    title: "BU-302 · Series and Parallel Battery Configurations",
    section: "Series Connection",
    url: "https://www.batteryuniversity.com/article/bu-302-series-and-parallel-battery-configurations",
  },
  packLeads: {
    author: "Oscar Liang",
    title: "How to Use LiPo Batteries for FPV Drones",
    section: "What Is the Balance Lead?",
    url: "https://oscarliang.com/lipo-battery-guide/",
  },
  cameraDriver: {
    author: "Espressif Systems",
    title: "ESP32 Camera Driver",
    section: "Supported SoC and sensors",
    url: "https://github.com/espressif/esp32-camera",
  },
  buck4015: {
    author: "XLSEMI",
    title: "XL4015",
    section: "Features and general description, p. 1",
    url: "https://www.xlsemi.com/datasheet/XL4015-EN.pdf",
  },
  rocker: {
    author: "SparkFun",
    title: "Button and Switch Basics",
    section: "What is a Switch?",
    url: "https://learn.sparkfun.com/tutorials/button-and-switch-basics/what-is-a-switch",
  },
  looseCells: {
    author: "US Consumer Product Safety Commission",
    title: "Safety warning on loose 18650 cells",
    section: "Consumer warning, January 2021",
    url: "https://www.cpsc.gov/Newsroom/News-Releases/2021/CPSC-Issues-Consumer-Safety-Warning-Serious-Injury-or-Death-Can-Occur-if-Lithium-Ion-Battery-Cells-Are-Separated-from-Battery-Packs-and-Used-to-Power-Devices",
  },
  cellProtection: {
    author: "Adafruit",
    title: "Li-Ion & LiPoly Batteries",
    section: "Protection Circuitry",
    url: "https://learn.adafruit.com/li-ion-and-lipoly-batteries/protection-circuitry",
  },
  motion6050: {
    author: "Adafruit",
    title: "MPU6050 6-DoF Accelerometer and Gyro",
    section: "Overview",
    url: "https://learn.adafruit.com/mpu6050-6-dof-accelerometer-and-gyro/overview",
  },
  ranging: {
    author: "STMicroelectronics",
    title: "VL53L0X",
    section: "Description",
    url: "https://www.st.com/en/imaging-and-photonics-solutions/vl53l0x.html",
  },
  touch223: {
    author: "Seeed Studio",
    title: "Grove Touch Sensor",
    section: "TTP223-BA6 sensing principle",
    url: "https://wiki.seeedstudio.com/Grove-Touch_Sensor/",
  },
  mic441: {
    author: "InvenSense",
    title: "INMP441",
    section: "General description, p. 1",
    url: "https://invensense.tdk.com/wp-content/uploads/2015/02/INMP441.pdf",
  },
  amp357: {
    author: "Adafruit",
    title: "MAX98357 I²S Class-D Amps",
    section: "Pinouts · Speaker Output and I2S Pins",
    url: "https://learn.adafruit.com/adafruit-max98357-i2s-class-d-mono-amp/pinouts",
  },
});

const hardwareGuides = [
  {
    id: "esp32-s3-cam",
    title: "GOOUUU ESP32-S3-CAM v1.5 (N16R8)",
    category: "Development boards",
    aliases: ["esp32-s3-cam", "camera", "s3 cam", "esp32 cam", "n16r8"],
    summary:
      "An ESP32-S3 camera board combines a microcontroller and an image sensor so a program can capture and process pictures.",
    stages: ["Camera", "ESP32-S3", "Image file"],
    caption: "A saved frame checks the whole path from the sensor to the file.",
    heading: "Check the first frame",
    detail:
      "The camera sensor supplies pixels to the processor. A working MicroPython prompt confirms the board boots. Capturing a frame also requires camera support in the firmware and the pin assignments for this board revision.",
    question: "How can you tell a fresh frame from a cached image?",
    answer:
      "Move an object between two captures. Open both files and check that the object moved.",
    refs: { detail: ["cameraDriver"] },
    lesson: "binary",
    related: ["ttp223", "inmp441"],
  },
  {
    id: "lu9685",
    title: "LU9685-20CU servo board",
    category: "Motion",
    aliases: ["servo board", "16 channel", "i2c servo"],
    summary:
      "The LU9685-20CU board lets a microcontroller control up to 16 servo channels over an I²C bus.",
    caption:
      "In this example, four independently controlled servos use four of the board’s 16 channels.",
    heading: "Count the outputs",
    detail:
      "The controller sends commands over the shared bus. Each servo that needs its own position gets a separate output. Four such servos leave 12 channels available.",
    question:
      "Can the board power 12 more servos just because 12 outputs are free?",
    answer:
      "Channel count tells you how many separate signals the board can send. The board and power supply must also handle the combined motor current.",
    refs: { answer: ["corePower"] },
    lesson: "power",
    related: ["mg90s", "xl4015"],
  },
  {
    id: "mg90s",
    title: "MG90S servo",
    category: "Motion",
    aliases: [
      "micro servo",
      "servo motor",
      "servo horn",
      "double horn",
      "single horn",
    ],
    summary:
      "An MG90S turns an arm to a commanded angle. A single or double arm connects the rotating shaft to a linkage.",
    caption:
      "The holes on a horn turn through the same angle. The outer hole travels farther.",
    heading: "Choose the attachment hole",
    detail:
      "The horn is the arm on the output shaft. Moving a linkage farther from the shaft increases its travel for the same turn. A double horn gives you attachment points on both sides of that same shaft.",
    question:
      "If you double the radius, what happens to the distance along the arc?",
    answer:
      "It doubles. For a quarter turn, a hole 10 mm from the shaft travels about 15.7 mm. At 20 mm it travels about 31.4 mm.",
    refs: { detail: ["hornMotion"] },
    lesson: "wave",
    related: ["lu9685"],
  },
  {
    id: "xl4015",
    title: "XL4015 buck converter",
    category: "Power",
    aliases: ["buck converter", "step down", "voltage regulator"],
    summary:
      "A buck converter turns a higher DC voltage into a lower one. For example, an adjustable XL4015 module can supply 5 V from a 12 V source.",
    caption:
      "A 12 V input falls within the XL4015’s 8–36 V input range. The 5 V output is an example setting.",
    heading: "Distinguish input from output",
    detail:
      "XLSEMI specifies an input range of 8–36 V for the XL4015 chip. The module’s adjustment sets the output voltage. Check the limits of the complete module before choosing a supply.",
    question: "Can you use a 5 V input to get 12 V out?",
    answer:
      "No. A buck converter only steps voltage down. Raising 5 V to 12 V requires a step-up converter.",
    refs: { detail: ["buck4015"] },
    lesson: "voltage",
    related: ["lu9685", "rocker"],
  },
  {
    id: "rocker",
    title: "Rocker switch",
    category: "Prototyping",
    aliases: ["switch", "on off"],
    summary:
      "A rocker switch opens or closes an electrical path when you press one side of the lever.",
    caption:
      "The open contact leaves a gap. The closed contact completes the path.",
    heading: "Identify the switched pair",
    detail:
      "Rocking the lever moves a contact. With the switch disconnected from all power and wiring, a continuity meter can tell you which pair changes between an open path and a conducting path.",
    question:
      "Does a continuity beep confirm the switch can carry motor current?",
    answer:
      "It only shows that the path conducts at the meter’s test current. Check the switch’s DC rating before using it under load.",
    refs: { detail: ["rocker"] },
    lesson: "meter",
    related: ["mini-breadboard"],
  },
  {
    id: "mini-breadboard",
    title: "Mini breadboard · 170 holes",
    category: "Prototyping",
    aliases: ["breadboard", "170 holes", "solderless", "protoboard"],
    summary:
      "This 170-hole breadboard has two banks of five-hole contact strips. There are no separate power rails.",
    caption:
      "Each vertical line marks one shared contact. The center gap separates the two banks.",
    heading: "Follow a column",
    detail:
      "A metal strip connects five holes. Two leads in the same strip share a connection. Move one lead sideways by one column and that connection breaks unless a jumper joins the strips.",
    question: "How many separate groups are there before adding jumpers?",
    answer: "There are 170 ÷ 5 = 34 groups, with 17 on each side of the gap.",
    refs: { detail: ["coreBoard"] },
    lesson: "breadboard",
    related: ["rocker"],
  },
  {
    id: "18650",
    title: "18650 cells",
    category: "Power",
    aliases: ["lithium ion", "li ion", "battery cells"],
    summary:
      "An 18650 is a cylindrical cell. Cells of the same size can differ in capacity, maximum discharge current and built-in protection.",
    caption:
      "Voltage, capacity and current limit describe different properties of a cell.",
    heading: "Read the ratings",
    detail:
      "Voltage (V) describes the potential difference between the terminals. Capacity (mAh) tells you how much charge the cell can deliver under specified conditions. The current limit (A) tells you how fast it can deliver that charge. The US Consumer Product Safety Commission warns against using loose 18650 cells separated from battery packs.",
    question: "Can you calculate runtime from voltage alone?",
    answer:
      "No. You also need the usable capacity and the current the load draws over time.",
    refs: { detail: ["looseCells", "cellProtection"] },
    lesson: "meter",
    related: ["lipo"],
  },
  {
    id: "lipo",
    title: "3.7 V 1000 mAh LiPo cells",
    category: "Power",
    aliases: ["lithium polymer", "lipo battery", "2s lipo", "1000 mah"],
    summary:
      "A lithium polymer (LiPo) cell has two key label values. Volts describe nominal voltage and milliampere-hours describe charge capacity.",
    caption: "Two matched 3.7 V cells in series give a nominal 7.4 V.",
    heading: "Read the 2S label",
    detail:
      "2S means two cells in series. For two matched 3.7 V, 1000 mAh cells, the nominal total is 7.4 V at 1000 mAh. Use a purpose-built protected pack with its specified charger.",
    question: "Why does the capacity stay at 1000 mAh?",
    answer:
      "Each unit of charge passes through both cells. The pair supplies more energy per unit of charge at the higher voltage.",
    refs: { detail: ["seriesCells", "cellProtection"] },
    lesson: "charge",
    related: ["xt30", "jst-xh"],
  },
  {
    id: "xt30",
    title: "XT30 connector pair",
    category: "Power",
    aliases: ["main connector", "discharge lead", "power connector"],
    summary:
      "An XT30 is a two-contact connector used to carry power between a battery pack and a load.",
    caption: "The main lead carries power across the whole pack.",
    heading: "Identify the main lead",
    detail:
      "The two contacts carry pack positive and pack negative. A load sees the combined voltage here. The connector shape alone cannot verify how a particular lead was wired.",
    question: "Can the XT30 reveal which of two cells is lower?",
    answer:
      "No. Two different pairs of cell voltages can have exactly the same total.",
    refs: { detail: ["packLeads"] },
    lesson: "voltage",
    related: ["jst-xh", "lipo"],
  },
  {
    id: "jst-xh",
    title: "JST-XH 3-pin balance plug",
    category: "Power",
    aliases: ["balance connector", "balance lead", "3 pin", "2s balance"],
    summary:
      "A three-contact JST-XH balance plug lets a charger measure each cell in a two-cell series pack.",
    caption:
      "Three measurement points give two cell voltages. This is a voltage diagram, independent of plug orientation.",
    heading: "See each cell separately",
    detail:
      "A balance lead gives a compatible charger access to the junction between cells as well as both ends. The charger can compare the voltage across each cell. The plug itself provides no protection.",
    question:
      "If the total is 7.6 V and one cell reads 3.7 V, what does the other read?",
    answer: "7.6 V − 3.7 V = 3.9 V. The difference between cells is 0.2 V.",
    refs: { detail: ["packLeads", "cellProtection"] },
    lesson: "voltage",
    related: ["xt30", "lipo"],
  },
  {
    id: "mpu6050",
    title: "GY-521 · MPU6050",
    category: "Sensors",
    aliases: ["mpu6050", "accelerometer", "gyroscope", "imu"],
    summary:
      "The GY-521 breakout carries an MPU6050 motion sensor. It can detect both a change in orientation and the movement that caused it.",
    caption:
      "A tilt changes how gravity appears on the three axes. The gyro responds while the board turns.",
    heading: "Separate tilt from rotation",
    detail:
      "The accelerometer measures acceleration along three axes. The gyroscope measures how quickly the board rotates about each one. Slowly tip the board onto its side, then hold it still and compare the readings.",
    question: "Which reading should settle near zero after the turn?",
    answer:
      "The rotation rate. The accelerometer still senses the effect of gravity, now along a different axis.",
    refs: { detail: ["motion6050"] },
    lesson: "wave",
    related: ["vl53l0x"],
  },
  {
    id: "vl53l0x",
    title: "VL53L0X · VL53LXX-V2",
    category: "Sensors",
    aliases: [
      "vl53lxx-v2",
      "distance sensor",
      "rangefinder",
      "time of flight",
      "tof",
    ],
    summary:
      "The VL53L0X measures the distance to a surface by timing a round trip of light.",
    caption:
      "The light travels to the target and back. The reported distance covers one leg of that trip.",
    heading: "Check two distances",
    detail:
      "The sensor times reflected infrared light. Move a flat target from 10 cm to 20 cm in front of the sensor. A working range reading should increase by about 10 cm.",
    question: "How much farther does the light travel in total?",
    answer: "20 cm farther. The outward and return paths each grow by 10 cm.",
    refs: { detail: ["ranging"] },
    lesson: "wave",
    related: ["mpu6050"],
  },
  {
    id: "ttp223",
    title: "TTP223 touch sensor",
    category: "Sensors",
    aliases: ["capacitive touch", "touch sensor"],
    summary:
      "The TTP223 turns a touch on a conductive pad into a digital signal that a microcontroller can read.",
    stages: ["Finger", "Touch pad", "Input"],
    caption:
      "The pad senses a change in capacitance. The controller reads the resulting digital state.",
    heading: "Compare touch and release",
    detail:
      "A nearby finger changes how much electric charge the pad holds at a given voltage. The chip detects this change. Watch the input before, during and after a tap to see how this module signals a touch.",
    question: "How would you recognize a toggle setting?",
    answer:
      "The state would persist after release and switch back on the next tap.",
    refs: { detail: ["touch223"] },
    lesson: "capacitors",
    related: ["esp32-s3-cam"],
  },
  {
    id: "inmp441",
    title: "INMP441 I²S microphone",
    category: "Audio",
    aliases: ["microphone", "i2s mic", "voice", "recording"],
    summary:
      "The INMP441 turns sound into digital audio samples that a microcontroller can record over I²S.",
    stages: ["Voice", "INMP441", "Recorder"],
    caption:
      "The microphone sends digital samples toward the recorder over I²S.",
    heading: "Follow the recording",
    detail:
      "Sound moves a tiny diaphragm. The microphone converts that motion into a stream of numbers. I²S is the audio link that carries those numbers to the controller in time with a clock.",
    question:
      "How can you check that the recording follows the sound in the room?",
    answer:
      "Record three spaced taps followed by silence. Look for three separate peaks in the saved waveform before testing playback.",
    refs: { detail: ["mic441"] },
    lesson: "wave",
    related: ["max98357a", "esp32-s3-cam"],
  },
  {
    id: "max98357a",
    title: "MAX98357A I²S amplifier",
    category: "Audio",
    aliases: ["amplifier", "i2s amp", "audio amplifier", "class d"],
    summary:
      "The MAX98357A takes digital audio over I²S and supplies the electrical power needed to drive a speaker.",
    stages: ["I²S data", "MAX98357A", "Speaker"],
    caption:
      "The amplifier receives digital audio and drives the speaker through two active outputs.",
    heading: "Trace the output pair",
    detail:
      "The amplifier uses power from its supply to move the speaker. Both speaker terminals are driven. Keep the speaker between the two speaker outputs and never ground either one. Verify the speaker’s impedance and power rating before further use.",
    question: "Why can’t the negative speaker output serve as circuit ground?",
    answer:
      "Its voltage changes as the amplifier drives the speaker. The speaker responds to the difference between the two outputs.",
    refs: { detail: ["amp357"] },
    lesson: "power",
    related: ["speaker-15mm", "inmp441"],
  },
  {
    id: "speaker-15mm",
    title: "15 mm speaker with plug",
    category: "Audio",
    aliases: ["speaker", "loudspeaker", "15mm"],
    summary:
      "A miniature speaker converts an electrical signal into sound. Its plug connects the two leads to an amplifier.",
    caption:
      "The two speaker leads form a pair. Neither output on the MAX98357A goes to ground.",
    heading: "Read the markings",
    detail:
      "The 15 mm measurement describes size. Look for impedance in ohms (Ω) and power in watts (W) on the speaker or its data sheet. Check both against the amplifier before increasing volume.",
    question:
      "Would another 15 mm speaker with the same plug be interchangeable?",
    answer:
      "The plug and diameter establish mechanical fit only. The electrical ratings still need to match the amplifier.",
    refs: { detail: ["amp357"] },
    lesson: "power",
    related: ["max98357a"],
  },
];

function guideFigure(part) {
  const draw = (body, height = 150) => svg(part.caption, body, height);
  if (part.stages)
    return draw(
      part.stages.map((label, i) => txt(50 + 120 * i, 79, label)).join("") +
        path("M94 73h18l-6 -5m6 5l-6 5M228 73h18l-6 -5m6 5l-6 5"),
      125,
    );
  switch (part.id) {
    case "lu9685":
      return draw(
        repeat(16, (i) =>
          path(`M${12 + 20 * i} 55h15v32h-15Z`, i < 4 ? black : white),
        ) +
          txt(50, 39, "4 in use") +
          txt(210, 39, "12 free"),
      );
    case "mg90s":
      return draw(
        path(
          "M115 20V125H220M115 75A50 50 0 0 1 165 125M115 25A100 100 0 0 1 215 125",
          dashed,
        ) +
          path("M115 116H215a9 9 0 0 1 0 18H115a9 9 0 0 1 0-18Z") +
          dot(115, 125) +
          dot(165, 125) +
          dot(215, 125) +
          txt(78, 31, "20 mm") +
          txt(78, 81, "10 mm"),
      );
    case "xl4015":
      return draw(
        path("M24 50H116V100H24ZM116 75H222l-8 -6m8 6l-8 6") +
          txt(70, 81, "12 V DC") +
          txt(170, 61, "XL4015") +
          txt(270, 81, "5 V DC") +
          txt(70, 126, "Input") +
          txt(270, 126, "Output"),
      );
    case "rocker":
      return draw(
        repeat(2, (i) => {
          const x = 65 + 170 * i;
          return (
            path(`M${x - 32} 65h32l42 ${i ? 0 : -26}M${x + 42} 65h32`) +
            dot(x, 65) +
            dot(x + 42, 65) +
            txt(x + 21, 108, i ? "Closed" : "Open")
          );
        }),
      );
    case "mini-breadboard":
      return draw(
        repeat(34, (i) => {
          const x = 26 + 18 * (i % 17),
            y = i < 17 ? 14 : 115;
          return path(`M${x} ${y}v64`) + repeat(5, (j) => dot(x, y + 16 * j));
        }),
        194,
      );
    case "18650":
      return draw(
        path("M32 40H302V110H32ZM302 62h7v26h-7") +
          txt(47, 81, "−") +
          txt(288, 81, "+") +
          txt(100, 81, "V") +
          txt(170, 81, "mAh") +
          txt(240, 81, "A") +
          txt(100, 27, "Voltage") +
          txt(170, 135, "Capacity") +
          txt(240, 27, "Current limit"),
      );
    case "lipo":
    case "jst-xh": {
      const cell = part.id === "lipo" ? "3.7 V" : "Cell voltage";
      const total = part.id === "lipo" ? "7.4 V" : "Pack voltage";
      return draw(
        path("M30 70H310M30 88v12H310V88") +
          dot(30, 70) +
          dot(170, 70) +
          dot(310, 70) +
          txt(100, 50, cell) +
          txt(240, 50, cell) +
          txt(170, 125, total) +
          txt(15, 76, "−") +
          txt(325, 76, "+"),
      );
    }
    case "xt30":
    case "speaker-15mm":
      return draw(
        path("M96 48H244M96 96H244") +
          dot(96, 48) +
          dot(244, 48) +
          dot(96, 96) +
          dot(244, 96) +
          txt(48, 54, part.id === "xt30" ? "Pack +" : "OUT +") +
          txt(48, 102, part.id === "xt30" ? "Pack −" : "OUT −") +
          txt(290, 78, part.id === "xt30" ? "Load" : "Speaker") +
          path("M244 48h8v-9h80v66h-80v-9h-8"),
      );
    case "mpu6050":
      return draw(
        path(
          "M64 35v65h70M219 35v65h70M101 35v55l-5 -7m5 7l5 -7M222 63h55l-7 -5m7 5l-7 5",
        ) +
          txt(101, 125, "Flat") +
          txt(256, 125, "On its side") +
          txt(170, 19, "Gravity in board coordinates"),
      );
    case "vl53l0x":
      return draw(
        path(
          "M42 43v64M298 43v64M48 57H292l-8 -6m8 6l-8 6M292 93H48l8 -6m-8 6l8 6",
        ) +
          txt(51, 29, "Sensor") +
          txt(290, 29, "Target") +
          txt(170, 45, "10 cm") +
          txt(170, 121, "10 cm"),
      );
  }
}

function hardwareGuidePage(part) {
  const { annotate, list } = bibliography(part);
  document.title = part.title + " · Pin One";
  main.innerHTML = `<div class="meta"><a href="#hardware">Hardware</a> / ${part.category}</div>
    <h1>${part.title}</h1>
    <div class="worktop">
      <div class="plate"><figure>${guideFigure(part)}<figcaption>${part.caption}</figcaption></figure></div>
      <div class="reader">
        <p>${part.summary}</p>
        <h2>${part.heading}</h2><p>${annotate("detail")}</p>
        <details><summary>${part.question}</summary><p>${annotate("answer")}</p></details>
        <h2>Related hardware</h2>
        ${part.related.map((id) => `<a class="entry" href="#parts/${id}">${hardwareGuides.find((p) => p.id === id).title}<span>→</span></a>`).join("")}
        <h2>Related lesson</h2>${entry(lessons.find((l) => l.id === part.lesson))}
      </div>
    </div>${list()}`;
  if (typeof linkTerms === "function") linkTerms($(".reader"));
}
