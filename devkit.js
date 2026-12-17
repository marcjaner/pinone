// Header order is top to bottom on the component side, antenna up.
// Each tuple gives the silkscreen, GPIO number and module land (not header position).
const devkit = (() => {
  const guide =
    "https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32/esp32-devkitc/user_guide.html";
  const espressif = "Espressif Systems";
  const refs = {
    boardGuide: [
      guide,
      "ESP32-DevKitC V4",
      "Functional description and power supply options",
    ],
    boardHeaders: [
      guide + "#header-block",
      "ESP32-DevKitC V4",
      "J2 and J3 header tables",
    ],
    boardCircuit: [
      "https://dl.espressif.com/dl/schematics/esp32_devkitc_v4_sch.pdf",
      "ESP32-DevKitC V4 schematic",
      "Sheet 1 · Power, USB, reset and headers",
    ],
    boardModule: [
      "https://documentation.espressif.com/esp32-wroom-32e_esp32-wroom-32ue_datasheet_en.pdf",
      "ESP32-WROOM-32E data sheet",
      "Module variants, pin definitions and boot configurations",
    ],
    boardGpio: [
      "https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/peripherals/gpio.html",
      "ESP-IDF Programming Guide",
      "GPIO restrictions and signal routing",
    ],
    boardBus: [
      "https://docs.espressif.com/projects/arduino-esp32/en/latest/api/i2c.html",
      "Arduino ESP32",
      "I²C pins on Generic ESP32",
    ],
    boardCode: [
      "https://docs.micropython.org/en/latest/esp32/quickref.html",
      "Quick reference for the ESP32",
      "Pins and digital I/O",
      "MicroPython",
    ],
    boardLayout: [
      "https://dl.espressif.com/dl/schematics/esp32_devkitc_v4_pcb_layout.pdf",
      "ESP32-DevKitC V4 layout",
      "Physical placement and headers",
    ],
  };
  for (const [key, [url, title, section, author = espressif]] of Object.entries(
    refs,
  ))
    sources[key] = { title, section, url, author };
  const headers = {
    J2: [
      ["3V3", null, 2],
      ["EN", null, 3],
      ["VP", 36, 4],
      ["VN", 39, 5],
      ["34", 34, 6],
      ["35", 35, 7],
      ["32", 32, 8],
      ["33", 33, 9],
      ["25", 25, 10],
      ["26", 26, 11],
      ["27", 27, 12],
      ["14", 14, 13],
      ["12", 12, 14],
      ["GND", null, 15],
      ["13", 13, 16],
      ["D2", 9, 17],
      ["D3", 10, 18],
      ["CMD", 11, 19],
      ["5V", null, null],
    ],
    J3: [
      ["GND", null, 1],
      ["23", 23, 37],
      ["22", 22, 36],
      ["TX", 1, 35],
      ["RX", 3, 34],
      ["21", 21, 33],
      ["GND", null, 38],
      ["19", 19, 31],
      ["18", 18, 30],
      ["5", 5, 29],
      ["17", 17, 28],
      ["16", 16, 27],
      ["4", 4, 26],
      ["0", 0, 25],
      ["2", 2, 24],
      ["15", 15, 23],
      ["D1", 8, 22],
      ["D0", 7, 21],
      ["CLK", 6, 20],
    ],
  };
  const straps = {
    0: "The BOOT button pulls GPIO0 low. Its level at reset helps select the serial bootloader.",
    2: "GPIO2 must be low or floating for serial download with GPIO0 low.",
    5: "Its reset level selects SDIO slave timing.",
    12: "A high level at reset can select a 1.8 V flash supply on a standard configuration and prevent booting.",
    15: "Its reset level can silence UART boot messages and affects SDIO slave timing.",
  };
  const serial = {
    1: "UART0 TX",
    3: "UART0 RX",
    16: "UART2 RX",
    17: "UART2 TX",
  };
  const spi = {
    5: "VSPI CS",
    18: "VSPI SCK",
    19: "VSPI MISO",
    23: "VSPI MOSI",
  };
  const i2c = { 21: "I²C SDA", 22: "I²C SCL" };
  const power = {
    "3V3":
      "The regulator output and the module supply share this rail. When USB powers the board, this is already at 3.3 V.",
    "5V": "This header reaches the input side of the regulator. The regulator supplies the module with 3.3 V. The GPIO pins do not accept 5 V signals.",
    GND: "All three GND positions share the same return path. Use this as the reference when measuring a signal.",
    EN: "The enable line is normally high. The EN button pulls it low to reset the chip. Releasing it lets the chip start again.",
  };
  const pins = Object.entries(headers).flatMap(([header, rows]) =>
    rows.map(([label, gpio, pad], index) => {
      const id = header + "-" + (index + 1);
      const flash = gpio >= 6 && gpio <= 11;
      const input = gpio >= 34;
      const adc1 = [36, null, null, 39, 32, 33, 34, 35].findIndex(
        (n) => n !== null && n === gpio,
      );
      const adc2 = [4, 0, 2, 15, 13, 12, 14, 27, 25, 26].indexOf(gpio);
      const adc =
        adc1 >= 0 ? "ADC1 · CH" + adc1 : adc2 >= 0 ? "ADC2 · CH" + adc2 : null;
      const touch = [4, 0, 2, 15, 13, 12, 14, 27, 33, 32].indexOf(gpio);
      const dac = gpio === 25 || gpio === 26;
      const features = [
        adc,
        touch >= 0 ? "Touch " + touch : null,
        dac ? "DAC" : null,
        serial[gpio],
        spi[gpio],
        i2c[gpio],
        straps[gpio] ? "Strapping" : null,
      ].filter(Boolean);
      const mode = flash
        ? "Flash bus"
        : input
          ? "Input only"
          : gpio !== null
            ? "Digital I/O"
            : label === "EN"
              ? "Reset input"
              : label === "GND"
                ? "Ground"
                : "Supply";
      const name = gpio === null ? label : "GPIO" + gpio;
      const warnings = [];
      if (flash)
        warnings.push(
          "Reserved for the module’s SPI flash. Leave this contact unconnected. Driving it can interrupt instruction fetches.",
        );
      if (input)
        warnings.push(
          "This pin cannot drive an output and has no internal pull resistor. Use an external bias for a switch.",
        );
      if (straps[gpio])
        warnings.push(
          straps[gpio] +
            " Leave external circuits off this pin during reset until you understand the boot settings.",
        );
      if (adc2 >= 0)
        warnings.push(
          "ADC2 shares hardware with Wi-Fi. Choose ADC1 for analog sampling while Wi-Fi is active.",
        );
      if (gpio === 16 || gpio === 17)
        warnings.push(
          "Available on this N4 module. Check the module before reusing this assignment on a PSRAM board.",
        );
      if (gpio === 1 || gpio === 3)
        warnings.push(
          "Connected to the USB serial bridge. Leave it free during programming and serial logging.",
        );
      if (label === "3V3" || label === "5V")
        warnings.push(
          "Use exactly one power input at a time. Never combine USB with a header supply.",
        );
      const groups = [
        flash
          ? "Flash"
          : gpio === null
            ? label === "EN"
              ? "Reset"
              : "Power"
            : input
              ? "Input only"
              : "I/O",
        adc ? "ADC" : null,
        dac ? "DAC" : null,
        touch >= 0 ? "Touch" : null,
        serial[gpio] ? "UART" : null,
        spi[gpio] ? "SPI" : null,
        i2c[gpio] ? "I²C" : null,
        straps[gpio] ? "Boot" : null,
      ].filter(Boolean);
      return {
        id,
        header,
        index,
        label,
        name,
        gpio,
        pad,
        flash,
        input,
        features,
        mode,
        groups,
        warnings,
      };
    }),
  );
  const items = [
    [
      "module",
      "ESP32-WROOM-32E",
      "The module combines the ESP32 processor, radio, crystal and flash. This N4 version has 4 MB of flash and no PSRAM. The metal shield covers the electronics. The antenna projects beyond it.",
      "boardModule",
      "binary",
    ],
    [
      "antenna",
      "PCB antenna",
      "The exposed end of the module carries a copper antenna for Wi-Fi and Bluetooth. It projects past the carrier PCB so the board’s copper does not sit directly underneath it.",
      "boardModule",
      "frequency",
    ],
    [
      "regulator",
      "3.3 V regulator",
      "The AMS1117-3.3 converts the board’s 5 V rail to 3.3 V. As a linear regulator it dissipates most of the voltage difference as heat. At 100 mA the approximate loss is (5 − 3.3) × 0.1 = 0.17 W.",
      "boardCircuit",
      "power",
    ],
    [
      "bridge",
      "USB-to-UART bridge",
      "The CP2102N translates USB data into serial signals. Its transmit line reaches GPIO3 (RX), and it listens to GPIO1 (TX). Your program runs on the ESP32, not on this bridge.",
      "boardCircuit",
      "binary",
    ],
    [
      "auto",
      "Automatic reset",
      "Two transistors translate changes on the bridge’s DTR and RTS lines into pulses on EN and GPIO0. This lets upload software reset the ESP32 and request download mode.",
      "boardCircuit",
      "bjt",
    ],
    [
      "led",
      "5 V power LED",
      "The indicator sits on the supply path with a series resistor. It can light before the processor runs any software. It is not a programmable GPIO LED.",
      "boardCircuit",
      "led",
    ],
    [
      "reset",
      "EN button",
      "Pressing EN connects the enable input to ground. Releasing it allows the chip to sample its boot pins and restart. The header exposes the same signal at J2-2.",
      "boardCircuit",
      "schematics",
    ],
    [
      "boot",
      "BOOT button",
      "This switch connects GPIO0 to ground. Holding BOOT while pressing and releasing EN requests serial download mode on an otherwise unmodified board.",
      "boardGuide",
      "schematics",
    ],
    [
      "usb",
      "Micro-USB port",
      "A cable can carry power and data independently. A charge-only cable can light the indicator while leaving the serial bridge invisible to the computer.",
      "boardGuide",
      "voltage",
    ],
  ].map(([id, title, text, source, lesson]) => ({
    id,
    title,
    text,
    source,
    lesson,
  }));
  return {
    id: "devkit",
    title: "ESP32-DevKitC V4",
    variant: "ESP32-WROOM-32E-N4",
    pins,
    items,
    power,
    refs: Object.fromEntries(Object.keys(refs).map((key) => [key, [key]])),
  };
})();
